"""Abysslight Blender workshop. Right/up/forward coordinates, in metres.
Run make.py with Python 3.13 and bpy 5.2, or use Blender in background mode.
"""
import sys,struct,math,json,random,os
from math import pi,sin,cos,sqrt
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
os.environ["OMP_NUM_THREADS"]="2"
import bpy,bmesh
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.render.threads_mode="FIXED"
scene.render.threads=2
scene.frame_end=90
scene.world=bpy.data.worlds.new('Hadal')
scene.world.color=(.03,.07,.14)
scene.view_settings.view_transform='Standard'
TAU=2*pi
random.seed(7216)
R=random.uniform
def bl(p):return p[0],-p[2],p[1]
def at(p,x=0,y=0,z=0):return p[0]+x,p[1]+y,p[2]+z
def mix(a,b,k):return [x+(y-x)*k for x,y in zip(a,b)]
def smooth(rows,n=2):
    if n==1:return rows
    out=[]
    for i in range(len(rows)-1):
        A,B,C,D=rows[max(0,i-1)],rows[i],rows[i+1],rows[min(i+2,len(rows)-1)]
        for j in range(n):
            t=j/n
            out.append([b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)-a+d))) for a,b,c,d in zip(A,B,C,D)])
    return out+[rows[-1]]
# Material suffix is the in-game shader. A trailing + indicates a luminous filament.
ink='11243b';navy='173b55';steel='457891m';pearl='fff1ba';white='f6fafa';glow='6dfff8+';aqua='1bcec8';glass='147293g';gold='ffb330m';orange='ee5519';pink='ff699f+';ice='e4ffff+';lime='deff6a+';sun='ffca54+';red='ff4239+'
surfaces={};catalog={}
def asset(label,style=0):
    global current,mode,cells
    current=label;mode=style;cells={}
def mesh(v,f,col,bone=0):
    verts,faces,colors=cells.setdefault(bone,([],[],[]))
    start=len(verts)
    verts.extend(bl(p) for p in v)
    faces.extend(tuple(i+start for i in face) for face in f)
    colors.extend(col if isinstance(col,list) else [col]*len(f))
def skin(rings,col,b=0,closed=True):
    n=len(rings[0]);l=len(rings)
    f=[];c=[]
    def face(row,j,idx):
        f.append(idx);c.append(col(row,j) if callable(col) else col)
    for i in range(l-1):
        for j in range(n if closed else n-1):
            a=i*n+j;u=i*n+(j+1)%n
            face(i,j,(a,u,u+n,a+n))
    if closed:
        face(0,0,tuple(reversed(range(n))))
        face(l-2,0,tuple(range(n*(l-1),n*l)))
    mesh([p for r in rings for p in r],f,c,b)
def ball(p,size,c,n=10,b=0,k=None):
    k=k or max(4,n//2)
    if isinstance(size,(float,int)):size=(size,)*3
    x,y,z=size
    def ring(t):
        return [at(p,x*cos(a)*cos(t),y*sin(t),z*sin(a)*cos(t)) for a in (TAU*j/n for j in range(n))]
    skin([ring(pi*(i/k-.5)*.996) for i in range(k+1)],c,b)
def tube(pts,w,c,n=6,b=0,s=1):
    pts=smooth(pts,s)
    rings=[];prev=None
    for i,p in enumerate(pts):
        r=p[3] if len(p)>3 else w
        tangent=(V(pts[min(len(pts)-1,i+1)][:3])-V(pts[max(0,i-1)][:3])).normalized()
        if not prev:prev=V((1,0,0)) if abs(tangent.x)<.8 else V((0,1,0))
        y=tangent.cross(prev).normalized()
        prev=y.cross(tangent)
        rings.append([V(p[:3])+r*(prev*cos(TAU*j/n)+y*sin(TAU*j/n)) for j in range(n)])
    skin(rings,c,b)
def hoop(p,r,w,c,n=20,b=0,axis='z',sy=1):
    pts=[]
    for i in range(n+1):
        x,y=cos(i*TAU/n)*r,sin(i*TAU/n)*r*sy
        pts.append(at(p,x,y,0) if axis=='z' else at(p,x,0,y) if axis=='y' else at(p,0,x,y))
    tube(pts,w,c,6,b)
def hull(rows,c,n=16,b=0,sub=2):
    # z, centre y, radii x/y, optional x
    rings=[]
    for p in smooth(rows,sub):
        z,y,w,h=p[:4]
        rings.append([((p[4] if len(p)>4 else 0)+w*cos(j*TAU/n),y+h*sin(j*TAU/n),z) for j in range(n)])
    skin(rings,c,b)
def blade(rows,c,b=0,s=2):
    # transverse fluted airfoil, root to tip
    skin([[(x,y+h*cos(j*TAU/8),z+w*sin(j*TAU/8)) for j in range(8)] for x,y,z,w,h in smooth(rows,s)],c,b)
def finish(keys=None):
    index=len(catalog)
    origin=(index%6*45,-(index//6)*52,0)
    root=bpy.data.objects.new(current,None)
    scene.collection.objects.link(root)
    root.location=origin
    catalog[current]=[mode,[]]
    for bone,(vs,fs,cs) in cells.items():
        name=current+('.%02i'%bone)
        data=bpy.data.meshes.new(name)
        data.from_pydata(vs,[],fs)
        data.update()
        ml=list(dict.fromkeys(cs))
        for col in ml:
            if col not in surfaces:
                mat=bpy.data.materials.new(col)
                mat.diffuse_color=tuple((int(col[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
                mat.metallic=.67 if col.endswith('m') else .12
                mat.roughness=.21 if len(col)>6 else .46
                surfaces[col]=mat
            data.materials.append(surfaces[col])
        lookup={c:j for j,c in enumerate(ml)}
        data.polygons.foreach_set("material_index",np.array([lookup[c] for c in cs],dtype=np.int32))
        bm=bmesh.new();bm.from_mesh(data)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bmesh.ops.triangulate(bm,faces=list(bm.faces),quad_method='BEAUTY')
        bm.to_mesh(data);bm.free();data.update()
        for poly in data.polygons:poly.use_smooth=True
        ob=bpy.data.objects.new(name,data)
        scene.collection.objects.link(ob);ob.parent=root
        ob['channel']=bone;ob['motion']=mode
        catalog[current][1].append(ob)
        if keys and bone in keys:
            axis,angle=keys[bone]
            for t,a in [(1,0),(23,1),(46,0),(68,-1),(91,0)]:
                ob.rotation_euler[axis]=angle*a
                ob.keyframe_insert('rotation_euler',frame=t)
    scene.frame_set(1)
def export():
    """Emit indexed mesh library with smooth split-colour normals and ray sampled occlusion."""
    out=bytearray()
    header={}
    for label,(mode,group) in catalog.items():
        vert=[];idx=[];radius=0
        for ob in group:
            data=ob.data
            verts=data.vertices
            lookup={};ao={}
            full=len(verts)>1700
            tree=BVHTree.FromPolygons([v.co for v in verts],[tuple(p.vertices) for p in data.polygons],all_triangles=True) if full else None
            for poly in data.polygons:
                mat=data.materials[poly.material_index].name
                color=[int(mat[i:i+2],16) for i in (0,2,4)]
                sh={'+':1,'m':2,'g':3,'s':4,'e':5}.get(mat[-1],0)
                for i in poly.vertices:
                    key=(i,poly.material_index)
                    if key not in lookup:
                        v=verts[i];x,y,z=v.co
                        n=v.normal
                        radius=max(radius,v.co.length)
                        if i not in ao:
                            a=1
                            if tree and n.length>.5:
                                u=n.orthogonal().normalized()
                                w=n.cross(u)
                                for d in [n,n+u,n-u,n+w,n-w]:
                                    hit=tree.ray_cast(v.co+n*.006,d,1.45)
                                    if hit[0] is not None:a-=.105*(1-min(1,hit[3]/1.45))
                            ao[i]=a
                        lookup[key]=len(vert)
                        vert.append(struct.pack('<fffbbbBBBBB',x,z,-y,round(126*n.x),round(126*n.z),round(-126*n.y),ob['channel'],*[round(ch*(1 if sh in (1,5) else ao[i])) for ch in color],sh))
                    idx.append(lookup[key])
        offset=len(out);out+=b''.join(vert)
        out+=struct.pack('<%dH'%len(idx),*idx)
        out+=bytes((-len(out))%4)
        header[label]=[mode,offset,len(vert),len(idx),round(radius,3)]
        print(label,len(vert),len(idx)//3,flush=True)
    (here/'reef.bin').write_bytes(out)
    (here/'reef.json').write_text(json.dumps(header,indent=1))
    bpy.ops.wm.save_as_mainfile(filepath=str(here/'Abysslight.blend'),compress=True)
    print('Library',len(out),'bytes')
