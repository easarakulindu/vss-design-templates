"""Shared helpers for the sample-site scenes. Run: blender -b -P tools/scenes/<scene>.py -- <out-folder> [scale] [samples]"""
import bpy, sys, math, os
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
OUT = args[0]; SCALE = float(args[1]) if len(args) > 1 else 1; SAMPLES = int(args[2]) if len(args) > 2 else 192
ONLY = args[3].split(',') if len(args) > 3 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'
p = bpy.context.preferences.addons['cycles'].preferences
for kind in ('OPTIX', 'CUDA'):
    try:
        p.compute_device_type = kind; p.get_devices()
        for d in p.devices: d.use = d.type == kind
        S.cycles.device = 'GPU'; break
    except TypeError: pass
S.cycles.samples = SAMPLES; S.cycles.use_denoising = True; S.cycles.max_bounces = 8
S.render.use_persistent_data = True

def rgb(h):  # '#rrggbb' as a linear colour
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v) + (1,)

def mat(name, color, rough=0.5, sss=0, metal=0, emit=0, bump=0, scale=6, sheen=0, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree
    b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); i = b.inputs
    i['Base Color'].default_value = rgb(color); i['Roughness'].default_value = rough; i['Metallic'].default_value = metal
    i['Subsurface Weight'].default_value = sss; i['Subsurface Radius'].default_value = (1, 0.5, 0.35); i['Subsurface Scale'].default_value = 0.12
    i['Sheen Weight'].default_value = sheen; i['Coat Weight'].default_value = coat
    if emit: i['Emission Color'].default_value = rgb(color); i['Emission Strength'].default_value = emit
    if bump:
        co = t.nodes.new('ShaderNodeTexCoord'); n = t.nodes.new('ShaderNodeTexNoise'); u = t.nodes.new('ShaderNodeBump')
        n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 5; u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = 0.05
        t.links.new(co.outputs['Object'], n.inputs['Vector']); t.links.new(n.outputs[0], u.inputs['Height']); t.links.new(u.outputs[0], i['Normal'])
    return m

def put(o, m=None, smooth=True):
    if m: o.data.materials.append(m)
    if smooth:
        for f in o.data.polygons: f.use_smooth = True
    return o

def ball(loc, r, m, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=loc, rotation=rot); o = bpy.context.object; o.scale = scale; return put(o, m)

def box(c, size, m, bevel=0.02, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot); o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4 if bevel > 0.04 else 2
    return put(o, m, False)

def tube(loc, r, h, m, bevel=0.05, rot=(0, 0, 0), verts=96):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot); o = bpy.context.object
    b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 6; b.limit_method = 'ANGLE'
    put(o, m); bpy.ops.object.shade_smooth_by_angle(angle=0.6); return o

def ring(loc, R, r, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=128, minor_segments=32, location=loc, rotation=rot); return put(bpy.context.object, m)

def area(loc, aim, size, power, color='#ffffff'):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.size = size; l.color = rgb(color)[:3]
    o = bpy.data.objects.new('a', l); S.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def world(color, power):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    b.inputs[0].default_value = rgb(color); b.inputs[1].default_value = power; return w

def shoot(name, loc, aim, lens, size, fstop=0, focus=None, shift=(0, 0)):
    if ONLY and name not in ONLY: return
    c = bpy.data.cameras.new(name); o = bpy.data.objects.new(name, c); S.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.sensor_fit = 'HORIZONTAL'; c.shift_x, c.shift_y = shift
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus or aim) - Vector(loc)).length
    S.camera = o; S.render.resolution_x, S.render.resolution_y = size; S.render.resolution_percentage = int(100 * SCALE)
    S.render.image_settings.file_format = 'PNG'; S.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)
