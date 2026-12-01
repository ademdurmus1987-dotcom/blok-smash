# Foxi Smash v12.89 (2 Ara 2026): engel4 engellerinin Blender modelleri (kodla kurulan kure / silindir yerine).
#   blender -b --python yapi/uretici/blender/engel4_set.py -- [yengec ...]
#   ya da canli Blender'da: exec(open(<bu dosya>).read())   (ARGS degiskeni verilebilir)
# Kurallar: oyuncak plastik (roughness ~0.3, coat 0.8), iri sade bicim (oyunda ~30 px / blok), AO tepe rengine pisirilir (COLOR_0).
# Olculer engel4.js'teki eski kodla kurulan engelle ayni (oyun birimi, grp.scale oncesi). Oyun ekseni: x sag, y yukari, z kameraya.
# Blender'da: J(x, y, z) = (x, -z, y); disa aktarimda export_yup ile geri doner.
# Hareketli parcalar ayri nesne ve pivotu eklem noktasinda: oyun ad ile bulur (kol_R, bacak_L0 ...).
import bpy, math, os, sys
from mathutils import Vector

try: KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
except NameError: KOK = r'C:\Users\elgin\blok-smash'
OUT = os.path.join(KOK, 'yapi', 'model', 'engel4'); os.makedirs(OUT, exist_ok=True)

def J(x, y, z): return Vector((x, -z, y))
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1.0,)

def temizle():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for c in (bpy.data.meshes, bpy.data.curves, bpy.data.materials):
        for d in list(c):
            if d.users == 0: c.remove(d)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 64
    try: sc.cycles.device = 'CPU'
    except Exception: pass
    if not sc.world: sc.world = bpy.data.worlds.new('W')
    sc.world.use_nodes = True

MAT = {}
def mal(ad, hx, rough=0.32, coat=0.8, coatR=0.14):
    if ad in MAT: return MAT[ad]
    m = bpy.data.materials.new(ad); m.use_nodes = True; p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value = lin(hx); p.inputs['Roughness'].default_value = rough
    p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = coatR
    MAT[ad] = m; return m

def aktif(o):
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o

def kure(c, r, m, seg=32, ring=16):
    """c, r: oyun ekseninde merkez ve yaricaplar"""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=1, location=J(*c))
    o = bpy.context.active_object; o.scale = (r[0], r[2], r[1]); bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

def tup(P, R, m, coz=4):
    """oyun eksenindeki noktalardan yumusak boru (NURBS, uclar kapali); R: nokta basina yaricap"""
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1.0; cu.bevel_resolution = coz; cu.use_fill_caps = True; cu.resolution_u = 6
    sp = cu.splines.new('NURBS'); sp.points.add(len(P) - 1); sp.use_endpoint_u = True; sp.order_u = min(4, len(P))
    for q, p, r in zip(sp.points, P, R): q.co = (*J(*p), 1.0); q.radius = r
    o = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(o); aktif(o); bpy.ops.object.convert(target='MESH')
    o = bpy.context.active_object; o.data.materials.clear(); o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

def birles(L, ad, pivot):
    for x in bpy.context.selected_objects: x.select_set(False)
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); o = bpy.context.active_object; o.name = ad; o.data.name = ad
    bpy.context.scene.cursor.location = J(*pivot); bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); bpy.context.scene.cursor.location = (0, 0, 0)
    return o

def yuzey_y(x, z, a, b, c, ek=0.0):
    """elipsoid ustu (oyun ekseni, yaricaplar a x, b y, c z)"""
    return b * math.sqrt(max(0.0, 1 - (x / a) ** 2 - (z / c) ** 2)) + ek
def yuzey_z(x, y, a, b, c, ek=0.0): return c * math.sqrt(max(0.0, 1 - (x / a) ** 2 - (y / b) ** 2)) + ek

def ao_pisir(L, alt=0.42):
    """tepe AO -> COLOR_0 (renk = alt + (1-alt) * ao). Oyun malzeme rengiyle carpar."""
    sc = bpy.context.scene; sc.render.bake.target = 'VERTEX_COLORS'; sc.world.light_settings.distance = 0.6
    for x in bpy.context.selected_objects: x.select_set(False)
    for o in L:
        ca = o.data.color_attributes.get('Col') or o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        o.data.color_attributes.active_color = ca; o.data.color_attributes.render_color_index = o.data.color_attributes.find('Col'); o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.bake(type='AO')
    for o in L:
        for d in o.data.color_attributes['Col'].data:
            a = d.color[0]; v = alt + (1 - alt) * a; d.color = (v, v, v, 1.0)

def disa(kok, ad):
    for x in bpy.context.selected_objects: x.select_set(False)
    kok.select_set(True)
    for c in kok.children_recursive: c.select_set(True)
    yol = os.path.join(OUT, ad + '.glb'); ayar = dict(filepath=yol, use_selection=True, export_format='GLB', export_yup=True, export_apply=True, export_normals=True, export_texcoords=False, export_materials='EXPORT')
    try: bpy.ops.export_scene.gltf(**ayar, export_vertex_color='ACTIVE')
    except TypeError: bpy.ops.export_scene.gltf(**ayar, export_colors=True)
    tri = sum(sum(len(p.vertices) - 2 for p in c.data.polygons) for c in kok.children_recursive if c.type == 'MESH')
    print('ENGEL4', ad, 'ucgen', tri, '->', yol)

def kok_yap(ad, L):
    k = bpy.data.objects.new(ad, None); bpy.context.collection.objects.link(k)
    for o in L: o.parent = k
    return k

# ---------------- YENGEC ----------------
def yengec():
    """Dev Yengec: mercan kabuk, krem karin, iri saplı gozler, gulumseyen agiz, iki iri kiskac, 6 bacak.
    Eski kod: govde kure 0.9 x (1.35, 0.72, 0.9); kol pivotu (+-1.25, 0.35, 0.2); bacaklar x +-1.05..1.3; grp.scale 1.6 (oyunda)."""
    temizle()
    KIR, KOY, KRE = mal('yengec_kabuk', '#ff5a3c'), mal('yengec_bacak', '#e8442c'), mal('yengec_karin', '#ffe0c0', 0.38, 0.6)
    BEN, BEY = mal('yengec_benek', '#ff8c5e'), mal('goz_beyaz', '#ffffff', 0.12, 1.0, 0.05)
    SIY, AGZ, YAN = mal('goz_bebek', '#141a36', 0.1, 1.0, 0.05), mal('agiz', '#7a1a2a', 0.4, 0.3), mal('yanak', '#ff9c9c', 0.55, 0.2)
    A, B, C = 1.22, 0.66, 0.85
    g = kure((0, 0, 0), (A, B, C), KIR, 48, 24)
    for v in g.data.vertices:
        if v.co.z < 0: v.co.z *= 0.78   # alt yassi
    me = g.data; me.materials.append(KRE)
    for p in me.polygons:
        if p.center.z < -0.16: p.material_index = 1   # karin
    parca = [g]
    for (x, z, rx, rz) in ((0.0, -0.08, 0.24, 0.18), (-0.5, 0.12, 0.14, 0.12), (0.52, -0.3, 0.15, 0.12), (-0.25, -0.45, 0.11, 0.09)):
        parca.append(kure((x, yuzey_y(x, z, A, B, C, -0.025), z), (rx, 0.05, rz), BEN, 20, 10))
    for s in (1, -1):
        e = (s * 0.42, 0.98, 0.34)
        parca.append(tup([(s * 0.34, 0.38, 0.28), (s * 0.38, 0.62, 0.31), (s * 0.42, 0.82, 0.33)], [0.085, 0.078, 0.075], KIR))
        parca.append(kure(e, (0.25, 0.25, 0.25), BEY, 32, 16))
        parca.append(kure((e[0] + s * 0.01, e[1] - 0.02, e[2] + 0.17), (0.135, 0.145, 0.09), SIY, 24, 12))
        parca.append(kure((e[0] - 0.05, e[1] + 0.05, e[2] + 0.245), (0.045, 0.045, 0.02), BEY, 12, 8))
        y = 0.1; parca.append(kure((s * 0.55, y, yuzey_z(s * 0.55, y, A, B, C, -0.02)), (0.15, 0.08, 0.035), YAN, 20, 10))
    agz = [(x, 0.04 + 0.12 * (x / 0.22) ** 2, 0) for x in [-0.22 + 0.044 * i for i in range(11)]]
    parca.append(tup([(x, y, yuzey_z(x, y, A, B, C, 0.0)) for x, y, _ in agz], [0.04] * len(agz), AGZ, 3))
    govde = birles(parca, 'govde', (0, 0, 0))
    kollar = []
    for s, ad in ((1, 'kol_R'), (-1, 'kol_L')):
        P = (s * 1.25, 0.35, 0.2); Cn = (P[0] + s * 0.34, P[1] + 0.98, P[2] + 0.02)
        L = [tup([(s * 0.92, 0.12, 0.2), P, (P[0] + s * 0.14, P[1] + 0.32, P[2]), (P[0] + s * 0.3, P[1] + 0.62, P[2] + 0.01)], [0.19, 0.18, 0.165, 0.16], KIR)]   # govdeden cikar
        L.append(kure((P[0] + s * 0.15, P[1] + 0.33, P[2]), (0.2, 0.2, 0.2), KIR, 20, 10))   # dirsek
        L.append(kure(Cn, (0.37, 0.45, 0.28), KIR, 32, 16))   # avuc
        L.append(tup([(Cn[0] + s * 0.17, Cn[1] + 0.28, Cn[2]), (Cn[0] + s * 0.25, Cn[1] + 0.55, Cn[2]), (Cn[0] + s * 0.12, Cn[1] + 0.8, Cn[2])], [0.21, 0.14, 0.035], KIR))   # sabit parmak
        L.append(tup([(Cn[0] - s * 0.14, Cn[1] + 0.3, Cn[2]), (Cn[0] - s * 0.21, Cn[1] + 0.5, Cn[2]), (Cn[0] - s * 0.07, Cn[1] + 0.69, Cn[2])], [0.15, 0.1, 0.03], KIR))   # oynak parmak
        L.append(kure((Cn[0] + s * 0.06, Cn[1] - 0.02, Cn[2] + 0.255), (0.16, 0.2, 0.035), KRE, 20, 10))   # avuc ici krem leke
        kollar.append(birles(L, ad, P))
    bacak = []
    for s, yn in ((1, 'R'), (-1, 'L')):
        for i in range(3):
            z = 0.34 - i * 0.32; H = (s * 0.92, -0.18, z)
            bacak.append(birles([tup([H, (s * 1.3, 0.02, z * 1.05), (s * 1.55, 0.04, z * 1.1), (s * 1.78, -0.4, z * 1.12), (s * 1.86, -0.84, z * 1.15)], [0.13, 0.12, 0.11, 0.07, 0.025], KOY)], 'bacak_' + yn + str(i), H))
    hepsi = [govde] + kollar + bacak
    ao_pisir(hepsi)
    disa(kok_yap('yengec', hepsi), 'yengec')

T = {'yengec': yengec}
if __name__ == '__main__' or 'ARGS' in globals():
    a = globals().get('ARGS') or [x for x in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []) if x in T] or list(T)
    for k in a: T[k]()
