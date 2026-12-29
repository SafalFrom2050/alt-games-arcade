"""Editable demonstration of the game's motion and facial expressions in Blender."""
from pathlib import Path
import json
import subprocess
import bpy
from mathutils import Matrix, Vector
from forms import bones, objects, world, blender

CONTROLS=('Blink','Joy','Focus','Worry')

def expression_controls(actor):
    for channel in CONTROLS:
        actor[channel]=0.
        actor.id_properties_ui(channel).update(min=0.,max=1.,soft_min=0.,soft_max=1.)
    for o in objects:
        mat=o.data.materials[0].name
        eye=mat in ('Eye','Pupil','Iris','Twinkle')
        if not eye and mat not in ('Smile','Tongue'):
            continue
        o.shape_key_add(name='Basis')
        for name in CONTROLS:
            if name=='Blink' and not eye:
                continue
            key=o.shape_key_add(name=name,from_mix=False)
            for i,v in enumerate(o.data.vertices):
                x,y,z=world(v.co)
                if eye:
                    q=max(-1,min(1,(abs(x)-.127)/.059))
                    dy={'Blink':1.373-y, 'Joy':.012-.031*q*q,
                        'Focus':.023*q-.012, 'Worry':-.017*q-.006}[name]
                    dx=0
                    dz=.2*dy-(.004 if name=='Blink' else 0)
                    if mat!='Eye' and name=='Blink':dz+=.061
                else:
                    u=max(-1,min(1,x/.058))
                    dx=x*{'Joy':.31, 'Focus':-.18, 'Worry':-.08}[name]
                    dy={'Joy':.005+.009*u*u, 'Focus':.01-.021*u*u,
                        'Worry':.017-.04*u*u}[name]
                    dz=.13*u*dx-.28*dy-.0015
                key.data[i].co=blender((x+dx,y+dy,z+dz))
            # One native slider on the armature drives all linked face meshes.
            driver=key.driver_add('value').driver
            driver.type='AVERAGE'
            var=driver.variables.new()
            var.type='SINGLE_PROP'
            var.targets[0].id=actor
            var.targets[0].data_path='["'+name+'"]'

def timeline(scene,actor):
    data=json.loads(subprocess.check_output(['node',str(Path(__file__).with_name('action.mjs'))]))
    assert data['names']==list(bones)
    expression_controls(actor)
    scene.render.fps=30
    # A short vertical follow keeps the sprout inside the portrait on the hop.
    for f,shift in [(131,0.),(137,.051),(147,.153),(151,.137),(159,.026),(164,0.)]:
        scene.camera.data.shift_y=shift
        scene.camera.data.keyframe_insert(data_path='shift_y',frame=f)
    scene.frame_start=1
    scene.frame_end=len(data['frames'])-1
    for frame,marker in [(1,'A garden courier'),(33,'Hello'),(100,'Take off'),(136,'Hop'),(159,'Touch down'),(201,'Rest')]:
        scene.timeline_markers.new(marker,frame=frame)
    # The web runtime stores a world space skinning matrix for each bone.
    # Convert it to a parent-local delta in Blender's Z-up bone space.
    swap=Matrix(((1,0,0,0),(0,0,1,0),(0,1,0,0),(0,0,0,1)))
    previous={}
    rig={k:b for k,b in actor.pose.bones.items()}
    for frame,sample in enumerate(data['frames'],1):
        skin={}
        for i,(key,(parent,origin,tail)) in enumerate(bones.items()):
            chunk=sample['m'][12*i:12*i+12]
            transform=Matrix((chunk[:4],chunk[4:8],chunk[8:],(0,0,0,1)))
            skin[key]=swap@transform@swap
            p=rig[key]
            rest=p.bone.matrix_local
            local=skin[parent].inverted()@skin[key] if parent else skin[key]
            loc,rotation,scale=(rest.inverted()@local@rest).decompose()
            if key in previous and previous[key].dot(rotation)<0:
                rotation.negate()
            previous[key]=rotation.copy()
            p.rotation_mode='QUATERNION'
            p.rotation_quaternion=rotation
            p.keyframe_insert(data_path='rotation_quaternion',frame=frame,group=key)
            if key in ('Root','Pack'):
                p.location=loc
                p.keyframe_insert(data_path='location',frame=frame,group=key)
            if key=='HandR':
                p.scale=scale
                p.keyframe_insert(data_path='scale',frame=frame,group=key)
        for channel,value in zip(CONTROLS,sample['face']):
            if channel in ('Blink','Joy'):
                actor[channel]=float(value)
                actor.keyframe_insert(data_path='["'+channel+'"]',frame=frame,group='Expressions')
    actor.animation_data.action.name='Moss | Hello, run and hop'
    # Validate the imported motion against game-space points including the
    # leaf tip, wrist and boot at the extremes of the greeting and stride.
    error=0.
    for frame in (1,52,63,97,126,146,150,169,241):
        scene.frame_set(frame)
        bpy.context.view_layer.update()
        sample=data['frames'][frame-1]
        for i,key in enumerate(data['names']):
            rows=sample['m'][12*i:12*i+12]
            matrix=Matrix((rows[:4],rows[4:8],rows[8:],(0,0,0,1)))
            tip=Vector(bones[key][2])
            p=Vector(blender(matrix@tip))
            error=max(error,(rig[key].tail-p).length)
    print('Blender action',len(data['frames'])-1,'frames. Maximum tip error',round(error,7),flush=True)
    assert error<.00005
    scene.frame_set(1)
