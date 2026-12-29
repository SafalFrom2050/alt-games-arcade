"""Bring non-destructive shape and palette edits from a saved .blend into the game.

Run in background mode. Default operation is read-only. Pass --write to replace
game/moss-data.js. This is a repacker for the courier rig, not a generic importer.
"""
import bpy
import sys
import math
from pathlib import Path
from mathutils import Matrix

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from courier import model
from forms import objects,bones,swatches
from export import encode

def require(test,why):
    if not test:
        raise ValueError(why)

def topology(o):
    return (len(o.data.vertices),tuple(tuple(p.vertices) for p in o.data.polygons),
            tuple(v.name for v in o.vertex_groups),o.users_collection[0].name)

def channel(x):
    v=12.92*x if x<=.0031308 else 1.055*x**(1/2.4)-.055
    return round(max(0,min(1,v))*255)

def read_model(path):
    require(bpy.app.background,'Use headless Blender or Python with bpy.')
    # Construct the original topology in memory, including the smaller index
    # set. Check correspondence before reusing it with any modified vertices.
    model()
    original={o.name:topology(o) for o in objects}
    objects.clear()
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
    actor=bpy.data.objects['Moss']
    require(set(actor.data.bones.keys())==set(bones),'Unexpected skeleton')
    for name,(parent,head,tail) in bones.items():
        b=actor.data.bones[name]
        require((b.parent.name if b.parent else None)==parent,name+' was reparented')
        require(math.dist(head,(b.head_local.x,b.head_local.z,b.head_local.y))<.0001,
                name+' has a different bind pivot')
    for name,structure in original.items():
        o=bpy.data.objects[name]
        require(o.parent==actor and topology(o)==structure,name+' has different topology or groups')
        require(o.matrix_basis==Matrix.Identity(4),name+' needs vertex edits in Edit Mode')
        require(all(abs(sum(w.weight for w in v.groups)-1)<.0005 for v in o.data.vertices),
                name+' needs normalized weights')
        o.data.calc_loop_triangles()
        objects.append(o)
    for name,(rgb,kind) in swatches.items():
        mat=bpy.data.materials.get(name)
        if not mat:
            continue
        source=mat.node_tree.nodes['Principled BSDF'].inputs['Base Color']
        require(not source.is_linked,name+' needs a single base color')
        swatches[name]=(bytes(channel(v) for v in source.default_value[:3]).hex(),kind)

def main():
    src=Path(sys.argv[sys.argv.index('--model')+1]).resolve() if '--model' in sys.argv else HERE/'Moss.blend'
    dest=HERE.parent.parent/'game'/'moss-data.js'
    read_model(src)
    data=encode()
    if '--write' in sys.argv:
        dest.write_bytes(data)
        print('Updated',dest)
    else:
        require(data==dest.read_bytes(),'Saved model and runtime differ. Use --write to export intended changes.')
        print('The saved Blender mesh reproduces the complete game asset byte for byte.')

if __name__=='__main__':
    main()
