"""Generate the Studio's GLBs from the CC0 MakeHuman core and system assets."""
from pathlib import Path
import bpy, math, re, sys
from mathutils import Vector

args=sys.argv[sys.argv.index('--')+1:]
base_dir, system_dir, output = map(Path,args)
output.mkdir(parents=True, exist_ok=True)

def parse_obj(path):
    points,uv,faces=[],[],[]
    group=''
    for line in path.read_text().splitlines():
        f=line.split()
        if not f:continue
        if f[0]=='v':points.append(tuple(map(float,f[1:4])))
        elif f[0]=='vt':uv.append(tuple(map(float,f[1:3])))
        elif f[0]=='g':group=' '.join(f[1:])
        elif f[0]=='f':
            faces.append((group,[tuple(int(n)-1 if n else -1 for n in v.split('/')[:2]) for v in f[1:]]))
    return points,uv,faces

def morph(path,points,weight):
    for line in path.read_text().splitlines():
        f=line.split()
        if len(f)!=4 or not f[0].isdigit():continue
        i=int(f[0])
        points[i]=[point+weight*float(delta) for point,delta in zip(points[i],f[1:])]

def fit_asset(path,points):
    coords,uv,faces=parse_obj(path.with_suffix('.obj'))
    scales=[1,1,1];rules=[]; mode=''
    for line in path.with_suffix('.mhclo').read_text().splitlines():
        f=line.strip().split()
        if not f or f[0][0]=='#':continue
        if f[0] in ('x_scale','y_scale','z_scale'):
            axis='xyz'.index(f[0][0]);a,b=map(int,f[1:3])
            scales[axis]=abs(points[a][axis]-points[b][axis])/float(f[3])
        elif f[0]=='verts':mode='verts'
        elif f[0]=='delete_verts':mode='delete'
        elif mode=='verts':
            if not f[0].isdigit():continue
            if len(f)==1:rules.append(tuple(points[int(f[0])]))
            elif len(f)>=9:
                indices=list(map(int,f[:3])); weights=list(map(float,f[3:6]))
                rules.append(tuple(sum(points[i][axis]*w for i,w in zip(indices,weights))+float(f[6+axis])*scales[axis] for axis in range(3)))
    if len(rules)!=len(coords):raise ValueError(f'{path.name} needs {len(coords)} rules, found {len(rules)}')
    return rules,uv,faces

def material(name,color,roughness=.65,metallic=0,tex=None,cutout=False):
    material=bpy.data.materials.new(name)
    material.use_nodes=True
    nodes=material.node_tree.nodes
    bsdf=nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value=(*color,1)
    bsdf.inputs['Metallic'].default_value=metallic
    bsdf.inputs['Roughness'].default_value=roughness
    if tex and tex.is_file():
        node=nodes.new('ShaderNodeTexImage')
        node.image=bpy.data.images.load(str(tex),check_existing=True)
        material.node_tree.links.new(node.outputs['Color'],bsdf.inputs['Base Color'])
        if cutout:material.node_tree.links.new(node.outputs['Alpha'],bsdf.inputs['Alpha'])
    return material

def mesh(name,points,uv,faces,mat):
    used=sorted({i for _,face in faces for i,_ in face})
    if not used:return None
    index={old:i for i,old in enumerate(used)}
    data=bpy.data.meshes.new(name)
    data.from_pydata([points[i] for i in used],[],[[index[i] for i,_ in face] for _,face in faces])
    data.update()
    obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    layer=data.uv_layers.new()
    for poly,(_,face) in zip(data.polygons,faces):
        poly.use_smooth=True
        for loop,(_,ui) in zip(poly.loop_indices,face):
            if ui>=0:layer.data[loop].uv=uv[ui]
    return obj

def finish_shape(name,mat):
    obj=bpy.context.object;obj.name=name;obj.data.materials.append(mat)
    for poly in obj.data.polygons:poly.use_smooth=True
    return obj

def pill(name,xyz,scale,mat,angle=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=xyz)
    obj=finish_shape(name,mat);obj.scale=scale;obj.rotation_euler[1]=angle
    return obj

def rounded_box(name,xyz,size,mat,bevel=.015):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz)
    obj=finish_shape(name,mat);obj.scale=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=obj.modifiers.new('Bevel','BEVEL');b.width=bevel;b.segments=3
    obj.modifiers.new('Normals','WEIGHTED_NORMAL')
    return obj

def tapered(name,a,b,radius,tip,mat):
    a,b=Vector(a),Vector(b);axis=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=20,radius1=radius,radius2=tip,depth=axis.length,location=(a+b)/2)
    obj=finish_shape(name,mat)
    obj.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
    return obj

def cloak_mesh(height,mat):
    points,uv,faces=[],[],[]
    across,rows=36,28
    for row in range(rows+1):
        t=row/rows
        for column in range(across+1):
            u=column/across
            a=(u-.5)*math.pi
            x=(.225+.21*t)*math.sin(a)
            y=(.095+.17*t)*math.cos(a)+.04+.03*math.sin(30*u+2*t)*t
            z=height*(.82-.63*t)+.023*math.sin(22*u)*t
            points.append((x,y,z));uv.append((u,t))
    for row in range(rows):
        for col in range(across):
            i=row*(across+1)+col
            faces.append(('',[(k,k) for k in [i,i+across+1,i+across+2,i+1]]))
    obj=mesh("Cloak",points,uv,faces,mat)
    solid=obj.modifiers.new('Fabric thickness','SOLIDIFY');solid.thickness=.004

def write_character(label,male_weight,female_weight):
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    for old in list(bpy.data.meshes):
        if old.users==0:bpy.data.meshes.remove(old)
    for mat in list(bpy.data.materials):
        if mat.users==0:bpy.data.materials.remove(mat)
    raw,uv,faces=parse_obj(base_dir/'3dobjs'/'base.obj')
    points=[list(v) for v in raw]
    macro=base_dir/'targets'/'macrodetails'
    for sex,weight in [('male',male_weight),('female',female_weight)]:
        if weight:
            morph(macro/('caucasian-'+sex+'-young.target'),points,weight)
            morph(macro/('universal-'+sex+'-young-averagemuscle-averageweight.target'),points,weight)
    body=[(g,f) for g,f in faces if g=='body']
    used={i for _,face in body for i,_ in face}
    min_y=min(points[i][1] for i in used);max_y=max(points[i][1] for i in used)
    sex='female' if female_weight>.7 else 'male'
    height={'feminine':1.72,'masculine':1.81,'neutral':1.76}[label]
    scale=height/(max_y-min_y)
    center=1.12
    space=lambda coords:[(x*scale,-(z-center)*scale,(y-min_y)*scale) for x,y,z in coords]
    headz=lambda fraction:height*fraction
    skin_path=system_dir/'skins'/('young_caucasian_'+sex)/('young_lightskinned_'+sex+'_diffuse.png')
    if not skin_path.is_file():raise FileNotFoundError(skin_path)
    skin=material('Skin',(.69,.40,.28),.63,tex=skin_path)
    hair_name='bob01' if sex=='female' else 'short01'
    hair_dir=system_dir/'hair'/hair_name
    hair=material('Hair',(.13,.067,.042),.57,tex=hair_dir/(hair_name+'_diffuse.png'),cutout=True)
    brow_path=system_dir/'eyebrows'/'eyebrow001'
    brows=material('Brows',(.16,.079,.046),.73,tex=brow_path/'eyebrow001.png',cutout=True)
    eyes=material('Eyes',(.65,.56,.50),.25,tex=base_dir/'eyes'/'materials'/'brown_eye.png')
    fabric=material('Fabric',(.27,.44,.39),.92)
    boot_mat=material('Boots',(.105,.072,.048),.82)
    armor=material('Armor',(.35,.39,.42),.55,.50)
    horn=material('Horn',(.25,.20,.15),.77)
    visor=material('Visor',(.026,.072,.10),.28,.53)
    blade=material('Blade',(.43,.51,.54),.37,.83)
    handle=material('Hilt',(.095,.067,.041),.79)

    # Leave the head, neck and hands visible. Clothing supplies the covered body.
    exposed=[]
    for g,face in body:
        normalized=[(points[i][0]*scale,(points[i][1]-min_y)*scale) for i,_ in face]
        if all(y>height*.809 for _,y in normalized) or all(abs(x)>height*.216 and y>height*.455 for x,y in normalized):
            exposed.append((g,face))
    mesh("Body",space(points),uv,exposed,skin)

    def fitted(name,file,mat):
        coords,texture,polys=fit_asset(file,points)
        return mesh(name,space(coords),texture,polys,mat)

    for group,clothing in [('Travel',sex+'_casualsuit01'),('Formal',sex+'_elegantsuit01')]:
        p=system_dir/'clothes'/clothing/clothing
        if not p.with_suffix('.obj').is_file():p=system_dir/'clothes'/(sex+'_casualsuit01')/(sex+'_casualsuit01')
        fitted(group+' outfit',p,fabric)
    fitted('Boots',system_dir/'clothes'/'shoes01'/'shoes01',boot_mat)
    fitted('Hair',hair_dir/hair_name,hair)
    fitted('Eyebrows',brow_path/'eyebrow001',brows)
    fitted('Eyes',base_dir/'eyes'/'high-poly'/'high-poly',eyes)
    cloak_mesh(height,fabric)

    rounded_box('Armor breastplate',(0,-.094,headz(.701)),(.36,.108,.28),armor,.039)
    for sign in (-1,1):
        pill('Armor shoulder',(sign*.212,-.021,headz(.771)),(.110,.108,.080),armor,sign*-.28)
        rounded_box('Armor hip',(sign*.138,-.067,headz(.569)),(.125,.09,.115),armor,.018)
        tapered('EarTips',(sign*.072,-.012,headz(.932)),(sign*.156,.006,headz(.973)),.028,.003,skin)
        tapered('Horns',(sign*.060,-.006,headz(.97)),(sign*.092,.019,headz(1.065)),.024,.004,horn)
    rounded_box('Visor',(0,-.046,headz(.941)),(.151,.053,.045),visor,.013)

    side=-.22
    tapered('Gear Blade edge',(side,-.08,headz(.57)),(side-.09,-.08,headz(.23)),.021,.002,blade)
    tapered('Gear Blade grip',(side,-.08,headz(.56)),(side+.027,-.08,headz(.63)),.018,.018,handle)
    tapered('Gear Staff shaft',(.26,.18,headz(.13)),(.24,.18,headz(1.01)),.016,.016,handle)
    tapered('Gear Staff finial',(.24,.18,headz(1.00)),(.236,.18,headz(1.086)),.031,.002,blade)
    prop=rounded_box('Gear Rifle body',(-.231,.145,headz(.581)),(.065,.085,.44),visor,.01)
    prop.rotation_euler[1]=-.26
    prop=rounded_box('Gear Rifle barrel',(-.293,.145,headz(.396)),(.035,.04,.20),blade,.007)
    prop.rotation_euler[1]=-.26

    bpy.ops.export_scene.gltf(filepath=str(output/(label+'.glb')),export_format='GLB',export_apply=True,
                              export_texcoords=True,export_normals=True,export_yup=True,export_materials='EXPORT',
                              export_animations=False,export_image_format='AUTO')
    print('Built character',label,flush=True)

write_character('neutral',.55,.45)
write_character('masculine',1,0)
write_character('feminine',0,1)
