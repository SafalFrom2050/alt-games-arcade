"""Orbit Blitz asset workshop. Axes in design space are right, up, toward camera."""
from math import *
import bpy
from mathutils import Vector,Matrix
from pathlib import Path
import bmesh,struct,json
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.threads_mode='FIXED';scene.render.threads=2
scene.frame_end=31
bpy.context.preferences.filepaths.save_version=0
scene.view_settings.view_transform='Standard'
V=Vector
def blender(p): return (p[0],-p[2],p[1])
def design(p): return (p[0],p[2],-p[1])
def sp(t,p):return copysign(abs(t)**p,t)
store={};mats={}
def model(label,rig=None,offset=(0,0,0)):
 global data,unit,joints,group,owner
 group=bpy.data.collections.new(label)
 scene.collection.children.link(group)
 data=store[label]={'rig':rig or [['root',-1,0,0,0]],'pieces':[]}
 unit=bpy.data.objects.new(label,None);group.objects.link(unit);unit.location=blender(offset)
 unit.empty_display_size=.02
 joints=[]
 for key,parent,x,y,z in data['rig']:
  o=bpy.data.objects.new(label+'.'+key,None);group.objects.link(o)
  o.empty_display_type='SPHERE';o.empty_display_size=.024
  o.parent=joints[parent] if parent>=0 else unit
  o.location=blender(V((x,y,z))-V(data['rig'][parent][2:]) if parent>=0 else (x,y,z))
  joints.append(o)
 joint(0)
def joint(i):
 global owner
 owner=i
def colour(key):
 name=key.lstrip('!*~')
 return bytes.fromhex({'kit':'18ecff','trim':'1676e9','accent':'ffff52','glow':'73ffff'}.get(name,name)), (7 if key.startswith('~') else 1 if key.startswith('!') else 2 if key.startswith('*') else {'kit':3,'trim':4,'accent':5,'glow':6}.get(name,0))
def mesh(key,vs,fs):
 m=bpy.data.meshes.new(group.name+' '+key)
 pos=V(data['rig'][owner][2:])
 m.from_pydata([blender(V(p)-pos) for p in vs],[],fs)
 bm=bmesh.new();bm.from_mesh(m);bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=0.00004)
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(m);bm.free()
 m.update()
 for poly in m.polygons:poly.use_smooth=True
 if key not in mats:
  mat=bpy.data.materials.new(key)
  mat.diffuse_color=[(c/255)**2.2 for c in colour(key)[0]]+[1]
  mat.roughness=.28 if key.startswith('*') else .52
  mats[key]=mat
 m.materials.append(mats[key])
 ob=bpy.data.objects.new(group.name+' '+key,m);group.objects.link(ob)
 ob.parent=joints[owner]
 data['pieces'].append((m,owner,key))
def rings(key,rows,n,closed=False):
 f=[];v=[p for row in rows for p in row];h=len(rows)
 for j in range(h if closed else h-1):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n;c=((j+1)%h)*n
   f.append((a,b,c+(i+1)%n,c+i))
 if not closed:f.extend([list(reversed(range(n))),list(range(n*(h-1),n*h))])
 mesh(key,v,f)
def bulb(key,c,r,n=12,k=8,rot=(0,0,0),p=1):
 R=Matrix.Rotation(rot[2],3,'Z')@Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[0],3,'X')
 vs=[]
 for j in range(k+1):
  a=pi*(j/k-.5);u=sp(cos(a),p)
  vs.append([V(c)+R@V((r[0]*u*sp(cos(b),p),r[1]*sp(sin(a),p),r[2]*u*sp(sin(b),p))) for b in [i*tau/n for i in range(n)]])
 rings(key,vs,n)
def loft(key,rows,n=12,p=1):
 # (x,y,z,side,depth)
 rings(key,[[(x+w*sp(cos(b*tau/n),p),y,z+d*sp(sin(b*tau/n),p)) for b in range(n)] for x,y,z,w,d in rows],n)
def rope(key,pts,r,n=8,loop=False):
 pp=[V(q) for q in pts];rows=[];normal=None
 for j,P in enumerate(pp):
  d=(pp[(j+1)%len(pp) if loop else min(j+1,len(pp)-1)]-pp[j-1 if loop else max(0,j-1)]).normalized()
  if normal is None:normal=d.orthogonal().normalized()
  t=d.cross(normal).normalized();normal=t.cross(d).normalized()
  w=r[j] if isinstance(r,list) else r
  rows.append([P+w*(normal*cos(a*tau/n)+t*sin(a*tau/n)) for a in range(n)])
 rings(key,rows,n,loop)
def ring(key,c,rx,ry,r,n=20,axis='z',k=6):
 pts=[]
 for i in range(n):
  x=rx*cos(tau*i/n);y=ry*sin(tau*i/n)
  pts.append(V(c)+V((x,y,0) if axis=='z' else (x,0,y) if axis=='y' else (0,y,x)))
 rope(key,pts,r,k,True)
def animate(keys):
 for i,axis,values in keys:
  o=joints[i]
  for f,val in enumerate(values):
   o.rotation_euler[axis]=val
   o.keyframe_insert('rotation_euler',index=axis,frame=1+30*f/(len(values)-1))
 scene.frame_set(1)
def export():
 # Export evaluated normals, indexed triangles, material slots and bone bindings.
 header={};payload=bytearray()
 for name,obj in store.items():
  verts=bytearray();ix=[];count=0
  for m,j,key in obj['pieces']:
   rgb,style=colour(key)
   m.calc_loop_triangles()
   for tri in m.loop_triangles:ix.extend([v+count for v in tri.vertices])
   for v in m.vertices:
    pos=design(v.co);normal=design(v.normal)
    verts.extend(struct.pack('<3h3b3B2Bxx',*[round(x*1024) for x in pos],*[round(x*126) for x in normal],*rgb,style,j))
   count+=len(m.vertices)
  assert count<65536
  header[name]=[len(payload),count,len(ix),obj['rig']]
  payload+=verts+struct.pack('<%dH'%len(ix),*ix)
  while len(payload)%4:payload.append(0)
  print(name,count,len(ix)//3)
 meta=json.dumps(header,separators=(',',':')).encode()
 (root.parent/'game/orbit.bin').write_bytes(struct.pack('<I',len(meta))+meta+payload)
 bpy.ops.wm.save_as_mainfile(filepath=str(root/'League.blend'),compress=True)
