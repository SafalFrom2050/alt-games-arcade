"""Run with Python 3.13 and Blender's bpy module, or blender -b -P build.py."""
from pathlib import Path
import bpy
from mathutils import Vector
import sys
from collections import Counter

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from forms import bones, objects, collection
from courier import model

def studio(scene):
    scene.world=bpy.data.worlds.new('Warm paper')
    scene.world.use_nodes=True
    sky=scene.world.node_tree.nodes.get('Background')
    sky.inputs[0].default_value=(.88,.94,.77,1)
    sky.inputs[1].default_value=.34
    center=Vector((0,0,1.084))
    def point(o,p):
        o.location=p
        o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
        collection('Studio').objects.link(o)
        return o
    def softbox(name,p,power,color,size):
        lamp=bpy.data.lights.new(name,'AREA')
        lamp.energy=power;lamp.color=color;lamp.shape='DISK';lamp.size=size
        return point(bpy.data.objects.new(name,lamp),p)
    softbox('Summer sun',(-3,-3.45,5.7),351,(1,.848,.63),3.4)
    softbox('Skylight',(3,-1.8,2.2),95,(.66,.778,1.),3.)
    softbox('Petal rim',(-1.4,2.3,3.65),308,(1,.825,.496),2.1)
    cam=bpy.data.cameras.new('Portrait')
    cam.type='ORTHO';cam.ortho_scale=2.57
    scene.camera=point(bpy.data.objects.new('Portrait',cam),(-2.53,-6.5,1.61))
    # Seamless studio floor, kept out of the web export.
    mesh=bpy.data.meshes.new('Stage')
    mesh.from_pydata([(-50,-50,0),(50,-50,0),(50,50,0),(-50,50,0)],[],[(0,1,2,3)])
    plane=bpy.data.objects.new('Sage paper',mesh)
    collection('Studio').objects.link(plane)
    mat=bpy.data.materials.new('Pistachio paper')
    mat.diffuse_color=(.524,.595,.372,1.)
    mesh.materials.append(mat)
    for obj in collection('Studio').objects: obj.hide_set(True)
    scene.cycles.samples=22
    scene.cycles.use_denoising=True
    scene.render.threads_mode='FIXED'
    scene.render.threads=6
    return center

def render(scene,c,name,quick=False):
    frame={'front':1,'back':1,'hello':61,'leap':147}[name]
    scene.frame_set(frame)
    scene.render.filepath=str(HERE/(name+'.png'))
    if name=='back':
        scene.camera.location=(-2.47,6.5,1.97)
        scene.camera.rotation_euler=(c-scene.camera.location).to_track_quat('-Z','Y').to_euler()
    if quick:
        scene.cycles.samples=6
        scene.render.resolution_percentage=64
    bpy.ops.render.render(write_still=True)

def main():
    actor=model()
    scene=bpy.context.scene
    tot=Counter()
    for obj in objects:
        tot[obj.users_collection[0].name]+=len(obj.data.vertices)
        obj.data.calc_loop_triangles()
    print('BONES',len(bones),'VERTICES',tot.total(),'TRIANGLES',sum(len(o.data.loop_triangles) for o in objects),tot,flush=True)
    assert all(o.data.polygons and len(o.data.vertices) for o in objects)
    if '--draft' not in sys.argv:
        from export import export
        export(HERE.parent.parent/'game'/'moss-data.js')
    for o in collection('Kit').objects:
        o.hide_set(True);o.hide_render=True
    c=studio(scene)
    from animate import timeline
    timeline(scene,actor)
    actor.hide_set(True)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                view=area.spaces.active
                view.shading.color_type='MATERIAL'
                view.overlay.show_overlays=False
                view.region_3d.view_location=c
                view.region_3d.view_distance=3.27
                view.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
                view.region_3d.view_perspective='ORTHO'
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'Moss.blend'),compress=True)
    if '--render' in sys.argv:
        for name in ('front','hello','leap','back'):
            render(scene,c,name,'--quick' in sys.argv)
    print('Moss complete',flush=True)

if __name__=='__main__':
    main()
