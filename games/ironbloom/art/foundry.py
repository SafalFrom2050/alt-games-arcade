"""Ironbloom atelier. Work in right / up / forward, convert to Blender on assembly.
Each loose metal plate, linkage, flower petal and inlay remains editable."""
from pathlib import Path
from math import pi, sin, cos, sqrt, copysign
import struct, json, random
import bpy, bmesh
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
from collections import defaultdict

HERE = Path(__file__).resolve().parent
OUT = HERE.parent/'game'
T = 2*pi
X,Y,Z = V((1,0,0)),V((0,1,0)),V((0,0,1))
def web(p): return V((p[0],p[2],-p[1]))
def blender(p): return V((p[0],-p[2],p[1]))
def expo(x,p): return copysign(abs(x)**p,x)
def rnd(a=-1,b=1): return random.uniform(a,b)
def pick(*a): return random.choice(a)
def add(a,b): return V(a)+V(b)
def init(name):
    global scene,materials,book,raw
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.name=name
    scene.render.fps=30
    scene.render.threads_mode='FIXED';scene.render.threads=2
    scene.frame_end=91
    scene.view_settings.view_transform='Standard'
    bpy.context.preferences.filepaths.save_version=0
    scene.world=bpy.data.worlds.new('Basin')
    scene.world.color=(.17,.22,.27)
    materials={};book={};raw=bytearray()
    random.seed(798)
def start(name,location=(0,0,0)):
    global rig,label,group,layout,parts
    label=name;layout=location
    group=bpy.data.collections.new(label)
    scene.collection.children.link(group)
    rig={};parts=defaultdict(list)
    joint('root')
def joint(name,at=(0,0,0),parent='root',motion=None):
    global active
    active=name
    if name in rig:return
    o=bpy.data.objects.new(label+' / '+name,None)
    group.objects.link(o)
    o.empty_display_size=.04
    p=V(at)
    d=p
    if name=='root':parent=None
    if parent:
        o.parent=rig[parent][0];d=p-rig[parent][1]
    o.location=blender(d)
    rig[name]=(o,p,parent,d)
    if motion:
        for f,rot,off in motion:
            o.rotation_euler=blender(rot)
            o.location=blender(d+V(off))
            o.keyframe_insert(data_path='rotation_euler',frame=f)
            o.keyframe_insert(data_path='location',frame=f)
        o.rotation_euler=(0,0,0);o.location=blender(d)
def color(c):
    if c not in materials:
        m=bpy.data.materials.new(c)
        rgb=bytes.fromhex(c[:6])
        typ=int(c[6:]) if len(c)>6 else 0
        m.diffuse_color=[*(v/255 for v in [int(255*(i/255)**2.2) for i in rgb]),1]
        m.metallic=.78 if typ==1 else .05
        m.roughness=.29 if typ==1 else .61
        node=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        for key,val in [('Base Color',m.diffuse_color),('Metallic',m.metallic),('Roughness',m.roughness)]:node.inputs[key].default_value=val
        if typ>=2:
            node.inputs['Emission Color'].default_value=m.diffuse_color
            node.inputs['Emission Strength'].default_value=1.5
        m['surface']=typ;materials[c]=m
    return materials[c]
def mesh(pts,faces,c,soft=True,detail=False):
    parts[active].append((pts,faces,c,soft,detail))
def skin(rows,c,soft=True,detail=False,caps=True):
    n=len(rows[0]);verts=[];faces=[]
    for i,r in enumerate(rows):
        if i:
            for k in range(n):
                a=(i-1)*n+k;b=(i-1)*n+(k+1)%n
                faces.append((a,b,b+n,a+n))
        verts.extend(r)
    if caps:faces.extend([tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))])
    mesh(verts,faces,c,soft,detail)
def basis(d,side=None):
    d=V(d).normalized()
    u=V(side) if side is not None else (X if abs(d.x)<.9 else Z)
    v=d.cross(u).normalized()
    return v.cross(d),v
def sweep(path,c,n=9,soft=True,p=1,side=None,detail=False,twist=0):
    rows=[]
    for i,pt in enumerate(path):
        a=V(pt[:3]);w=pt[3];h=pt[4] if len(pt)>4 else w
        u,v=basis(V(path[min(i+1,len(path)-1)][:3])-V(path[max(0,i-1)][:3]),side)
        rows.append([a+u*(w*expo(cos(T*j/n+twist),p))+v*(h*expo(sin(T*j/n+twist),p)) for j in range(n)])
    skin(rows,c,soft,detail)
def rod(a,b,r,c,n=9,detail=False,soft=True,edge=.12,p=1):
    a=V(a);b=V(b);d=b-a
    if isinstance(r,tuple):r1,r2=r
    else:r1=r2=r
    if edge:
        e=min(.25,edge*max(r1,r2)/max(.001,d.length))
        path=[(*a,r1*.84),(*(a+d*e),r1),(*(b-d*e),r2),(*b,r2*.84)]
    else:path=[(*a,r1),(*b,r2)]
    sweep(path,c,n,soft,p,detail=detail)
def bulb(a,size,c,n=12,m=7,p=1,axis=Y,side=None,soft=True,detail=False,tilt=0):
    a=V(a);u,v=basis(axis,side)
    w,h,l=size;rows=[]
    for i in range(m):
        b=(i/(m-1)-.5)*3.035
        s=cos(b)**p
        rows.append([a+V(axis).normalized()*(h*expo(sin(b),p))+u*(s*w*expo(cos(T*j/n+tilt),p))+v*(s*l*expo(sin(T*j/n+tilt),p)) for j in range(n)])
    skin(rows,c,soft,detail)
def ring(a,axis,r,t,c,n=20,m=6,detail=False,ratio=1):
    u,v=basis(axis);a=V(a);y=V(axis).normalized()
    rows=[]
    for i in range(n):
        e=u*cos(T*i/n)+v*(ratio*sin(T*i/n))
        rows.append([a+e*(r+t*cos(T*j/m))+y*(t*sin(T*j/m)) for j in range(m)])
    skin(rows+[rows[0]],c,True,detail,False)
def leaf(a,b,w,c,bend=(0,.05,0),side=None,detail=False):
    a=V(a);b=V(b);d=b-a
    u,v=basis(d,side);k=a+d*.47+V(bend)
    pts=[a,k+u*w,k-u*w,k+v*w*.34,b,k-v*w*.11]
    mesh(pts,[(0,1,3),(1,4,3),(4,2,3),(2,0,3),(0,5,1),(1,5,4),(4,5,2),(2,5,0)],c,False,detail)
def assemble():
    # Join islands by moving rigid link before sampling normals and occlusion.
    objects=[]
    for name,shapes in parts.items():
        if not shapes:continue
        parent,at,_,_=rig[name]
        geo=bpy.data.meshes.new(label+' / '+name)
        coords=[];faces=[];tags=[];slots={}
        for pts,fs,c,soft,detail in shapes:
            base=len(coords);coords.extend(blender(V(p)-at) for p in pts)
            if c not in slots:
                slots[c]=len(slots);geo.materials.append(color(c))
            for face in fs:
                faces.append(tuple(i+base for i in face));tags.append((slots[c],soft,detail))
        geo.from_pydata(coords,[],faces);geo.update()
        attr=geo.attributes.new('filigree','BOOLEAN','FACE')
        for f,(i,s,d) in zip(geo.polygons,tags):
            f.use_smooth=s;f.material_index=i;attr.data[f.index].value=d
        bm=bmesh.new();bm.from_mesh(geo)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        bm.to_mesh(geo);bm.free()
        o=bpy.data.objects.new('Plates / '+name,geo);group.objects.link(o);o.parent=parent
        o['joint']=name;objects.append(o)
    return objects
def export(ao=.45):
    objs=assemble()
    verts=[];polys=[]
    for o in objs:
        geo=o.data;i=len(verts);at=blender(rig[o['joint']][1])
        verts.extend(v.co+at for v in geo.vertices)
        polys.extend(tuple(i+k for k in f.vertices) for f in geo.loop_triangles)
    tree=BVHTree.FromPolygons(verts,polys,all_triangles=True)
    start=len(raw);indices=[[],[]];lut={}
    for ob in objs:
        name=ob['joint'];idx=list(rig).index(name);geo=ob.data
        at=blender(rig[name][1]);detail=geo.attributes['filigree'].data
        for tri in geo.loop_triangles:
            f=geo.polygons[tri.polygon_index];c=geo.materials[f.material_index].name
            out=indices[int(detail[f.index].value)]
            for j in tri.vertices:
                vert=geo.vertices[j]
                key=(idx,j,c,0 if f.use_smooth else f.index+1)
                if key not in lut:
                    lut[key]=len(lut)
                    p=vert.co;n=vert.normal if f.use_smooth else f.normal
                    u,v=basis(n);amb=0
                    for i in range(7):
                        t=i*2.4;d=(n*.78+u*cos(t)+v*sin(t)).normalized()
                        dist=tree.ray_cast(p+at+n*.012,d,ao)[3]
                        if dist is not None:amb+=1-dist/ao
                    raw.extend(struct.pack('<3h3b7B',*[round(x*768) for x in web(p)],*[round(x*126) for x in web(n)],*bytes.fromhex(c[:6]),int(c[6:] or 0),idx,round(255-amb*21),0))
                out.append(lut[key])
    assert len(lut)<65536,(label,len(lut))
    for ids in indices:raw.extend(struct.pack('<%dH'%len(ids),*ids))
    book[label]=dict(at=start,n=len(lut),low=len(indices[0]),full=sum(map(len,indices)),bones=[[k,list(rig).index(p) if p else -1,*[round(i,5) for i in d]] for k,(_,a,p,d) in rig.items()])
    rig['root'][0].location=blender(layout)
    print(label,len(lut),'verts',book[label]['full']//3,'triangles',flush=True)
def finish(name):
    meta=json.dumps(book,separators=(',',':')).encode()
    (OUT/(name+'.ib')).write_bytes(struct.pack('<I',len(meta))+meta+raw)
    scene.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/(name+'.blend')),compress=True)
