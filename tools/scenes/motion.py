"""Two frame strips for the premium animations: a suitcase that turns round, and a macaron that comes apart."""
import os, sys; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../notes/scenes3d/assets')
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
SIZE = (640, 400)
def clear():
    for o in list(S.objects): bpy.data.objects.remove(o, do_unlink=True)
def floor(color):
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0)); put(bpy.context.object, mat('floor', color, .55)); bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 14, 0), rotation=(math.radians(90), 0, 0)); put(bpy.context.object, mat('wall', color, .9))

if not ONLY or 'turn' in ONLY:
    floor('#16325f'); world('#4a6fb0', .35)
    with bpy.data.libraries.load(f'{A}/vintage_suitcase/vintage_suitcase.blend', link=False) as (src, dst): dst.objects = src.objects
    parts = [o for o in dst.objects if o and o.type == 'MESH' and '_01_' in o.name and not any(k in o.name for k in ('LOD1', 'LOD2', 'LOD3'))]
    spin = bpy.data.objects.new('spin', None); S.collection.objects.link(spin)
    for o in parts: S.collection.objects.link(o); o.location.x = 0
    bpy.context.view_layer.update(); v = [o.matrix_world @ Vector(b) for o in parts for b in o.bound_box]; lo = [min(a[i] for a in v) for i in range(3)]; hi = [max(a[i] for a in v) for i in range(3)]
    k = 2.3 / max(hi[i] - lo[i] for i in range(3)); mid = Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]))
    for o in parts: o.location -= mid; o.parent = spin
    for m in {q.material for o in parts for q in o.material_slots}:  # warm tan leather, keeping the grain
        t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color']; src_ = b.links[0].from_socket
        bw = t.nodes.new('ShaderNodeRGBToBW'); c = t.nodes.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].color = rgb('#5a2c12'); c.color_ramp.elements[1].color = rgb('#e0a064'); c.color_ramp.elements[1].position = .2
        t.links.new(src_, bw.inputs[0]); t.links.new(bw.outputs[0], c.inputs[0]); t.links.new(c.outputs[0], b)
    S.view_settings.exposure = 1.1; spin.scale = (k,) * 3; area((-4, -5, 6), (0, 0, 1), 3, 620, '#ffd9ad'); area((5, -3, 3), (0, 0, 1), 3, 200, '#9dc0ff'); area((0, 5, 5), (0, 0, 1), 3, 380, '#ff8a4a')
    for i in range(24): spin.rotation_euler.z = math.radians(i * 15 - 20); import kit; kit.ONLY = None; shoot(f'fx/turn-{i:02}', (0, -8.5, 2.5), (0, 0, .82), 74, SIZE)
    clear()

if not ONLY or 'apart' in ONLY:
    import kit; kit.ONLY = None; S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'
    floor('#fbdfe4'); world('#fff0f3', .7); area((-5, -6, 8), (0, 0, 1.5), 4, 520, '#fff2e0'); area((6, -4, 4), (0, 0, 1.5), 5, 190, '#e9e2ff')
    def lathe(profile, m, n=128):
        v = [(r * math.cos(i * math.tau / n), r * math.sin(i * math.tau / n), z) for i in range(n) for r, z in profile]; q = len(profile)
        f = [(i * q + j, (i + 1) % n * q + j, (i + 1) % n * q + j + 1, i * q + j + 1) for i in range(n) for j in range(q - 1)]
        me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f); o = bpy.data.objects.new('l', me); S.collection.objects.link(o); put(o, m); return o
    shell = mat('shell', '#f59ab2', .48, .3, bump=.06, scale=18, coat=.12); foot = mat('foot', '#f59ab2', .8, .3, bump=.9, scale=14); cream = mat('cream', '#fff3e6', .55, .4, bump=.1); jam = mat('jam', '#d8324f', .18, .5, coat=.6)
    ruff = bpy.data.textures.new('ruff', 'CLOUDS'); ruff.noise_scale = .07
    top = [(.001 + math.sin(t * math.pi / 32) ** .8, .36 * math.cos(t * math.pi / 32) ** .75) for t in range(17)]
    layers = []
    for s, lift in ((1, 1.25), (-1, 0)):
        o = lathe([(a, z * s + .25 * s) for a, z in top], shell); g = lathe([(.001, .1 * s), (.9, .1 * s), (1, .11 * s), (1.055, .15 * s), (1.06, .2 * s), (1.03, .25 * s), (.96, .27 * s)], foot, 220)
        u = g.modifiers.new('s', 'SUBSURF'); u.render_levels = 2; d = g.modifiers.new('d', 'DISPLACE'); d.texture = ruff; d.strength = .09; d.mid_level = .45; layers.append(([o, g], lift))
    layers.append(([lathe([(.001, -.14), (.85, -.14), (.93, -.07), (.955, 0), (.93, .07), (.85, .14), (.001, .14)], cream)], .47)); layers.append(([lathe([(.001, -.03), (.58, -.03), (.62, 0), (.58, .05), (.001, .07)], jam)], .84))
    for i in range(20):
        t = i / 19; e = t * t * (3 - 2 * t)
        for obs, lift in layers:
            for o in obs: o.location.z = .64 + lift * .98 * e
        shoot(f'fx/apart-{i:02}', (0, -10, 3.3), (0, 0, 1.22), 74, SIZE)
