import os, sys, random; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
S.view_settings.view_transform = 'Standard'; random.seed(4)
P = dict(pink='#f9bccb', mint='#bfe6d0', lilac='#d3c2f0', butter='#fbe6a4', sky='#bcdcf3', peach='#fcceb0')
shell = {k: mat('s' + k, v, 0.48, 0.3, bump=0.06, scale=18, coat=0.12) for k, v in P.items()}; foot = {k: mat('f' + k, v, 0.8, 0.3, bump=0.9, scale=14) for k, v in P.items()}
cream = mat('cream', '#fff3e6', 0.55, 0.4, bump=0.1); paper = {k: mat('p' + k, v, 0.85) for k, v in dict(wall='#fbdfe4', floor='#fce6ea', arch='#d9cdf3', step='#c9ead9', step2='#fdeebc', dark='#f6c6d2').items()}
def lathe(profile, m, n=96):  # turn a side outline round the upright axis
    v, f = [], []
    for i in range(n):
        a = i * math.tau / n
        for r, z in profile: v.append((r * math.cos(a), r * math.sin(a), z))
    k = len(profile)
    for i in range(n):
        for j in range(k - 1): a, b = i * k + j, ((i + 1) % n) * k + j; f.append((a, b, b + 1, a + 1))
    me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f); o = bpy.data.objects.new('l', me); S.collection.objects.link(o); put(o, m); me.update(); return o
ruff = bpy.data.textures.new('ruff', 'CLOUDS'); ruff.noise_scale = 0.07
def macaron(loc, k, r=1, tilt=(0, 0, 0)):
    top = [(0.001 + math.sin(t * math.pi / 2 / 16) ** 0.8, 0.27 + 0.36 * math.cos(t * math.pi / 2 / 16) ** 0.75) for t in range(17)]
    root = bpy.data.objects.new('m', None); S.collection.objects.link(root); parts = []
    for s in (1, -1):
        o = lathe([(a, z * s) for a, z in top], shell[k]); parts.append(o)
        g = lathe([(0.9, 0.12 * s), (1.0, 0.13 * s), (1.055, 0.17 * s), (1.06, 0.22 * s), (1.03, 0.27 * s), (0.96, 0.29 * s)], foot[k], 220); u = g.modifiers.new('s', 'SUBSURF'); u.render_levels = 2; u.levels = 2
        d = g.modifiers.new('d', 'DISPLACE'); d.texture = ruff; d.strength = 0.11; d.mid_level = 0.45; parts.append(g)
    parts.append(lathe([(0.001, -0.14), (0.85, -0.14), (0.93, -0.08), (0.955, 0), (0.93, 0.08), (0.85, 0.14), (0.001, 0.14)], cream))
    for o in parts: o.parent = root
    root.location = loc; root.scale = (r,) * 3; root.rotation_euler = (*tilt[:2], random.random() * 6)
def stack(x, y, z, ks, r=0.62):
    for i, k in enumerate(ks): macaron((x + random.uniform(-.05, .05), y, z + r * 0.63 + i * r * 1.22), k, r, (random.uniform(-.05, .05), random.uniform(-.05, .05), 0))
# set: curved wall, arch, round plinths
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); put(bpy.context.object, paper['floor'])
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 5, 0), rotation=(math.radians(90), 0, 0)); put(bpy.context.object, paper['wall'])
bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=2.75, depth=0.5, location=(3.3, 3.6, 3.1), rotation=(math.radians(90), 0, 0)); put(bpy.context.object, paper['arch']); bpy.ops.object.shade_smooth_by_angle(angle=.6)
box((3.3, 3.63, 1.55), (5.5, 0.5, 3.1), paper['arch'], 0)
tube((3.3, 1.4, 0.35), 1.75, 0.7, paper['step'], 0.07); tube((1.25, 0.3, 0.2), 1.05, 0.4, paper['step2'], 0.06); tube((5.5, 0.5, 0.55), 1.0, 1.1, paper['dark'], 0.07)
stack(3.3, 1.35, 0.7, ['pink', 'butter', 'mint', 'lilac'], 0.78); stack(1.2, 0.2, 0.4, ['sky', 'pink', 'butter'], 0.62); stack(5.5, 0.45, 1.1, ['lilac', 'mint'], 0.66)
macaron((3.15, -1.0, 0.66), 'peach', 0.66, (math.radians(76), 0, 0)); bpy.context.view_layer.update()
macaron((4.75, -1.25, 0.4), 'mint', 0.62); macaron((6.75, -0.55, 0.42), 'sky', 0.66); macaron((-.35, -.75, .38), 'lilac', .6)
ball((0.25, 1.7, 0.45), 0.45, paper['dark']); ball((7.1, 2.1, 0.7), 0.7, paper['step2'])
world('#fff0f3', 0.75); area((-6, -7, 9), (3, 1, 1), 5, 720, '#fff2e0'); area((10, -5, 6), (3, 1, 1), 6, 260, '#e9e2ff')
shoot('pastel', (1.0, -13, 3.1), (1.0, 0, 2.3), 42, (2000, 1250), 3, (3.3, .6, 2))
shoot('pastel-phone', (3.25, -15, 4.2), (3.25, 0, 4.0), 68, (1000, 1250), 3, (3.3, .6, 2))
