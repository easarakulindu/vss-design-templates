import os, sys; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
S.view_settings.view_transform = 'Standard'
C = {k: mat(k, v, 0.62, 0.25, bump=0.35, scale=5, sheen=0.15) for k, v in dict(sky='#8fd0f5', grass='#7fcf6a', grass2='#58b45a', cloud='#fff6ea', bear='#c9803f', cream='#ffe3b8', red='#f2604f', orange='#ff9a3d',
     yellow='#ffce3f', blue='#4a8df0', purple='#9a6be0', pink='#ff8fb0', brown='#7a4526', trunk='#9c6239').items()}
C['black'] = mat('black', '#1d1420', 0.25)
tex = bpy.data.textures.new('lump', 'CLOUDS'); tex.noise_scale = 0.55
def hand(o, k=0.05):  # slightly uneven, as if pressed by hand
    d = o.modifiers.new('d', 'DISPLACE'); d.texture = tex; d.strength = k; d.texture_coords = 'GLOBAL'; d.mid_level = 0.5; return o
def blob(parts, m, size=0.045):  # press several shapes into one lump
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = size; r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = 0.6; s.iterations = 9; o.data.materials.clear(); o.data.materials.append(m); return hand(o)
# backdrop and hills
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 9, 8), rotation=(math.radians(90), 0, 0)); put(bpy.context.object, mat('wall', '#8fd6fb', 0.8, bump=0.12, scale=1.2))
hand(ball((0, 3, -7.4), 8, C['grass'], (2.2, 1, 1)), 0.12); hand(ball((-8, 6, -6.6), 8, C['grass2'], (1.2, 0.6, 1)), 0.12); hand(ball((9, 6.4, -6.2), 8, C['grass2'], (1.1, 0.6, 1)), 0.12)
bpy.ops.mesh.primitive_plane_add(size=50, location=(0, -6, -0.55)); hand(put(bpy.context.object, C['grass']), 0.02)
# rainbow and sun
for i, k in enumerate(('red', 'orange', 'yellow', 'blue', 'purple')): hand(ring((1.4, 4.6, 0.2), 5.3 - i * 0.56, 0.31, C[k], (math.radians(90), 0, 0)), 0.06)
SUN = Vector((-6.1, 6, 5.0)); hand(ball(SUN, 0.95, C['yellow'], (1, 0.5, 1)))
for i in range(10): a = i * math.tau / 10; hand(ball(SUN + Vector((1.5 * math.cos(a), 0, 1.5 * math.sin(a))), 0.25, C['orange'], (1.3, 0.8, 0.75), (0, -a, 0)), 0.03)
def cloud(x, y, z, k): blob([ball((x + a * k, y, z + b * k), r * k, None) for a, b, r in ((-1, 0, .6), (-.3, .35, .8), (.55, .15, .7), (1.2, -.05, .5), (.1, -.15, .7))], C['cloud'], 0.07 * k)
cloud(-2.7, 5.4, 6.2, 0.85); cloud(6.9, 5, 5.6, 1.05); cloud(-8.3, 4.6, 2.9, 0.7)
def tree(x, y, z, k, c):
    hand(tube((x, y, z + 0.5 * k), 0.17 * k, 1.1 * k, C['trunk'], 0.05)); blob([ball((x + a * k, y, z + b * k), r * k, None) for a, b, r in ((0, 1.5, .62), (-.35, 1.2, .45), (.38, 1.2, .48), (0, 1.95, .42))], C[c], 0.05)
tree(-7, 2.6, 0.35, 1.25, 'grass2'); tree(7.6, 2.8, 0.45, 1.5, 'grass2'); tree(-5.6, 3.3, 0.5, 0.9, 'grass2')
# PLAY in clay letters
font = bpy.data.fonts.load(os.path.join(os.path.dirname(__file__), '../../notes/scenes3d/assets/fredoka.ttf'))
x = -4.75
for ch, k, r, dz in (('P', 'red', 5, 0), ('L', 'yellow', -5, .05), ('A', 'blue', 4, 0), ('Y', 'pink', -6, .05)):
    t = bpy.data.curves.new(ch, 'FONT'); t.body = ch; t.font = font; t.size = 3.15; t.extrude = 0.2; t.bevel_depth = 0.17; t.bevel_resolution = 8; t.resolution_u = 16
    o = bpy.data.objects.new(ch, t); S.collection.objects.link(o); o.rotation_euler = (math.radians(86), 0, 0); bpy.context.view_layer.update(); w = o.dimensions.x
    bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.convert(target='MESH'); o = bpy.context.object
    x0 = min(v.co.x for v in o.data.vertices); o.location = (x - x0, 0, -0.02 + dz); o.rotation_euler = (math.radians(86), math.radians(r), 0)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = 0.035; m.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 6; o.data.materials.append(C[k]); hand(o, 0.07)
    x += w + 0.12
# the bear, sitting beside the letters
bears = set(bpy.data.objects); B = Vector((4.15, -0.7, -0.22))
def b(x, y, z): return B + Vector((x, y, z))
blob([ball(b(0, .1, 0.95), 1.0, None, (1, .9, 1.05)), ball(b(0, 0, 2.5), 0.95, None, (1.1, .95, .95)), ball(b(-.78, .1, 3.25), .34, None), ball(b(.78, .1, 3.25), .34, None),
      ball(b(-1.02, -.35, 1.35), .36, None, (.8, .9, 1.5), (0, .7, 0)), ball(b(1.18, -.1, 1.95), .34, None, (.8, .9, 1.7), (0, .75, 0)), ball(b(-.62, -.85, .3), .46, None, (.95, 1.25, .9)), ball(b(.62, -.85, .3), .46, None, (.95, 1.25, .9))], C['bear'])
hand(ball(b(0, -.62, 1.0), .66, C['cream'], (1, .5, 1.1))); hand(ball(b(0, -.82, 2.28), .42, C['cream'], (1.15, .7, .85)))
ball(b(0, -1.13, 2.45), .14, C['brown'], (1.3, .8, .9))
for s in (-1, 1):
    ball(b(.38 * s, -.86, 2.68), .105, C['black']); ball(b(.38 * s + .03, -.955, 2.72), .03, C['cloud']); hand(ball(b(.66 * s, -.72, 2.36), .17, C['pink'], (1, .45, .8)), .02)
    hand(ball(b(.78 * s, -.14, 3.25), .19, C['cream'], (1, .6, 1)), .02); hand(ball(b(.62 * s, -1.38, .34), .25, C['cream'], (1, .4, 1)), .02)
hand(ring(b(0, 0, 1.72), .72, .17, C['red'], (.08, 0, 0))); hand(ball(b(.42, -.78, 1.38), .22, C['red'], (.7, .5, 1.5), (0, -.25, 0)), .03)
ring(b(0, -1.1, 2.2), .12, .022, C['brown'], (1.45, 0, 0))
bears = set(bpy.data.objects) - bears
# small things on the grass
for X, Y, k in ((-5.9, -1.5, 'pink'), (-4.5, -2.3, 'yellow'), (1.9, -2.2, 'pink'), (6.2, -1.9, 'yellow'), (-2.1, -2.6, 'orange')):
    hand(tube((X, Y, -.3), .05, .55, C['grass2'], .02), .02)
    for i in range(5): a = i * math.tau / 5; ball((X + .2 * math.cos(a), Y - .05, .12 + .2 * math.sin(a)), .15, C[k], (1, .6, 1))
    ball((X, Y - .13, .12), .12, C['cloud' if k == 'yellow' else 'yellow'])
for X, Y, r, k in ((-6.9, -1.1, .5, 'blue'), (6.7, -.5, .42, 'orange')): hand(ball((X, Y, -.55 + r), r, C[k]), .03)
world('#dff1ff', 0.55); area((-7, -9, 11), (0, 0, 1), 6, 1500, '#fff1da'); area((9, -7, 5), (1, 0, 1), 7, 420, '#dbe6ff'); area((0, 3.5, 11), (0, 8, 3), 6, 350)
shoot('clay', (0, -17, 3.3), (0, 0, 2.55), 42, (2000, 1250), 2.2, (0, -.5, 2))
# phone: the letters hang in the sky above the bear
for o in bears: o.location += Vector((-4.1, -1.6, -0.33))
for o in S.objects:
    if o.name in 'PLAY': o.location += Vector((1.15, 0, 4.35))
    elif o.name.startswith('Torus') and o not in bears: o.location.x -= 1.4
shoot('clay-phone', (0, -20, 3.4), (0, 0, 3.35), 72, (1000, 1250), 2.2, (0, -2, 3))
