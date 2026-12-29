"""Blender workshop for the Stormback figures, rigs and architectural kits.
Model coordinates are right, up, forward. Blender displays these as X, Z, -Y.
"""
from pathlib import Path
from math import sin, cos, pi, sqrt, copysign
import sys, json, base64, struct
import bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE=Path(__file__).resolve().parent
OUT=HERE.parent/'game'
V=Vector
def xyz(p):return (p[0],-p[2],p[1])
def web(p):return (p[0],p[2],-p[1])
def interp(a,b,t):return a+(b-a)*t
def sp(v,p):return copysign(abs(v)**p,v)
def spline(rows,n):
    if n==1:return rows
    q=[]
    for j in range(len(rows)-1):
        a,b,c,d=rows[max(0,j-1)],rows[j],rows[j+1],rows[min(len(rows)-1,j+2)]
        for k in range(n):
            t=k/n
            q.append([.5*(2*w+(-v+x)*t+(2*v-5*w+4*x-y)*t*t+(-v+3*w-3*x+y)*t*t*t) for v,w,x,y in zip(a,b,c,d)])
    return q+[rows[-1]]
def project(name):
    global scene,pack,rig,parts,shades,bone,group
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.name=name;scene.render.fps=30;scene.frame_end=61
    bpy.context.preferences.filepaths.save_version=0
    scene.view_settings.view_transform='Standard'
    pack={};shades={}
    scene.world=bpy.data.worlds.new('Midnight')
    scene.world.color=(.08,.13,.22)
def begin(name):
    global rig,parts,bone,group
    group=bpy.data.collections.new(name)
    scene.collection.children.link(group)
    rig={};parts=[]
    pack[name]=(rig,parts)
    joint('root')
def joint(key,origin=(0,0,0),parent=None,clip=None):
    global bone
    bone=key
    if key in rig:return
    o=bpy.data.objects.new(key,None);group.objects.link(o)
    o.empty_display_size=.02
    if parent:
        o.parent=rig[parent][0]
        o.location=xyz(V(origin)-V(rig[parent][1]))
    else:o.location=xyz(origin)
    rig[key]=(o,origin,parent)
    if clip:
        for frame,rot,off,size in clip:
            o.location=xyz(V(origin)-V(rig[parent][1])+V(off))
            o.rotation_euler=xyz(rot)
            o.scale=(size[0],size[2],size[1])
            for prop in ('rotation_euler','location','scale'):o.keyframe_insert(data_path=prop,frame=frame)
def key(f=1,r=(0,0,0),d=(0,0,0),s=(1,1,1)):return f,r,d,s
def mat(name,color,kind=0):
    m=bpy.data.materials.new(name)
    col=[int(color[j:j+2],16)/255 for j in (0,2,4)]
    m.diffuse_color=[*(c**2.2 for c in col),1]
    m.metallic=.67 if kind==1 else .03
    m.roughness=.27 if kind in (1,3) else .62
    principled=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    inputs=principled.inputs
    inputs['Base Color'].default_value=m.diffuse_color
    inputs['Metallic'].default_value=m.metallic
    inputs['Roughness'].default_value=m.roughness
    if kind in (2,6):
        inputs['Emission Color'].default_value=m.diffuse_color
        inputs['Emission Strength'].default_value=1.24 if kind==2 else .58
    m['surface']=kind
    shades[name]=m
def mesh(label,pts,faces,color,smooth=True,detail=False):
    geo=bpy.data.meshes.new(label)
    origin=V(rig[bone][1])
    geo.from_pydata([xyz(V(v)-origin) for v in pts],[],faces)
    geo.update()
    bm=bmesh.new();bm.from_mesh(geo)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(geo);bm.free()
    if smooth:
        for poly in geo.polygons:poly.use_smooth=True
    ob=bpy.data.objects.new(label,geo);group.objects.link(ob);ob.parent=rig[bone][0]
    ob['joint']=bone;ob['detail']=detail;geo.materials.append(shades[color])
    parts.append(ob)
    return ob
def shell(label,rows,color,smooth=True,detail=False,close=True):
    n=len(rows[0]);pts=[];faces=[]
    for k,r in enumerate(rows):
        if k:
            for j in range(n):
                a=(k-1)*n+j;b=(k-1)*n+(j+1)%n
                faces.append((a,b,b+n,a+n))
        pts.extend(r)
    if close:
        faces.extend([tuple(range(n-1,-1,-1)),tuple(range(len(pts)-n,len(pts)))])
    return mesh(label,pts,faces,color,smooth,detail)
def loft(name,shapes,c,axis='z',n=16,steps=2,p=.89,detail=False,twist=0):
    rows=[]
    for k,(x,y,z,w,h) in enumerate(spline(shapes,steps)):
        ring=[]
        for j in range(n):
            a=2*pi*j/n+twist
            u=sp(cos(a),p)*max(.0001,w);v=sp(sin(a),p)*max(.0001,h)
            ring.append((x+u,y+v,z) if axis=='z' else (x+u,y,z+v) if axis=='y' else (x,y+v,z+u))
        rows.append(ring)
    return shell(name,rows,c,True,detail)
def orb(name,pos,rad,col,n=12,k=7,detail=False,rot=None):
    x,y,z=pos;a,b,d=rad
    rows=[]
    for j in range(k+1):
        t=(j/k-.5)*(pi-.02);r=cos(t)
        points=[]
        for i in range(n):
            u=i*pi*2/n
            q=V((r*a*sin(u),b*sin(t),d*r*cos(u)))
            if rot:q=rot@q
            points.append(q+V(pos))
        rows.append(points)
    return shell(name,rows,col,True,detail)
def cord(name,points,c,n=7,steps=2,flat=1,normal=(0,1,0),detail=False,smooth=True):
    nodes=spline(points,steps);rows=[]
    ln=V(normal)
    for i,r in enumerate(nodes):
        center=V(r[:3]);w=max(.0002,r[3])
        t=(V(nodes[min(len(nodes)-1,i+1)][:3])-V(nodes[max(0,i-1)][:3])).normalized()
        if abs(ln.dot(t))>.998:ln=V((1,0,0)) if abs(t.x)<.8 else V((0,0,1))
        u=t.cross(ln).normalized();ln=u.cross(t).normalized()
        rows.append([center+u*(w*cos(j*pi*2/n))+ln*(flat*w*sin(j*pi*2/n)) for j in range(n)])
    return shell(name,rows,c,smooth,detail)
def torus(name,pos,r,w,c,axis='z',n=18,k=6,detail=False):
    def ring(a):
        x,y,z=pos;u=r*cos(a);v=r*sin(a)
        return (x+u,y+v,z,w) if axis=='z' else (x+u,y,z+v,w) if axis=='y' else (x,y+v,z+u,w)
    cord(name,[ring(j*pi*2/n) for j in range(n+1)],c,k,1,detail=detail)
def wedge(name,l,r,t,c,depth=.1,detail=False):
    p=[V(x) for x in (l,r,t)]
    side=(p[1]-p[0]).cross(p[2]-p[0]).normalized()*depth
    mesh(name,p+[sum(p,V())/3+side,sum(p,V())/3-side],[(i,(i+1)%3,k) for i in range(3) for k in (3,4)],c,False,detail)
def finish(name,reach=.6):
    scene.frame_set(1)
    for frame,label in [(1,'Rest'),(16,'Anticipation'),(31,'Contact'),(46,'Follow through'),(61,'Recover')]:
        scene.timeline_markers.new(label,frame=frame)
    encoded={}
    for model,(joints,objects) in pack.items():
        print('Packing',model,len(objects),flush=True)
        names=list(joints)
        blocks=[];verts=[];tri=[]
        for ob in objects:
            m=ob.data;m.calc_loop_triangles()
            pivot=V(xyz(joints[ob['joint']][1]))
            first=len(verts)
            verts.extend([v.co+pivot for v in m.vertices])
            faces=[tuple(first+i for i in face.vertices) for face in m.loop_triangles]
            blocks.append((ob,faces,first));tri.extend(faces)
        assert len(verts)<65535,(model,len(verts))
        light=BVHTree.FromPolygons(verts,tri,all_triangles=True)
        rays=[]
        for j in range(9):
            h=sqrt((j+.5)/9);r=sqrt(1-h*h)
            rays.append(V((r*cos(j*2.4),r*sin(j*2.4),h)))
        blob=bytearray();main=[];extra=[]
        unit=max(max(abs(x) for x in v) for v in verts)/32750
        packed=[tuple(round(x/unit) for x in web(v)) for v in verts]
        for ob,faces,first in blocks:
            col=ob.data.materials[0];kind=col['surface']
            rgb=tuple(round(x**(1/2.2)*255) for x in col.diffuse_color[:3])
            idx=names.index(ob['joint'])
            for i,v in enumerate(ob.data.vertices):
                p=verts[first+i];n=v.normal.normalized();occlusion=0
                if n.length>.1 and kind!=2:
                    rot=V((0,0,1)).rotation_difference(n)
                    for ray in rays:
                        hit=light.ray_cast(p+n*(reach*.006),rot@ray,reach)[3]
                        if hit is not None:occlusion+=1-hit/reach
                blob.extend(struct.pack('<hhhbbbBBBBBBB',*[round(x/unit) for x in web(p)],*[round(x*127) for x in web(n)],round(255-occlusion*18),*rgb,kind,idx,0))
            dest=extra if ob['detail'] else main
            for a,b,c in faces:
                if packed[a]!=packed[b] and packed[b]!=packed[c] and packed[c]!=packed[a]:
                    dest.extend((a,b,c))
        blob.extend(struct.pack('<%dH'%(len(main)+len(extra)),*(main+extra)))
        skeleton=[]
        for label,(o,pivot,parent) in joints.items():
            clip=[]
            if o.animation_data:
                for fr in range(1,62,3):
                    scene.frame_set(fr)
                    offset=V(web(o.location))-V(pivot)+V(joints[parent][1])
                    clip.append([round(x,5) for x in (*web(o.rotation_euler),*offset,o.scale.x,o.scale.z,o.scale.y)])
            skeleton.append([label,names.index(parent) if parent else -1,*pivot,clip])
        encoded[model]=[unit,len(verts),len(main),len(main)+len(extra),skeleton,base64.b64encode(blob).decode()]
        scene.frame_set(1)
        print(model,len(verts),'vertices',len(main)//3,'/',len(tri),'triangles',flush=True)
    # Arrange separate props for easy inspection without baking this placement.
    for j,(joints,objects) in enumerate(pack.values()):
        joints['root'][0].location.x=(j%4)*reach*44
        joints['root'][0].location.y=(j//4)*reach*44
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/(name+'.blend')),compress=True)
    (OUT/(name+'.js')).write_text('// Blender 5.2.6 • positions, smooth normals, ambient occlusion, materials, LOD and rig clips\nexport default '+json.dumps(encoded,separators=(',',':')),encoding='utf8')
