# Foxi Smash v12.79 (Adem 30 Kas 2026): top arabasi, platform ayagi ve tabla dokulari icin PBR (pbr_bloklar.py ile ayni standart).
# Kurallar (blender-hardsurface / pbr-materials / texture-baking / export-pipeline / asset-qa):
#  - araba / ayak: mevcut GLB (model/top5/araba.glb, model/plat5/ayak2.glb) ICE AKTARILIR; geometri, dugum adlari, hiyerarsi, pivot ve olcu
#    AYNEN kalir (oyun dugumleri adla bulur: Namlu, TekerL/R, Baslik_Y ...). Butun parcalar tek UV atlasina acilir ve pisirilir:
#      BaseColor: NOTR (beyaza yakin detay + %40 AO). Renk oyunda malzeme rengiyle carpilir -> Gardirop (araba renkleri) aynen calisir.
#      Normal: fircalanmis metal, halat lifi, ceviz damari, pirinc doku (Bump). ORM: R AO (parcalar arasi temas golgesi), G Roughness, B Metal.
#  - tabla (kodla kurulan platform): doseme dokulari doku/pbr/: guverte (tahta boyunca dosenir; enine tek tahta, kenar AO'su komsu tahtalarla
#    pisirilir) ve halat (iki yonde dosenir, capraz lif).
# Calistirma: python pbr_top_ayak.py -- <kok: yapi klasoru> [araba ayak guverte halat]
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
KOK = ARGS[0] if ARGS else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
NE = ARGS[1:] or ['araba', 'ayak', 'guverte', 'halat']

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)

def sahne():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 1.0
    return sc

def dugum(nt, t, **kw):   # nodes.new + ozellikler (nodes.new anahtar arguman almaz)
    x = nt.nodes.new(t)
    for k, v in kw.items(): setattr(x, k, v)
    return x

def sec(objs, aktif):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = aktif

# ---------------- rol malzemeleri (notr renk + detay) ----------------
class Rol:
    """rol: (puruz, metal, detay) -> notr albedo (0.8-1.0 detay), bump, puruz/metal. Dunya konumuyla (Geometry Position) calisir."""
    def __init__(self, m, puruz, metal, tur):
        m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); self.nt = nt; N = lambda t, **kw: dugum(nt, t, **kw); L = nt.links.new
        p = N('ShaderNodeBsdfPrincipled'); o = N('ShaderNodeOutputMaterial'); L(p.outputs[0], o.inputs[0]); self.p = p
        p.inputs['Roughness'].default_value = puruz; p.inputs['Metallic'].default_value = metal; self.metal = metal
        geo = N('ShaderNodeNewGeometry')
        def esle(v, a0, a1, b0, b1):
            x = N('ShaderNodeMapRange'); x.inputs['From Min'].default_value = a0; x.inputs['From Max'].default_value = a1; x.inputs['To Min'].default_value = b0; x.inputs['To Max'].default_value = b1; L(v, x.inputs['Value']); return x.outputs['Result']
        def noise(olcek, scale, detail=3.0):
            mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = olcek; L(geo.outputs['Position'], mp.inputs['Vector'])
            x = N('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = scale; x.inputs['Detail'].default_value = detail; L(mp.outputs['Vector'], x.inputs['Vector']); return x.outputs['Fac']
        def bump(h, guc, mesafe):
            b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = guc; b.inputs['Distance'].default_value = mesafe; L(h, b.inputs['Height']); L(b.outputs['Normal'], p.inputs['Normal'])
        def gri(v):
            c = N('ShaderNodeCombineColor'); [L(v, c.inputs[i]) for i in range(3)]; L(c.outputs[0], p.inputs['Base Color'])
        if tur == 'firca':      # fircalanmis metal: namlu ekseni (oyun z = Blender -Y) boyunca ince cizgiler
            f = noise((60.0, 1.2, 60.0), 3.0, 4.0); gri(esle(f, 0.3, 0.7, 0.86, 1.0)); bump(f, 0.18, 0.002)
            r = N('ShaderNodeMath', operation='MULTIPLY_ADD'); r.inputs[1].default_value = 0.12; r.inputs[2].default_value = puruz - 0.06; L(f, r.inputs[0]); L(r.outputs[0], p.inputs['Roughness'])
        elif tur == 'pirinc':   # pirinc / altin: hafif dovme doku
            f = noise((1, 1, 1), 55.0, 2.0); gri(esle(f, 0.35, 0.65, 0.9, 1.0)); bump(f, 0.08, 0.002)
        elif tur == 'ceviz':    # koyu ceviz: belirgin duz damar
            f = noise((40.0, 40.0, 1.5), 2.4, 3.0); g = esle(f, 0.3, 0.7, 0.62, 1.0); gri(g); bump(f, 0.25, 0.003)
        elif tur == 'ahsap':    # acik mat ahsap (ayak sutunu): damar okunur ama renk kararmaz
            f = noise((40.0, 40.0, 1.5), 2.4, 3.0); gri(esle(f, 0.3, 0.7, 0.84, 1.0)); bump(f, 0.2, 0.003)
        elif tur == 'halat':    # halat: capraz lif oluklari (keskin orgu kabartmasi)
            w = N('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'DIAGONAL'; w.inputs['Scale'].default_value = 38.0; w.inputs['Distortion'].default_value = 1.2
            L(geo.outputs['Position'], w.inputs['Vector']); f = noise((1, 1, 1), 90.0, 2.0)
            h = N('ShaderNodeMath', operation='ADD'); L(w.outputs['Fac'], h.inputs[0]); h2 = N('ShaderNodeMath', operation='MULTIPLY'); h2.inputs[1].default_value = 0.35; L(f, h2.inputs[0]); L(h2.outputs[0], h.inputs[1])
            gri(esle(h.outputs[0], 0.2, 1.3, 0.72, 1.0)); bump(h.outputs[0], 0.55, 0.004)
        elif tur == 'boya':     # boyali yuzey (turkuaz, krem): cok hafif portakal
            f = noise((1, 1, 1), 70.0, 2.0); gri(esle(f, 0.3, 0.7, 0.94, 1.0)); bump(f, 0.04, 0.002)
        else:                   # duz (namlu ici)
            gri(esle(noise((1, 1, 1), 10.0), 0, 1, 0.9, 1.0))

# rol -> (puruz, metal, tur). Adem'in degerleri: namlu govdesi 0.35 / 0.35, pirinc 0.28 / 0.75, ahsap mat (ceviz), halat mat
ROL_TOP = {'govde': (0.35, 0.35, 'firca'), 'namlu': (0.35, 0.35, 'firca'), 'altin': (0.28, 0.75, 'pirinc'), 'ahsap': (0.6, 0.0, 'ceviz'),
           'krem': (0.45, 0.0, 'boya'), 'demir': (0.38, 0.6, 'firca'), 'ic': (0.9, 0.0, 'duz'), 'halat': (0.82, 0.0, 'halat')}
ROL_AYAK = {'altin': (0.28, 0.75, 'pirinc'), 'deniz': (0.45, 0.0, 'boya'), 'ahsap': (0.6, 0.0, 'ahsap'), 'halat': (0.82, 0.0, 'halat'), 'koyu': (0.5, 0.0, 'boya')}

def atlas_pisir(dosya, cikti, ROL, N=1024, ao_mesafe=0.18, ao_renk=0.4):
    sc = sahne()
    bpy.ops.import_scene.gltf(filepath=dosya)
    me = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    sec(me, me[0]); bpy.ops.object.make_single_user(object=True, obdata=True)   # paylasilan mesh: her parca kendi UV adasini alsin
    adlar = sorted({o.name for o in bpy.context.scene.objects}); kutu0 = olc(me)
    for o in me:   # tek UV katmani
        while len(o.data.uv_layers) > 0: o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='atlas')
    sec(me, me[0]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.008, scale_to_bounds=False)
    bpy.ops.uv.pack_islands(rotate=True, margin=0.006, shape_method='CONCAVE')   # adalar arasi >= 6 px: komsu parcanin koyu pikseli sizmaz (mipmap dahil)
    bpy.ops.object.mode_set(mode='OBJECT')
    # rol malzemeleri (ad korunur: oyun malzeme adindan rolu okur)
    mats = {m.name: m for o in me for m in o.data.materials if m}
    for ad, m in mats.items():
        r = ROL.get(ad.split('.')[0], (0.5, 0.0, 'boya')); Rol(m, *r)
    hedef = {}
    def kos(tip, veri, **kw):
        img = bpy.data.images.new('b_' + tip, N, N, alpha=False, is_data=veri); img.colorspace_settings.name = 'Non-Color' if veri else 'sRGB'
        for m in mats.values():
            n = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE'; n.image = img; m.node_tree.nodes.active = n
        sec(me, me[0]); b = sc.render.bake; b.use_selected_to_active = False; b.margin = 6; b.margin_type = 'EXTEND'
        bpy.ops.object.bake(type=tip, use_clear=True, **kw)
        return np.array(img.pixels[:]).reshape(N, N, 4).copy()
    b = sc.render.bake; b.use_pass_direct = False; b.use_pass_indirect = False; b.use_pass_color = True
    # renk pisirmesi metal 0 iken: Cycles diffuse rengi metallikle carpar (pirinc yarim kararirdi)
    for m in mats.values(): p = m.node_tree.nodes['Principled BSDF']; p['_metal'] = p.inputs['Metallic'].default_value; p.inputs['Metallic'].default_value = 0.0
    renk = kos('DIFFUSE', False, pass_filter={'COLOR'})
    for m in mats.values(): p = m.node_tree.nodes['Principled BSDF']; p.inputs['Metallic'].default_value = p['_metal']
    sc.cycles.samples = 4; nor = kos('NORMAL', True, normal_space='TANGENT'); rou = kos('ROUGHNESS', True)
    for m in mats.values():
        p = m.node_tree.nodes['Principled BSDF']; v = p.inputs['Metallic'].default_value
        p.inputs['Emission Color'].default_value = (v, v, v, 1); p.inputs['Emission Strength'].default_value = 1.0
    met = kos('EMIT', True)
    sc.cycles.samples = 64; sc.world.light_settings.distance = ao_mesafe
    # AO takim takim: ayni yerde duran Y / K takimlari (ayak) birbirini golgelemesin. Takim = kok dugum adinin son eki (_Y, _K); yoksa tek takim
    def kok(o):
        while o.parent: o = o.parent
        return o.name.rsplit('_', 1)[-1] if '_' in o.name else ''
    takim = {}
    for o in me: takim.setdefault(kok(o), []).append(o)
    img = bpy.data.images.new('b_AO', N, N, alpha=False, is_data=True); img.colorspace_settings.name = 'Non-Color'
    for m in mats.values(): n = m.node_tree.nodes['BAKE']; n.image = img; m.node_tree.nodes.active = n
    for i, (t, grup) in enumerate(takim.items()):
        for o in me: o.hide_render = o not in grup
        sec(grup, grup[0]); bpy.ops.object.bake(type='AO', use_clear=(i == 0))
    for o in me: o.hide_render = False
    ao = np.clip(np.array(img.pixels[:]).reshape(N, N, 4)[:, :, 0].copy(), 0, 1)
    print('AO takimlari', {k: len(v) for k, v in takim.items()}, flush=True)
    son = renk.copy(); son[:, :, :3] = renk[:, :, :3] * (1 - ao_renk + ao_renk * ao[:, :, None])
    orm = np.ones((N, N, 4)); orm[:, :, 0] = ao; orm[:, :, 1] = rou[:, :, 0]; orm[:, :, 2] = met[:, :, 0]
    ad0 = os.path.splitext(os.path.basename(cikti))[0]
    I = {k: png(v, ad0 + '_' + k, k != 'renk', N) for k, v in (('renk', son), ('normal', nor), ('orm', orm))}
    for ad, m in mats.items():   # disa aktarim malzemesi: hepsi ayni atlas, ad ayni
        cikis_malzeme(m, I)
    for o in me: o.data.materials.update()
    kutu1 = olc(me); fark = max(abs(a - b) for a, b in zip(kutu0[0] + kutu0[1], kutu1[0] + kutu1[1]))
    bpy.ops.export_scene.gltf(filepath=cikti, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=88, export_yup=True,
                              export_normals=True, export_texcoords=True, export_materials='EXPORT', export_tangents=False, export_apply=False)
    adlar2 = sorted({o.name for o in bpy.context.scene.objects}); tri = sum(len(p.vertices) - 2 for o in me for p in o.data.polygons)
    print('PBR', os.path.basename(cikti), 'parca', len(me), 'ucgen~', tri, 'dugum adlari ayni:', adlar == adlar2, 'kutu farki', round(fark, 6), flush=True)

def olc(me):
    bpy.context.view_layer.update(); vs = [o.matrix_world @ Vector(c) for o in me for c in o.bound_box]
    return [min(v[i] for v in vs) for i in range(3)], [max(v[i] for v in vs) for i in range(3)]

def png(arr, ad, veri, N, klasor=None):
    img = bpy.data.images.new(ad, arr.shape[1], arr.shape[0], alpha=False, is_data=veri); img.colorspace_settings.name = 'Non-Color' if veri else 'sRGB'
    img.pixels[:] = arr.ravel(); img.update(); img.filepath_raw = os.path.join(klasor or GECICI, ad + '.png'); img.file_format = 'PNG'; img.save(); return img

def cikis_malzeme(m, I):
    nt = m.node_tree; nt.nodes.clear(); N = lambda t, **kw: dugum(nt, t, **kw); L = nt.links.new
    p = N('ShaderNodeBsdfPrincipled'); o = N('ShaderNodeOutputMaterial'); L(p.outputs[0], o.inputs[0])
    t1 = N('ShaderNodeTexImage'); t1.image = I['renk']; L(t1.outputs['Color'], p.inputs['Base Color'])
    t2 = N('ShaderNodeTexImage'); t2.image = I['normal']; nm = N('ShaderNodeNormalMap'); L(t2.outputs['Color'], nm.inputs['Color']); L(nm.outputs['Normal'], p.inputs['Normal'])
    t3 = N('ShaderNodeTexImage'); t3.image = I['orm']; sp = N('ShaderNodeSeparateColor'); L(t3.outputs['Color'], sp.inputs['Color'])
    L(sp.outputs['Green'], p.inputs['Roughness']); L(sp.outputs['Blue'], p.inputs['Metallic'])
    g = bpy.data.node_groups.get('glTF Material Output') or bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
    if not any(s.name == 'Occlusion' for s in g.interface.items_tree): g.interface.new_socket(name='Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    gn = N('ShaderNodeGroup'); gn.node_tree = g; L(sp.outputs['Red'], gn.inputs['Occlusion'])

# ---------------- tabla doseme dokulari ----------------
def guverte(N=512):
    """bir guverte tahtasi: u = tahta boyu (2 birim, dosenir), v = tahta eni (tek tahta, 0.56). Komsu tahtalar ve alt govde gercek geometri:
    kenar AO'su (oluk derinligi) pisirilir. Lif 4B gurultuyle u yonunde periyodik (dikis yok)."""
    sc = sahne(); Lu, W, G = 2.0, 0.56, 0.06
    def kutu(x, y, z, sx, sy, sz, pah=0.0):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts); bmesh.ops.translate(bm, verts=bm.verts, vec=(x, y, z))
        if pah: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=pah, segments=3, profile=0.5, affect='EDGES', clamp_overlap=True)
        me = bpy.data.meshes.new('k'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('k', me); bpy.context.collection.objects.link(o); return o
    for k in (-1, 1): kutu(0, k * (W + G), -0.04, 8, W, 0.08, 0.025)   # komsu tahtalar
    kutu(0, 0, -0.14, 8, 3, 0.04)                                         # alttaki koyu oluk tabani
    t = kutu(0, 0, -0.04, Lu, W, 0.08, 0.025)                              # pisirilen tahta (ust yuzu u-v)
    me = t.data; bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.new('uv')
    for f in bm.faces:
        for l in f.loops: c = l.vert.co; l[uv].uv = ((c.x + Lu / 2) / Lu, (c.y + W / 2 + 0.0) / W)
    bm.to_mesh(me); bm.free()
    m = bpy.data.materials.new('guverte'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; Nn = lambda t, **kw: dugum(nt, t, **kw); L = nt.links.new
    tc = Nn('ShaderNodeTexCoord'); sp = Nn('ShaderNodeSeparateXYZ'); L(tc.outputs['UV'], sp.inputs[0])
    # 4B periyodik lif: (cos 2pi u, sin 2pi u) kucuk yaricap (uzun lif), v buyuk olcek
    def per(r_u, s_v, scale, detail):
        a = Nn('ShaderNodeMath', operation='MULTIPLY'); a.inputs[1].default_value = 2 * math.pi; L(sp.outputs['X'], a.inputs[0])
        c = Nn('ShaderNodeMath', operation='COSINE'); L(a.outputs[0], c.inputs[0]); s = Nn('ShaderNodeMath', operation='SINE'); L(a.outputs[0], s.inputs[0])
        cr = Nn('ShaderNodeMath', operation='MULTIPLY'); cr.inputs[1].default_value = r_u; L(c.outputs[0], cr.inputs[0])
        sr = Nn('ShaderNodeMath', operation='MULTIPLY'); sr.inputs[1].default_value = r_u; L(s.outputs[0], sr.inputs[0])
        vv = Nn('ShaderNodeMath', operation='MULTIPLY'); vv.inputs[1].default_value = s_v; L(sp.outputs['Y'], vv.inputs[0])
        cv = Nn('ShaderNodeCombineXYZ'); L(cr.outputs[0], cv.inputs[0]); L(sr.outputs[0], cv.inputs[1]); L(vv.outputs[0], cv.inputs[2])
        nz = Nn('ShaderNodeTexNoise'); nz.noise_dimensions = '3D'; nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = detail; L(cv.outputs[0], nz.inputs['Vector']); return nz.outputs['Fac']
    lif = per(0.25, 9.0, 4.0, 3.0); ton = per(0.6, 0.6, 2.0, 1.0)
    mr = Nn('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.32; mr.inputs['From Max'].default_value = 0.68; L(lif, mr.inputs['Value'])
    x = Nn('ShaderNodeMix'); x.data_type = 'RGBA'; L(mr.outputs['Result'], x.inputs[0]); x.inputs[6].default_value = lin('#d9883a'); x.inputs[7].default_value = lin('#9a5016')
    x2 = Nn('ShaderNodeMix'); x2.data_type = 'RGBA'; L(ton, x2.inputs[0]); L(x.outputs[2], x2.inputs[6]); x2.inputs[7].default_value = lin('#b8661f'); x2.inputs[0].default_value = 0.2
    L(x2.outputs[2], p.inputs['Base Color'])
    rr = Nn('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = 0.42; rr.inputs['To Max'].default_value = 0.6; L(mr.outputs['Result'], rr.inputs['Value']); L(rr.outputs['Result'], p.inputs['Roughness'])
    bp = Nn('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.3; bp.inputs['Distance'].default_value = 0.003; L(mr.outputs['Result'], bp.inputs['Height']); L(bp.outputs['Normal'], p.inputs['Normal'])
    t.data.materials.append(m)
    son, nor, orm = doseme_pisir(sc, t, m, N, ao_mesafe=0.12)
    kaydet(son, nor, orm, 'guverte')

def halat_doku(N=256):
    """halat lifi: u = halat boyu, v = cevre; iki yonde dosenir. Capraz (sarmal) lif oluklari + ince lif gurultusu."""
    sc = sahne()
    bpy.ops.mesh.primitive_plane_add(size=1.0); t = bpy.context.active_object
    me = t.data
    for l in me.loops: c = me.vertices[l.vertex_index].co; me.uv_layers.active.data[l.index].uv = (c.x + 0.5, c.y + 0.5)
    m = bpy.data.materials.new('halat'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; Nn = lambda t, **kw: dugum(nt, t, **kw); L = nt.links.new
    tc = Nn('ShaderNodeTexCoord'); sp = Nn('ShaderNodeSeparateXYZ'); L(tc.outputs['UV'], sp.inputs[0])
    d = Nn('ShaderNodeMath', operation='ADD'); L(sp.outputs['X'], d.inputs[0]); d2 = Nn('ShaderNodeMath', operation='MULTIPLY'); d2.inputs[1].default_value = 1.0; L(sp.outputs['Y'], d2.inputs[0]); L(d2.outputs[0], d.inputs[1])
    k = Nn('ShaderNodeMath', operation='MULTIPLY'); k.inputs[1].default_value = 6 * 2 * math.pi; L(d.outputs[0], k.inputs[0])   # 6 capraz lif (u+v periyodik)
    s = Nn('ShaderNodeMath', operation='SINE'); L(k.outputs[0], s.inputs[0])
    a = Nn('ShaderNodeMapRange'); a.inputs['From Min'].default_value = -1; a.inputs['From Max'].default_value = 1; L(s.outputs[0], a.inputs['Value'])
    pw = Nn('ShaderNodeMath', operation='POWER'); pw.inputs[1].default_value = 0.6; L(a.outputs['Result'], pw.inputs[0])
    nz = Nn('ShaderNodeTexWhiteNoise'); nz.noise_dimensions = '2D'
    sc2 = Nn('ShaderNodeVectorMath', operation='SCALE'); sc2.inputs['Scale'].default_value = 1.0; L(tc.outputs['UV'], sc2.inputs[0])
    h = pw.outputs[0]
    x = Nn('ShaderNodeMix'); x.data_type = 'RGBA'; L(h, x.inputs[0]); x.inputs[6].default_value = (0.42, 0.42, 0.42, 1); x.inputs[7].default_value = (1, 1, 1, 1); L(x.outputs[2], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.82
    bp = Nn('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.9; bp.inputs['Distance'].default_value = 0.03; L(h, bp.inputs['Height']); L(bp.outputs['Normal'], p.inputs['Normal'])
    t.data.materials.append(m)
    son, nor, orm = doseme_pisir(sc, t, m, N, ao_mesafe=0.0)
    orm[:, :, 0] = 0.55 + 0.45 * (np.array(son[:, :, 0]) / max(son[:, :, 0].max(), 1e-4))   # lif oluklarinda AO (yuzey duz: oyuktan turetilir)
    kaydet(son, nor, orm, 'halat')

def doseme_pisir(sc, t, m, N, ao_mesafe):
    def kos(tip, veri, **kw):
        img = bpy.data.images.new('b_' + tip, N, N, alpha=False, is_data=veri); img.colorspace_settings.name = 'Non-Color' if veri else 'sRGB'
        n = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE'; n.image = img; m.node_tree.nodes.active = n
        sec([t], t); b = sc.render.bake; b.use_selected_to_active = False; b.margin = 2; b.margin_type = 'EXTEND'
        bpy.ops.object.bake(type=tip, use_clear=True, **kw); return np.array(img.pixels[:]).reshape(N, N, 4).copy()
    b = sc.render.bake; b.use_pass_direct = False; b.use_pass_indirect = False; b.use_pass_color = True
    p = m.node_tree.nodes['Principled BSDF']; metal = p.inputs['Metallic'].default_value; p.inputs['Metallic'].default_value = 0.0   # renk metal 0 iken (Cycles diffuse rengi metallikle carpar)
    renk = kos('DIFFUSE', False, pass_filter={'COLOR'}); p.inputs['Metallic'].default_value = metal
    sc.cycles.samples = 4; nor = kos('NORMAL', True, normal_space='TANGENT'); rou = kos('ROUGHNESS', True)
    if ao_mesafe > 0: sc.cycles.samples = 96; sc.world.light_settings.distance = ao_mesafe; ao = np.clip(kos('AO', True)[:, :, 0], 0, 1)
    else: ao = np.ones((N, N))
    son = renk.copy(); son[:, :, :3] = renk[:, :, :3] * (0.55 + 0.45 * ao[:, :, None])
    orm = np.ones((N, N, 4)); orm[:, :, 0] = ao; orm[:, :, 1] = rou[:, :, 0]; orm[:, :, 2] = metal
    return son, nor, orm

def kaydet(son, nor, orm, ad):
    os.makedirs(DOKU, exist_ok=True)
    for k, v, veri in (('renk', son, False), ('normal', nor, True), ('orm', orm, True)):
        img = bpy.data.images.new(ad + k, v.shape[1], v.shape[0], alpha=False, is_data=veri); img.colorspace_settings.name = 'Non-Color' if veri else 'sRGB'
        img.pixels[:] = v.ravel(); img.update(); img.filepath_raw = os.path.join(DOKU, ad + '_' + k + '.jpg'); img.file_format = 'JPEG'
        bpy.context.scene.render.image_settings.quality = 90; img.save()
    print('PBR doku', ad, v.shape[:2], flush=True)

# ---------------- v12.81 doseme setleri: engeller (boya, ahsap, demir, pirinc, yelken) ve tabla yan seridi ----------------
def doseme(ad, kur, N=256, ao_mesafe=0.0, sahne_kur=None):
    """1x1 duzlem (UV 0-1), 4B periyodik gurultuyle iki yonde dikissiz doku. kur(M) dugumleri kurar: M.per(ru, rv, scale, detail) periyodik gurultu."""
    sc = sahne(); bpy.ops.mesh.primitive_plane_add(size=1.0); t = bpy.context.active_object
    me = t.data
    for l in me.loops: c = me.vertices[l.vertex_index].co; me.uv_layers.active.data[l.index].uv = (c.x + 0.5, c.y + 0.5)
    m = bpy.data.materials.new(ad); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; N_ = lambda tp, **kw: dugum(nt, tp, **kw); L = nt.links.new
    tc = N_('ShaderNodeTexCoord'); sp = N_('ShaderNodeSeparateXYZ'); L(tc.outputs['UV'], sp.inputs[0])
    class K: pass
    M = K(); M.p, M.N, M.L, M.sp = p, N_, L, sp
    def per(ru, rv, scale, detail=2.0, w=0.0):
        def daire(eks, r):
            a = N_('ShaderNodeMath', operation='MULTIPLY'); a.inputs[1].default_value = 2 * math.pi; L(sp.outputs[eks], a.inputs[0])
            c = N_('ShaderNodeMath', operation='COSINE'); L(a.outputs[0], c.inputs[0]); s_ = N_('ShaderNodeMath', operation='SINE'); L(a.outputs[0], s_.inputs[0])
            out = []
            for x in (c, s_): k = N_('ShaderNodeMath', operation='MULTIPLY'); k.inputs[1].default_value = r; L(x.outputs[0], k.inputs[0]); out.append(k.outputs[0])
            return out
        (a1, a2), (b1, b2) = daire('X', ru), daire('Y', rv)
        v = N_('ShaderNodeCombineXYZ'); L(a1, v.inputs[0]); L(a2, v.inputs[1]); L(b1, v.inputs[2])
        nz = N_('ShaderNodeTexNoise'); nz.noise_dimensions = '4D'; nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = detail
        L(v.outputs[0], nz.inputs['Vector']); L(b2, nz.inputs['W']); return nz.outputs['Fac']
    def esle(v, a0, a1, b0=0.0, b1=1.0):
        x = N_('ShaderNodeMapRange'); x.inputs['From Min'].default_value = a0; x.inputs['From Max'].default_value = a1; x.inputs['To Min'].default_value = b0; x.inputs['To Max'].default_value = b1; L(v, x.inputs['Value']); return x.outputs['Result']
    def gri(v): c = N_('ShaderNodeCombineColor'); [L(v, c.inputs[i]) for i in range(3)]; L(c.outputs[0], p.inputs['Base Color'])
    def bump(h, g, d): b = N_('ShaderNodeBump'); b.inputs['Strength'].default_value = g; b.inputs['Distance'].default_value = d; L(h, b.inputs['Height']); L(b.outputs['Normal'], p.inputs['Normal'])
    M.per, M.esle, M.gri, M.bump = per, esle, gri, bump
    kur(M); t.data.materials.append(m)
    if sahne_kur: sahne_kur(t)
    son, nor, orm = doseme_pisir(sc, t, m, N, ao_mesafe=ao_mesafe)
    kaydet(son, nor, orm, ad)

def d_boya(M):      # boyali / vernikli yuzey (engeller): notr, cok hafif portakal kabugu, 0.38
    f = M.per(0.8, 0.8, 9.0, 3.0); M.gri(M.esle(f, 0.3, 0.7, 0.93, 1.0)); M.bump(f, 0.05, 0.004); M.p.inputs['Roughness'].default_value = 0.38
def d_ahsap(M):     # notr ahsap lifi (u yonunde), boya rengiyle carpilir; kasa / guverte dili
    f = M.per(0.25, 3.0, 4.0, 3.0); g = M.esle(f, 0.32, 0.68); M.gri(M.esle(g, 0, 1, 1.0, 0.68)); M.bump(g, 0.3, 0.004); M.p.inputs['Roughness'].default_value = 0.6
def d_demir(M):     # dovme demir: koyu, cekic izi; metal ORM'de 0.65
    f = M.per(0.8, 0.8, 7.0, 4.0); M.gri(M.esle(f, 0.3, 0.7, 0.8, 1.0)); M.bump(f, 0.35, 0.006); M.p.inputs['Roughness'].default_value = 0.35; M.p.inputs['Metallic'].default_value = 0.65
def d_pirinc(M):    # pirinc: ince dovme, 0.28 / 0.75
    f = M.per(0.8, 0.8, 14.0, 2.0); M.gri(M.esle(f, 0.3, 0.7, 0.9, 1.0)); M.bump(f, 0.1, 0.003); M.p.inputs['Roughness'].default_value = 0.28; M.p.inputs['Metallic'].default_value = 0.75
def d_yelken(M):    # yelken bezi: atki-cozgu dokuma + lif
    sx = M.N('ShaderNodeMath', operation='MULTIPLY'); sx.inputs[1].default_value = 48 * 2 * math.pi; M.L(M.sp.outputs['X'], sx.inputs[0]); a = M.N('ShaderNodeMath', operation='SINE'); M.L(sx.outputs[0], a.inputs[0])
    sy = M.N('ShaderNodeMath', operation='MULTIPLY'); sy.inputs[1].default_value = 48 * 2 * math.pi; M.L(M.sp.outputs['Y'], sy.inputs[0]); b = M.N('ShaderNodeMath', operation='SINE'); M.L(sy.outputs[0], b.inputs[0])
    h = M.N('ShaderNodeMath', operation='MULTIPLY'); M.L(a.outputs[0], h.inputs[0]); M.L(b.outputs[0], h.inputs[1])
    f = M.per(0.6, 0.6, 12.0, 3.0); hh = M.N('ShaderNodeMath', operation='ADD'); M.L(h.outputs[0], hh.inputs[0]); k = M.N('ShaderNodeMath', operation='MULTIPLY'); k.inputs[1].default_value = 0.5; M.L(f, k.inputs[0]); M.L(k.outputs[0], hh.inputs[1])
    M.gri(M.esle(hh.outputs[0], -1, 1.5, 0.88, 1.0)); M.bump(hh.outputs[0], 0.25, 0.002); M.p.inputs['Roughness'].default_value = 0.85
def d_yan(M):       # tabla yan seridi: notr boya; v = yukseklik (0 alt, 1 ust); AO'yu ustteki halat + guverte cikintisi verir
    f = M.per(0.8, 0.8, 9.0, 3.0); M.gri(M.esle(f, 0.3, 0.7, 0.93, 1.0)); M.bump(f, 0.05, 0.004); M.p.inputs['Roughness'].default_value = 0.42
def yan_sahne(t):   # duzlem dik duvar olur (x boyu, z yukseklik); ustte disariya tasan halat ve guverte kenari, altta zemin
    t.rotation_euler = (math.pi / 2, 0, 0); t.scale = (1, 1, 1); sec([t], t); bpy.ops.object.transform_apply(rotation=True)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.11, depth=8, location=(0, -0.11, 0.56), rotation=(0, math.pi / 2, 0))   # halat (ust kenarda)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.3, 0.62)); g = bpy.context.active_object; g.scale = (8, 0.8, 0.08)   # guverte
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.5, -0.5)); z = bpy.context.active_object; z.scale = (8, 1.2, 0.02)   # alt
    for o in bpy.context.scene.objects:
        if o != t: o.visible_camera = False

GECICI = os.environ.get('PBR_GECICI', '/tmp')
DOKU = os.path.join(KOK, 'doku', 'pbr')
if __name__ == '__main__':
    for a in NE:
        if a == 'araba': atlas_pisir(os.path.join(KOK, 'model/top5/araba.glb'), os.path.join(KOK, 'model/top5/araba_pbr.glb'), ROL_TOP, 1024, ao_mesafe=0.25)
        elif a == 'ayak': atlas_pisir(os.path.join(KOK, 'model/plat5/ayak2.glb'), os.path.join(KOK, 'model/plat5/ayak_pbr.glb'), ROL_AYAK, 1024, ao_mesafe=0.15, ao_renk=0.25)
        elif a == 'guverte': guverte()
        elif a == 'halat': halat_doku()
        elif a in ('boya', 'ahsap', 'demir', 'pirinc', 'yelken'): doseme(a, globals()['d_' + a])
        elif a == 'yan': doseme('yan', d_yan, 256, ao_mesafe=0.35, sahne_kur=yan_sahne)
