# A page as a real paper diorama. Run by engine/cli/render.js:
#   blender -b --python diorama.py -- job.json <out dir>
# job.json: sheets (an SVG each, at a depth z in cm from the back wall), mist (vellum sheets), camera, and one state
# per frame: sheet moves and turns, lights, room light, and paint changes (a paper's colour, glow, or opacity).
# Stage units are the page's 800x500; the SVG importer makes them real paper sizes (800 units is about 23 cm).
import bpy, bmesh, sys, os, math, re, json
from mathutils import Vector, noise

argv = sys.argv[sys.argv.index('--') + 1:]
JOB = json.load(open(argv[0])); OUT = argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
CM = .01

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]

# ---------- paper ----------
# Every colour of paper is one material, shared across sheets, so a frame can repaint it (a sky going to night).
# Its look: matte, a fine fibre bump, a faint mottle, and cut edges a little paler than the face, as real card is.
# paper: 'watercolour' swaps the fine noise for painted washes (textures/wash-*.png, grey, multiplied into the colour),
# so every sheet looks brushed on watercolour paper; which wash, and where on it, varies piece by piece.
WASH = [bpy.data.images.load(os.path.join(JOB['textures'], f)) for f in sorted(os.listdir(JOB['textures'])) if f.startswith('wash-')] if JOB.get('paper') == 'watercolour' else []
for im in WASH: im.colorspace_settings.name = 'Non-Color'
mats = {}
def paper(hexcol, glow=0, wash=0):
    key = f'{hexcol}/{glow}/{wash}'
    if key in mats: return mats[key]
    m = bpy.data.materials.new('paper' + key); m.use_nodes = True
    nt = m.node_tree; N, L = nt.nodes, nt.links; bsdf = N['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = .9
    rgb = N.new('ShaderNodeRGB'); rgb.name = 'paint'; rgb.outputs[0].default_value = lin(hexcol) + [1]
    tc = N.new('ShaderNodeTexCoord')
    fib = N.new('ShaderNodeTexNoise'); fib.inputs['Scale'].default_value = 1800; fib.inputs['Detail'].default_value = 8
    mot = N.new('ShaderNodeTexNoise'); mot.inputs['Scale'].default_value = 160; mot.inputs['Detail'].default_value = 3
    L.new(tc.outputs['Object'], fib.inputs['Vector']); L.new(tc.outputs['Object'], mot.inputs['Vector'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .45; bump.inputs['Distance'].default_value = .00004
    L.new(fib.outputs['Fac'], bump.inputs['Height']); L.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    # mottle: +-5% value
    mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .95; mr.inputs['To Max'].default_value = 1.05
    L.new(mot.outputs['Fac'], mr.inputs['Value'])
    # Mix nodes: their colour sockets are inputs 6 (A) and 7 (B) and output 2; the names are shared with float sockets
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1; mul.name = 'tint'   # paint (input 6) times the paper's mottle or wash
    L.new(rgb.outputs[0], mul.inputs[6]); L.new(mr.outputs['Result'], mul.inputs[7])
    if WASH:   # a painted wash: the grey texture, about 6 cm a tile, mirrored so it never shows a seam
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (16, 16, 16); mp.inputs['Location'].default_value = (wash * .37, wash * .61, 0)
        L.new(tc.outputs['Object'], mp.inputs['Vector'])
        tx = N.new('ShaderNodeTexImage'); tx.image = WASH[wash % len(WASH)]; tx.extension = 'MIRROR'; L.new(mp.outputs['Vector'], tx.inputs['Vector'])
        wr = N.new('ShaderNodeMapRange'); wr.inputs['To Min'].default_value = .62; wr.inputs['To Max'].default_value = 1.12
        L.new(tx.outputs['Color'], wr.inputs['Value']); L.new(wr.outputs['Result'], mr.inputs['Value'])
        mr.inputs['To Min'].default_value = .62; mr.inputs['To Max'].default_value = 1.12; mr.inputs['From Min'].default_value = .62; mr.inputs['From Max'].default_value = 1.12
        L.new(tx.outputs['Color'], bump.inputs['Height']); bump.inputs['Strength'].default_value = .3; bump.inputs['Distance'].default_value = .00012
    # cut edges: where the surface turns side-on, lighten toward the card's pale core
    geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sep.inputs[0])
    ab = N.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L.new(sep.outputs['Z'], ab.inputs[0])
    edge = N.new('ShaderNodeMapRange'); edge.inputs['From Min'].default_value = .35; edge.inputs['From Max'].default_value = .05
    L.new(ab.outputs[0], edge.inputs['Value'])
    core = N.new('ShaderNodeMix'); core.data_type = 'RGBA'; core.inputs[7].default_value = (.92, .9, .86, 1)
    L.new(mul.outputs[2], core.inputs[6])
    edgek = N.new('ShaderNodeMath'); edgek.operation = 'MULTIPLY'; edgek.inputs[1].default_value = .55
    L.new(edge.outputs['Result'], edgek.inputs[0]); L.new(edgek.outputs[0], core.inputs['Factor'])
    L.new(core.outputs[2], bsdf.inputs['Base Color'])
    # glow (a sun, a lit window) is the paint colour emitted
    L.new(mul.outputs[2], bsdf.inputs['Emission Color']); bsdf.inputs['Emission Strength'].default_value = glow
    mats[key] = m; return m

# ---------- torn edges ----------
# A torn sheet's outline is broken up with fine noise (in the plane, so it reads as a hand-torn edge), and behind it
# sits a copy torn a little wider and rougher in pale paper: the white fibrous core a real tear shows.
def tear(me, amp, seed, out=0.0, step=.0004):
    bm = bmesh.new(); bm.from_mesh(me)
    groups = {}
    for e in [e for e in bm.edges if e.is_boundary]:
        c = int(e.calc_length() / step)
        if c > 0: groups.setdefault(min(c, 300), []).append(e)
    for c, es in groups.items(): bmesh.ops.subdivide_edges(bm, edges=es, cuts=c)
    nrm = {}
    for e in bm.edges:
        if not e.is_boundary or not e.link_faces: continue
        a, b = e.verts; d = b.co - a.co; n = Vector((d.y, -d.x, 0))
        if n.length == 0: continue
        n.normalize()
        if ((a.co + b.co) / 2 - e.link_faces[0].calc_center_median()).dot(n) < 0: n = -n
        for v in (a, b): nrm[v] = nrm.get(v, Vector()) + n
    sv = Vector((seed * 7.1, seed * 3.3, 0))
    for v, n in nrm.items():
        if n.length == 0: continue
        n.normalize(); q = v.co
        r = amp * (.55 * noise.noise(q * 380 + sv) + .3 * noise.noise(q * 1400 + sv) + .15 * noise.noise(q * 5200 + sv)) + out
        v.co += n * r
    bm.to_mesh(me); bm.free()

def solid(ob, t):   # give a flat cut piece its thickness
    md = ob.modifiers.new('card', 'SOLIDIFY'); md.thickness = t; md.offset = 0
    bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier=md.name)

# ---------- printed paper ----------
# A sheet made by layers-from carries the model's painting: printed on the card, placed exactly where its outline was
# traced (stage = translate(tx,ty) scale(sx,sy) of the picture's pixels), with the wash's tooth still in the bump.
printed_mats = {}
def printed(sh):
    if sh['id'] in printed_mats: return printed_mats[sh['id']]
    P = sh['print']; m = paper('#ffffff', 0, 1 if WASH else 0).copy(); m.name = 'print-' + sh['id']
    nt = m.node_tree; N, Lk = nt.nodes, nt.links
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.vector_type = 'POINT'
    au, av = 1 / (S * P['sx'] * P['w']), 1 / (S * P['sy'] * P['h'])
    mp.inputs['Scale'].default_value = (au, av, 1)
    mp.inputs['Location'].default_value = (-(x0 / S + P['tx']) / (P['sx'] * P['w']), 1 - y1 / (S * P['sy'] * P['h']) + P['ty'] / (P['sy'] * P['h']), 0)
    im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(P['file']); im.extension = 'EXTEND'
    Lk.new(tc.outputs['Object'], mp.inputs['Vector']); Lk.new(mp.outputs['Vector'], im.inputs['Vector'])
    Lk.new(im.outputs['Color'], nt.nodes['tint'].inputs[6])   # the painting, in place of a flat paint colour
    printed_mats[sh['id']] = m; return m

def repaint(hexcol, p):
  for key, m in mats.items():
    if not key.startswith(hexcol + '/'): continue
    nt = m.node_tree; bsdf = nt.nodes['Principled BSDF']
    nt.nodes['paint'].outputs[0].default_value = lin(p.get('color', hexcol)) + [1]
    bsdf.inputs['Emission Strength'].default_value = p.get('glow', 0)
    bsdf.inputs['Alpha'].default_value = p.get('alpha', 1) * m.get('a0', 1)   # a translucent piece keeps its own opacity

# ---------- sheets ----------
FILLS, frame, roots = {}, None, {}
for sh in JOB['sheets']:
    FILLS.update(dict(re.findall(r'id="([^"]+)"[^>]*?fill="(#[0-9a-fA-F]{6})"', open(sh['file']).read())))
for sh in JOB['sheets']:
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=sh['file'])
    new = [o for o in bpy.data.objects if o not in before]
    for ob in [o for o in new if o.name.startswith('frame')]:
        bb = [ob.matrix_world @ Vector(v) for v in ob.bound_box]
        frame = (min(v.x for v in bb), max(v.x for v in bb), min(v.y for v in bb), max(v.y for v in bb))
    sh['objs'] = [o for o in new if o.type == 'CURVE' and not o.name.startswith('frame')]
    for o in new:
        if o.name.startswith('frame'): bpy.data.objects.remove(o)
x0, x1, y0, y1 = frame
S = (x1 - x0) / 800
def W(x, y, z=0): return Vector((x0 + x * S, y1 - y * S, z * CM))     # stage units (and cm of depth) to world

T = JOB['thick'] * CM
for sh in JOB['sheets']:
    root = bpy.data.objects.new(sh['id'], None); scene.collection.objects.link(root)
    piv = sh['pivot'] or [0, 0]; root.location = W(piv[0], piv[1], 0); roots[sh['id']] = (root, piv)
    bpy.context.view_layer.update(); inv = root.matrix_world.inverted()
    for k, ob in enumerate(sh['objs']):
        base = re.sub(r'\.\d{3}$', '', ob.name)
        torn = sh.get('torn', 0); n = int(re.search(r'--(\d+)', base).group(1))
        ob.data.extrude = 0 if torn else T / 2; ob.data.fill_mode = 'BOTH'; ob.data.resolution_u = 24 if torn else 12
        bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.convert(target='MESH'); ob.select_set(False)
        if torn:
            if sh.get('rim', True):   # the white core, a hair behind
                rim = ob.copy(); rim.data = ob.data.copy(); scene.collection.objects.link(rim)
                tear(rim.data, .0005 * torn + .0002, n + 101, out=.00022 * (.6 + torn)); solid(rim, T)
                rim.location.z += sh['z'] * CM + T / 2 - T * .9 + .000002 * n
                rim.data.materials.clear(); rim.data.materials.append(paper('#f4efe3', 0, n % 2 if WASH else 0))
                rim.parent = root; rim.matrix_parent_inverse = inv; sh.setdefault('extra', []).append(rim)
            tear(ob.data, .00035 * torn, n); solid(ob, T)
        ob.location.z += sh['z'] * CM + T / 2 + .000002 * n            # pieces of one sheet a hair apart, later ones in front, as the SVG paints them
        me = ob.data
        fm = re.search(r'-f(m?[0-9.]+)', base)
        if fm:   # crease at the fold: the right half turns away from the viewer
            fx = x0 + float(fm.group(1).replace('m', '-')) * S - ob.location.x
            bm = bmesh.new(); bm.from_mesh(me)
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(fx, 0, 0), plane_no=(1, 0, 0))
            for v in bm.verts:
                if v.co.x > fx: v.co.z -= (v.co.x - fx) * math.tan(math.radians(14))
            bm.to_mesh(me); bm.free()
        hexcol = FILLS.get(base, '#ff00ff').lower()
        am = re.search(r'-a(\d+)', base)
        m = paper(hexcol, sh.get('glow', 0), (n * 7 + len(sh['id'])) % 5 if WASH else 0)   # a sheet's glow: backlit paper (a sky) emits its own colour
        if sh.get('print'): m = printed(sh)   # a layer cut from a painting: the painting is its paper
        if am:   # a translucent piece (a light shaft) gets its own material
            m = m.copy(); m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = int(am.group(1)) / 100
            if base.endswith('-s'):   # a soft glow: opacity falls smoothly from the centre to nothing at the rim
                # measured from the piece's own centre, in units of its own half-width and half-height
                bpy.context.view_layer.update(); bb = [Vector(v) for v in ob.bound_box]
                cx, cy = (min(v.x for v in bb) + max(v.x for v in bb)) / 2, (min(v.y for v in bb) + max(v.y for v in bb)) / 2
                rx, ry = max(1e-6, (max(v.x for v in bb) - min(v.x for v in bb)) / 2), max(1e-6, (max(v.y for v in bb) - min(v.y for v in bb)) / 2)
                nt = m.node_tree; N, Lk = nt.nodes, nt.links; tcg = N.new('ShaderNodeTexCoord')
                sub = N.new('ShaderNodeVectorMath'); sub.operation = 'SUBTRACT'; sub.inputs[1].default_value = (cx, cy, 0)
                mul2 = N.new('ShaderNodeVectorMath'); mul2.operation = 'MULTIPLY'; mul2.inputs[1].default_value = (1 / rx, 1 / ry, 0)
                ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'
                fall = N.new('ShaderNodeMapRange'); fall.inputs['From Min'].default_value = 1; fall.inputs['From Max'].default_value = 0
                sq = N.new('ShaderNodeMath'); sq.operation = 'POWER'; sq.inputs[1].default_value = 2.2
                k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = int(am.group(1)) / 100
                Lk.new(tcg.outputs['Object'], sub.inputs[0]); Lk.new(sub.outputs[0], mul2.inputs[0]); Lk.new(mul2.outputs[0], ln.inputs[0])
                Lk.new(ln.outputs['Value'], fall.inputs['Value']); Lk.new(fall.outputs['Result'], sq.inputs[0]); Lk.new(sq.outputs[0], k.inputs[0])
                Lk.new(k.outputs[0], nt.nodes['Principled BSDF'].inputs['Alpha'])
            m['a0'] = int(am.group(1)) / 100; mats[f'{hexcol}/a{am.group(1)}/{sh["id"]}/{n}'] = m   # still repainted (a glow can light it)
        me.materials.clear(); me.materials.append(m)
        for p in me.polygons: p.use_smooth = False
        ob.parent = root; ob.matrix_parent_inverse = inv     # (matrix_world is stale until the next update; this is not)

# ---------- mist: sheets of vellum between the layers ----------
for i, ms in enumerate(JOB['mist']):
    bpy.ops.mesh.primitive_plane_add(size=1, location=W(400, 250, ms['z']))
    pl = bpy.context.active_object; pl.name = f'mist{i}'; pl.scale = (S * 2400, S * 1600, 1)
    m = bpy.data.materials.new(pl.name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(ms.get('color', '#f2f4f0')) + [1]; b.inputs['Roughness'].default_value = 1
    b.inputs['Alpha'].default_value = ms.get('alpha', .2); pl.data.materials.append(m)
    ms['mat'] = m

# ---------- camera ----------
cam = bpy.data.cameras.new('cam'); cam.lens = JOB['lens']; cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36
D = cam.lens / 36 * (x1 - x0)                      # distance at which the focus plane fills the frame exactly
co = bpy.data.objects.new('cam', cam); scene.collection.objects.link(co); scene.camera = co
cam.dof.use_dof = True; cam.dof.focus_distance = D; cam.dof.aperture_fstop = JOB['fstop']

lights = []
def light(i):
    while len(lights) <= i:
        ld = bpy.data.lights.new(f'L{len(lights)}', 'AREA'); lo = bpy.data.objects.new(ld.name, ld); scene.collection.objects.link(lo); lights.append(lo)
    return lights[i]

world = bpy.data.worlds.new('room'); scene.world = world; world.use_nodes = True
bg = world.node_tree.nodes['Background']

scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'; prefs.get_devices()
for d in prefs.devices: d.use = True
scene.cycles.device = 'GPU'; scene.cycles.samples = JOB['samples']; scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = JOB['size']
scene.view_settings.view_transform = 'Standard'; scene.view_settings.exposure = JOB['exposure']

def pose(F):   # put a frame's state on the stage: sheet moves, lights, room light, paint, mist
    for sid, (root, piv) in roots.items():
        m = F.get('sheets', {}).get(sid, {})
        root.location = W(piv[0] + m.get('dx', 0), piv[1] + m.get('dy', 0), 0)
        root.rotation_euler = (0, 0, -math.radians(m.get('rot', 0)))
    Ls = F.get('lights', [])
    for i, Lt in enumerate(Ls):
        lo = light(i)
        # type 'sun': parallel light from where the light stands toward `at`, alike everywhere (a world's strips are
        # several frames wide, which a light at a point would light unevenly); energy is then W/m², size its angle in cm at 30 cm
        kind = 'SUN' if Lt.get('type') == 'sun' else 'AREA'
        if lo.data.type != kind: lo.data.type = kind
        ld = lo.data
        lo.location = W(Lt['x'], Lt['y'], Lt['z']); ld.energy = Lt.get('energy', 1); ld.color = lin(Lt.get('color', '#ffffff'))
        if kind == 'SUN': ld.angle = math.atan(Lt.get('size', 10) / 30)
        else: ld.size = Lt.get('size', 10) * CM
        at = Lt.get('at', [400, 250, JOB['focus']]); lo.rotation_euler = (W(*at) - lo.location).to_track_quat('-Z', 'Y').to_euler()
    for lo in lights[len(Ls):]: lo.data.energy = 0
    w = F.get('world', {}); bg.inputs['Color'].default_value = lin(w.get('color', '#9eadb8')) + [1]; bg.inputs['Strength'].default_value = w.get('strength', .25)
    for hexcol, p in F.get('paint', {}).items(): repaint(hexcol.lower(), p)
    for ms in JOB['mist']:
        a = F.get('mist', {}).get(str(JOB['mist'].index(ms)))
        if a is not None: ms['mat'].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = a

if JOB.get('mode') == 'layers':
    # ---------- layers: each sheet alone, at rest, through a flat camera framing its own region, with its shadow ----------
    # The browser moves the layers on their own clocks (rendered layers in diorama.js), so each is baked once per hour
    # (or once, for a sheet whose light does not change). A shadow catcher at the depth of the sheet behind keeps the
    # sheet's own soft shadow in its picture, so the shadow travels with it.
    LY = JOB['layers']; PX = LY['scale']
    scene.render.film_transparent = True; scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA'; scene.render.image_settings.quality = LY.get('quality', 82)
    cam.type = 'ORTHO'; cam.dof.use_dof = False; cam.sensor_fit = 'AUTO'
    for ms in JOB['mist']: bpy.data.objects[f"mist{JOB['mist'].index(ms)}"].hide_render = True
    objs = {sh['id']: sh['objs'] + sh.get('extra', []) for sh in JOB['sheets']}
    zs = {sh['id']: sh['z'] for sh in JOB['sheets']}
    bpy.ops.mesh.primitive_plane_add(size=1); catcher = bpy.context.active_object; catcher.is_shadow_catcher = True
    catcher.scale = (S * 30000, S * 30000, 1)
    def bake(sid, F, out, glow=None):
        pose({k: v for k, v in F.items() if k != 'sheets'})
        for k, os_ in objs.items():
            for o in os_: o.hide_render = k != sid
        behind = [z for k, z in zs.items() if z < zs[sid]]
        catcher.hide_render = not behind or sid in LY.get('shadowless', []); catcher.location = W(400, 250, max(behind) if behind else 0)
        r = LY['regions'].get(sid, [-60, -60, 860, 560]); w, h = r[2] - r[0], r[3] - r[1]
        scene.render.resolution_x, scene.render.resolution_y = round(w * PX), round(h * PX)
        cam.ortho_scale = max(w, h) * S; co.location = W((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 0) + Vector((0, 0, 1))
        saved = []
        if glow is not None:   # a backlit sheet baked by its own light alone
            for o in objs[sid]:
                for m in o.data.materials:
                    b = m.node_tree.nodes['Principled BSDF']; v = b.inputs['Emission Strength'].default_value; saved.append((b, v)); b.inputs['Emission Strength'].default_value = max(v, glow)   # a star brighter than the sky keeps its own
        scene.render.filepath = out; bpy.ops.render.render(write_still=True)
        for b, v in saved: b.inputs['Emission Strength'].default_value = v
    n = 0
    for sid in objs:
        if LY.get('only') and sid not in LY['only']: continue
        once = LY['once'].get(sid)
        if once is not None:
            F = {'lights': [], 'world': {'color': '#808080', 'strength': .3}, 'paint': next(iter(JOB['hourFrames'].values())).get('paint', {})} if once == 'glow' else JOB['hourFrames'][str(once)]
            bake(sid, F, os.path.join(OUT, f'{sid}.webp'), glow=LY.get('skyGlow', .9) if once == 'glow' else None); n += 1
        else:
            for hi, hr in enumerate(LY['hours']):
                bake(sid, JOB['hourFrames'][str(hr)], os.path.join(OUT, f'{sid}-h{hi}.webp')); n += 1
        print(f'layer {sid} ({n} pictures)', file=sys.stderr, flush=True)
    print('frame done', file=sys.stderr, flush=True)
    sys.exit(0)

for fi, F in enumerate(JOB['frames']):
    c = F.get('camera', {})
    co.location = W(400 + c.get('dx', 0), 250 + c.get('dy', 0), JOB['focus']) + Vector((0, 0, D))
    pose(F)
    scene.render.filepath = os.path.join(OUT, f'f{fi:03d}.png')
    bpy.ops.render.render(write_still=True)
    print(f'frame {fi + 1}/{len(JOB["frames"])}', file=sys.stderr, flush=True)
