# Foxi Smash v12.78 (Adem 30 Kas 2026): en cok gorunen 3 blok icin PBR yenilemesi (Ahsap Kasa, Buz, Tas/Demir).
# Kurallar (blender-hardsurface / pbr-materials / texture-baking / export-pipeline / asset-qa):
#  - DUSUK poligon oyun modeli: kalin yuvarlak pah (3 dilim) + on/arka (kasada 6 yuz) geri cekik ic panel. Olcu ve pivot Royal setle AYNI:
#    merkez (0,0,0), 1 x 1 x 1 (uzun taslar n x 1 x 1). Oyun modeli eski kutuya eksen eksen oturttugu icin fizik / collider degismez.
#  - YUKSEK poligon kopya: oluklar, kosebentler, civiler, yuvarlak girinti + percinler Boolean ile; ince doku (ahsap lifi, buz kristali,
#    tas gozenegi) Bump dugumuyle. Hepsi dusuk modele "secilenden etkine" pisirilir.
#  - Dokular 512x512: BaseColor (sRGB, hafif AO carpimli), Normal (tangent, OpenGL +Y), ORM (R: AO, G: Roughness, B: Metalness; dogrusal).
#  - Tek malzeme, tek mesh .glb (blok8.js birlestirip ilk malzemeyi kullanir). Dokular JPEG (mobil boyut).
# Calistirma: blender -b --python pbr_bloklar.py -- [cikti_klasoru] [sandik buz1 buz3 tas1 tas2 tas3 tas4]
#   ya da bpy modulu olan Python ile: python pbr_bloklar.py -- <klasor> <adlar>
# Cikti: model/pbr/<ad>.glb (+ inceleme icin <ad>_renk.png, <ad>_normal.png, <ad>_orm.png kaynak klasorunde degil, cikti klasorunde)
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector, Matrix

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = ARGS[0] if ARGS else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'model', 'pbr')
os.makedirs(OUT, exist_ok=True)
N = 512

def lin(h):   # sRGB hex -> dogrusal RGBA (Blender Base Color dogrusal ister)
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)

def temizle():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 32
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 1.0

def obj_bm(ad, bm):
    me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(ad, me); bpy.context.collection.objects.link(o); return o

def sec(o, *ek):
    bpy.ops.object.select_all(action='DESELECT')
    for q in ek: q.select_set(True)
    o.select_set(True); bpy.context.view_layer.objects.active = o

def uygula(o):
    sec(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)

def katil(hedef, parcalar):
    sec(hedef, *parcalar); bpy.ops.object.join(); return hedef

# ---------------- malzeme (yuksek model) ----------------
class Mat:
    """Principled + prosedurel dugum yardimcisi. renk: hex ya da soket; bump: (soket, guc, mesafe)."""
    def __init__(self, ad, renk, rough, metal=0.0):
        self.m = m = bpy.data.materials.new(ad); m.use_nodes = True
        self.nt = m.node_tree; self.p = self.nt.nodes['Principled BSDF']
        self.tc = self.n('ShaderNodeTexCoord')
        self.set('Base Color', lin(renk) if isinstance(renk, str) else renk)
        self.set('Roughness', rough); self.set('Metallic', metal)
        self.metal_kaynak = metal   # metal pisirmesi (EMIT) icin
    def n(self, t, **kw):
        x = self.nt.nodes.new(t)
        for k, v in kw.items(): setattr(x, k, v)
        return x
    def L(self, a, b): self.nt.links.new(a, b)
    def set(self, soket, v):
        if isinstance(v, (int, float, tuple)): self.p.inputs[soket].default_value = v
        else: self.L(v, self.p.inputs[soket])
    def math(self, op, a, b=None):
        x = self.n('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: self.L(v, x.inputs[i])
        return x.outputs[0]
    def mix(self, f, a, b, blend='MIX'):
        x = self.n('ShaderNodeMix', data_type='RGBA', blend_type=blend)
        if isinstance(f, (int, float)): x.inputs[0].default_value = f
        else: self.L(f, x.inputs[0])
        for i, v in ((6, a), (7, b)):
            if isinstance(v, str): v = lin(v)
            if isinstance(v, tuple): x.inputs[i].default_value = v
            else: self.L(v, x.inputs[i])
        return x.outputs[2]
    def esle(self, v, a0, a1, b0=0.0, b1=1.0, smooth=False):
        x = self.n('ShaderNodeMapRange'); x.interpolation_type = 'SMOOTHSTEP' if smooth else 'LINEAR'
        x.inputs['From Min'].default_value = a0; x.inputs['From Max'].default_value = a1; x.inputs['To Min'].default_value = b0; x.inputs['To Max'].default_value = b1
        self.L(v, x.inputs['Value']); return x.outputs['Result']
    def vek(self, olcek=(1, 1, 1)):
        mp = self.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value = olcek; self.L(self.tc.outputs['Object'], mp.inputs['Vector']); return mp.outputs['Vector']
    def noise(self, olcek, scale, detail=3.0, rough=0.5):
        x = self.n('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = scale; x.inputs['Detail'].default_value = detail; x.inputs['Roughness'].default_value = rough
        self.L(self.vek(olcek), x.inputs['Vector']); return x.outputs['Fac']
    def bump(self, yuk, guc, mesafe=0.004):
        b = self.n('ShaderNodeBump'); b.inputs['Strength'].default_value = guc; b.inputs['Distance'].default_value = mesafe
        self.L(yuk, b.inputs['Height']); self.L(b.outputs['Normal'], self.p.inputs['Normal'])

# ---------------- geometri ----------------
def pahli_kutu(W, H, D, pah, seg=3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=(W, D, H), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=pah, offset_type='OFFSET', segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
    return bm

def panel_ic(bm, eksenler, cer, derin):
    """verilen eksenlerdeki duz yuzlere cerceve (inset) + geri cekik panel (iceri itme). eksenler: [(eksen_indeksi, yon)]"""
    for ei, yon in eksenler:
        f = max((f for f in bm.faces if f.normal[ei] * yon > 0.99), key=lambda f: f.calc_area())
        bmesh.ops.inset_region(bm, faces=[f], thickness=cer, depth=0.0)
        bmesh.ops.inset_region(bm, faces=[f], thickness=derin * 0.5, depth=-derin)

def kutu_kesici(merkez, boyut, pah=0.004, ad='kes'):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=boyut, verts=bm.verts); bmesh.ops.translate(bm, verts=bm.verts, vec=merkez)
    o = obj_bm(ad, bm)
    if pah: b = o.modifiers.new('p', 'BEVEL'); b.width = pah; b.segments = 2; uygula(o)
    return o

def silindir(merkez, r, h, eksen='Y', seg=32, ad='sil', pah=0.0):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h)
    if eksen == 'Y': bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'X'))
    elif eksen == 'X': bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'Y'))
    bmesh.ops.translate(bm, verts=bm.verts, vec=merkez); o = obj_bm(ad, bm)
    if pah: b = o.modifiers.new('p', 'BEVEL'); b.width = pah; b.segments = 2; b.limit_method = 'ANGLE'; uygula(o)
    return o

def kubbe(merkez, r, yuk, normal, ad='percin', seg=12):
    """yuzden disari kabaran yarim kure (percin / civi basi). normal: (eksen_indeksi, yon)"""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=6, radius=1.0)
    ei, yon = normal; s = [r, r, r]; s[ei] = yuk; bmesh.ops.scale(bm, vec=s, verts=bm.verts)
    bmesh.ops.translate(bm, verts=bm.verts, vec=merkez); return obj_bm(ad, bm)

def boolean(hedef, kesici, op='DIFFERENCE', malz=None):
    if malz is not None: kesici.data.materials.clear(); kesici.data.materials.append(malz)
    m = hedef.modifiers.new('bool', 'BOOLEAN'); m.operation = op; m.solver = 'EXACT'; m.object = kesici; m.material_mode = 'TRANSFER'
    uygula(hedef); bpy.data.objects.remove(kesici, do_unlink=True)

def malz_ekle(o, m):
    if m.name not in [x.name for x in o.data.materials]: o.data.materials.append(m)
    return [x.name for x in o.data.materials].index(m.name)

def yumusat(o, temizle_=True):
    """pah dilimleri (30 derece) yumusak, panel basamagi ve kesim kenarlari keskin; sonra agirlikli normal.
    Dusuk ve yuksek modele AYNI uygulanir: ortak yuzeylerde normal ayni olur, normal haritasinda sahte gecis cikmaz."""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    if temizle_:   # dusuk model: temizle + UCGENLE (pisirme ve disa aktarim ayni ucgenleri gorsun: tangent uzayi tutarli, normal haritasinda dikis cikmaz)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges)
        bmesh.ops.triangulate(bm, faces=bm.faces, quad_method='BEAUTY', ngon_method='BEAUTY')
    # keskin kenar acidan dogrudan isaretlenir (shade_smooth_by_angle kopya mesh'te keskinleri siliyordu)
    bm.normal_update(); esik = math.radians(36)
    for f in bm.faces: f.smooth = True
    for e in bm.edges: e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0.0) > esik)
    bm.to_mesh(me); bm.free()
    w = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 50; uygula(o)

def kopya(o, ad):
    c = o.copy(); c.data = o.data.copy(); c.name = ad; bpy.context.collection.objects.link(c); return c

# ---------------- pisirme ----------------
def resim(ad, veri):
    img = bpy.data.images.new(ad, N, N, alpha=False, float_buffer=False, is_data=veri)
    img.colorspace_settings.name = 'Non-Color' if veri else 'sRGB'; return img

def uv_ac(o, oncelik=None):
    """oncelik: (eksen, kat) -> normali o eksende baskin olan UV adalari kat kadar buyutulur (or. TNT on yuzu: yazi keskin)"""
    sec(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.012, scale_to_bounds=False)
    if oncelik:
        bpy.ops.object.mode_set(mode='OBJECT'); bm = bmesh.new(); bm.from_mesh(o.data); uv = bm.loops.layers.uv.active; bm.faces.ensure_lookup_table()
        ata = list(range(len(bm.faces)))
        def kok(i):
            while ata[i] != i: ata[i] = ata[ata[i]]; i = ata[i]
            return i
        for e in bm.edges:   # ayni UV'yi paylasan komsu yuzler ayni adada
            if len(e.link_faces) != 2: continue
            f1, f2 = e.link_faces; ok = True
            for v in e.verts:
                a = [l[uv].uv for l in f1.loops if l.vert == v][0]; b = [l[uv].uv for l in f2.loops if l.vert == v][0]
                if (a - b).length > 1e-5: ok = False
            if ok: ata[kok(f1.index)] = kok(f2.index)
        ada = {}
        for f in bm.faces: ada.setdefault(kok(f.index), []).append(f)
        ei, kat = oncelik
        for fs in ada.values():
            n = sum((f.normal * f.calc_area() for f in fs), Vector()); 
            if n.length < 1e-6 or abs(n.normalized()[ei]) < 0.7: continue
            ls = [l for f in fs for l in f.loops]; c = sum((l[uv].uv for l in ls), Vector((0, 0))) / len(ls)
            for l in ls: l[uv].uv = c + (l[uv].uv - c) * kat
        bm.to_mesh(o.data); bm.free(); sec(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, margin=0.008, shape_method='CONCAVE')   # uzun bloklarda bos alan kalmasin (512'de doku yogunlugu)
    bpy.ops.object.mode_set(mode='OBJECT')

def pisir(dusuk, yuksek, ad, ao_renk=0.35, ao_mesafe=0.22, kafes=0.02, isin=0.09, oncelik=None, metal_renk=False):
    """yuksek modeli dusuk modelin UV'sine pisir. Doner: (renk, normal, orm) numpy NxNx4"""
    sc = bpy.context.scene; b = sc.render.bake
    uv_ac(dusuk, oncelik)
    gecici = bpy.data.materials.new('gecici'); gecici.use_nodes = True
    dusuk.data.materials.clear(); dusuk.data.materials.append(gecici)
    hedef = gecici.node_tree.nodes.new('ShaderNodeTexImage'); gecici.node_tree.nodes.active = hedef
    for a in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter', 'visible_shadow'): setattr(dusuk, a, False)
    # dusuk model ucgenli (yumusat): kafes itmesi kucuk tutulur, keskin kenarlarda isin boslugu en aza iner (kabartmalar <= kafes)
    b.use_selected_to_active = True; b.use_cage = False; b.cage_extrusion = kafes; b.max_ray_distance = kafes + isin; b.margin = 8; b.margin_type = 'EXTEND'
    def kos(tip, veri, **kw):
        img = resim(ad + '_' + tip.lower(), veri); hedef.image = img
        sec(dusuk, yuksek); bpy.ops.object.bake(type=tip, use_clear=True, **kw)
        return np.array(img.pixels[:]).reshape(N, N, 4).copy()
    b.use_pass_direct = False; b.use_pass_indirect = False; b.use_pass_color = True
    if metal_renk:   # v12.79: renk metal 0 iken pisirilir (Cycles diffuse rengi metallikle carpar). Onayli v12.78 modelleri (kasa, tas, buz) eski hal: False
        for m in yuksek.data.materials: p = m.node_tree.nodes['Principled BSDF']; p['_metal'] = p.inputs['Metallic'].default_value; p.inputs['Metallic'].default_value = 0.0
    renk = kos('DIFFUSE', False, pass_filter={'COLOR'})
    if metal_renk:
        for m in yuksek.data.materials: p = m.node_tree.nodes['Principled BSDF']; p.inputs['Metallic'].default_value = p['_metal']
    sc.cycles.samples = 8; nor = kos('NORMAL', True, normal_space='TANGENT')
    rou = kos('ROUGHNESS', True)
    # metal: her yuksek malzemede metal degerini emisyona bagla, EMIT pisir
    for m in yuksek.data.materials:
        p = m.node_tree.nodes['Principled BSDF']; v = p.inputs['Metallic'].default_value
        p.inputs['Emission Color'].default_value = (v, v, v, 1); p.inputs['Emission Strength'].default_value = 1.0
    met = kos('EMIT', True)
    sc.cycles.samples = 96; sc.world.light_settings.distance = ao_mesafe
    ao = kos('AO', True)[:, :, 0]
    ao = np.clip(ao, 0, 1)
    son = renk.copy(); son[:, :, :3] = renk[:, :, :3] * (1 - ao_renk + ao_renk * ao[:, :, None])
    orm = np.ones((N, N, 4)); orm[:, :, 0] = ao; orm[:, :, 1] = rou[:, :, 0]; orm[:, :, 2] = met[:, :, 0]
    return son, nor, orm

def yaz_png(arr, ad, veri):
    img = resim(ad, veri); img.pixels[:] = arr.ravel(); img.update()
    img.filepath_raw = os.path.join(OUT, ad + '.png'); img.file_format = 'PNG'; img.save(); return img

def son_malzeme(dusuk, ad, renk, nor, orm):
    """glTF disa aktarim malzemesi: BaseColor + Normal + ORM (occlusion glTF Material Output grubundan)"""
    ir, inn, io = yaz_png(renk, ad + '_renk', False), yaz_png(nor, ad + '_normal', True), yaz_png(orm, ad + '_orm', True)
    m = bpy.data.materials.new(ad); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; L = nt.links.new
    t1 = nt.nodes.new('ShaderNodeTexImage'); t1.image = ir; L(t1.outputs['Color'], p.inputs['Base Color'])
    t2 = nt.nodes.new('ShaderNodeTexImage'); t2.image = inn; nm = nt.nodes.new('ShaderNodeNormalMap'); L(t2.outputs['Color'], nm.inputs['Color']); L(nm.outputs['Normal'], p.inputs['Normal'])
    t3 = nt.nodes.new('ShaderNodeTexImage'); t3.image = io; sp = nt.nodes.new('ShaderNodeSeparateColor'); L(t3.outputs['Color'], sp.inputs['Color'])
    L(sp.outputs['Green'], p.inputs['Roughness']); L(sp.outputs['Blue'], p.inputs['Metallic'])
    g = bpy.data.node_groups.get('glTF Material Output') or bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
    if not any(s.name == 'Occlusion' for s in g.interface.items_tree): g.interface.new_socket(name='Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    gn = nt.nodes.new('ShaderNodeGroup'); gn.node_tree = g; L(sp.outputs['Red'], gn.inputs['Occlusion'])
    dusuk.data.materials.clear(); dusuk.data.materials.append(m)
    for a in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter', 'visible_shadow'): setattr(dusuk, a, True)

def disa(o, ad):
    sec(o); o.location = (0, 0, 0)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, ad + '.glb'), use_selection=True, export_format='GLB', export_apply=True,
                              export_image_format='JPEG', export_jpeg_quality=90, export_yup=True, export_normals=True,
                              export_texcoords=True, export_materials='EXPORT', export_tangents=False)
    tri = sum(len(p.vertices) - 2 for p in o.data.polygons)
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
    print('PBR', ad, 'ucgen', tri, 'kutu', [round(min(v[i] for v in bb), 3) for i in range(3)], [round(max(v[i] for v in bb), 3) for i in range(3)], flush=True)

def kenar_mi(f, esik=0.985):   # pah yuzu: normal eksene hizali degil
    n = f.normal; return max(abs(n.x), abs(n.y), abs(n.z)) < esik

# =========================================================================================
# 1) AHSAP KASA: kalin pahli cerceve, 6 yuzde geri cekik panel, panelde tam duz 3 yatay tahta (2 oluk), koselerde demir kosebent + civi
# =========================================================================================
def sandik():
    temizle(); PAH, CER, DER = 0.075, 0.125, 0.05
    bm = pahli_kutu(1, 1, 1, PAH, 3)
    panel_ic(bm, [(1, -1), (1, 1), (0, -1), (0, 1), (2, 1), (2, -1)], CER, DER)
    dusuk = obj_bm('sandik', bm); yumusat(dusuk)
    yuk = kopya(dusuk, 'sandik_yuksek')
    # --- malzemeler ---
    def ahsap(ad, acik, koyu, rough, lif_ekseni):
        M = Mat(ad, acik, rough)
        o = [36.0, 36.0, 36.0]; o['XYZ'.index(lif_ekseni)] = 1.4   # duz lif: o eksende uzun cizgiler
        lif = M.noise(tuple(o), 2.2, 2.0, 0.55); lifk = M.esle(lif, 0.32, 0.68)
        ton = M.noise((1, 1, 1), 5.0, 1.0)   # tahtadan tahtaya hafif ton farki
        c = M.mix(M.math('MULTIPLY', lifk, 0.55), acik, koyu)
        c = M.mix(M.esle(ton, 0.35, 0.65, 0.0, 0.18), c, koyu)
        M.set('Base Color', c); M.bump(lifk, 0.18, 0.003); return M
    cer_m = ahsap('cerceve', '#d98a36', '#9a5418', 0.45, 'Z')          # cilali dis cerceve: parlak (0.45)
    tah_x = ahsap('tahta_x', '#c8742a', '#8a4413', 0.62, 'X')          # panel tahtalari (lif yatay)
    tah_y = ahsap('tahta_y', '#c8742a', '#8a4413', 0.62, 'Y')
    oluk = Mat('oluk', '#3c1a06', 0.85)                                   # tahta aralari: mat (0.85)
    demir = Mat('demir', '#7a828f', 0.35, 0.55)   # oyunda yansima dusuk (0.34): tam metal siyaha kaciyordu
    dn = demir.noise((1, 1, 1), 40, 2); demir.set('Base Color', demir.mix(demir.esle(dn, 0.4, 0.6, 0, 0.3), '#8a929f', '#5d6470'))
    yuk.data.materials.clear()
    for M in (cer_m, tah_x, tah_y, oluk, demir): yuk.data.materials.append(M.m)
    for f in yuk.data.polygons:
        n, c = f.normal, f.center; ei = max(range(3), key=lambda i: abs(n[i]))
        panel = abs(n[ei]) > 0.99 and abs(c[ei]) < 0.5 - DER * 0.5
        if not panel: f.material_index = 0
        elif ei == 0: f.material_index = 2     # +-X yuzu: tahtalar Y boyunca
        else: f.material_index = 1
    # --- oluklar: her panelde 2 yatay oluk -> 3 esit tahta (tam duz) ---
    ic = 0.5 - PAH - CER - DER * 0.5   # geri cekik panelin yari genisligi
    for ei, yon in [(1, -1), (1, 1), (0, -1), (0, 1), (2, 1), (2, -1)]:
        for t in (-1, 1):
            z = t * (2 * ic) / 6
            m = [0.0, 0.0, 0.0]; s = [1.0, 1.0, 1.0]
            m[ei] = yon * (0.5 - DER); s[ei] = 0.05
            dik = 2 if ei != 2 else 1; boy = 0 if ei != 0 else 1   # oluklar dik eksende dizilir, boy ekseninde uzanir
            m[dik] = z; s[dik] = 0.024; s[boy] = 2 * ic + 0.02
            boolean(yuk, kutu_kesici(tuple(m), tuple(s), 0.004), malz=oluk.m)
    # --- kosebent (L levha) + civiler: on/arka/yan yuzlerin 4 kosesinde cercevenin ustunde ---
    parca = []
    for ei, yon in [(1, -1), (1, 1), (0, -1), (0, 1)]:
        a = 0 if ei == 1 else 1   # yuzdeki yatay eksen
        for sx in (-1, 1):
            for sz in (-1, 1):
                k = 0.5 - PAH - 0.012; L = 0.15; T = 0.05; Y = 0.5 + 0.006   # kucuk kosebent (oyunda ~30 px blokta kalin durmasin)
                for (u, v, su, sv) in ((sx * (k - L / 2), sz * (k - T / 2), L, T), (sx * (k - T / 2), sz * (k - L / 2), T, L)):
                    m = [0, 0, 0]; s = [0, 0, 0]; m[ei] = yon * (Y - 0.01); s[ei] = 0.02; m[a] = u; s[a] = su; m[2] = v; s[2] = sv
                    q = kutu_kesici(tuple(m), tuple(s), 0.006, 'kosebent'); q.data.materials.append(demir.m); parca.append(q)
                for (u, v) in ((sx * (k - 0.025), sz * (k - 0.025)), (sx * (k - 0.11), sz * (k - 0.025)), (sx * (k - 0.025), sz * (k - 0.11))):
                    m = [0, 0, 0]; m[ei] = yon * Y; m[a] = u; m[2] = v
                    q = kubbe(tuple(m), 0.014, 0.009, (ei, yon), 'civi'); q.data.materials.append(demir.m); parca.append(q)
    for q in parca: boolean(yuk, q, op='UNION')
    yumusat(yuk, False)
    renk, nor, orm = pisir(dusuk, yuk, 'sandik', ao_renk=0.45, ao_mesafe=0.2)
    bpy.data.objects.remove(yuk, do_unlink=True)
    son_malzeme(dusuk, 'sandik', renk, nor, orm); disa(dusuk, 'sandik')

# =========================================================================================
# 1b) TNT SANDIGI: yeni kasayla ayni govde (pah, 6 yuzde geri cekik panel, 3 duz tahta, kosebent + percin) ama koyu kirmizi
#     boyali ahsap (0.60); on ve arkada kabartmali krem plaka + gercek 3B "TNT" harfleri; kosebent metal 0.50 / 0.35.
#     UV'de on/arka yuze 2 kat alan: yazi 512'de keskin kalir.
# =========================================================================================
def yazi(metin, boy, kalin, ad='yazi'):
    cu = bpy.data.curves.new(ad, 'FONT'); cu.body = metin; cu.size = boy; cu.extrude = kalin; cu.bevel_depth = 0.0045; cu.bevel_resolution = 1   # bevel harfi disa dogru kalinlastirir (okunurluk)
    cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.space_character = 1.06
    o = bpy.data.objects.new(ad, cu); bpy.context.collection.objects.link(o); sec(o); bpy.ops.object.convert(target='MESH'); return o

def tnt():
    temizle(); PAH, CER, DER = 0.075, 0.09, 0.05   # cerceve kasadan biraz ince: panel (ve plaka) buyuk, yazi oyunda okunur
    bm = pahli_kutu(1, 1, 1, PAH, 3)
    panel_ic(bm, [(1, -1), (1, 1), (0, -1), (0, 1), (2, 1), (2, -1)], CER, DER)
    dusuk = obj_bm('tnt', bm); yumusat(dusuk)
    yuk = kopya(dusuk, 'tnt_yuksek')
    def boya(ad, acik, koyu, rough, lif_ekseni):   # boyali ahsap: lif hafif okunur (boya altinda), renk canli kirmizi
        M = Mat(ad, acik, rough)
        o = [36.0, 36.0, 36.0]; o['XYZ'.index(lif_ekseni)] = 1.4
        lif = M.noise(tuple(o), 2.2, 2.0, 0.55); lifk = M.esle(lif, 0.32, 0.68)
        ton = M.noise((1, 1, 1), 5.0, 1.0)
        c = M.mix(M.math('MULTIPLY', lifk, 0.35), acik, koyu)
        c = M.mix(M.esle(ton, 0.35, 0.65, 0.0, 0.14), c, koyu)
        M.set('Base Color', c); M.bump(lifk, 0.12, 0.003); return M
    cer_m = boya('cerceve', '#d42f22', '#a01c14', 0.6, 'Z')
    tah_x = boya('tahta_x', '#c0271c', '#8c1912', 0.6, 'X')
    tah_y = boya('tahta_y', '#c0271c', '#8c1912', 0.6, 'Y')
    oluk = Mat('oluk', '#3a0905', 0.85)
    demir = Mat('demir', '#4a5059', 0.35, 0.5)      # koyu metal kosebent
    dn = demir.noise((1, 1, 1), 40, 2); demir.set('Base Color', demir.mix(demir.esle(dn, 0.4, 0.6, 0, 0.3), '#555c66', '#363b43'))
    plaka = Mat('plaka', '#fbf1db', 0.45)            # krem plaka
    pn = plaka.noise((1, 1, 1), 30, 2); plaka.set('Base Color', plaka.mix(plaka.esle(pn, 0.4, 0.6, 0, 0.12), '#f8ecd2', '#d9c7a0'))
    harf = Mat('harf', '#d0141c', 0.4)                # yazi: koyu kirmizi, okunakli
    yuk.data.materials.clear()
    for M in (cer_m, tah_x, tah_y, oluk, demir, plaka, harf): yuk.data.materials.append(M.m)
    for f in yuk.data.polygons:
        n, c = f.normal, f.center; ei = max(range(3), key=lambda i: abs(n[i]))
        panel = abs(n[ei]) > 0.99 and abs(c[ei]) < 0.5 - DER * 0.5
        f.material_index = 0 if not panel else 2 if ei == 0 else 1
    ic = 0.5 - PAH - CER - DER * 0.5
    for ei, yon in [(1, -1), (1, 1), (0, -1), (0, 1), (2, 1), (2, -1)]:
        for t in (-1, 1):
            m = [0.0, 0.0, 0.0]; s = [1.0, 1.0, 1.0]; m[ei] = yon * (0.5 - DER); s[ei] = 0.05
            dik = 2 if ei != 2 else 1; boy = 0 if ei != 0 else 1
            m[dik] = t * (2 * ic) / 6; s[dik] = 0.024; s[boy] = 2 * ic + 0.02
            boolean(yuk, kutu_kesici(tuple(m), tuple(s), 0.004), malz=oluk.m)
    parca = []
    for ei, yon in [(1, -1), (1, 1), (0, -1), (0, 1)]:
        a = 0 if ei == 1 else 1
        for sx in (-1, 1):
            for sz in (-1, 1):
                k = 0.5 - PAH - 0.012; L = 0.15; T = 0.05; Y = 0.5 + 0.006
                for (u, v, su, sv) in ((sx * (k - L / 2), sz * (k - T / 2), L, T), (sx * (k - T / 2), sz * (k - L / 2), T, L)):
                    m = [0, 0, 0]; s = [0, 0, 0]; m[ei] = yon * (Y - 0.01); s[ei] = 0.02; m[a] = u; s[a] = su; m[2] = v; s[2] = sv
                    q = kutu_kesici(tuple(m), tuple(s), 0.006, 'kosebent'); q.data.materials.append(demir.m); parca.append(q)
                for (u, v) in ((sx * (k - 0.025), sz * (k - 0.025)), (sx * (k - 0.11), sz * (k - 0.025)), (sx * (k - 0.025), sz * (k - 0.11))):
                    m = [0, 0, 0]; m[ei] = yon * Y; m[a] = u; m[2] = v
                    q = kubbe(tuple(m), 0.014, 0.009, (ei, yon), 'percin'); q.data.materials.append(demir.m); parca.append(q)
    # on / arka: krem plaka (panelden 0.016 kabarik, pahli) + uzerinde 0.008 kabarik TNT harfleri; plakanin 4 kosesinde percin
    PY = 0.5 - DER   # panel yuzu
    for yon in (-1, 1):
        q = kutu_kesici((0, yon * (PY + 0.008 - 0.01), 0), (0.62, 0.036, 0.34), 0.01, 'plaka'); q.data.materials.append(plaka.m); parca.append(q)
        t = yazi('TNT', 0.3, 0.006); t.rotation_euler = (math.pi / 2, 0, 0 if yon < 0 else math.pi); t.location = (0, yon * (PY + 0.016 + 0.002), -0.004)
        sec(t); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); t.data.materials.clear(); t.data.materials.append(harf.m); parca.append(t)
        for sx in (-1, 1):
            for sz in (-1, 1):
                q = kubbe((sx * 0.278, yon * (PY + 0.016), sz * 0.135), 0.011, 0.007, (1, yon), 'ppercin'); q.data.materials.append(demir.m); parca.append(q)
    for q in parca: boolean(yuk, q, op='UNION')
    yumusat(yuk, False)
    renk, nor, orm = pisir(dusuk, yuk, 'tnt', ao_renk=0.45, ao_mesafe=0.2, kafes=0.035, isin=0.09, oncelik=(1, 2.0), metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True)
    son_malzeme(dusuk, 'tnt', renk, nor, orm); disa(dusuk, 'tnt')

# =========================================================================================
# 2) BUZ: kalin pahli parlak kristal kup; yuzeyde buz kesimi (Voronoi yuzey + ince kirik cizgileri) normal dokusu;
#    icte canli turkuaz-mavi derinlik (alttan koyu mavi, uste acik turkuaz), pahlarda beyaz-acik mavi parlama
# =========================================================================================
def buz(n):
    temizle(); W = float(n); PAH = 0.11
    bm = pahli_kutu(W, 1, 1, PAH, 3)
    panel_ic(bm, [(1, -1), (1, 1)], 0.05, 0.018)
    dusuk = obj_bm('buz', bm); yumusat(dusuk)
    yuk = kopya(dusuk, 'buz_yuksek')
    B = Mat('buz', '#1aa6ee', 0.16)
    sp = B.n('ShaderNodeSeparateXYZ'); B.L(B.tc.outputs['Object'], sp.inputs[0])
    rp = B.n('ShaderNodeValToRGB'); e = rp.color_ramp.elements
    e[0].position = 0.0; e[0].color = lin('#0650c8'); e[1].position = 1.0; e[1].color = lin('#36d2ff')   # canli: sutlu acik ton yok
    e3 = e.new(0.5); e3.color = lin('#0c96ea')
    B.L(B.esle(sp.outputs['Z'], -0.5, 0.5), rp.inputs['Fac'])
    vo = B.n('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); vo.inputs['Scale'].default_value = 2.6 / max(1.0, 1.0); B.L(B.vek((1, 1, 1)), vo.inputs['Vector'])
    cizgi = B.esle(vo.outputs['Distance'], 0.0, 0.03, 1.0, 0.0, smooth=True)   # kristal kesim cizgileri
    vf = B.n('ShaderNodeTexVoronoi'); vf.inputs['Scale'].default_value = 2.6; B.L(B.vek((1, 1, 1)), vf.inputs['Vector'])
    yuz = B.n('ShaderNodeSeparateColor'); B.L(vf.outputs['Color'], yuz.inputs['Color'])   # her kristal yuzune ayri ton
    c = B.mix(B.esle(yuz.outputs['Red'], 0, 1, -0.06, 0.08), rp.outputs['Color'], '#8fe6ff')
    c = B.mix(B.math('MULTIPLY', cizgi, 0.6), c, '#d8f7ff')
    B.set('Base Color', c)
    # buz kesimi: kristal yuzleri hafif egik (Voronoi rengi) + kesim cizgisi oyuk
    yk = B.math('ADD', B.math('MULTIPLY', yuz.outputs['Green'], 0.35), B.math('MULTIPLY', cizgi, -0.6))
    B.bump(yk, 0.32, 0.01)
    K = Mat('buz_kenar', '#8fe0ff', 0.12)    # pah: acik mavi; beyaz parlama oyunda fresnel + dusuk puruzle
    K.set('Base Color', K.mix(K.esle(K.noise((1, 1, 1), 6, 2), 0.3, 0.7), '#a8ecff', '#5cc8f6'))
    yuk.data.materials.clear(); yuk.data.materials.append(B.m); yuk.data.materials.append(K.m)
    for f in yuk.data.polygons: f.material_index = 1 if kenar_mi(f, 0.9) else 0   # yalniz pah (panel basamagi govde renginde)
    ad = 'buz' + str(n)
    yumusat(yuk, False)
    renk, nor, orm = pisir(dusuk, yuk, ad, ao_renk=0.25, ao_mesafe=0.15)
    bpy.data.objects.remove(yuk, do_unlink=True)
    son_malzeme(dusuk, ad, renk, nor, orm); disa(dusuk, ad)

# =========================================================================================
# 3) TAS / DEMIR: koyu celik-gri / lacivert govde, kalin pahli kenar (hafif parlak metal), her birim icin
#    derin keskin yuvarlak girinti + ortasinda percin; cercevede kose percinleri
# =========================================================================================
def tas(n):
    temizle(); W = float(n); PAH = 0.09
    bm = pahli_kutu(W, 1, 1, PAH, 3)
    panel_ic(bm, [(1, -1), (1, 1)], 0.075, 0.03)
    dusuk = obj_bm('tas', bm); yumusat(dusuk)
    yuk = kopya(dusuk, 'tas_yuksek')
    G = Mat('govde', '#76839f', 0.65, 0.05)          # mat tas-demir govde (oyunun isiginda koyu celik-gri / lacivert okunur)
    lk = G.noise((1, 1, 1), 4.0, 4.0, 0.6); bn = G.noise((1, 1, 1), 38.0, 2.0)
    c = G.mix(G.esle(lk, 0.3, 0.7), '#7e8ba8', '#66728f')
    c = G.mix(G.esle(bn, 0.55, 0.75, 0.0, 0.35), c, '#55607b')
    G.set('Base Color', c); G.bump(G.math('ADD', G.math('MULTIPLY', bn, 0.6), G.math('MULTIPLY', lk, 0.4)), 0.22, 0.004)
    K = Mat('kenar', '#a7b4cb', 0.35, 0.4)            # pahli kenar: hafif parlak metalik
    K.set('Base Color', K.mix(K.esle(K.noise((1, 1, 1), 20, 3), 0.35, 0.65, 0, 0.4), '#b4c0d6', '#8f9cb8'))
    Gi = Mat('girinti', '#4a5672', 0.7, 0.1)          # girinti ici
    P = Mat('percin', '#cfd8e6', 0.3, 0.5)           # percin basi
    yuk.data.materials.clear()
    for M in (G, K, Gi, P): yuk.data.materials.append(M.m)
    for f in yuk.data.polygons: f.material_index = 1 if kenar_mi(f, 0.985) else 0
    YZ = 0.5 - 0.03   # geri cekik panel yuzu
    for yon in (-1, 1):
        for i in range(n):
            cx = -W / 2 + 0.5 + i
            # derin, keskin kenarli yuvarlak girinti (yaricap 0.2, derinlik 0.06)
            boolean(yuk, silindir((cx, yon * YZ, 0), 0.2, 0.12, 'Y', 40, 'girinti', pah=0.008), malz=Gi.m)
            # girintinin ortasinda percin (kubbe)
            q = kubbe((cx, yon * (YZ - 0.06), 0), 0.075, 0.045, (1, yon), 'percin', 16); q.data.materials.append(P.m); boolean(yuk, q, op='UNION')
        # cerceve koselerinde 4 percin
        for sx in (-1, 1):
            for sz in (-1, 1):
                q = kubbe((sx * (W / 2 - PAH - 0.045), yon * (0.5 + 0.002), sz * (0.5 - PAH - 0.045)), 0.028, 0.014, (1, yon), 'kpercin', 10)
                q.data.materials.append(P.m); boolean(yuk, q, op='UNION')
    ad = 'tas' + str(n)
    yumusat(yuk, False)
    renk, nor, orm = pisir(dusuk, yuk, ad, ao_renk=0.32, ao_mesafe=0.2, isin=0.1)
    bpy.data.objects.remove(yuk, do_unlink=True)
    son_malzeme(dusuk, ad, renk, nor, orm); disa(dusuk, ad)

# =========================================================================================
# v12.80 PAKET 1: patili kup / uzun blok (kup1..4), kalas (1..3), fici (varil, varilK), yildiz kutusu
# Ortak yardimcilar
# =========================================================================================
def ahsap_mat(ad, acik, koyu, rough, lif_ekseni, guc=0.18):
    """kasayla AYNI duz ahsap (dalgasiz lif, tahtadan tahtaya hafif ton farki)"""
    M = Mat(ad, acik, rough)
    o = [36.0, 36.0, 36.0]; o['XYZ'.index(lif_ekseni)] = 1.4
    lif = M.noise(tuple(o), 2.2, 2.0, 0.55); lifk = M.esle(lif, 0.32, 0.68); ton = M.noise((1, 1, 1), 5.0, 1.0)
    c = M.mix(M.math('MULTIPLY', lifk, 0.55), acik, koyu); c = M.mix(M.esle(ton, 0.35, 0.65, 0.0, 0.18), c, koyu)
    M.set('Base Color', c); M.bump(lifk, guc, 0.003); return M

def celik_mat(ad, metal=0.5, rough=0.35):   # tas blokla uyumlu koyu celik
    M = Mat(ad, '#5c636f', rough, metal); n = M.noise((1, 1, 1), 40, 2)
    M.set('Base Color', M.mix(M.esle(n, 0.4, 0.6, 0, 0.3), '#6a727f', '#454b55')); return M

def pati_kesici(cx, cz, s, yuzy, yon, derin=0.03):
    """royal_set.py ile ayni pati (taban yastigi + 4 parmak), kenari pahli; yuzy: kesilecek yuz"""
    parcalar = [(0, -0.06, 0.27, 0.22, 0), (-0.31, 0.15, 0.1, 0.13, -0.45), (-0.11, 0.31, 0.105, 0.135, -0.14), (0.11, 0.31, 0.105, 0.135, 0.14), (0.31, 0.15, 0.1, 0.13, 0.45)]
    bm = bmesh.new()
    for (ex, ez, rx, rz, a) in parcalar:
        g = bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=1, radius2=1, depth=1); vs = g['verts']
        bmesh.ops.rotate(bm, verts=vs, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'X'))
        bmesh.ops.scale(bm, vec=(rx * s, derin + 0.06, rz * s), verts=vs)
        bmesh.ops.rotate(bm, verts=vs, cent=(0, 0, 0), matrix=Matrix.Rotation(-a, 3, 'Y'))
        bmesh.ops.translate(bm, verts=vs, vec=(cx + ex * s, yuzy + yon * (0.06 - derin) / 2, cz + ez * s))
    o = obj_bm('pati', bm); b = o.modifiers.new('pah', 'BEVEL'); b.width = 0.007; b.segments = 2; b.limit_method = 'ANGLE'; uygula(o); return o

def tornala(profil, seg=32, ad='torna'):
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in profil]; es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.radians(360), steps=seg, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj_bm(ad, bm)

# ---------- 1) patili kup / uzun patili blok: NOTR albedo (oyun blok rengiyle carpar -> her renk ayni modelden, doygunluk korunur) ----------
def kup(n):
    temizle(); W = float(n); PAH, CER, DER = 0.09, 0.085, 0.035
    bm = pahli_kutu(W, 1, 1, PAH, 3); panel_ic(bm, [(1, -1), (1, 1)], CER, DER)
    dusuk = obj_bm('kup', bm); yumusat(dusuk); yuk = kopya(dusuk, 'kup_yuksek')
    G = Mat('govde', '#f4f4f4', 0.36)            # lake / seramik: puruzsuz (0.36)
    g = G.noise((1, 1, 1), 60, 2); G.set('Base Color', G.mix(G.esle(g, 0.35, 0.65, 0, 0.06), '#f6f6f6', '#dcdcdc'))
    K = Mat('kenar', '#ffffff', 0.32)            # pahlar: biraz daha parlak, isigi temiz yakalar
    P = Mat('pati', '#e2e2e2', 0.4)              # pati oyugu: govde renginde, hafif koyu (AO ile derinlik)
    yuk.data.materials.clear(); [yuk.data.materials.append(M.m) for M in (G, K, P)]
    for f in yuk.data.polygons: f.material_index = 1 if kenar_mi(f, 0.97) else 0
    yer = {1: [(0, 0.62)], 2: [(0, 0.74)], 3: [(-1.0, 0.42), (0, 0.74), (1.0, 0.42)], 4: [(-1.45, 0.42), (0, 0.74), (1.45, 0.42)]}[n]   # royal ile ayni
    for yon in (-1, 1):
        for cx, sc in yer: boolean(yuk, pati_kesici(cx, -0.02 if sc > 0.5 else 0.0, sc, yon * (0.5 - DER), yon), malz=P.m)
    yumusat(yuk, False)
    ad = 'kup' + str(n)
    renk, nor, orm = pisir(dusuk, yuk, ad, ao_renk=0.3, ao_mesafe=0.18, kafes=0.02, isin=0.08, oncelik=(1, 1.5), metal_renk=True)   # AO rengi az kararsin (canli renk)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(dusuk, ad, renk, nor, orm); disa(dusuk, ad)

# ---------- 2) kalas: kasayla ayni ahsap, duz paralel oluklar, koyu celik bantlar (0.50 / 0.35) + percin ----------
def kalas(n):
    """bantlar ve percinler DUSUK modelde gercek geometri: olcu kutusu Royal kalasla birebir (oyun modeli kutuya oturtur, gorunen boy ayni kalir)"""
    temizle(); W = float(n); H = 0.5; PAH = 0.06
    dusuk = obj_bm('kalas', pahli_kutu(W, H, 1.0, PAH, 3))
    cer = ahsap_mat('cerceve', '#d98a36', '#9a5418', 0.45, 'X'); tah = ahsap_mat('tahta', '#c8742a', '#8a4413', 0.62, 'X')
    oluk = Mat('oluk', '#3c1a06', 0.85); dm = celik_mat('demir', 0.5, 0.35)
    for M in (cer, tah, oluk, dm): dusuk.data.materials.append(M.m)
    for f in dusuk.data.polygons: f.material_index = 0 if kenar_mi(f, 0.97) else 1
    ek, BX = [], [sx * (W / 2 - 0.16) for sx in (-1, 1)]
    for x in BX:   # celik bant (her yuzu sarar, 0.008 kabarik, pahli) + on / arkada percin
        q = kutu_kesici((x, 0, 0), (0.09, 1.0 + 0.016, H + 0.016), 0.008, 'bant'); q.data.materials.append(dm.m); ek.append(q)
        for yon in (-1, 1):
            for z in (-H * 0.25, H * 0.25):
                q = kubbe((x, yon * 0.508, z), 0.022, 0.021, (1, yon), 'percin', 10); q.data.materials.append(dm.m); ek.append(q)
    katil(dusuk, ek)
    yumusat(dusuk); yuk = kopya(dusuk, 'kalas_yuksek')
    # oluklar bantlarin ARASINDA: on / arka ortada bir oluk -> iki duz tahta; ust / alt iki oluk -> uc tahta
    kenar = [-W / 2 + PAH + 0.02] + [v for x in BX for v in (x - 0.06, x + 0.06)] + [W / 2 - PAH - 0.02]
    for a, b in zip(kenar[0::2], kenar[1::2]):
        if b - a < 0.05: continue
        c, L = (a + b) / 2, b - a
        for yon in (-1, 1):
            boolean(yuk, kutu_kesici((c, yon * 0.5, 0), (L, 0.05, 0.024), 0.004), malz=oluk.m)
            for t in (-1, 1): boolean(yuk, kutu_kesici((c, t / 6, yon * H / 2), (L, 0.024, 0.05), 0.004), malz=oluk.m)
    yumusat(yuk, False); ad = 'kalas' + str(n)
    renk, nor, orm = pisir(dusuk, yuk, ad, ao_renk=0.45, ao_mesafe=0.15, kafes=0.02, isin=0.08, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(dusuk, ad, renk, nor, orm); disa(dusuk, ad)

# ---------- 3) fici: dikey citalar (16 oluk), iki celik cember (0.55 / 0.35) + percin, ust kapak ahsap ----------
def varil(ad='varil', kirmizi=False):
    temizle()
    P = [(0.0, -0.5)] + [(0.33, -0.5)] + [(0.37 + 0.09 * math.sin(i / 12 * math.pi), -0.47 + i / 12 * 0.94) for i in range(13)] + [(0.33, 0.5), (0.0, 0.5)]   # royal ile ayni profil
    dusuk = tornala(P, 32, ad); yumusat(dusuk); yuk = kopya(dusuk, ad + '_yuksek')
    ac, ko = ('#c0271c', '#8c1912') if kirmizi else ('#c8742a', '#8a4413')
    cita = ahsap_mat('cita', ac, ko, 0.6, 'Z'); kap = ahsap_mat('kapak', ac, ko, 0.62, 'X')
    oluk = Mat('oluk', '#3a0905' if kirmizi else '#3c1a06', 0.85); dm = celik_mat('demir', 0.55, 0.35)
    yuk.data.materials.clear(); [yuk.data.materials.append(M.m) for M in (cita, kap, oluk, dm)]
    for f in yuk.data.polygons: f.material_index = 1 if abs(f.normal.z) > 0.9 else 0
    for i in range(16):   # cita aralari: dar derin oluk
        a = i / 16 * 2 * math.pi; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=(0.018, 0.06, 0.9), verts=bm.verts)   # kapaga kadar (kapagi kesince EXACT boolean kapak yuzunu siliyordu)
        bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0.47, 0)); bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(a, 3, 'Z'))
        boolean(yuk, obj_bm('cita', bm), malz=oluk.m)
    for t in (-1, 1):   # kapakta iki duz oluk (3 tahta)
        boolean(yuk, kutu_kesici((0, t * 0.1, 0.5), (0.7, 0.022, 0.05), 0.004), malz=oluk.m)
    for z in (-0.3, 0.3):   # celik cember (0.022 kabarik) + 8 percin
        r = 0.37 + 0.09 * math.sin((z + 0.47) / 0.94 * math.pi)
        c = tornala([(r - 0.01, z - 0.045), (r + 0.016, z - 0.04), (r + 0.02, z), (r + 0.016, z + 0.04), (r - 0.01, z + 0.045), (r - 0.03, z + 0.04), (r - 0.03, z - 0.04), (r - 0.01, z - 0.045)], 48, 'cember')   # KAPALI profil: acik serit EXACT birlesimde kapagi siliyordu
        c.data.materials.append(dm.m); boolean(yuk, c, op='UNION')
        for k in range(8):
            a = (k + 0.5) / 8 * 2 * math.pi; q = kubbe((math.cos(a) * (r + 0.02), math.sin(a) * (r + 0.02), z), 0.016, 0.008, (0, 1), 'percin')
            q.rotation_euler = (0, 0, a); q.location = (math.cos(a) * (r + 0.02), math.sin(a) * (r + 0.02), z)
            sec(q); bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
            q.data.materials.append(dm.m); boolean(yuk, q, op='UNION')
    yumusat(yuk, False)
    renk, nor, orm = pisir(dusuk, yuk, ad, ao_renk=0.45, ao_mesafe=0.15, kafes=0.035, isin=0.07, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(dusuk, ad, renk, nor, orm); disa(dusuk, ad)

# ---------- 4) yildiz kutusu: amber pahli cerceve, ortada kabarik krem-altin yildiz (0.30, hafif metal) ----------
def yildiz():
    temizle(); PAH, CER, DER = 0.08, 0.07, 0.03
    bm = pahli_kutu(1, 1, 1, PAH, 3); panel_ic(bm, [(1, -1), (1, 1)], CER, DER)
    dusuk = obj_bm('yildiz', bm)
    G = Mat('cerceve', '#ffb326', 0.30, 0.08); I = Mat('ic', '#f5a01e', 0.32, 0.06); Y = Mat('yildiz', '#fff2c8', 0.30, 0.06)   # hafif metal isilti (cok metal oyunda kararir)
    gn = G.noise((1, 1, 1), 50, 2); G.set('Base Color', G.mix(G.esle(gn, 0.4, 0.6, 0, 0.15), '#ffb72e', '#f09c1c'))
    for M in (G, I, Y): dusuk.data.materials.append(M.m)
    for f in dusuk.data.polygons:
        n, c = f.normal, f.center; f.material_index = 1 if abs(n.y) > 0.99 and abs(c.y) < 0.5 - DER * 0.5 else 0
    ek = []
    for yon in (-1, 1):   # royal ile ayni yildiz (geometri dusuk modelde: 0.05 kabarik)
        bm = bmesh.new(); vs = []
        for i in range(10):
            a = math.pi / 2 + i * math.pi / 5; rr = 0.37 if i % 2 == 0 else 0.165; vs.append(bm.verts.new((rr * math.cos(a), 0, rr * math.sin(a) - 0.01)))
        f = bm.faces.new(vs); r = bmesh.ops.extrude_face_region(bm, geom=[f]); ev = [v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]
        bmesh.ops.translate(bm, verts=ev, vec=(0, -0.05, 0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bmesh.ops.bevel(bm, geom=[e for e in bm.edges], offset=0.012, segments=2, profile=0.5, affect='EDGES', clamp_overlap=True)
        if yon > 0: bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi, 3, 'Z'))
        bmesh.ops.translate(bm, verts=bm.verts, vec=(0, yon * (0.5 - DER + 0.012), 0)); s_ = obj_bm('y', bm); s_.data.materials.append(Y.m); ek.append(s_)
    katil(dusuk, ek); yumusat(dusuk); yuk = kopya(dusuk, 'yildiz_yuksek')
    renk, nor, orm = pisir(dusuk, yuk, 'yildiz', ao_renk=0.3, ao_mesafe=0.15, kafes=0.02, isin=0.06, oncelik=(1, 1.6), metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(dusuk, 'yildiz', renk, nor, orm); disa(dusuk, 'yildiz')

# =========================================================================================
# v12.81 SON PAKET: sise (sise1..3, damacana) ve kavanoz (kav1). Profiller royal_set.py ile AYNI (olcu kutusu ayni).
# Cam govde NOTR gri (oyun blok rengiyle boyar; Royal boyama kurali: gri -> renk, renkli piksel (mantar, hasir, pirinc kapak) oldugu gibi,
# beyaz piksel (dikey cam parlamasi) beyaz kalir). Cam 0.12-0.16 puruz; kapak-cam birlesimine AO; mantar / pirinc kapak dokulu.
# =========================================================================================
SISE = {
    'sise1': ([(0, -0.5), (0.3, -0.5), (0.37, -0.47), (0.4, -0.41), (0.41, -0.3), (0.41, -0.02), (0.38, 0.08), (0.3, 0.16), (0.2, 0.22), (0.16, 0.26),
               (0.16, 0.35), (0.19, 0.37), (0.19, 0.4), (0.15, 0.41), (0.14, 0.41), (0.15, 0.5), (0, 0.5)], 0.405, None),
    'sise2': ([(0, -1.0), (0.36, -1.0), (0.43, -0.97), (0.46, -0.9), (0.47, -0.75), (0.47, 0.2), (0.45, 0.33), (0.39, 0.45), (0.29, 0.54), (0.21, 0.6),
               (0.19, 0.64), (0.19, 0.8), (0.23, 0.82), (0.23, 0.87), (0.17, 0.88), (0.16, 0.88), (0.18, 0.99), (0, 1.0)], 0.875, None),
    'sise3': ([(0, -1.5), (0.36, -1.5), (0.43, -1.47), (0.46, -1.4), (0.47, -1.25), (0.47, 0.42), (0.45, 0.58), (0.38, 0.74), (0.27, 0.86), (0.2, 0.94),
               (0.18, 1.0), (0.18, 1.28), (0.22, 1.3), (0.22, 1.36), (0.16, 1.37), (0.15, 1.37), (0.17, 1.49), (0, 1.5)], 1.365, None),
    'damacana': ([(0, -1.0), (0.66, -1.0), (0.8, -0.95), (0.89, -0.82), (0.94, -0.6), (0.95, -0.35), (0.93, -0.1), (0.86, 0.15), (0.72, 0.36), (0.52, 0.52),
                  (0.36, 0.6), (0.3, 0.66), (0.29, 0.8), (0.34, 0.82), (0.34, 0.88), (0.27, 0.89), (0.26, 0.89), (0.28, 0.99), (0, 1.0)], 0.885, -0.25),
}
def cam_mat(ad='cam'):
    M = Mat(ad, '#cccccc', 0.14); n = M.noise((1, 1, 1), 8, 2); M.set('Base Color', M.mix(M.esle(n, 0.3, 0.7, 0, 0.08), '#cfcfcf', '#bdbdbd')); M.bump(n, 0.03, 0.002); return M
def parilti_mat(): return Mat('parilti', '#ffffff', 0.1)   # dikey cam parlamasi: beyaz (boyanmaz)
def mantar_mat():
    M = Mat('mantar', '#b87a42', 0.75); n = M.noise((1, 1, 1), 90, 3); M.set('Base Color', M.mix(M.esle(n, 0.3, 0.7), '#c08048', '#8a5428')); M.bump(n, 0.4, 0.002); return M
def hasir_mat():
    M = Mat('hasir', '#dba85c', 0.75); w = M.n('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'DIAGONAL'; w.inputs['Scale'].default_value = 30
    M.L(M.vek((1, 1, 1)), w.inputs['Vector']); M.set('Base Color', M.mix(M.esle(w.outputs['Fac'], 0.2, 0.9), '#e2b46a', '#a8783a')); M.bump(w.outputs['Fac'], 0.5, 0.004); return M
def pirinc_kapak():   # fircalanmis pirinc kapak (renkli: boyanmaz), tirtikli kenar normal'de
    M = Mat('kapak', '#d9a441', 0.3, 0.75); f = M.noise((80.0, 80.0, 1.5), 3.0, 3.0)
    M.set('Base Color', M.mix(M.esle(f, 0.3, 0.7, 0, 0.25), '#e0ad4c', '#b9862e'))
    w = M.n('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'X'; w.inputs['Scale'].default_value = 40; M.L(M.tc.outputs['Object'], w.inputs['Vector'])
    h = M.math('ADD', M.math('MULTIPLY', w.outputs['Fac'], 0.6), M.math('MULTIPLY', f, 0.4)); M.bump(h, 0.35, 0.003); return M

def sise_pbr(ad):
    temizle(); P, zm, zh = SISE[ad]
    dusuk = tornala(P, 40, ad); HS = hasir_mat()
    if zh is not None:   # hasir bilezikleri DUSUK modelde gercek geometri (royal ile ayni olcu kutusu: +-0.995)
        ek = []; zmin0 = P[0][1]
        for z in (zh, zmin0 + 0.08):
            r = max(rr for rr, zz in P if abs(zz - z) < 0.3) + 0.01
            bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.035, major_segments=48, minor_segments=8, location=(0, 0, z)); ek.append(bpy.context.active_object)
        katil(dusuk, ek)
    yumusat(dusuk); yuk = kopya(dusuk, ad + '_yuksek')
    C, PR, MA = cam_mat(), parilti_mat(), mantar_mat()
    yuk.data.materials.clear(); [yuk.data.materials.append(M.m) for M in (C, MA, PR, HS)]
    zmin = P[0][1]; rmax = max(r for r, z in P); govde_ust = max(z for r, z in P if r >= rmax - 0.02)
    for f in yuk.data.polygons:   # royal ile ayni bolge kurali
        c = f.center; f.material_index = 0; rr = math.hypot(c.x, c.y)
        if c.z > zm: f.material_index = 1
        elif zh is not None and ((c.z < zh and abs(f.normal.z) < 0.9) or rr > rmax + 0.005): f.material_index = 3
        elif zmin + 0.12 < c.z < govde_ust - 0.05 and (zh is None or c.z > zh + 0.06):
            k, k2 = rmax * 0.62, rmax * 0.32
            if (c.y < 0 and -k < c.x < -k2) or (c.y > 0 and k2 < c.x < k): f.material_index = 2
    renk, nor, orm = pisir(dusuk, yuk, ad, ao_renk=0.35, ao_mesafe=0.12, kafes=0.02, isin=0.05, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(dusuk, ad, renk, nor, orm); disa(dusuk, ad)

def kav_pbr():
    temizle()
    P = [(0.0, -0.5), (0.36, -0.5), (0.42, -0.47), (0.45, -0.42), (0.46, -0.3), (0.46, 0.18), (0.44, 0.25), (0.38, 0.29), (0.36, 0.3),
         (0.36, 0.31), (0.41, 0.32), (0.43, 0.34), (0.43, 0.45), (0.41, 0.48), (0.36, 0.5), (0.0, 0.5)]   # royal kavanoz profili
    dusuk = tornala(P, 40, 'kav1'); yumusat(dusuk); yuk = kopya(dusuk, 'kav1_yuksek')
    C, K, PR = cam_mat(), pirinc_kapak(), parilti_mat()
    yuk.data.materials.clear(); [yuk.data.materials.append(M.m) for M in (C, K, PR)]
    for f in yuk.data.polygons:
        c = f.center; f.material_index = 1 if c.z > 0.305 else 0
        if -0.24 < c.z < 0.16 and ((c.y < 0 and -0.31 < c.x < -0.17) or (c.y > 0 and 0.17 < c.x < 0.31)): f.material_index = 2
    yumusat(yuk, False)
    renk, nor, orm = pisir(dusuk, yuk, 'kav1', ao_renk=0.4, ao_mesafe=0.1, kafes=0.02, isin=0.05, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(dusuk, 'kav1', renk, nor, orm); disa(dusuk, 'kav1')

# =========================================================================================
# v12.81 engeller: capa (dovme demir + pirinc), zincir baklasi, gulle. Olcu kutusu eski engel3 modelleriyle BIREBIR (kutuya_oturt).
# =========================================================================================
def kutuya_oturt(o, mn, mx):   # glTF (x, y=yukari, z) kutusu -> Blender (x, -z, y); nesneyi eksen eksen o kutuya olcekle / tasi
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]; a = [min(v[i] for v in bb) for i in range(3)]; b = [max(v[i] for v in bb) for i in range(3)]
    hmn = (mn[0], -mx[2], mn[1]); hmx = (mx[0], -mn[2], mx[1])
    s_ = [(hmx[i] - hmn[i]) / (b[i] - a[i]) for i in range(3)]
    for v in o.data.vertices: v.co = Vector(((v.co[i] - a[i]) * s_[i] + hmn[i] for i in range(3)))
    o.data.update()

def demir_mat(ad='demir'):   # koyu dovme demir 0.65 / 0.35
    M = Mat(ad, '#7a828f', 0.35, 0.65); f = M.noise((1, 1, 1), 22, 4)   # oyunun dusuk yansimasinda (0.45) okunur koyu celik
    M.set('Base Color', M.mix(M.esle(f, 0.3, 0.7, 0, 0.35), '#848c99', '#5c636e')); M.bump(f, 0.3, 0.004); return M
def pirinc_mat(ad='pirinc'):  # parlak pirinc 0.75 / 0.28
    M = Mat(ad, '#d9a441', 0.28, 0.75); f = M.noise((1, 1, 1), 60, 2)
    M.set('Base Color', M.mix(M.esle(f, 0.35, 0.65, 0, 0.25), '#e5b452', '#c08a2c')); M.bump(f, 0.08, 0.002); return M

def capa():
    """eski capanin (model/engel3/capa.glb) geometrisi AYNEN: tasarim, olcu, pivot ayni. Kose rengi G=1 -> pirinc (ust halka + capraz bar), G=0 -> dovme demir."""
    temizle(); D, P_ = demir_mat(), pirinc_mat()
    bpy.ops.import_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'model', 'engel3', 'capa.glb'))
    o = [x for x in bpy.context.scene.objects if x.type == 'MESH'][0]; me = o.data; ca = me.color_attributes[0]
    sec(o); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    me.materials.clear(); me.materials.append(D.m); me.materials.append(P_.m)
    for f in me.polygons: f.material_index = 1 if ca.data[f.loop_indices[0]].color[1] > 0.5 else 0
    me.color_attributes.remove(ca); yumusat(o); yuk = kopya(o, 'capa_yuksek')
    renk, nor, orm = pisir(o, yuk, 'capa', ao_renk=0.35, ao_mesafe=0.2, kafes=0.02, isin=0.05, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(o, 'capa', renk, nor, orm); disa(o, 'capa')

def halka():
    temizle(); D = demir_mat()
    bpy.ops.mesh.primitive_torus_add(major_radius=0.15, minor_radius=0.05, major_segments=20, minor_segments=10, rotation=(math.pi / 2, 0, 0)); o = bpy.context.active_object
    sec(o); bpy.ops.object.transform_apply(rotation=True); o.data.materials.append(D.m)
    kutuya_oturt(o, (-0.191, -0.266, -0.06), (0.191, 0.266, 0.06)); yumusat(o); yuk = kopya(o, 'halka_yuksek')
    renk, nor, orm = pisir(o, yuk, 'halka', ao_renk=0.35, ao_mesafe=0.08, kafes=0.01, isin=0.03, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(o, 'halka', renk, nor, orm); disa(o, 'halka')

def gulle():
    """notr metal gulle (oyun Gardirop gulle rengiyle boyar): ekvatorda kabarik bant + 8 percin, kutuplarda gomulu yildiz deseni; 0.5 / 0.3"""
    temizle()
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=1.0); o = bpy.context.active_object
    bpy.ops.mesh.primitive_torus_add(major_radius=0.985, minor_radius=0.06, major_segments=48, minor_segments=10); b = bpy.context.active_object
    G = Mat('govde', '#d8d8d8', 0.3, 0.5); n = G.noise((1, 1, 1), 18, 4); G.set('Base Color', G.mix(G.esle(n, 0.3, 0.7, 0, 0.12), '#dcdcdc', '#c4c4c4')); G.bump(n, 0.15, 0.004)
    B = Mat('bant', '#ffffff', 0.22, 0.7)
    o.data.materials.append(G.m); b.data.materials.append(B.m); dusuk = katil(o, [b]); kutuya_oturt(dusuk, (-1.041, -1.0, -1.041), (1.041, 1.0, 1.041)); yumusat(dusuk)
    yuk = kopya(dusuk, 'gulle_yuksek')
    for k in range(8):   # bant uzerinde percin
        a = k / 8 * 2 * math.pi; q = kubbe((math.cos(a) * 1.09, math.sin(a) * 1.09, 0), 0.035, 0.02, (0, 1), 'percin'); q.rotation_euler = (0, 0, a); sec(q); bpy.ops.object.transform_apply(rotation=True)
        q.data.materials.append(B.m); boolean(yuk, q, op='UNION')
    for yz in (-1, 1):   # kutuplarda gomulu yildiz (desen)
        bm = bmesh.new(); vs = [bm.verts.new(((0.42 if i % 2 == 0 else 0.19) * math.cos(math.pi / 2 + i * math.pi / 5), (0.42 if i % 2 == 0 else 0.19) * math.sin(math.pi / 2 + i * math.pi / 5), 0)) for i in range(10)]
        f = bm.faces.new(vs); r = bmesh.ops.extrude_face_region(bm, geom=[f]); ev = [v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]
        bmesh.ops.translate(bm, verts=ev, vec=(0, 0, 0.3)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, yz * 0.86 - (0.15 if yz > 0 else 0.15)))
        k = obj_bm('yildiz', bm); boolean(yuk, k, malz=B.m)
    yumusat(yuk, False)
    renk, nor, orm = pisir(dusuk, yuk, 'gulle', ao_renk=0.35, ao_mesafe=0.12, kafes=0.03, isin=0.08, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(dusuk, 'gulle', renk, nor, orm); disa(dusuk, 'gulle')

# =========================================================================================
# v12.83: direk (dikey ahsap blok), kurek (kol + uc + gobek) ve kalkan. Kurek / kalkan: eski engel3 geometrisi AYNEN (olcu, pivot, donus ekseni);
# parcalar eski boyama kodundan (kose rengi) ya da merkeze uzakliktan malzemeye ayrilir, PBR pisirilir.
# =========================================================================================
def direk():
    """Royal direk ile ayni kutu (1 x 2 x 1, bantla +-0.508): kasa ahsabi, 4 yuzde dikey duz oluklar (3 tahta), uclarda koyu celik bant 0.50 / 0.35 + percin"""
    temizle(); H = 2.0; PAH = 0.07
    dusuk = obj_bm('direk', pahli_kutu(1.0, H, 1.0, PAH, 3))
    cer = ahsap_mat('cerceve', '#d98a36', '#9a5418', 0.45, 'Z'); tah = ahsap_mat('tahta', '#c8742a', '#8a4413', 0.62, 'Z')
    oluk = Mat('oluk', '#3c1a06', 0.85); dm = celik_mat('demir', 0.5, 0.35)
    for M in (cer, tah, oluk, dm): dusuk.data.materials.append(M.m)
    for f in dusuk.data.polygons: f.material_index = 0 if kenar_mi(f, 0.97) else 1
    ek, BZ = [], [sz * (H / 2 - 0.2) for sz in (-1, 1)]
    for z in BZ:
        q = kutu_kesici((0, 0, z), (1.016, 1.016, 0.12), 0.008, 'bant'); q.data.materials.append(dm.m); ek.append(q)
        for ei, yon in ((1, -1), (1, 1), (0, -1), (0, 1)):
            for t in (-0.25, 0.25):
                m = [0, 0, z]; m[ei] = yon * 0.497; m[1 - ei] = t
                q = kubbe(tuple(m), 0.022, 0.011, (ei, yon), 'percin', 10)   # bant yuzunden tasmaz: kutu Royal ile ayni (+-0.508); q.data.materials.append(dm.m); ek.append(q)
    katil(dusuk, ek); yumusat(dusuk); yuk = kopya(dusuk, 'direk_yuksek')
    kenar = [-H / 2 + PAH + 0.02] + [v for z in BZ for v in (z - 0.07, z + 0.07)] + [H / 2 - PAH - 0.02]
    for a, b in zip(kenar[0::2], kenar[1::2]):   # bantlar arasinda dikey oluklar: her yuzde 2 oluk -> 3 duz tahta
        c, L = (a + b) / 2, b - a
        for ei, yon in ((1, -1), (1, 1), (0, -1), (0, 1)):
            for t in (-1, 1):
                m = [0, 0, c]; s_ = [0.024, 0.024, L]; m[ei] = yon * 0.5; s_[ei] = 0.05; m[1 - ei] = t / 6
                boolean(yuk, kutu_kesici(tuple(m), tuple(s_), 0.004), malz=oluk.m)
    yumusat(yuk, False)
    renk, nor, orm = pisir(dusuk, yuk, 'direk', ao_renk=0.45, ao_mesafe=0.15, kafes=0.02, isin=0.08, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(dusuk, 'direk', renk, nor, orm); disa(dusuk, 'direk')

def eski_engel(ad, kur, ao=0.18, ao_renk=0.4):
    """model/engel3/<ad>.glb geometrisi aynen; kur() -> (mats, kural(kose_rengi, yuz_merkezi) -> mats indeksi); malzemeler sahne sifirlandiktan SONRA kurulur"""
    temizle(); mats, kural = kur()
    bpy.ops.import_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'model', 'engel3', ad + '.glb'))
    o = [x for x in bpy.context.scene.objects if x.type == 'MESH'][0]; me = o.data; ca = me.color_attributes[0]
    sec(o); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    me.materials.clear(); [me.materials.append(M.m) for M in mats]
    for f in me.polygons: f.material_index = kural(tuple(ca.data[f.loop_indices[0]].color[:3]), f.center)
    me.color_attributes.remove(ca); yumusat(o); yuk = kopya(o, ad + '_yuksek')
    renk, nor, orm = pisir(o, yuk, ad, ao_renk=ao_renk, ao_mesafe=ao, kafes=0.015, isin=0.04, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(o, ad, renk, nor, orm); disa(o, ad)

def kurek_parca(ad):
    A = ahsap_mat('ahsap', '#d98a36', '#9a5418', 0.42, 'X', 0.22)   # cilali ahsap kanat (lif kol boyunca)
    O = Mat('oluk', '#3c1a06', 0.85); D = demir_mat(); P = pirinc_mat()
    if ad == 'kol':   # tahtalar ahsap, orta derz oluk, altin bantlar -> demir koruyucu serit
        kural = lambda c, p: 0 if c[2] > 0.5 else 1 if c[0] < 0.2 else 2
        return [A, O, D], kural
    if ad == 'uc':    # kirmizi blok -> cilali ahsap kanat ucu, krem bant ve altin bag -> demir serit
        kural = lambda c, p: 0 if (c[0] > 0.9 and c[1] < 0.2) else 2
        return [A, O, D], kural
    if ad == 'gobek':  # altin halkalar -> pirinc, kirmizi kubbe / koyu -> dovme demir
        kural = lambda c, p: 3 if c[1] > 0.9 and c[0] > 0.15 else 2
        return [A, O, D, P], kural

def kalkan_mats():
    A = ahsap_mat('ahsap', '#d98a36', '#9a5418', 0.5, 'Z', 0.22); D = demir_mat(); D.p.inputs['Metallic'].default_value = 0.6   # koyu celik 0.60 / 0.35
    P = pirinc_mat()
    def kural(c, p):
        r = math.hypot(p.x, p.z)
        if r < 0.5: return 2      # orta: kabartmali pirinc tilki amblemi + gobek
        if r < 1.215: return 0    # govde halkalari: sicak ahsap
        return 1                  # dis cerceve + 12 percin: koyu celik
    return [A, D, P], kural

# =========================================================================================
# v12.84: kayan / surgulu / inip kalkan duvar (engel3 duvar geometrisi aynen), sutun (Royal pl_sutun kutusu), kiris (kr3, 3 birim)
# =========================================================================================
def duvar_mats():
    A = ahsap_mat('ahsap', '#d98a36', '#9a5418', 0.5, 'X', 0.22); O = Mat('oluk', '#3c1a06', 0.85)
    D = demir_mat(); D.p.inputs['Metallic'].default_value = 0.55   # koyu celik cerceve 0.55 / 0.35
    P = pirinc_mat()
    def kural(c, p):
        r, g, b = c
        if b > 0.9 and g < 0.1: return 0                          # ahsap panel (tahta tonlari)
        if g < 0.1 and b < 0.1 and r < 0.45: return 1             # derz / oluk
        if math.hypot(p.x, p.z) < 0.56 and abs(p.x) < 0.6: return 3   # orta: pirinc tilki amblemi (mor zemin dahil)
        if r > 0.95 and g > 0.9 and b > 0.8: return 3             # krem bantlar -> ince pirinc aksan (hareket ray)
        return 2                                                  # kirmizi dikmeler, altin cubuklar, percinler -> koyu celik
    return [A, O, D, P], kural

def sutun():
    """Royal pl_sutun kutusu (r 0.729, yukseklik 3.09): yivli govde + pahli taban / baslik bilezikleri. Notr acik gri (oyun rengi boyar), lake 0.34."""
    temizle(); H = 3.092; R = 0.729; r0 = 0.6
    P = [(0, -H / 2), (R, -H / 2), (R, -H / 2 + 0.16), (R - 0.05, -H / 2 + 0.2), (r0 + 0.07, -H / 2 + 0.24), (r0 + 0.05, -H / 2 + 0.3), (r0, -H / 2 + 0.34),
         (r0, H / 2 - 0.34), (r0 + 0.05, H / 2 - 0.3), (r0 + 0.07, H / 2 - 0.24), (R - 0.05, H / 2 - 0.2), (R, H / 2 - 0.16), (R, H / 2), (0, H / 2)]
    dusuk = tornala(P, 32, 'sutun'); G = Mat('govde', '#f2f2f2', 0.34); n = G.noise((1, 1, 1), 30, 3); G.set('Base Color', G.mix(G.esle(n, 0.35, 0.65, 0, 0.1), '#f4f4f4', '#d8d8d8')); G.bump(n, 0.08, 0.003)
    O = Mat('oluk', '#b8b8b8', 0.45); dusuk.data.materials.append(G.m); yumusat(dusuk); yuk = kopya(dusuk, 'sutun_yuksek')
    for i in range(16):   # yivler (dikey oluk), govde boyunca
        a = i / 16 * 2 * math.pi; bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=0.045, radius2=0.045, depth=H - 0.9)
        bmesh.ops.translate(bm, verts=bm.verts, vec=(math.cos(a) * (r0 + 0.012), math.sin(a) * (r0 + 0.012), 0)); boolean(yuk, obj_bm('yiv', bm), malz=O.m)
    yumusat(yuk, False)
    renk, nor, orm = pisir(dusuk, yuk, 'sutun', ao_renk=0.35, ao_mesafe=0.18, kafes=0.02, isin=0.07, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(dusuk, 'sutun', renk, nor, orm); disa(dusuk, 'sutun')

def kiris3():
    """kr3 kirisi (3 x 1 x 1): kalas / direkle ayni ahsap, bantlar arasinda duz oluk, iki celik kelepce + percin (0.50 / 0.35)"""
    temizle(); W, H, D = 3.0, 1.0, 1.0; PAH = 0.07
    dusuk = obj_bm('kiris3', pahli_kutu(W, H, D, PAH, 3))
    cer = ahsap_mat('cerceve', '#d98a36', '#9a5418', 0.45, 'X'); tah = ahsap_mat('tahta', '#c8742a', '#8a4413', 0.62, 'X')
    oluk = Mat('oluk', '#3c1a06', 0.85); dm = celik_mat('demir', 0.5, 0.35)
    for M in (cer, tah, oluk, dm): dusuk.data.materials.append(M.m)
    for f in dusuk.data.polygons: f.material_index = 0 if kenar_mi(f, 0.97) else 1
    ek, BX = [], [sx * (W / 2 - 0.3) for sx in (-1, 1)]
    for x in BX:
        q = kutu_kesici((x, 0, 0), (0.12, D + 0.016, H + 0.016), 0.008, 'bant'); q.data.materials.append(dm.m); ek.append(q)
        for yon in (-1, 1):
            for z in (-0.25, 0.25):
                q = kubbe((x, yon * 0.5, z), 0.024, 0.008, (1, yon), 'percin', 10); q.data.materials.append(dm.m); ek.append(q)
    katil(dusuk, ek); yumusat(dusuk); yuk = kopya(dusuk, 'kiris3_yuksek')
    kenar = [-W / 2 + PAH + 0.02] + [v for x in BX for v in (x - 0.08, x + 0.08)] + [W / 2 - PAH - 0.02]
    for a, b in zip(kenar[0::2], kenar[1::2]):
        c, L = (a + b) / 2, b - a
        for yon in (-1, 1):
            for t in (-1, 1):
                boolean(yuk, kutu_kesici((c, yon * 0.5, t / 6), (L, 0.05, 0.024), 0.004), malz=oluk.m)   # on / arka: 3 duz tahta
                boolean(yuk, kutu_kesici((c, t / 6, yon * 0.5), (L, 0.024, 0.05), 0.004), malz=oluk.m)   # ust / alt
    yumusat(yuk, False)
    renk, nor, orm = pisir(dusuk, yuk, 'kiris3', ao_renk=0.45, ao_mesafe=0.15, kafes=0.02, isin=0.08, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(dusuk, 'kiris3', renk, nor, orm); disa(dusuk, 'kiris3')

def kemer():
    """ksKemer: blok6 kemerYap ile AYNI profil (3 x 2 x 1, aciklik R 0.66, merkez y -0.38; fizik kemerSekil buna gore).
    Yontma tas siralari, 9 dilimli kemer halkasi (acik ton) ve kilit tasi: derzler kemer merkezine gore malzemede keskin cizilir, Normal + AO'ya pisirilir."""
    temizle(); W, H, D, R, YM = 3.0, 2.0, 1.0, 0.66, -0.38; RD = R + 0.36; w = 0.018
    pts = [(-W / 2, -H / 2), (-R, -H / 2), (-R, YM)] + [(-R * math.cos(t * math.pi / 28), YM + R * math.sin(t * math.pi / 28)) for t in range(1, 28)] + [(R, YM), (R, -H / 2), (W / 2, -H / 2), (W / 2, H / 2), (-W / 2, H / 2)]
    bm = bmesh.new(); vs = [bm.verts.new((x, -D / 2, z)) for x, z in pts]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); ev = [v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=ev, vec=(0, D, 0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    sert = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(30)]
    bmesh.ops.bevel(bm, geom=sert, offset=0.06, segments=3, profile=0.5, affect='EDGES', clamp_overlap=True)
    dusuk = obj_bm('kemer', bm)
    M = Mat('tas', '#aab0c8', 0.6, 0.05); m_ = M.math
    sp = M.n('ShaderNodeSeparateXYZ'); M.L(M.tc.outputs['Object'], sp.inputs[0]); X, Z = sp.outputs['X'], sp.outputs['Z']
    dz = m_('SUBTRACT', Z, YM); d = m_('SQRT', m_('ADD', m_('MULTIPLY', X, X), m_('MULTIPLY', dz, dz))); a = m_('ARCTAN2', dz, X)
    ust = m_('GREATER_THAN', dz, -0.005)
    halka = m_('MULTIPLY', m_('MULTIPLY', m_('GREATER_THAN', d, R), m_('LESS_THAN', d, RD)), ust)
    def yakin(v, c, ww=w): return m_('LESS_THAN', m_('ABSOLUTE', m_('SUBTRACT', v, c)), ww)
    c1 = m_('MULTIPLY', yakin(d, RD), ust)                                                      # halka dis kenari
    fr = m_('FRACT', m_('ADD', m_('MULTIPLY', a, 9 / math.pi), 0.5))
    c2 = m_('MULTIPLY', halka, m_('LESS_THAN', m_('ABSOLUTE', m_('SUBTRACT', fr, 0.5)), m_('DIVIDE', w * 9 / math.pi, d)))   # radyal dilim derzleri
    c3 = m_('MULTIPLY', yakin(Z, YM), m_('MULTIPLY', m_('GREATER_THAN', m_('ABSOLUTE', X), R), m_('LESS_THAN', m_('ABSOLUTE', X), RD)))   # ayak cizgisi
    disari = m_('GREATER_THAN', d, RD + 0.01)
    kurs = m_('MAXIMUM', yakin(Z, 0.38), yakin(Z, -0.24)); c4 = m_('MULTIPLY', kurs, m_('MAXIMUM', disari, m_('LESS_THAN', dz, -0.01)))   # yatay siralar (halka disi)
    ax = m_('ABSOLUTE', X)
    v1 = m_('MULTIPLY', yakin(ax, 1.25), m_('LESS_THAN', Z, -0.24)); v2 = m_('MULTIPLY', yakin(ax, 1.3), m_('GREATER_THAN', Z, 0.38))
    v3 = m_('MULTIPLY', m_('MULTIPLY', yakin(ax, 1.15), m_('GREATER_THAN', Z, -0.24)), m_('LESS_THAN', Z, 0.38))
    derz = m_('MINIMUM', m_('ADD', m_('ADD', m_('ADD', c1, c2), m_('ADD', c3, c4)), m_('ADD', m_('ADD', v1, v2), v3)), 1.0)
    kilit = m_('MULTIPLY', halka, m_('LESS_THAN', m_('ABSOLUTE', m_('SUBTRACT', a, math.pi / 2)), math.pi / 18))
    n = M.noise((1, 1, 1), 6, 4); b = M.noise((1, 1, 1), 40, 2)
    gov = M.mix(M.esle(n, 0.3, 0.7, 0, 0.3), '#b4b9d0', '#8e95b0')
    hal = M.mix(M.esle(n, 0.3, 0.7, 0, 0.3), '#cdd1e2', '#a9afc8')
    c = M.mix(halka, gov, hal); c = M.mix(m_('MULTIPLY', kilit, 0.6), c, '#e2e5f0'); c = M.mix(derz, c, '#555b78')
    M.set('Base Color', c); M.set('Roughness', M.esle(derz, 0, 1, 0.6, 0.85))
    yk = m_('SUBTRACT', m_('ADD', m_('MULTIPLY', n, 0.25), m_('MULTIPLY', b, 0.15)), m_('MULTIPLY', derz, 1.0))
    M.bump(yk, 0.6, 0.02)
    dusuk.data.materials.append(M.m); yumusat(dusuk); yuk = kopya(dusuk, 'kemer_yuksek')
    renk, nor, orm = pisir(dusuk, yuk, 'kemer', ao_renk=0.3, ao_mesafe=0.2, kafes=0.02, isin=0.07, metal_renk=True)
    # derz AO'su: oluk izi AO kanalina da (hafif)
    orm[:, :, 0] = np.minimum(orm[:, :, 0], 0.55 + 0.45 * np.clip(renk[:, :, 0] / max(1e-4, renk[:, :, 0].max()) * 1.6, 0, 1))
    bpy.data.objects.remove(yuk, do_unlink=True); son_malzeme(dusuk, 'kemer', renk, nor, orm); disa(dusuk, 'kemer')

if __name__ == '__main__':
    ne = ARGS[1:] or ['sandik', 'tnt', 'buz1', 'buz2', 'buz3', 'buz4', 'tas1', 'tas2', 'tas3', 'tas4']
    for a in ne:
        if a == 'sandik': sandik()
        elif a == 'tnt': tnt()
        elif a.startswith('buz'): buz(int(a[3:]))
        elif a.startswith('kup'): kup(int(a[3:]))
        elif a.startswith('kalas'): kalas(int(a[5:]))
        elif a == 'varil': varil()
        elif a == 'varilK': varil('varilK', kirmizi=True)
        elif a == 'yildiz': yildiz()
        elif a in SISE: sise_pbr(a)
        elif a == 'kav1': kav_pbr()
        elif a in ('capa', 'halka', 'gulle'): globals()[a]()
        elif a == 'direk': direk()
        elif a == 'duvar': eski_engel('duvar', duvar_mats, ao=0.2, ao_renk=0.45)
        elif a == 'sutun': sutun()
        elif a == 'kiris3': kiris3()
        elif a == 'kemer': kemer()
        elif a in ('kol', 'uc', 'gobek'): eski_engel(a, lambda a=a: kurek_parca(a), ao=0.12)
        elif a == 'kalkan': eski_engel('kalkan', kalkan_mats, ao=0.22, ao_renk=0.45)
        elif a.startswith('tas'): tas(int(a[3:]))
