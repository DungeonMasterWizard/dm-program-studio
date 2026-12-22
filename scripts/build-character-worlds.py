"""Blender 4.3+ · blender -b -P scripts/build-character-worlds.py -- <Poly Haven HDR folder>"""
import bpy
import math
import random
import sys
from pathlib import Path
from mathutils import Vector

root = Path(__file__).resolve().parents[1] / 'app/client/table/art/worlds'
root.mkdir(parents=True, exist_ok=True)
source = Path(sys.argv[sys.argv.index('--') + 1])
scene = bpy.context.scene
scene.render.image_settings.file_format = 'JPEG'
scene.render.image_settings.quality = 91
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
for filename, name, exposure in [
    ('autumn_forest_04', 'wildwood', -0.5),
    ('bellapais_abbey_cloister', 'cloister', -0.6),
    ('snowy_forest_path_01', 'frost', -1.2),
    ('kloppenheim_06', 'highlands', -0.2),
]:
    hdr = source / (filename + '.hdr')
    if hdr.exists():
        image = bpy.data.images.load(str(hdr))
        scene.view_settings.exposure = exposure
        image.save_render(str(root / (name + '.jpg')), scene=scene)
        bpy.data.images.remove(image)

if '--no-orbit' in sys.argv:
    raise SystemExit
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene.view_settings.exposure = 0
scene.world.use_nodes = True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value = (.003,.006,.025,1)
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.max_bounces = 3
scene.cycles.use_denoising = False
scene.render.resolution_x = 3072
scene.render.resolution_y = 1536
scene.render.resolution_percentage = 100
rng = random.Random(2299)

def material(name, color, glow=0, metal=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color,1)
    bsdf.inputs['Metallic'].default_value = metal
    bsdf.inputs['Roughness'].default_value = .33
    bsdf.inputs['Emission Color'].default_value = (*color,1)
    bsdf.inputs['Emission Strength'].default_value = glow
    return mat

ceramic = material('Pale ceramic',(.27,.32,.42),0,.65)
alloy = material('Cobalt frame',(.043,.054,.09),0,.7)
void = material('Shadow joints',(.008,.013,.024),0,.4)
blue = material('Blue running lights',(.18,.64,1),6)
amber = material('Amber indicators',(1,.24,.02),5)
white = material('White stars',(.65,.78,1),4)
def block(x, y, z, size, mat, rotation=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x,y,z))
    obj = bpy.context.object
    obj.scale = size
    obj.rotation_euler[1] = rotation
    obj.data.materials.append(mat)
    edge = obj.modifiers.new('Edges','BEVEL')
    edge.width = .035
    edge.segments = 3

# The viewing gallery opens onto a cloud-banded planet and a star field.
bpy.ops.mesh.primitive_uv_sphere_add(segments=160, ring_count=96, location=(10,36,-8),radius=15)
planet = bpy.context.object
planet_material = material('Glacial ocean',(.02,.1,.4),.08)
planet.data.materials.append(planet_material)
nodes = planet_material.node_tree.nodes
links = planet_material.node_tree.links
noise = nodes.new('ShaderNodeTexNoise')
noise.inputs['Scale'].default_value = 5
noise.inputs['Detail'].default_value = 8
noise.inputs['Roughness'].default_value = .69
ramp = nodes.new('ShaderNodeValToRGB')
for point, color in [(0,(.001,.003,.04)),(1,(.86,.96,1)),(.43,(.006,.035,.15)),(.53,(.06,.23,.47)),(.56,(.42,.76,.95)),(.62,(.97,.98,1))]:
    el = ramp.color_ramp.elements[0 if point == 0 else 1] if point in (0,1) else ramp.color_ramp.elements.new(point)
    el.color = (*color,1)
links.new(noise.outputs['Fac'],ramp.inputs['Fac'])
links.new(ramp.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
links.new(ramp.outputs[0],nodes.get('Principled BSDF').inputs['Emission Color'])
vertices, faces = [], []
for _ in range(3800):
    x,z = rng.uniform(-110,110),rng.uniform(-72,72)
    r = rng.uniform(.025,.12)
    i=len(vertices)
    vertices.extend([(x-r,90,z),(x,90,z+r),(x+r,90,z),(x,90,z-r)])
    faces.append((i,i+1,i+2,i+3))
stars = bpy.data.meshes.new('Stars')
stars.from_pydata(vertices,[],faces)
stars.materials.append(white)
scene.collection.objects.link(bpy.data.objects.new('Stars',stars))
for side in (-1,1):
    block(0,0,side*3.1,(16,14,.26),alloy)
    block(side*7,0,0,(.3,16,8),alloy)
    for i in range(13):
        y = i-6
        block(0,y,side*2.94,(5,.97,.085),ceramic if side==1 else alloy)
        for s in (-1,1):
            block(s*2.6,y,side*2.88,(.065,.95,.075),blue)
            block(s*3.5,y,side*2.94,(1.65,.96,.09),alloy)
            block(s*5.8,y,side*2.19,(2.3,.96,.25),ceramic,side*s*.67)
    for x in (-6,-3,3,6):
        block(x,5.8,side*2.25,(.65,1.2,2.6),ceramic,side*math.copysign(.7,x))
        block(x,5.16,side*2.25,(.10,.05,2.45),blue,side*math.copysign(.7,x))
        block(x,6,0,(.49,.66,4.4),alloy)
        block(x,5.62,0,(.26,.06,3.5),void)
        for j in range(5):
            block(x,5.56,side*(.2+j*.23),(.09,.04,.15),amber if j==0 else ceramic)
    for y in (-5,-2,1,4):
        block(side*6.5,y,0,(.7,.8,4.3),void)
        block(side*6.1,y,0,(.1,.5,3.7),ceramic)
        block(side*6,y,0,(.08,.08,2.95),blue)
    block(0,5.7,side*2.60,(14,.8,.73),alloy)
    block(0,5.25,side*2.32,(14,.12,.055),blue)
    for i in range(-12,13):
        block(i*.5,5.2,side*2.55,(.45,.1,.23),ceramic if i%3 else void)
block(0,-6,0,(16,.1,7),void)
for i in range(-6,7):
    block(i,-5.7,0,(.93,.5,5.2),alloy)
    block(i,-5.35,0,(.05,.05,4),blue)
for x in (-4,4):
    bpy.ops.object.light_add(type='AREA',location=(x,0,2.6))
    lamp=bpy.context.object
    lamp.data.energy=460
    lamp.data.size=5
    lamp.data.color=(.54,.7,1)
bpy.ops.object.light_add(type='SUN')
sun=bpy.context.object
sun.data.energy=4
sun.rotation_euler=(.38,-.9,.04)
bpy.ops.object.camera_add(location=(0,0,0),rotation=(math.pi/2,0,0))
scene.camera=bpy.context.object
scene.camera.data.type='PANO'
scene.camera.data.panorama_type='EQUIRECTANGULAR'
scene.render.filepath=str(root/'orbit.jpg')
bpy.ops.render.render(write_still=True)
