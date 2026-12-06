# Foxi Smash v13.3 (Adem 6 Ara 2026, 8'li konsept): yeni nesil istiflenebilir cam kavanoz / uzun sise serisi (Blender 5.3, PBR GLB).
# Formlar: kav3k (1x1 kisa kavanoz), kav3u2 (1x2 uzun sise), kav3u3 (1x3 uzun sise); damlali esleri kav3kd, kav3u2d (sari / turuncu).
# Kapak: govde genisliginde, ustu TAM DUZ, kenarlari pahli, dikey renkli-beyaz cizgili (sekerleme kapagi). Ustune blok dizilince bosluk yok.
# Cam govde: yumusak omuz, kalin taban; icte sivi (ust sivi cizgisi kapagin hemen altinda), dikey beyaz parlama seridi.
# Dokular NOTR (gri = blok rengiyle boyanir, beyaz = beyaz kalir; blok8.js Royal boyama kurali): tek model her renge.
# 512 BaseColor (sRGB) + Normal + ORM (dogrusal). Olcu: oyun modeli eski kavanozun kutusuna eksen eksen oturtur (collider / pivot / kutle degismez).
# Calistirma (bpy 5.3 modulu): python kavanoz3.py -- <cikti_klasoru> [kav3k kav3kd kav3u2 kav3u2d kav3u3]
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import pbr_bloklar as P

def profil(H):
    z0, zt = -H / 2, H / 2
    return [(0.0, z0), (0.35, z0), (0.415, z0 + 0.018), (0.438, z0 + 0.06), (0.445, z0 + 0.12),
            (0.445, zt - 0.32), (0.432, zt - 0.27), (0.405, zt - 0.235), (0.39, zt - 0.212),   # yumusak omuz + boyun
            (0.39, zt - 0.205), (0.452, zt - 0.2), (0.47, zt - 0.182),                         # kapak alti pahi
            (0.47, zt - 0.03), (0.458, zt - 0.009), (0.44, zt), (0.0, zt)]                       # duz ust, pahli kenar

def kav3(ad, H, damla):
    P.temizle(); z0, zt = -H / 2, H / 2
    zk = zt - 0.2                  # kapak alt siniri
    zs = zt - 0.335                # sivi ust cizgisi (kapagin hemen altinda, omuzdan once)
    dusuk = P.tornala(profil(H), 36, ad); P.yumusat(dusuk); yuk = P.kopya(dusuk, ad + '_yuksek')
    M = P.Mat(ad, '#cccccc', 0.07); m = M.math
    sx = M.n('ShaderNodeSeparateXYZ'); M.L(M.tc.outputs['Object'], sx.inputs[0]); X, Y, Z = sx.outputs['X'], sx.outputs['Y'], sx.outputs['Z']
    gt = lambda a, v: m('GREATER_THAN', a, v)
    lt = lambda a, v: m('LESS_THAN', a, v)
    ve = lambda *a: (lambda r: r)(__import__('functools').reduce(lambda p, q: m('MULTIPLY', p, q), a))
    ya = lambda a, b: m('MAXIMUM', a, b)
    ara = lambda a, lo, hi: ve(gt(a, lo), lt(a, hi))
    # aci (0..1): dikey cizgiler icin
    gr = M.n('ShaderNodeTexGradient', gradient_type='RADIAL'); M.L(M.tc.outputs['Object'], gr.inputs['Vector'])
    cizgi = lt(m('FRACT', m('MULTIPLY', gr.outputs['Fac'], 16)), 0.5)
    # bolgeler
    kapak = gt(Z, zk)
    ust = gt(Z, zt - 0.012)
    sivi = lt(Z, zs)
    hat = lt(m('ABSOLUTE', m('SUBTRACT', Z, zs)), 0.008)
    taban = lt(Z, z0 + 0.085)
    govde = ara(Z, z0 + 0.13, zs - 0.03)
    serit = ve(govde, ya(ve(lt(Y, 0), ara(X, -0.34, -0.215)), ve(gt(Y, 0), ara(X, 0.215, 0.34))))
    ince = ve(govde, ya(ve(lt(Y, 0), ara(X, -0.17, -0.135)), ve(gt(Y, 0), ara(X, 0.135, 0.17))))
    # v13.4 (Adem: "beyaz serit ne", referans: dolu parlak renkli sise): sivi cizgisi / bos cam / sert serit / damla YOK.
    # Govde tamamen dolu renk; kenarlara dogru koyulasir (sahte fresnel), solda yumusak dikey parlama (keskin kenarsiz),
    # sagda daha soluk ikinci yansima. Boyama kurali: g arttikca ayni renk acilir, en tepede beyaza kayar.
    ax = m('ABSOLUTE', X)
    kenar = m('POWER', m('MINIMUM', m('DIVIDE', ax, 0.445), 1.0), 3.0)            # 0 orta .. 1 kenar
    t = M.esle(Z, z0, zt - 0.2, 0, 1)
    renk = M.mix(t, '#b4b4b4', '#c8c8c8')                                            # alttan uste hafif acilma
    renk = M.mix(kenar, renk, '#7c7c7c')                                             # kenar koyulugu
    xs = m('MULTIPLY', X, m('SIGN', m('MULTIPLY', Y, -1)))                           # on ve arka yuz ayna
    on = lambda xc, w: m('MAXIMUM', m('SUBTRACT', 1.0, m('POWER', m('DIVIDE', m('SUBTRACT', xs, xc), w), 2.0)), 0.0)
    par = m('MULTIPLY', on(-0.2, 0.13), M.esle(Z, z0 + 0.05, z0 + 0.3, 0, 1))        # ana parlama (alt ucta sonumlenir)
    par2 = m('MULTIPLY', on(0.27, 0.06), 0.55)
    renk = M.mix(m('POWER', par, 1.5), renk, '#f2f2f2')
    renk = M.mix(par2, renk, '#dcdcdc')
    # kapak: dikey cizgiler (renk / beyaz), ust yuz renkli, ust pah beyaza yakin
    kap = M.mix(cizgi, '#c6c6c6', '#ffffff')
    kap = M.mix(ust, kap, '#d2d2d2')
    renk = M.mix(kapak, renk, kap)
    M.set('Base Color', renk)
    M.set('Roughness', M.esle(kapak, 0, 1, 0.07, 0.3))
    M.bump(m('MULTIPLY', kapak, cizgi), 0.12, 0.002)   # cizgi kenarinda hafif kabartma
    yuk.data.materials.clear(); yuk.data.materials.append(M.m)
    renk_, nor, orm = P.pisir(dusuk, yuk, ad, ao_renk=0.3, ao_mesafe=0.1, kafes=0.02, isin=0.05, metal_renk=True)
    bpy.data.objects.remove(yuk, do_unlink=True); P.son_malzeme(dusuk, ad, renk_, nor, orm); P.disa(dusuk, ad)

FORM = {'kav3k': (1, 0), 'kav3u2': (2, 0), 'kav3u3': (3, 0)}   # v13.4: damlali esler kaldirildi
if __name__ == '__main__':
    for a in (P.ARGS[1:] or list(FORM)):
        kav3(a, *FORM[a])
