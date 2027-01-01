"""The insurance site's world: one house at dusk with the lights on, the car under cover, the suitcase by the door."""
import os, re, sys, random; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
random.seed(3); S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = 0.75
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../notes/scenes3d/assets')
def asset(name, only=''):  # the whole model as one collection, to place as often as needed
    with bpy.data.libraries.load(f'{A}/{name}/{name}.blend', link=False) as (src, dst): dst.objects = src.objects
    c = bpy.data.collections.new(name)
    for o in dst.objects:
        if o and o.type == 'MESH' and re.search(only, o.name) and not re.search('LOD[123]|geometry_nodes', o.name): c.objects.link(o)
    return c
def place(c, loc, rot=0, k=1):
    o = bpy.data.objects.new(c.name, None); o.instance_type = 'COLLECTION'; o.instance_collection = c; S.collection.objects.link(o); o.location = loc; o.rotation_euler.z = math.radians(rot); o.scale = (k,) * 3 if not isinstance(k, tuple) else k; return o
def size(c):
    bpy.context.view_layer.update(); v = [o.matrix_world @ Vector(b) for o in c.objects for b in o.bound_box]; return [round(max(a[i] for a in v) - min(a[i] for a in v), 2) for i in range(3)], [round(min(a[i] for a in v), 2) for i in range(3)]
L = {'case': asset('vintage_suitcase', '_01_'), 'jacaranda_tree': asset('jacaranda_tree', 'tree_(trunk_)?LOD0')}
for q in 'abcd': L['s3' + q] = asset('shrub_03', f'_{q}_'); L['s4' + q] = asset('shrub_04', f'_{q}_')
for c in L.values():
    for o in c.objects: o.location.x = 0
L |= {n: asset(n) for n in ('covered_car', 'Sofa_01', 'modern_ceiling_lamp_01', 'potted_plant_04')}
def tint(m, dark, light, at):  # keep a model's texture detail but change its colour
    t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color']; src = b.links[0].from_socket
    bw = t.nodes.new('ShaderNodeRGBToBW'); k = t.nodes.new('ShaderNodeValToRGB'); k.color_ramp.elements[0].color = rgb(dark); k.color_ramp.elements[1].color = rgb(light); k.color_ramp.elements[1].position = at
    t.links.new(src, bw.inputs[0]); t.links.new(bw.outputs[0], k.inputs[0]); t.links.new(k.outputs[0], b)
for m in {s.material for o in L['covered_car'].objects if o.name == 'covered_car' for s in o.material_slots}: tint(m, '#5f6f8c', '#e6ebf3', .22)
for m in {s.material for o in L['case'].objects for s in o.material_slots}: tint(m, '#4a2410', '#d08a4c', .2)
wall = mat('wall', '#e9e6df', 0.85, bump=0.15, scale=30); roof = mat('roof', '#232a35', 0.45, metal=0.6); frame = mat('frame', '#1a1f28', 0.4); wood = mat('wood', '#a8713f', 0.6, bump=0.3, scale=9)
inside = mat('inside', '#f3e2c4', 0.9); floor = mat('floor', '#9c6a3d', 0.4); stone = mat('stone', '#8f9299', 0.45, bump=0.3, scale=12); wet = mat('wet', '#4b505a', 0.16, bump=0.25, scale=3); soil = mat('soil', '#1d3a22', 0.95, bump=1, scale=40); door = mat('door', '#1f3c6e', 0.35, coat=0.4); brass = mat('brass', '#d8a24a', 0.25, metal=1); curtain = mat('curtain', '#fff3dd', 0.9)
glass = bpy.data.materials.new('glass'); glass.use_nodes = True; t = glass.node_tree; t.nodes.clear(); o_ = t.nodes.new('ShaderNodeOutputMaterial'); mx = t.nodes.new('ShaderNodeMixShader'); tr = t.nodes.new('ShaderNodeBsdfTransparent'); gl = t.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.02; mx.inputs[0].default_value = 0.09
t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(gl.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], o_.inputs[0])
WARM = '#ffc07a'
# ground
bpy.ops.mesh.primitive_plane_add(size=160, location=(0, 0, 0)); put(bpy.context.object, soil)
box((6.9, -6.5, 0.03), (6.2, 15, 0.1), wet, 0.01); box((0.6, -7.2, 0.04), (1.7, 13.2, 0.1), wet, 0.01); box((0.6, -0.95, 0.12), (3.4, 2.0, 0.24), stone, 0.02); box((0.6, -2.2, 0.06), (2.6, 0.6, 0.12), stone, 0.02)
# lawn: short blades scattered over the front garden
blade = bpy.data.meshes.new('blade'); blade.from_pydata([(-.006, 0, 0), (.006, 0, 0), (.004, .012, .05), (-.004, .012, .05), (0, .04, .095)], [], [(0, 1, 2, 3), (3, 2, 4)]); bo = bpy.data.objects.new('blade', blade); bo.data.materials.append(mat('grass', '#3f7a3c', 0.55, sss=0.1))
hid = bpy.data.collections.new('hid'); hid.objects.link(bo)
for (cx, cy, w, d, n) in ((-6.6, -6.5, 12.6, 14, 420000), (2.65, -7.2, 2.2, 12.6, 85000), (13.5, -5, 7, 16, 150000)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(cx, cy, 0.02)); g = bpy.context.object; g.scale = (w, d, 1); bpy.ops.object.transform_apply(location=False, rotation=False); put(g, soil)
    ps = g.modifiers.new('p', 'PARTICLE_SYSTEM').particle_system.settings; ps.type = 'HAIR'; ps.count = n; ps.render_type = 'OBJECT'; ps.instance_object = bo; ps.particle_size = 0.9; ps.size_random = 0.55; ps.hair_length = 1; ps.use_advanced_hair = True; ps.use_rotations = True; ps.rotation_mode = 'NOR_TRI' if 'NOR_TRI' in [e.identifier for e in ps.bl_rna.properties['rotation_mode'].enum_items] else 'GLOB_Z'; ps.phase_factor_random = 2; ps.rotation_factor_random = 0.12
# house: x -5.5..3.5, y 0..8, eaves 5.5, ridge 8.6 along x? the gable faces the street
X0, X1, Y0, Y1, EV, RG = -5.6, 3.4, 0, 9, 5.3, 8.7; MX = (X0 + X1) / 2; T = 0.22
holes = [(-4.5, 0.45, 3.4, 2.35), (-4.5, 3.35, 1.9, 1.7), (-1.9, 3.35, 1.5, 1.7), (0.35, 3.35, 2.0, 1.7), (2.0, 0.24 + 0.9, 0.9, 1.5)]  # x, z, width, height
doorway = (-0.05, 0.24, 1.3, 2.35)
pts = [(X0, 0), (X1, 0), (X1, EV), (MX, RG), (X0, EV)]
me = bpy.data.meshes.new('front'); me.from_pydata([(x, y, z) for y in (Y0, Y0 + T) for x, z in pts], [], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(i, i + 5, (i + 1) % 5 + 5, (i + 1) % 5) for i in range(5)]); front = bpy.data.objects.new('front', me); S.collection.objects.link(front); me.materials.append(wall)
import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me)
for (x, z, w, h) in holes + [doorway]:
    c = box((x + w / 2, Y0 + T / 2, z + h / 2), (w, 1, h), None, 0) if False else None
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x + w / 2, Y0 + T / 2, z + h / 2)); c = bpy.context.object; c.scale = (w, 1, h); bpy.ops.object.transform_apply(location=False, rotation=False); c.hide_render = True; c.display_type = 'WIRE'
    m = front.modifiers.new('h', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.5, depth=1, location=(MX, Y0 + .1, 6.75), rotation=(math.radians(90), 0, 0)); c = bpy.context.object; c.hide_render = True; m = front.modifiers.new('h', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
ring((MX, Y0 + .05, 6.75), .5, .05, frame, (math.radians(90), 0, 0))
for x in (X0 + T / 2, X1 - T / 2): box((x, (Y0 + Y1) / 2, EV / 2), (T, Y1 - Y0, EV), wall, 0)
box((MX, Y1, EV / 2), (X1 - X0, T, EV), wall, 0); box((MX, (Y0 + Y1) / 2, 3.0), (X1 - X0 - .1, Y1 - Y0 - .1, 0.25), inside, 0); box((MX, (Y0 + Y1) / 2, 0.2), (X1 - X0 - .1, Y1 - Y0 - .1, 0.08), floor, 0); box((MX, 4.6, 2.7), (X1 - X0 - .4, 0.1, 5.2), inside, 0); box((MX, 4.5, 5.35), (X1 - X0 - .4, 8.6, 0.08), inside, 0)
for z in (0, 3.1): box((-0.5, 2.5, z + 1.5), (0.1, 4.2, 2.9), inside, 0)
# roof with raised seams
ang = math.atan2(RG - EV, MX - X0); ln = math.hypot(RG - EV, MX - X0) + 0.55
for s in (-1, 1):
    cx = MX + s * (ln / 2 - .0) * math.cos(ang); cz = RG + .16 - (ln / 2) * math.sin(ang)
    box((cx, (Y0 + Y1) / 2, cz), (ln, Y1 - Y0 + 1.0, 0.18), roof, 0.01, (0, s * ang, 0))
    for i in range(14): box((cx + s * .0 + math.sin(ang) * .1 * s, Y0 - .42 + i * .76, cz + math.cos(ang) * .1), (ln, 0.035, 0.07), roof, 0, (0, s * ang, 0))
box((-3.9, 6, 8.1), (0.9, 0.9, 2.4), wall, 0.02); box((-3.9, 6, 9.35), (1.05, 1.05, 0.12), roof, 0.02)
# window frames, panes, curtains
for (x, z, w, h) in holes:
    for (cx, cz, sx, sz) in ((x + w / 2, z, w + .12, .09), (x + w / 2, z + h, w + .12, .09), (x, z + h / 2, .09, h), (x + w, z + h / 2, .09, h)): box((cx, Y0 + .06, cz), (sx, .16, sz), frame, 0.01)
    k = 3 if w > 3 else 2 if w > 1.2 else 1
    for i in range(1, k): box((x + w * i / k, Y0 + .08, z + h / 2), (.06, .1, h), frame, 0)
    if z > 2: box((x + w / 2, Y0 + .08, z + h * .68), (w, .08, .045), frame, 0)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x + w / 2, Y0 + .1, z + h / 2), rotation=(math.radians(90), 0, 0)); g = bpy.context.object; g.scale = (w, h, 1); put(g, glass, False)
    for side in (0, 1):
        cw = w * .15
        for j in range(5): tube((x + (cw * (j + .5) / 5 if side == 0 else w - cw * (j + .5) / 5), Y0 + .42 + .04 * (j % 2), z + h / 2), cw / 7, h + .1, curtain, 0.005, verts=16)
    box((x + w / 2, Y0 - .08, z - .06), (w + .3, .3, .07), stone, 0.01)
# front door, slatted timber porch and its lamp
box((0.6, 0.12, 0.24 + 1.17), (1.18, 0.1, 2.3), door, 0.02); tube((0.18, 0.02, 1.35), .025, .7, brass, 0.005)
for i in range(3): box((0.6, 0.05, 0.75 + i * .68), (.72, .05, .46), door, 0.02)
box((0.6, -0.85, 2.95), (3.5, 1.9, 0.16), roof, 0.02)
for i in range(18): box((-1.05 + i * .195, -0.85, 2.85), (.11, 1.8, .05), wood, 0.005)
for x in (-1.0, 2.2): box((x, -1.65, 1.5), (.13, .13, 2.75), wood, 0.01)
tube((0.6, -0.75, 2.78), .14, .06, mat('lamp', '#ffd9a0', emit=18), .01)
for x in (-0.38, 1.58): tube((x, -.06, 1.95), .06, .26, mat('sconce', '#ffcf8a', emit=22), .02)
# carport
box((6.9, 2.2, 2.85), (6.5, 7.6, 0.2), roof, 0.02)
for i in range(30): box((3.85 + i * .21, 2.2, 2.72), (.12, 7.4, .05), wood, 0.004)
for x in (3.95, 9.95): box((x, -1.35, 1.38), (.16, .16, 2.72), wood, 0.01)
box((6.9, 5.9, 1.38), (6.3, .15, 2.7), wood, 0)
for i in range(40): box((3.85 + i * .157, 5.78, 1.38), (.1, .08, 2.7), wood, 0.004)
box((9.95, 3.8, 1.38), (.15, 4.3, 2.7), wall, 0)
for x in (5.4, 8.4): tube((x, 1.0, 2.66), .1, .05, mat('spot', '#ffd9a0', emit=25), .01); area((x, 1.0, 2.6), (x, 1, 0), .3, 130, WARM)
place(L['covered_car'], (6.9, 1.7, 0.08), 0)
place(L['case'], (1.62, -1.05, 0.25), -16, 1.1)
# rooms
place(L['Sofa_01'], (-2.9, 3.4, .25), 0, 1.0); place(L['modern_ceiling_lamp_01'], (-2.8, 2.2, 2.9), 0, 1.4); place(L['potted_plant_04'], (-4.6, 1.2, .25), 0, 1.8)
for (x, y, z, pw) in ((-2.8, 2.0, 2.6, 190), (1.5, 2.2, 2.6, 90), (-2.9, 2.0, 5.1, 130), (1.5, 2.0, 5.1, 100)): area((x, y, z), (x, y, 0), 1.2, pw, WARM)
for x, z, w, h in ((-3.7, 1.5, .8, 1.0), (-2.1, 1.7, .6, .8)): box((x, 4.5, z + .7), (w, .04, h), mat('art', random.choice(['#35558c', '#c26a3a']), .8), .01)
area((0.6, -0.8, 2.7), (0.6, -0.9, 0), .5, 75, WARM)
box((MX, .7, 6.75), (1.3, .05, 1.3), mat('attic', '#ffcf96', emit=.9), 0)
# planting
def bed(x0, x1, y, k, n):  # a mixed planting bed
    for i in range(n): place(L[random.choice(('s3', 's4', 's4')) + random.choice('abcd')], (random.uniform(x0, x1), y + random.uniform(-.35, .35), .02), random.uniform(0, 360), k * random.uniform(.8, 1.25))
bed(-5.5, -1.7, -.6, 1.9, 60); bed(2.5, 3.7, -.6, 2.0, 22); bed(-9.5, -6, .6, 3.0, 60); bed(10.4, 15, -.2, 3.0, 55); bed(-.9, -.5, -6.5, 1.3, 0)
for x, y, k, a in ((-13.5, 15, .5, 20), (-22, 24, .62, 120), (17, 17, .55, 200), (9, 24, .6, 60), (-7, 30, .6, 310), (27, 26, .7, 20), (-34, 30, .75, 250)): place(L['jacaranda_tree'], (x, y, -.1), a, k)
for i in range(16): box((-20 + i * 2.6 if i < 4 else 11.5 + (i - 4) * 2.6, 10.5, .85), (2.6, .08, 1.7), wood, 0)
for x, y in ((-.55, -4.2), (1.75, -6.2), (-.55, -8.2)): tube((x, y, .28), .05, .5, frame, .01); tube((x, y, .5), .055, .07, mat('path', '#ffcf8a', emit=14), .01); area((x, y, .62), (x, y - .2, 0), .25, 7, WARM)
# dusk sky: deep navy overhead, clear blue, a last warm line at the horizon
w = world('#0d1f45', 1); t = w.node_tree; bg = next(n for n in t.nodes if n.type == 'BACKGROUND'); co = t.nodes.new('ShaderNodeTexCoord'); se = t.nodes.new('ShaderNodeSeparateXYZ'); ra = t.nodes.new('ShaderNodeValToRGB'); e = ra.color_ramp.elements
for pos, col in ((0, '#f0a36a'), (.045, '#c69aa0'), (.13, '#5d83bd'), (.32, '#1f4180'), (.7, '#0e2450')):
    k = e[0] if pos == 0 else e.new(pos); k.position = pos; k.color = rgb(col)
e.remove(e[-1]) if e[-1].position == 1 else None
t.links.new(co.outputs['Generated'], se.inputs[0]); t.links.new(se.outputs[2], ra.inputs[0]); t.links.new(ra.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .95
area((-18, -22, 16), (0, 0, 2), 14, 900, '#7fa6e8')
shoot('ins-home', (-7.6, -19.5, 1.7), (-5.2, 0, 4.55), 29, (2400, 1400)); shoot('ins-car', (2.6, -12.6, 1.55), (4.6, 0, 2.5), 33, (2400, 1400)); shoot('ins-travel', (-2.6, -8.2, 1.3), (-.75, 0, 1.95), 34, (2400, 1400))
# The hero flies one camera between these, so they carry 40% spare picture (same camera, wider view). Keep the numbers equal to CAMS in src/scripts/house-camera.ts.
WIDE = {'home': ((-7.6, -19.5, 1.7), (-5.2, 0, 4.55), 29), 'car': ((2.6, -12.6, 1.55), (4.6, 0, 2.5), 33), 'travel': ((-2.6, -8.2, 1.3), (-.75, 0, 1.95), 34)}
TALL = {'home': ((-4.6, -23, 1.8), (-.55, 0, 6.9), 42), 'car': ((4.5, -14.8, 1.6), (6.5, 0, 4.9), 36), 'travel': ((-1.0, -16, 1.5), (.9, 0, 5.5), 41)}
def fly(tag=''):
    for k in WIDE if not tag else ['home']:
        p, a, l = WIDE[k]; shoot(f'ins-{k}-wide{tag}', p, a, l / 1.4, (2800, 1633)); p, a, l = TALL[k]; shoot(f'ins-{k}-tall{tag}', p, a, l / 1.4, (1540, 2100))
fly()
# the same evening before anyone is home: every warm lamp off
for o in S.objects:
    if o.type == 'LIGHT' and o.data.color[2] < .6: o.hide_render = True
for m in bpy.data.materials:
    for n in (m.node_tree.nodes if m.node_tree else ()):
        if n.type == 'BSDF_PRINCIPLED' and n.inputs['Emission Strength'].default_value: n.inputs['Emission Strength'].default_value = 0
fly('-dark')
