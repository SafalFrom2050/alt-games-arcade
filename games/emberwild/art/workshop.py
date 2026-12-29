"""Emberwild • miniature workshop. Run in Blender's bpy, Python 3.13.
Right handed, Y up, characters look toward +Z. Rigid skin pieces carry
animation pivots and a short looping preview take in the Blender master.
"""
import sys,json,math,random,struct
from pathlib import Path
from math import sin,cos,pi,sqrt,tau
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
import bpy,bmesh
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.threads_mode='FIXED'
sc.render.threads=2
sc.render.fps=24
sc.frame_end=49
sc.view_settings.view_transform='Standard'
bpy.context.preferences.filepaths.save_version=0
random.seed(42)
R=random.random
def xyz(p):return p[0],-p[2],p[1]
def web(p):return p[0],p[2],-p[1]
mats={};library={};cur=None; meta={}; blob=bytearray()
def material(c):
    if c not in mats:
        m=bpy.data.materials.new(c)
        m.diffuse_color=(*(x**2.2 for x in [v/255 for v in bytes.fromhex(c[:6])]),1)
        m.roughness=.26 if c.endswith('m') else .78
        m.metallic=.55 if c.endswith('m') else 0
        mats[c]=m
    return mats[c]
def flush():
    if not cur:return
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([xyz(v-pivot) for v in vertices],[],[f for f,c,s in faces])
    mesh.validate()
    slot={}
    for p,(_,c,s) in zip(mesh.polygons,faces):
        if c not in slot:
            slot[c]=len(slot)
            mesh.materials.append(material(c))
        p.material_index=slot[c]
        p.use_smooth=s
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.00002)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(mesh);bm.free()
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    col.objects.link(ob)
    ob.parent=rig;ob.location=xyz(pivot)
    if motion:
        for i in range(9):
            ob.rotation_euler=xyz([motion[j]*sin(i*pi/4) for j in range(3)])
            ob.keyframe_insert('rotation_euler',frame=1+6*i)
    mesh.calc_loop_triangles()
    ao={}
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],[t.vertices[:] for t in mesh.loop_triangles],all_triangles=True)
    ray=[V((cos(i*2.4)*sqrt(1-h*h),sin(i*2.4)*sqrt(1-h*h),h)) for i in range(12) for h in [i/6-.92]]
    palette={}
    if name in ('muzzle','sedge','frond1','frond-1','tail','face','windcap','crown','rose'):
        for p in mesh.polygons:
            c=mesh.materials[p.material_index].name
            if p.use_smooth and len(c)==6:
                for i in p.vertices:palette.setdefault(i,set()).add(c)
    offset=len(blob);idx={};indices=[]
    for t in mesh.loop_triangles:
        c=mesh.materials[t.material_index].name
        subject=col.name.startswith(('Sedge','Nim','Warm hands'))
        flags={'m':1,'e':2,'w':3,'f':4,'q':9}.get(c[6:] if subject else c[-1],8 if subject else 0)
        rgb=bytes.fromhex(c[:6])
        for i in t.vertices:
            v=mesh.vertices[i]
            n=v.normal if t.use_smooth else t.normal
            k=(i,c,tuple(round(a*120) for a in n))
            if k not in idx:
                idx[k]=len(idx)
                if i not in ao:
                    pos=v.co+v.normal*.006
                    occ=sum(1-d/.53 for a in ray if a.dot(v.normal)>.1 for d in [tree.ray_cast(pos,a,.53)[3]] if d!=None)
                    ao[i]=max(.53,1-occ*.092)
                dye=rgb
                if i in palette and len(c)==6 and not (name=='sedge' and c in ('13565a','5d3530')):
                    dye=[int(sum(x)/len(x)) for x in zip(*(bytes.fromhex(y) for y in sorted(palette[i])))]
                blob.extend(struct.pack('<3h3b5B',*(int(x*1800) for x in web(v.co)),*(round(x*126) for x in web(n)),*dye,flags,int(255*(1 if flags==9 else .52+.48*ao[i] if subject else ao[i]))))
            indices.append(idx[k])
    blob.extend(struct.pack('<%dH'%len(indices),*indices))
    meta[name]=[offset,len(idx),len(indices),list(pivot),motion]
def part(key,p=(0,0,0),anim=None,group=None):
    global name,cur,pivot,vertices,faces,motion,rig,col
    flush()
    if group or not cur:
        col=bpy.data.collections.new(group or key)
        sc.collection.children.link(col)
        rig=bpy.data.objects.new('Stage '+col.name,None)
        col.objects.link(rig)
        rig.location=(len(library)%6*9,len(library)//6*10,0)
        library[key]=col
    name=key;cur=True;pivot=V(p);vertices=[];faces=[];motion=anim
def finish():
    flush()
    sc.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'Emberwild.blend'),compress=True)
    raw=json.dumps(meta,separators=(',',':')).encode()
    (root/'garden.bin').write_bytes(struct.pack('<I',len(raw))+raw+blob)
    print('Blender',bpy.app.version_string,len(meta),'pieces',sum(s[2] for s in meta.values())//3,'triangles',len(blob),'bytes')
def rings(rows,c,smooth=True,closed=False):
    n=len(rows[0]);a=len(vertices)
    for row in rows:vertices.extend([V(v) for v in row])
    last=len(rows)-1
    if not closed:faces.append((list(range(a,a+n)),c if type(c)==str else c[0],smooth))
    for j in range(last+int(closed)):
        col=c if type(c)==str else c[min(j,len(c)-1)]
        for i in range(n):
            b=a+n*j;d=a+n*((j+1)%len(rows));k=(i+1)%n
            faces.append(([b+i,b+k,d+k,d+i],col,smooth))
    if not closed:faces.append((list(range(a+last*n,a+(last+1)*n)),c if type(c)==str else c[-1],smooth))
def angles(n):return [tau*i/n for i in range(n)]
def lathe(p,rows,c,n=10,s=True,twist=0,rough=0):
    q=[1+rough*(R()-.5) for a in angles(n)]
    rings([[(p[0]+(v[3] if len(v)>3 else 0)+sin(a+twist*j)*v[1]*q[i],p[1]+v[0],p[2]+(v[4] if len(v)>4 else 0)+cos(a+twist*j)*(v[2] if len(v)>2 else v[1])*q[i]) for i,a in enumerate(angles(n))] for j,v in enumerate(rows)],c,s)
def ball(p,r,c,n=10,s=True,rough=0):
    if isinstance(r,(float,int)):r=(r,r,r)
    k=max(3,n//2)
    lathe(p,[(r[1]*sin(t),r[0]*cos(t),r[2]*cos(t)) for t in [(j/k-.5)*pi for j in range(k+1)]],c,n,s,rough=rough)
def tube(rows,c,n=7,s=True,side=None):
    grid=[]
    for j,v in enumerate(rows):
        t=(V(rows[min(j+1,len(rows)-1)][:3])-V(rows[max(0,j-1)][:3])).normalized()
        u=t.cross(V((0,0,1)) if abs(t.z)<.92 else V((1,0,0))).normalized() if side==None else V(side)
        w=t.cross(u).normalized()
        u=w.cross(t)
        grid.append([V(v[:3])+u*cos(a)*v[3]+w*sin(a)*(v[4] if len(v)>4 else v[3]) for a in angles(n)])
        side=u
    rings(grid,c,s)
def stick(a,b,r,c,n=7,r2=None):
    tube([(*a,r),(*b,r2 if r2!=None else r)],c,n)
def hoop(p,r,t,c,flat=True,n=18,k=5):
    rings([[V(p)+V((sin(a)*(r+t*cos(b)),t*sin(b),cos(a)*(r+t*cos(b))) if flat else (sin(a)*(r+t*cos(b)),cos(a)*(r+t*cos(b)),t*sin(b))) for b in angles(k)] for a in angles(n)],c,True,True)
def petal(p,v,width,c,bend=(0,.2,0),side=None,n=5):
    a=V(p);d=V(v);b=V(bend)
    tube([(*(a+d*t+b*sin(t*pi)),max(.002,width*w),max(.002,width*w*.27)) for t,w in [(0,.08),(.36,.83),(.64,1),(.84,.62),(1,.015)]],c,n,True,side)
def flower(p,r,c,eye='ffdf64e',n=6):
    for a in angles(n):petal(p,(r*sin(a),r*.36,r*cos(a)),r*.37,c,(0,-r*.1,0),(cos(a),0,-sin(a)),4)
    ball(V(p)+V((0,r*.15,0)),(r*.33,r*.31,r*.33),eye,7)
ink='192039';coal='382539';gold='f5ad42m';light='fff3b1e';white='fff3d1';red='e74826';toast='ff8329';mint='48deb0';teal='11767d';pink='ff606c';navy='304278';plum='58265f';bark='74433a';stone='889397'
