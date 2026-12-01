# Foxi Smash v12.91 DENEME (2 Ara 2026, Adem: 'buz kupu yeniden, gercek buz gorunumu, referans buz gibi, yuksek kalite').
# Referans (Adem'in 4 resmi): canli doygun mavi govde, acik renkli kalin pah cercevesi (one cikik kenar), icte keskin beyaz catlak agi
#   (her hucre degil: kirik, dallanan uzun catlaklar), ortasi hafif aydinlik, ust-sol acik / alt koyu gecis, buzlu ince kiragi.
# Yardimcilar pbr_bloklar.py'den (pahli_kutu, panel_ic, Mat, pisir, son_malzeme, disa). Olcu / pivot eski buzla ayni (n x 1 x 1).
#   blender -b --python buz5_set.py -- [buz1 buz2 buz3 buz4]      Cikti: model/buz5/buzN.glb (+ _renk/_normal/_orm png)
import os, sys
_B = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pbr_bloklar.py')
_G = globals(); _ad = _G.get('__name__'); _G['__name__'] = 'lib'
_argv = sys.argv; sys.argv = [a for a in sys.argv if a != '--']   # pbr_bloklar ARGS'i bos kalsin (cikti klasoru bizim)
exec(compile(open(_B, encoding='utf-8').read(), _B, 'exec'), _G); _G['__name__'] = _ad; sys.argv = _argv
OUT = os.path.join(os.path.dirname(os.path.abspath(_B)), '..', '..', 'model', 'buz5'); os.makedirs(OUT, exist_ok=True)
N = 1024   # on yuz catlaklari keskin

def buz5(n):
    temizle(); W = float(n); PAH = 0.13
    bm = pahli_kutu(W, 1, 1, PAH, 3)
    panel_ic(bm, [(1, -1), (1, 1)], 0.075, 0.03)   # on / arka: kalin cerceve, ic yuz geri cekik
    dusuk = obj_bm('buz', bm); yumusat(dusuk)
    yuk = kopya(dusuk, 'buz_yuksek')
    B = Mat('buz', '#1ea8f5', 0.1)
    sp = B.n('ShaderNodeSeparateXYZ'); B.L(B.tc.outputs['Object'], sp.inputs[0])
    # dikey gecis: alt koyu kobalt, ust acik gok mavisi
    rp = B.n('ShaderNodeValToRGB'); e = rp.color_ramp.elements
    e[0].position = 0.0; e[0].color = lin('#0548c4'); e[1].position = 1.0; e[1].color = lin('#3cc6ff')
    e3 = e.new(0.48); e3.color = lin('#0c8cf0')
    B.L(B.esle(sp.outputs['Z'], -0.5, 0.5), rp.inputs['Fac'])
    c = rp.outputs['Color']
    # ortasi aydinlik (icten isik): yuz merkezine yakin acik
    ax = B.math('ABSOLUTE', B.math('DIVIDE', sp.outputs['X'], W)); az = B.math('ABSOLUTE', sp.outputs['Z'])
    orta = B.esle(B.math('MAXIMUM', ax, az), 0.08, 0.5, 1.0, 0.0, smooth=True)
    c = B.mix(B.math('MULTIPLY', orta, 0.22), c, '#6cd8ff')
    # buyuk catlaklar: Voronoi kenari ince cizgi, gurultu maskesiyle kirik / dallanan (her hucre degil)
    vk = B.vek((1, 1, 1))
    nz = B.n('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.0; nz.inputs['Detail'].default_value = 3.0; B.L(vk, nz.inputs['Vector'])
    bz = B.n('ShaderNodeVectorMath', operation='ADD'); B.L(vk, bz.inputs[0]); sc = B.n('ShaderNodeVectorMath', operation='SCALE'); B.L(nz.outputs['Color'], sc.inputs[0]); sc.inputs['Scale'].default_value = 0.18; B.L(sc.outputs[0], bz.inputs[1])
    v1 = B.n('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); v1.inputs['Scale'].default_value = 1.7; v1.inputs['Randomness'].default_value = 1.0; B.L(bz.outputs[0], v1.inputs['Vector'])
    cat1 = B.esle(v1.outputs['Distance'], 0.0, 0.016, 1.0, 0.0, smooth=True)
    mk = B.n('ShaderNodeTexNoise'); mk.inputs['Scale'].default_value = 1.4; mk.inputs['Detail'].default_value = 1.0; B.L(vk, mk.inputs['Vector'])
    cat1 = B.math('MULTIPLY', cat1, B.esle(mk.outputs['Fac'], 0.42, 0.56, 0.0, 1.0, smooth=True))
    # ince ikincil catlaklar (soluk)
    v2 = B.n('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); v2.inputs['Scale'].default_value = 4.2; B.L(bz.outputs[0], v2.inputs['Vector'])
    cat2 = B.math('MULTIPLY', B.esle(v2.outputs['Distance'], 0.0, 0.01, 1.0, 0.0, smooth=True), B.esle(mk.outputs['Fac'], 0.5, 0.62, 0.0, 0.45, smooth=True))
    # catlak kenarinda acik hale (kirilan buzun beyazlamasi)
    hale = B.math('MULTIPLY', B.esle(v1.outputs['Distance'], 0.0, 0.07, 1.0, 0.0, smooth=True), B.esle(mk.outputs['Fac'], 0.42, 0.56, 0.0, 0.35, smooth=True))
    c = B.mix(hale, c, '#8be2ff')
    c = B.mix(B.math('MINIMUM', B.math('ADD', cat1, cat2), 1.0), c, '#f2fdff')
    # kiragi: ince acik benek
    fr = B.n('ShaderNodeTexNoise'); fr.inputs['Scale'].default_value = 28.0; fr.inputs['Detail'].default_value = 2.0; B.L(vk, fr.inputs['Vector'])
    c = B.mix(B.esle(fr.outputs['Fac'], 0.6, 0.8, 0.0, 0.18), c, '#d6f6ff')
    B.set('Base Color', c)
    B.set('Roughness', B.esle(B.math('ADD', cat1, B.esle(fr.outputs['Fac'], 0.6, 0.8, 0, 0.3)), 0, 1, 0.08, 0.35))
    B.bump(B.math('SUBTRACT', B.math('MULTIPLY', nz.outputs['Fac'], 0.15), B.math('ADD', B.math('MULTIPLY', cat1, 0.9), B.math('MULTIPLY', cat2, 0.4))), 0.35, 0.012)
    # pah / cerceve: cok acik buz mavisi, hafif kiragi (referanstaki parlak kenar)
    K = Mat('buz_kenar', '#b8f0ff', 0.1)
    K.set('Base Color', K.mix(K.esle(K.noise((1, 1, 1), 9, 2), 0.35, 0.7), '#c8f2ff', '#5ccaff'))
    yuk.data.materials.clear(); yuk.data.materials.append(B.m); yuk.data.materials.append(K.m)
    for f in yuk.data.polygons: f.material_index = 1 if kenar_mi(f, 0.9) else 0
    ad = 'buz' + str(n)
    yumusat(yuk, False)
    renk, nor, orm = pisir(dusuk, yuk, ad, ao_renk=0.18, ao_mesafe=0.15, oncelik=(1, 2.2))   # on / arka yuz (Blender -Y / +Y) UV'de 2.2 kat
    bpy.data.objects.remove(yuk, do_unlink=True)
    son_malzeme(dusuk, ad, renk, nor, orm); disa(dusuk, ad)

if __name__ == '__main__' or __name__ == 'canli':
    ne = [a for a in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []) if a.startswith('buz')] or (globals().get('ADLAR') or ['buz1', 'buz2', 'buz3', 'buz4'])
    for a in ne: buz5(int(a[3:]))
