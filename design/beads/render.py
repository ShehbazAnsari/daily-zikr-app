# The three stones of the next release, rendered in Blender (pip install bpy): python3 design/beads/render.py out_dir
import bpy, math, sys
OUT = sys.argv[1]
def scene(level=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = 160; s.cycles.use_denoising = True
    s.cycles.max_bounces = 14; s.cycles.transmission_bounces = 14
    s.render.resolution_x = s.render.resolution_y = 512; s.render.film_transparent = True
    s.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links; bg = n["Background"]; bg.inputs[1].default_value = level
    g = n.new("ShaderNodeTexCoord"); x = n.new("ShaderNodeSeparateXYZ"); q = n.new("ShaderNodeMapRange"); q.inputs[1].default_value = -1; ra = n.new("ShaderNodeValToRGB")
    l.new(g.outputs["Generated"], x.inputs[0]); l.new(x.outputs[2], q.inputs[0]); l.new(q.outputs[0], ra.inputs[0]); l.new(ra.outputs[0], bg.inputs[0])
    e = ra.color_ramp.elements; e[0].color = (.30, .17, .11, 1); e[1].color = (1, .97, .92, 1)
    for at, c in ((.34, (.75, .52, .40, 1)), (.47, (.05, .03, .03, 1)), (.56, (.10, .07, .07, 1)), (.68, (.80, .74, .70, 1))): k = e.new(at); k.color = c
    c = bpy.data.objects.new("c", bpy.data.cameras.new("c")); s.collection.objects.link(c); c.location = (0, -10, 0); c.rotation_euler = (math.pi / 2, 0, 0)
    c.data.type = "ORTHO"; c.data.ortho_scale = 2.04; s.camera = c
    def area(loc, size, power, col=(1, 1, 1)):
        l = bpy.data.lights.new("a", "AREA"); l.size = size; l.energy = power; l.color = col
        o = bpy.data.objects.new("a", l); s.collection.objects.link(o); o.location = loc
        import mathutils; o.rotation_euler = (-mathutils.Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    area((-3.2, -4, 4.2), 2.2, 520); area((4, -3, 1), 3, 130, (1, .93, .85)); area((0, -2, -5), 4, 120, (1, .86, .72)); area((0, 4, 3), 5, 200, (.85, .9, 1))
    return s
def mat(o):
    m = bpy.data.materials.new("m"); m.use_nodes = True; o.data.materials.append(m); return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes["Principled BSDF"]
def ball(r=1.0, seg=192):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=seg // 2); o = bpy.context.object; bpy.ops.object.shade_smooth(); return o
def torus(z, r, t, color, rough=.18):
    bpy.ops.mesh.primitive_torus_add(location=(0, 0, z), major_radius=r, minor_radius=t, major_segments=160, minor_segments=20); o = bpy.context.object; bpy.ops.object.shade_smooth()
    m, n, l, b = mat(o); b.inputs["Base Color"].default_value = color; b.inputs["Metallic"].default_value = 1; b.inputs["Roughness"].default_value = rough
ROSE = (.96, .42, .30, 1); GOLD = (.95, .62, .22, 1)

def rosegold():  # polished rose gold, a band of fine lattice cut into it between two raised rings
    s = scene(); o = ball(.985); m, n, l, b = mat(o)
    b.inputs["Base Color"].default_value = ROSE; b.inputs["Metallic"].default_value = 1; b.inputs["Roughness"].default_value = .17
    g = n.new("ShaderNodeTexCoord"); sp = n.new("ShaderNodeSeparateXYZ"); l.new(g.outputs["Object"], sp.inputs[0])
    def math_(op, a, bb=None):
        k = n.new("ShaderNodeMath"); k.operation = op
        for i, v in enumerate((a, bb)):
            if v is None: continue
            if isinstance(v, (int, float)): k.inputs[i].default_value = v
            else: l.new(v, k.inputs[i])
        return k.outputs[0]
    ang = math_("ARCTAN2", sp.outputs[1], sp.outputs[0]); z = sp.outputs[2]
    a = math_("ABSOLUTE", math_("SINE", math_("ADD", math_("MULTIPLY", ang, 10), math_("MULTIPLY", z, 12.6))))
    c = math_("ABSOLUTE", math_("SINE", math_("SUBTRACT", math_("MULTIPLY", ang, 10), math_("MULTIPLY", z, 12.6))))
    cut = math_("LESS_THAN", math_("MINIMUM", a, c), .30); band = math_("LESS_THAN", math_("ABSOLUTE", z), .25); h = math_("MULTIPLY", cut, band)
    bump = n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = .9; bump.inputs["Distance"].default_value = .035; bump.invert = True; l.new(h, bump.inputs["Height"]); l.new(bump.outputs[0], b.inputs["Normal"])
    mix = n.new("ShaderNodeMix"); mix.data_type = "RGBA"; l.new(h, mix.inputs[0]); mix.inputs[6].default_value = ROSE; mix.inputs[7].default_value = (.36, .12, .09, 1); l.new(mix.outputs[2], b.inputs["Base Color"])
    for zz in (.27, -.27): torus(zz, math.sqrt(.985 ** 2 - .27 ** 2), .026, (.98, .60, .48, 1))
    s.render.filepath = f"{OUT}/rosegold.png"; bpy.ops.render.render(write_still=True)

def oud():  # dark agarwood with its fine grain, oiled, a thin line of gold laid in
    s = scene(.22); o = ball(.985); o.rotation_euler = (.5, .25, 0); m, n, l, b = mat(o)
    g = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.0, 1.0, .28); l.new(g.outputs["Object"], mp.inputs[0])
    w = n.new("ShaderNodeTexWave"); w.wave_type = "RINGS"; w.rings_direction = "X"; w.inputs["Scale"].default_value = 3.4; w.inputs["Distortion"].default_value = 3.2; w.inputs["Detail"].default_value = 6; w.inputs["Detail Scale"].default_value = 1.6; l.new(mp.outputs[0], w.inputs[0])
    f = n.new("ShaderNodeTexNoise"); mp2 = n.new("ShaderNodeMapping"); mp2.inputs["Scale"].default_value = (26, 26, 2.2); l.new(g.outputs["Object"], mp2.inputs[0]); l.new(mp2.outputs[0], f.inputs[0]); f.inputs["Detail"].default_value = 5
    r = n.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].color = (.030, .011, .005, 1); e[1].color = (.34, .125, .042, 1); e[1].position = .95; k = r.color_ramp.elements.new(.5); k.color = (.115, .042, .016, 1); l.new(w.outputs[1], r.inputs[0])
    mix = n.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"; mix.inputs[0].default_value = .75; l.new(r.outputs[0], mix.inputs[6]); l.new(f.outputs[1] if len(f.outputs) > 1 else f.outputs[0], mix.inputs[7])
    br = n.new("ShaderNodeBrightContrast"); br.inputs[1].default_value = .035; l.new(mix.outputs[2], br.inputs[0]); l.new(br.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = .42; b.inputs["Coat Weight"].default_value = .45; b.inputs["Coat Roughness"].default_value = .10
    torus(0, .975, .034, GOLD, .22); s.render.filepath = f"{OUT}/oud.png"; bpy.ops.render.render(write_still=True)
rosegold(); oud()
