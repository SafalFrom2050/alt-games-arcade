"""Modeling vocabulary for Moss. All dimensions in garden units, Y up, -Z forward."""
import bpy
import bmesh
from mathutils import Vector as V, Euler
from math import pi, sin, cos, sqrt
from functools import lru_cache

tau = 2*pi
# Materials get studio shaders in the .blend and a small set of responses in WebGL.
# 0 textile, 1 polished leather, 2 brass, 3 eye, 4 cap, 5 scarf, 6 crystal, 7 leaf, 8 smile.
swatches = {
    'Oak': ('71341f', 1), 'Chestnut': ('a54821', 1), 'Copper': ('d97631', 1),
    'Ginger': ('e79542', 1), 'Leather edge': ('532022', 1),
    'Sole': ('391824', 1), 'Trouser': ('503034', 0),
    'Glove': ('60232d', 1), 'Hood': ('eda35c', 0), 'Hem': ('914729', 0),
    'Face': ('461f2b', 0), 'Eye': ('ffca34', 3), 'Smile': ('210d21', 8),
    'Iris': ('a95012',3), 'Pupil': ('271022',3), 'Twinkle': ('fffbd9',3), 'Tongue': ('ff9671',8),
    'Fleece': ('fff2cb',0), 'Biscuit': ('da9c51',0), 'Raspberry': ('ff6431',1), 'Blue mail': ('3287bb',0),
    'Freckle': ('ff6846', 0), 'Lining': ('ffcb84', 0), 'Thread': ('ffce74', 0),
    'Gold': ('ffb734', 2), 'Bright gold': ('ffec87', 2), 'Old gold': ('ce7027', 2),
    'Trim': ('ffb92b', 0), 'Hat': ('fa3122', 4), 'Spot': ('fff1c2', 0),
    'Rim': ('ff9936', 1), 'Collar': ('ffb511', 5), 'Vein': ('dbf042', 7),
    'Leaf': ('90ce27', 7), 'Shadeleaf': ('64a526', 7),
    'Oilskin': ('1e9154',7),
    'Jade': ('0d6547', 0), 'Emerald': ('1c875e', 0), 'Dark teal': ('083739', 0),
    'Mail': ('ffdf9f', 0), 'Parchment': ('ffecba', 0), 'Seal': ('cf2921', 1),
    'Dew': ('20e8ee', 6), 'Glint': ('ebfffc', 6),
    'Steel': ('7bcee4', 2), 'Bright steel': ('e8f9f9', 2), 'Groove': ('13839a', 2)
}
bones = {}
objects = []
light_faces = {}
groups = {}
scene = None

def start():
    global scene
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = 'Moss • Garden courier'
    scene.render.engine = 'CYCLES'
    scene.unit_settings.system = 'NONE'
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = 900
    scene.render.resolution_y = 1080
    bpy.context.preferences.filepaths.save_version = 0

def rgb(s):
    def lin(x):
        return ((x+.055)/1.055)**2.4 if x>.04045 else x/12.92
    return tuple(lin(int(s[i:i+2],16)/255) for i in (0,2,4)) + (1.,)

@lru_cache(None)
def material(name):
    colour, kind = swatches[name]
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = rgb(colour)
    mat.use_nodes = True
    tree = mat.node_tree
    p = tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = mat.diffuse_color
    p.inputs['Roughness'].default_value = (.72,.46,.28,.32,.56,.7,.18,.53,.78)[kind]
    p.inputs['Metallic'].default_value = .58 if kind == 2 else 0.
    if kind in (3,6):
        p.inputs['Emission Color'].default_value = mat.diffuse_color
        p.inputs['Emission Strength'].default_value = .61 if name in ('Eye','Twinkle') else .04 if kind==3 else .27
    if kind in (0,4,5):
        p.inputs['Sheen Weight'].default_value = .055
        n = tree.nodes.new('ShaderNodeTexNoise')
        n.location = (-560, -200)
        n.inputs['Scale'].default_value = 137
        n.inputs['Detail'].default_value = 1.5
        bump = tree.nodes.new('ShaderNodeBump')
        bump.location = (-260, -200)
        bump.inputs['Strength'].default_value = .22
        bump.inputs['Distance'].default_value = .0027
        tree.links.new(n.outputs['Fac'],bump.inputs['Height'])
        tree.links.new(bump.outputs['Normal'],p.inputs['Normal'])
    return mat

def blender(p):
    x,y,z = p
    return (x,z,y)

def world(p):
    x,z,y = p
    return (x,y,z)

def mix(a,b,r):
    return a*(1-r)+b*r

def signpow(v,k):
    return (-1 if v < 0 else 1)*abs(v)**k

def clamp(x):
    return max(0.,min(x,1.))

def circle(n):
    return (i*tau/n for i in range(n))

def bone(name, parent, pivot, tail):
    assert parent is None or parent in bones
    bones[name] = (parent,pivot,tail)

def collection(name):
    if name not in groups:
        c = bpy.data.collections.new(name)
        scene.collection.children.link(c)
        groups[name] = c
    return groups[name]

def put(name, mat, joint, verts, faces):
    """Commit one editable surface. Use Blender to orient and smooth its faces."""
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([blender(v) for v in verts],[],faces)
    mesh.update()
    b = bmesh.new()
    b.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(b,faces=list(b.faces))
    for f in b.faces:
        f.smooth = True
    b.to_mesh(mesh)
    b.free()
    mesh.update()
    mesh.materials.append(material(mat))
    obj = bpy.data.objects.new(name,mesh)
    objects.append(obj)
    if isinstance(joint,str):
        first,second,weights = joint,None,None
    else:
        first,second,weights = joint
    assert first in bones and (not second or second in bones)
    group = 'Kit' if first in ('Thorn','Shield','Parcel','Mantle','Fringe','Sling') else (
        'Cap & sprout' if first in ('Cap','LeafA','LeafB') else
        'Face & hood' if first in ('Head','EarL','EarR') else
        'Letters' if first == 'Pack' else
        'Wind scarf' if first.startswith('Tail') else 'Outfit')
    collection(group).objects.link(obj)
    one = obj.vertex_groups.new(name=first)
    if second:
        two = obj.vertex_groups.new(name=second)
        for i,v in enumerate(verts):
            w = clamp(weights(*v))
            one.add([i],1-w,'REPLACE')
            two.add([i],w,'REPLACE')
    else:
        one.add(list(range(len(verts))),1,'REPLACE')
    return obj

def simplify(name,rings,closed,rounded):
    """Reuse the detailed mesh's vertices, weights, normals and baked lighting.

    Preserve silhouette seams and the doubled edges of thin pieces. Dropping
    subpixel stitches avoids unstable hairlines on the small mobile canvas.
    """
    if name in ('Running stitch','Glove stitch','Rain channel','Back seam'):
        return []
    n=len(rings[0])
    count = max(4,round(n*.65))
    if name in ('Silk streamer','Envelope flap','Thorn lance'):
        count=n
    elif name in ('Poppy cap','Postmaster coat'):
        count=32
    elif name=='Fluted lining':
        count=n//2
    elif name in ('Firefly eye','Velvet face','Walnut hood'):
        count=round(n*.83)
    cols=[round(i*n/count) for i in range(count)]
    if name=='Dew mantle':
        cols=list(range(0,31,2))+list(range(31,62,2))
        rings=rings[:1]+rings[1:-2:2]+rings[-2:]
    elif closed and len(rings)>16 and name not in ('Honey brim','Scalloped hem'):
        rings=rings[:-1:2]+rings[-1:]
    elif rounded and len(rings)>=7 and name not in ('Firefly eye','Velvet face'):
        divisions=round((len(rings)-1)*.67)
        rings=[rings[round(i*(len(rings)-1)/divisions)] for i in range(divisions+1)]
    elif name in ('Map spiral','Envelope edge','Lime scallops','Cape binding'):
        rings=rings[:1]+rings[1:-2:2]+rings[-2:]
    triangles=[]
    for a,b in zip(rings,rings[1:]):
        for i,k in enumerate(cols):
            j=cols[i-1]
            f=tuple(dict.fromkeys((a[j],a[k],b[k],b[j])))
            if len(f)>2:
                triangles.append(f[:3])
            if len(f)==4:
                triangles.append((f[0],f[2],f[3]))
    return triangles

def loft(name,mat,joint,rows,closed=False,rounded=False):
    rows = [list(r) for r in rows]
    n = max(map(len,rows))
    faces,verts = [],[]
    if not closed:
        for end in (0,-1):
            if len(rows[end])>1:
                center = sum(map(V,rows[end]),V((0,0,0)))/n
                rows.insert(0 if end == 0 else len(rows),[center])
    rings=[]
    for row in rows:
        assert len(row) in (1,n)
        rings.append([len(verts)+k%len(row) for k in range(n)])
        verts.extend(row)
    if closed:
        rings.append(rings[0])
    for a,b in zip(rings,rings[1:]):
        for j in range(n):
            f = tuple(dict.fromkeys((a[j-1],a[j],b[j],b[j-1])))
            if len(f)>2:
                faces.append(f)
    obj=put(name,mat,joint,verts,faces)
    light_faces[obj.name]=simplify(name,rings,closed,rounded)
    return obj

def orb(name,mat,joint,p,r,n=12,h=7,angles=(0,0,0),power=1.,warp=None):
    M = Euler(angles,'XYZ').to_matrix()
    def vert(t,a):
        y = -cos(t)
        d = sin(t)
        v = V((signpow(d*sin(a),power)*r[0],signpow(y,power)*r[1],-signpow(d*cos(a),power)*r[2]))
        if warp:
            v = V(warp(*v))
        return M@v+V(p)
    return loft(name,mat,joint,[[vert(i*pi/h,a) for a in (circle(n) if i and i<h else [0])] for i in range(h+1)],rounded=True)

def turned(name,mat,joint,profile,n=16,warp=None):
    def vert(row,a):
        y,w,d,*center = row
        x = w*sin(a)
        z = -d*cos(a)
        if center:
            x+=center[0]
            z+=center[1]
        return warp(x,y,z,a) if warp else (x,y,z)
    return loft(name,mat,joint,[[vert(row,a) for a in (circle(n) if row[1] else [0])] for row in profile])

def tube(name,mat,joint,path,r,n=6,closed=False,flat=1.,up=None):
    """A swept elliptical section with a transported local frame."""
    ps = [V(v) for v in path]
    rows = []
    if isinstance(r,(float,int)):
        r = [r]*len(ps)
    prev = None
    for i,p in enumerate(ps):
        t = (ps[(i+1)%len(ps)] if closed or i<len(ps)-1 else p) - (ps[i-1] if closed or i else p)
        t.normalize()
        if up:
            u = V(up)
        elif prev is not None:
            u = prev
        else:
            u = V((0,1,0)) if abs(t.y)<.94 else V((0,0,1))
        u = (u-t*u.dot(t)).normalized()
        v = t.cross(u).normalized()
        prev = u
        rows.append([p+(u*(flat*cos(a))+v*sin(a))*r[i] for a in circle(n)] if r[i] else [p])
    return loft(name,mat,joint,rows,closed)

def bead(name,mat,joint,p,r):
    orb(name,mat,joint,p,(r,r,r),7,4)

def stitches(joint,curve,num,width=.0028,start=0,end=1,mat='Thread'):
    for j in range(num):
        a,b = [curve(mix(start,end,(j+v)/num)) for v in (.14,.78)]
        tube('Running stitch',mat,joint,[a,b],width,4)

def rig():
    arm = bpy.data.armatures.new('Courier skeleton')
    obj = bpy.data.objects.new('Moss',arm)
    collection('Character rig').objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode='EDIT')
    for name,(parent,p,tip) in bones.items():
        b = arm.edit_bones.new(name)
        b.head,b.tail = blender(p),blender(tip)
        if parent:
            b.parent = arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    arm.display_type = 'STICK'
    for o in objects:
        o.parent = obj
        mod = o.modifiers.new('Garden rig','ARMATURE')
        mod.object = obj
    return obj
