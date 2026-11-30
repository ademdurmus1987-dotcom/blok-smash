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

if __name__ == '__main__':
    ne = ARGS[1:] or ['sandik', 'tnt', 'buz1', 'buz2', 'buz3', 'buz4', 'tas1', 'tas2', 'tas3', 'tas4']
    for a in ne:
        if a == 'sandik': sandik()
        elif a == 'tnt': tnt()
        elif a.startswith('buz'): buz(int(a[3:]))
        elif a.startswith('tas'): tas(int(a[3:]))
