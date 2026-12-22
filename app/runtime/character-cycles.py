"""Local Blender 4.3+ worker. Input files are staged by the Studio desktop process."""
import json
import math
import sys
from pathlib import Path

import bpy
import _cycles
from mathutils import Vector

folder = Path(sys.argv[sys.argv.index('--')+1]).resolve()
options = json.loads((folder/'settings.json').read_text(encoding='utf-8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = options['samples']
scene.cycles.max_bounces = 5
scene.cycles.diffuse_bounces = 2
scene.cycles.glossy_bounces = 3
scene.cycles.transparent_max_bounces = 12
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = .028
scene.cycles.use_denoising = getattr(_cycles, 'with_openimagedenoise', False)
scene.render.resolution_x = scene.render.resolution_y = options['size']
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.render.filepath = str(folder/'Portrait.png')

bpy.ops.import_scene.gltf(filepath=str(folder/'Character.glb'), import_pack_images=True)
meshes = [obj for obj in scene.objects if obj.type == 'MESH']
if not meshes:
    raise ValueError('The selection contains no mesh.')
corners = [obj.matrix_world @ Vector(p) for obj in meshes for p in obj.bound_box]
low = min(v.z for v in corners)
high = max(v.z for v in corners)
height = options['height']

# Physically based skin, fabric and metal keep the imported UV maps and colors.
for material in bpy.data.materials:
    if not material.use_nodes:
        continue
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    shader = next((n for n in nodes if n.type=='BSDF_PRINCIPLED'),None)
    if shader is None:
        continue
    if material.name.startswith('Skin'):
        shader.inputs['Subsurface Weight'].default_value = .17
        shader.inputs['Subsurface Scale'].default_value = .002
        shader.inputs['Roughness'].default_value = .47
    if material.name.startswith('Fabric'):
        shader.inputs['Sheen Weight'].default_value = .28
    if material.name.startswith(('Enamel','Titanium','Gilt','Visor')):
        shader.inputs['Coat Weight'].default_value = .34
        shader.inputs['Coat Roughness'].default_value = .20
        noise = nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = 165
        noise.inputs['Detail'].default_value = 3.5
        rough = nodes.new('ShaderNodeMapRange')
        value = shader.inputs['Roughness'].default_value
        rough.inputs['To Min'].default_value = max(.04,value-.10)
        rough.inputs['To Max'].default_value = min(1,value+.13)
        links.new(noise.outputs['Fac'],rough.inputs['Value'])
        links.new(rough.outputs[0],shader.inputs['Roughness'])

scene.world = bpy.data.worlds.new('Portrait environment')
world = scene.world
world.use_nodes = True
nodes = world.node_tree.nodes
links = world.node_tree.links
background = nodes.get('Background')
if (folder/'World.jpg').exists():
    image = bpy.data.images.load(str(folder/'World.jpg'))
    image.pack()
    texture = nodes.new('ShaderNodeTexEnvironment')
    texture.image = image
    mapping = nodes.new('ShaderNodeMapping')
    mapping.inputs['Rotation'].default_value[2] = -math.pi/2 + options['rotation']
    coords = nodes.new('ShaderNodeTexCoord')
    links.new(coords.outputs['Generated'],mapping.inputs[0])
    links.new(mapping.outputs[0],texture.inputs[0])
    links.new(texture.outputs[0],background.inputs[0])
    background.inputs[1].default_value = .82
else:
    rgb = bytes.fromhex(options['color'][1:])
    background.inputs[0].default_value = (*[(c/255)**2.2 for c in rgb],1)
    background.inputs[1].default_value = 1.0

angle = options['angle']
forward = Vector((math.sin(angle),-math.cos(angle),0))
side = Vector((math.cos(angle),math.sin(angle),0))
mode = options['framing']
if mode=='full':
    center = (low+high)*.5
    span = max(high-low,2*max(abs(v.dot(side)) for v in corners))
    distance = (span*1.13 / (2*math.tan(math.radians(16.5))) +
                max(v.dot(forward) for v in corners))
else:
    center = height * (.912 if mode=='face' else .777)
    distance = height * (.48 if mode=='face' else .94)
target = Vector((0,0,center))
bpy.ops.object.camera_add()
camera = bpy.context.object
camera.name = 'Character portrait'
camera.location = target + forward*(distance/options['zoom']) + Vector((0,0,.04))
camera.rotation_euler = (target-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.angle = math.radians(33)
camera.data.dof.use_dof = True
camera.data.dof.focus_distance = (target-camera.location).length - (.025 if mode=='face' else 0)
camera.data.dof.aperture_fstop = 5.6 if mode=='face' else 3.2
scene.camera = camera

def softbox(name, x, y, z, power, color, size):
    light = bpy.data.lights.new(name, type='AREA')
    light.shape = 'DISK'
    light.energy = power
    light.color = color
    light.size = size
    obj = bpy.data.objects.new(name,light)
    scene.collection.objects.link(obj)
    obj.location = side*x + forward*y + Vector((0,0,z))
    aim = Vector((0,0,height*.73)) - obj.location
    obj.rotation_euler = aim.to_track_quat('-Z','Y').to_euler()

softbox('Key',-1.55,1.9,height+.88,125,options['key'],1.65)
softbox('Fill',1.6,1.25,height*.84,56,(.70,.81,1),1.8)
softbox('Rim',.7,-1.25,height+.55,195,options['rim'],1.05)
softbox('Eye light',.1,1.6,height*.96,12,(1,.92,.84),.42)
# A real plinth provides contact shadows without putting a horizon across the sky.
if mode=='full':
    bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=.435*height/1.76,depth=.065,location=(0,0,low-.032))
    plinth = bpy.context.object
    plinth.name = 'Slate portrait stand'
    bevel = plinth.modifiers.new('Rounded edge','BEVEL')
    bevel.width = .009
    bevel.segments = 4
    slate = bpy.data.materials.new('Slate')
    slate.use_nodes = True
    stone = slate.node_tree.nodes.get('Principled BSDF')
    stone.inputs['Base Color'].default_value = (.042,.054,.073,1)
    stone.inputs['Metallic'].default_value = .35
    stone.inputs['Roughness'].default_value = .4
    plinth.data.materials.append(slate)

bpy.ops.file.pack_all()
scene.render.filepath = '//Portrait.png'
bpy.ops.wm.save_as_mainfile(filepath=str(folder/'Character.blend'),compress=True)
scene.render.filepath = str(folder/'Portrait.png')
bpy.ops.render.render(write_still=True)
