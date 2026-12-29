"""Voltbreak | Blender 5.2 workshop and indexed mesh packer.
Working coordinates X right, Y vertical, Z travel. A named empty is a pivot.
Each drawn part shares a single instance batch across the city."""
import bpy,bmesh,base64,struct,json,os
from pathlib import Path
from math import sin,cos,pi,copysign,radians
from mathutils import Vector as V
HERE=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.render.fps=30
scene.render.threads_mode='FIXED'
scene.render.threads=2
scene.frame_end=25
scene.world=bpy.data.worlds.new('Stratosphere')
scene.world.color=(.13,.22,.35)
scene.view_settings.view_transform='Standard'
parts={};colors={};bones={};mats={}
def xyz(p): return p[0],-p[2],p[1]
def screen(p): return p[0],p[2],-p[1]
def paint(key,col,style=0):
    m=bpy.data.materials.new(key)
    c=bytes.fromhex(col)
    m.diffuse_color=[*((v/255)**2.2 for v in c),1]
    m.roughness=.24 if style in (1,3) else .65
    m.metallic=.6 if style in (1,3) else .02
    m['ink']=list(c)+[style]
    mats[key]=m
    shader=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value=m.diffuse_color
    shader.inputs['Metallic'].default_value=m.metallic
    shader.inputs['Roughness'].default_value=m.roughness
    if style==2:
        shader.inputs['Emission Color'].default_value=m.diffuse_color
        shader.inputs['Emission Strength'].default_value=1.4
for name,col,kind in [
 ('ink','191934',0),('sole','383056',0),('web','171b33',1),('metal','668ba9',1),('pearl','f9fbff',1),
 ('white','fff6dd',0),('flame','fa3820',4),('leather','b31832',0),('hot','ff9024',0),('lime','d7ff28',2),
 ('pool','0affed',2),('lamp','ffffc0',2),('iris','ff3068',2),('blue','1a99d1',1),('shade','304273',0),
 ('visor','14285b',3),('foil','13cecf',1),('cell','155684',5),('glass','1c789a',6),
 ('tile','c4d4df',0),('district','ff563e',7),('sign','ff7755',8),('deck','423863',9),
 ('bark','543550',0),('leaf','0d947c',0),('tip','7dd951',0),('pink','fc76b5',0),('skin','a14e31',0),
 ('runner','ffda42',0),('beam','243956',0),('carbon','373361',10),('stripe','ff6a37',11)]:
    paint(name,col,kind)
def part(name,origin=(0,0,0),parent=None,action=None):
    global current
    current=bpy.data.objects.new(name,None)
    scene.collection.objects.link(current)
    current.empty_display_size=.04
    if parent:current.parent=bones[parent]
    current.location=xyz(origin)
    parts[name]=[]
    bones[name]=current
    current['base']=list(origin)
    if action:
        for i,rotation in enumerate(action):
            current.rotation_euler=xyz([radians(u) for u in rotation])
            current.keyframe_insert(data_path='rotation_euler',frame=1+i*24//(len(action)-1))
def mesh(label,verts,faces,mat,smooth=False):
    geo=bpy.data.meshes.new(label)
    geo.from_pydata([xyz(v) for v in verts],[],faces)
    geo.update()
    bm=bmesh.new();bm.from_mesh(geo)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(geo);bm.free()
    geo.materials.append(mats[mat])
    if smooth:
        for f in geo.polygons:f.use_smooth=True
    ob=bpy.data.objects.new(label,geo);scene.collection.objects.link(ob)
    ob.parent=current
    parts[current.name].append(ob)
def shell(rings,mat,smooth=True,label='Shell'):
    n=len(rings[0]);f=[]
    for i in range(len(rings)-1):
        for j in range(n):
            a=i*n+j;b=i*n+(j+1)%n
            f.append((a,b,b+n,a+n))
    f.extend([tuple(range(n-1,-1,-1)),tuple(range(n*(len(rings)-1),n*len(rings)))])
    mesh(label,sum(rings,[]),f,mat,smooth)
def sp(v,p):return copysign(abs(v)**p,v)
def hull(mat,rows,n=12,p=.8,axis='y',flat=False):
    rings=[]
    for a,w,d,*off in rows:
        x,h=(off+[0,0])[:2]
        ring=[]
        for i in range(n):
            t=(i+.5)*2*pi/n
            b=x+max(.0005,w)*sp(cos(t),p);c=h+max(.0005,d)*sp(sin(t),p)
            ring.append((b,a,c) if axis=='y' else (b,c,a) if axis=='z' else (a,b,c))
        rings.append(ring)
    shell(rings,mat,not flat,'Contour')
def box(mat,c,s,b=.06):
    x,y,z=c;w,h,d=[u*.5 for u in s]
    k=min(b,w*.7,d*.7)
    ring=[(x+i,y,z+j) for i,j in [(w-k,d),(-w+k,d),(-w,d-k),(-w,-d+k),(-w+k,-d),(w-k,-d),(w,-d+k),(w,d-k)]]
    if not k:ring=ring[::2]
    shell([[(a,t,l) for a,_,l in ring] for t in [y-h,y+h]],mat,False,'Chamfer')
def ball(mat,c,s,n=10,k=6):
    x,y,z=c
    hull(mat,[(y+s[1]*sin(t),s[0]*cos(t),s[2]*cos(t),x,z) for t in [(i/k-.5)*3.11 for i in range(k+1)]],n,1)
def tube(mat,nodes,r,n=6):
    rings=[];prev=V((0,1,0))
    for i,u in enumerate(nodes):
        t=(V(nodes[min(len(nodes)-1,i+1)])-V(nodes[max(0,i-1)])).normalized()
        if abs(t.dot(prev))>.98:prev=V((0,0,1))
        ax=t.cross(prev).normalized();prev=ax.cross(t).normalized()
        w=r[i] if isinstance(r,list) else r
        rings.append([V(u)+w*(ax*cos(2*pi*j/n)+prev*sin(2*pi*j/n)) for j in range(n)])
    shell(rings,mat,True,'Inlay')
def rod(mat,a,b,r,n=6):tube(mat,[a,b],r,n)
def hoop(mat,c,r,w,n=20,axis='z',sides=6):
    x,y,z=c
    nodes=[]
    for j in range(n+1):
        a=r*sin(2*pi*j/n);b=r*cos(2*pi*j/n)
        nodes.append((x+a,y+b,z) if axis=='z' else (x+a,y,z+b) if axis=='y' else (x,y+a,z+b))
    tube(mat,nodes,w,sides)
def plate(mat,points,v=(0,0,.02)):
    shell([points,[V(p)+V(v) for p in points]],mat,False,'Baffle')
def save(name):
    scene.frame_set(1)
    bpy.context.view_layer.update()
    for area in bpy.context.screen.areas if bpy.context.screen else []:
        if area.type=='VIEW_3D':
            area.spaces.active.shading.color_type='MATERIAL'
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/(name+'.blend')),compress=True)
    pack={}
    for key,objs in parts.items():
        pivot=bones[key]
        # Per-mesh bounds preserve small details such as zipper pulls on large scenes.
        data=bytearray();indices=[];unique={}
        scale=max([abs(f) for ob in objs for v in ob.data.vertices for f in v.co]+[.01])/32760
        for ob in objs:
            g=ob.data;g.calc_loop_triangles()
            tint=bytes(list(g.materials[0]['ink']))
            for tri in g.loop_triangles:
                for vid in tri.vertices:
                    v=g.vertices[vid]
                    norm=v.normal if g.polygons[tri.polygon_index].use_smooth else tri.normal
                    item=struct.pack('<hhhbbb',*(round(t/scale) for t in screen(v.co)),*(round(t*127) for t in screen(norm)))+tint
                    if item not in unique:
                        unique[item]=len(unique)
                        data.extend(item)
                    indices.append(unique[item])
        floats=lambda v:[round(t,6) for t in v]
        entry={'p':floats(pivot['base']),'parent':pivot.parent.name if pivot.parent else None,'s':scale,'n':len(unique),'d':base64.b64encode(data+struct.pack('<'+'H'*len(indices),*indices)).decode()}
        if pivot.animation_data:
            clip=[]
            for f in range(1,26,2):
                scene.frame_set(f);clip.append(floats(screen(pivot.rotation_euler)))
            entry['clip']=clip
        pack[key]=entry
    path=HERE.parent/'game'/(name+'.js')
    path.write_text('export default '+json.dumps(pack,separators=(',',':'))+'\n')
    print(name,len(pack),'batches',path.stat().st_size,'bytes',sum((len(base64.b64decode(p['d']))-13*p['n'])//6 for p in pack.values()),'triangles')
