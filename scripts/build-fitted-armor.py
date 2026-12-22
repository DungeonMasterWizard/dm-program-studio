"""Generate fitted, joint-local armor parts with Blender, in meters.
Run from the repository with blender -b -P scripts/build-fitted-armor.py.
"""
from collections import defaultdict
from math import cos, sin, pi
from pathlib import Path
import bpy
from mathutils import Vector

output = Path(__file__).resolve().parents[1] / 'app/client/table/art/characters'
TAU = 2*pi
materials = {}
parts = defaultdict(list)

def material(name, color, metal, rough, glow=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value = (*color,1)
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Emission Color'].default_value = (*color,1)
    shader.inputs['Emission Strength'].default_value = glow
    materials[name]=mat

def xyz(p):
    return (p[0],-p[2],p[1])

def add(anchor, metal, vertices, faces, smooth=False, thickness=0, bevel=0):
    mesh=bpy.data.meshes.new(anchor)
    mesh.from_pydata([xyz(v) for v in vertices],[],faces)
    mesh.materials.append(materials[metal])
    for poly in mesh.polygons:
        poly.use_smooth=smooth
    obj=bpy.data.objects.new(anchor,mesh)
    bpy.context.scene.collection.objects.link(obj)
    if thickness:
        mod=obj.modifiers.new('Inner surface','SOLIDIFY')
        mod.thickness=thickness
        mod.offset=-.4
    if bevel:
        mod=obj.modifiers.new('Radiused edge','BEVEL')
        mod.width=bevel
        mod.segments=3
        mod.harden_normals=True
        obj.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    parts[anchor,metal].append(obj)

def loft(anchor, finish, rows, arc=TAU, count=48, flutes=0, point=0):
    # Each row is (height, lateral radius, depth radius, center depth).
    vertices, faces=[],[]
    for j,(y,rx,rz,z) in enumerate(rows):
        for i in range(count+1):
            a=(i/count-.5)*arc
            radius=1+flutes*cos(12*a)
            drop=point*max(0,cos(a))**6
            vertices.append((rx*radius*sin(a),y-drop,z+rz*radius*cos(a)))
            if i and j:
                n=len(vertices)-1
                faces.append((n-count-2,n-count-1,n,n-1))
    add(anchor,finish,vertices,faces,True,.004,.0013)

def tube(anchor, finish, points, radius, sides=8):
    vertices, faces=[],[]
    points=[Vector(p) for p in points]
    for i,p in enumerate(points):
        axis=(points[min(i+1,len(points)-1)]-points[max(i-1,0)]).normalized()
        if i==0:
            normal=axis.orthogonal().normalized()
        normal=(normal-axis*normal.dot(axis)).normalized()
        lateral=axis.cross(normal)
        for j in range(sides):
            a=TAU*j/sides
            vertices.append(p+radius*(normal*cos(a)+lateral*sin(a)))
            if i:
                u=(i-1)*sides+j
                v=(i-1)*sides+(j+1)%sides
                faces.append((u,v,v+sides,u+sides))
    faces.extend([tuple(reversed(range(sides))),tuple(range(len(vertices)-sides,len(vertices)))])
    add(anchor,finish,vertices,faces,True)

def arc_trim(anchor, y, rx, rz, z, finish='Gilt', span=TAU, drop=0, radius=.0028):
    points=[]
    for i in range(49):
        t=(i/48-.5)*span
        points.append((rx*sin(t),y-drop*max(0,cos(t))**6,z+rz*cos(t)))
    tube(anchor,finish,points,radius)

def gem(anchor, finish, p, radius, depth, facets=10):
    x,y,z=p
    verts=[(x+radius*cos(i*TAU/facets),y+radius*sin(i*TAU/facets),z) for i in range(facets)]
    verts.extend([(x+radius*.64*cos(i*TAU/facets),y+radius*.64*sin(i*TAU/facets),z+depth*.75) for i in range(facets)])
    verts.append((x,y,z+depth))
    faces=[]
    for i in range(facets):
        j=(i+1)%facets
        faces.extend([(i,j,j+facets,i+facets),(i+facets,j+facets,2*facets)])
    add(anchor,finish,verts,faces)

def plate(anchor, finish, outline, z, depth=.012, curvature=0):
    verts=[(x,y,z+d-curvature*x*x) for d in (0,depth) for x,y in outline]
    n=len(outline)
    faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]
    for i in range(n):
        j=(i+1)%n
        faces.append((i,j,j+n,i+n))
    add(anchor,finish,verts,faces,False,0,.0028)

def build(tech):
    edge='Titanium' if tech else 'Gilt'
    trim='Signal' if tech else 'Gilt'
    flutes=0 if tech else .014
    # The shell encloses the fitted jacket at back, shoulder seam and waist.
    loft('Torso','Lining',[(1.01,.188,.147,-.082),(1.21,.185,.157,-.081),
         (1.36,.209,.164,-.08),(1.45,.185,.133,-.079),(1.5,.092,.104,-.079)])
    loft('Torso','Enamel',[(1.177,.185,.169,-.078),(1.25,.203,.181,-.079),
         (1.336,.216,.188,-.078),(1.409,.207,.16,-.08),(1.47,.158,.129,-.08),
         (1.485,.106,.113,-.077)],flutes=flutes,point=.022)
    for i in range(4):
        y=1.012+i*.045
        radius=.207-.006*min(i,2)
        loft('Torso','Enamel',[(y,radius,.171,-.075),(y+.025,radius-.004,.167,-.075),
             (y+.056,radius-.012,.161,-.075)],point=.028)
        arc_trim('Torso',y,radius+.001,.174,-.075,edge,TAU,.028,.0021)
        for s in (-1,1):
            gem('Torso',edge,(s*.113,y+.016,.066),.0046,.004)
    for i in range(2):
        y=1.449+i*.033
        loft('Torso', 'Enamel',[(y,.14-i*.02,.141-i*.014,-.078),
             (y+.034,.115-i*.018,.122-i*.014,-.078)],point=.048-i*.012)
        arc_trim('Torso',y,.142-i*.02,.144-i*.014,-.078,edge,TAU,.048-i*.012)
    loft('Torso','Lining',[(.959,.212,.173,-.08),(1.012,.206,.171,-.08)])
    plate('Torso',edge,[(-.043,.965),(.043,.965),(.044,1.01),(-.043,1.01)],.093)
    plate('Torso','Lining',[(-.031,.974),(.031,.974),(.031,1.002),(-.031,1.002)],.104,.006)
    for s in (-1,1):
        if tech:
            shape=[(.013,1.302),(.086,1.245),(.165,1.285),(.196,1.394),(.097,1.44),(.013,1.393)]
            plate('Torso','Titanium',[(x*s,y) for x,y in shape][::s],.122,.019,2.3)
            plate('Torso','Enamel',[(s*(.1+.92*(x-.1)),1.333+.88*(y-1.333)) for x,y in shape][::s],.144,.013,2.3)
            for j in range(4):
                x=s*(.052+.019*j)
                tube('Torso','Lining',[(x,1.32,.16-2.3*x*x),(x+s*.015,1.36,.16-2.3*(x+s*.015)**2)],.005)
                gem('Torso','Signal',(x,1.309,.16-2.3*x*x),.003,.002)
        else:
            for j in range(5):
                a=.12+j*.144
                tube('Torso',edge,[(s*.012,1.178+j*.009,.096),
                     (s*.14*sin(a),1.249+j*.008,.111-.028*sin(a)),
                     (s*.217*sin(a),1.337,.115-.19*(1-cos(a))),
                     (s*.21*sin(a),1.41,.086-.16*(1-cos(a)))],.002)
        for i in range(3):
            y=.971-.042*i
            w=.094+i*.003
            cx=s*(.116+.006*i)
            plate('Torso','Enamel',[(cx-w,y-.056),(cx+w,y-.056),(cx+w*.97,y+.007),(cx-w*.93,y+.007)],.111-i*.002,.012,1.52)
            for x in (cx-w*.75,cx+w*.75):
                gem('Torso',edge,(x,y-.026,.125-i*.002-1.52*x*x),.004,.004)
    gem('Torso',edge,(0,1.365,.114),.035,.015,12)
    gem('Torso','Signal' if tech else 'Jade',(0,1.365,.128),.020,.009,8)
    # The local -Y axis runs down the arm. Joint anchors are placed by the pose solver.
    for i in range(3):
        y=-.146+i*.047
        r=.103+i*.006
        loft('Shoulder','Enamel',[(y,r,r*.96,0),(y+.032,r*.98,r*.95,0),
             (y+.069,r*.78,r*.77,0)],flutes=flutes,point=.012)
        arc_trim('Shoulder',y,r+.001,r*.96,0,edge,TAU,.012)
        for k in range(-2,3):
            a=k*.49
            gem('Shoulder',edge,(sin(a)*r,y+.012,cos(a)*r*.98),.004,.004)
    loft('Shoulder','Enamel',[(-.03,.114,.11,0),(.018,.105,.098,0),
         (.054,.078,.076,0),(.074,.042,.040,0),(.081,.001,.001,0)],flutes=flutes)
    arc_trim('Shoulder',-.024,.116,.112,0,trim)
    loft('Forearm','Lining',[(.012,.064,.067,0),(.20,.046,.046,0)])
    loft('Forearm','Enamel',[(.023,.063,.066,0),(.058,.071,.071,0),
         (.126,.061,.063,0),(.191,.049,.049,0)],flutes=flutes)
    for y,r in ((.029,.067),(.065,.073),(.182,.053)):
        arc_trim('Forearm',y,r,r,0,edge)
    for i in (-1,0,1):
        tube('Forearm',trim if i==0 else edge,[(i*.024,.071,.072-.004*abs(i)),(i*.017,.172,.054-.003*abs(i))],.0023)
    loft('Shin','Enamel',[(.154,.069,.082,-.105),(.258,.082,.093,-.097),
         (.398,.095,.106,-.09),(.49,.094,.103,-.084)],flutes=flutes)
    for y,rx,rz,z in [(.162,.072,.086,-.105),(.425,.097,.108,-.09),(.475,.096,.106,-.084)]:
        arc_trim('Shin',y,rx,rz,z,edge)
    plate('Shin',edge,[(-.079,.519),(0,.442),(.079,.519),(.064,.586),(0,.609),(-.064,.586)],.032,.019,3.9)
    plate('Shin','Enamel',[(-.073,.521),(0,.458),(.073,.521),(.057,.579),(0,.598),(-.057,.579)],.05,.016,3.9)
    tube('Shin',edge,[(0,.176,-.017),(0,.284,.006),(0,.425,.023),(0,.467,.029)],.004)
    for i in range(3):
        y=.598+i*.08
        r=.099+i*.007
        loft('Thigh','Enamel',[(y,r,r+.012,-.076),(y+.084,r+.005,r+.018,-.076)],4.8,point=.028)
        arc_trim('Thigh',y,r+.002,r+.015,-.076,edge,4.8,.028)
    if tech:
        loft('Helmet','Enamel',[(1.517,.088,.115,-.048),(1.58,.113,.141,-.047),
             (1.682,.124,.145,-.056),(1.737,.114,.129,-.061),(1.786,.072,.09,-.064),
             (1.8,.004,.004,-.066)])
        loft('Helmet','Visor',[(1.616,.119,.152,-.04),(1.671,.13,.161,-.04),
             (1.711,.128,.153,-.045)],2.83,point=.015)
        for y,r in ((1.618,.154),(1.712,.16)):
            arc_trim('Helmet',y,.132,r,-.042,edge,2.89,.015,.006)
        for s in (-1,1):
            plate('Helmet','Titanium',[(s*x,y) for x,y in [(.018,1.531),(.087,1.564),(.114,1.635),(.076,1.611),(.029,1.586)]][::s],.1,.02,5)
            for i in range(3):
                tube('Helmet','Lining',[(s*.035,1.56+.01*i,.118),(s*.062,1.57+.01*i,.105)],.003)
            gem('Helmet','Signal',(s*.084,1.593,.09),.005,.006)
        plate('Helmet','Lining',[(-.03,1.542),(.03,1.542),(.035,1.585),(0,1.597),(-.035,1.585)],.115,.016)
        for i in range(3):
            tube('Helmet',edge,[(-.021,1.555+.01*i,.133),(.021,1.555+.01*i,.133)],.0025)

def write(name, tech):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    parts.clear()
    build(tech)
    # Bake modifiers, then batch by material and anchor for the interactive viewer.
    bpy.ops.object.select_all(action='SELECT')
    bpy.context.view_layer.objects.active = bpy.context.selected_objects[0]
    bpy.ops.object.convert(target='MESH')
    for (anchor,finish), objects in parts.items():
        bpy.ops.object.select_all(action='DESELECT')
        for obj in objects:
            obj.select_set(True)
        target=objects[0]
        bpy.context.view_layer.objects.active=target
        if len(objects)>1:
            bpy.ops.object.join()
        target.name=anchor+'_'+finish
        uv=target.data.uv_layers.new(name='Surface')
        for poly in target.data.polygons:
            normal=poly.normal
            axis=max(range(3),key=lambda i:abs(normal[i]))
            for index in poly.loop_indices:
                p=target.data.vertices[target.data.loops[index].vertex_index].co
                uv.data[index].uv=(p[(axis+1)%3]*3.5,p[(axis+2)%3]*3.5)
    bpy.ops.export_scene.gltf(filepath=str(output/(name+'.glb')),export_format='GLB',
                              export_animations=False,export_yup=True,export_apply=True)

material('Enamel',(.17,.23,.3),.76,.32)
material('Gilt',(.77,.45,.115),.87,.26)
material('Lining',(.024,.018,.017),.04,.76)
material('Titanium',(.3,.37,.43),.88,.34)
material('Signal',(.014,.68,.95),.24,.21,2.7)
material('Jade',(.015,.24,.19),.45,.18)
material('Visor',(.84,.34,.052),.89,.14)
write('dawnwatch', False)
write('sentinel', True)
