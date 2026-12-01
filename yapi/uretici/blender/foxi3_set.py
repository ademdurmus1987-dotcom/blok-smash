# Foxi Smash v12.90 (2 Ara 2026, Adem: 'topu atesleyen Foxi, canli atesliyor'): top arabasinin yaninda duran 3B Foxi (oyuncak tarzi).
#   blender -b --python yapi/uretici/blender/foxi3_set.py      ya da canli Blender: exec (engel4_set.py yardimcilarini kullanir)
# Referans: karakter/foxi_referans.jpg (korsan sapkasi + kurukafa, kirmizi yelek, krem gomlek, kemer, lacivert pantolon, kahve cizme, beyaz uclu kuyruk).
# Oyun ekseni: x = Foxi'nin solu (kameraya bakinca ekranin sagi), y yukari, z Foxi'nin baktigi yon. Ayak tabani y = 0, boy ~2.1.
# Parcalar (oyun adla bulur): govde, bas (pivot boyun), kol_fitil (sol kol + fitil sopasi, pivot omuz), kol_bos (sag kol), kuyruk (pivot kalca arkasi), fitil_kor (sopanin ucundaki kor).
import os, math
_B = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'engel4_set.py')
_G = globals(); _ad = _G.get('__name__'); _G['__name__'] = 'lib'
exec(compile(open(_B, encoding='utf-8').read(), _B, 'exec'), _G); _G['__name__'] = _ad
OUT = os.path.join(KOK, 'yapi', 'model', 'foxi3'); os.makedirs(OUT, exist_ok=True)

def foxi():
    temizle(); MAT.clear()
    TUY, BEY, PEM = mal('tuy', '#ffa21e', 0.45, 0.45, 0.2), mal('tuy_beyaz', '#fff4e6', 0.5, 0.4, 0.2), mal('kulak_ic', '#ffb3a6', 0.55, 0.2)
    YEL, GOM, PAN = mal('yelek', '#c4262e', 0.5, 0.35), mal('gomlek', '#f4e6cc', 0.6, 0.15), mal('pantolon', '#2a3152', 0.55, 0.2)
    KAH, KAHK, ALT = mal('cizme', '#7a3e1c', 0.4, 0.6), mal('kemer', '#4a2410', 0.45, 0.4), mal('altin', '#f2c14e', 0.25, 0.9, 0.08)
    GUM, SAP, SAPB = mal('toka', '#d8dde6', 0.2, 0.9, 0.05), mal('sapka', '#2b2233', 0.5, 0.4), mal('sapka_bant', '#a41e2a', 0.5, 0.3)
    GBY, IRS, SIY = mal('goz_beyaz', '#ffffff', 0.12, 1.0, 0.05), mal('goz_iris', '#c06a10', 0.15, 1.0, 0.05), mal('goz_bebek', '#141a36', 0.1, 1.0, 0.05)
    AHS = mal('sopa', '#8a5a2e', 0.6, 0.2)
    K = []   # govde parcalari
    # bacaklar: cizme + pantolon
    for s in (1, -1):
        K.append(kure((s * 0.17, 0.1, 0.05), (0.15, 0.11, 0.21), KAH, 24, 12))   # cizme burnu
        K.append(tup([(s * 0.17, 0.08, 0.0), (s * 0.17, 0.3, 0.0)], [0.135, 0.13], KAH))
        K.append(kure((s * 0.17, 0.32, 0.0), (0.155, 0.06, 0.155), KAH, 24, 8))   # cizme agzi
        K.append(kure((s * 0.16, 0.47, 0.0), (0.16, 0.17, 0.16), PAN, 24, 12))
    K.append(kure((0, 0.6, 0), (0.29, 0.16, 0.22), PAN, 32, 12))   # kalca
    # govde: krem gomlek, kirmizi yelek, altin dugmeler, kemer
    K.append(kure((0, 0.82, 0), (0.29, 0.27, 0.22), YEL, 32, 16))
    K.append(kure((0, 0.86, 0.12), (0.13, 0.22, 0.12), GOM, 24, 12))   # yelek onu acik: gomlek
    for s in (1, -1):
        for y in (0.74, 0.84, 0.94): K.append(kure((s * 0.15, y, yuzey_z(s * 0.15, y - 0.82, 0.29, 0.27, 0.22, 0.005)), (0.025, 0.025, 0.015), ALT, 10, 6))
    K.append(kure((0, 0.64, 0), (0.3, 0.045, 0.235), KAHK, 32, 6))   # kemer
    K.append(kure((0, 0.64, 0.235), (0.07, 0.05, 0.02), GUM, 12, 6))   # toka
    K.append(kure((0, 1.06, 0), (0.12, 0.08, 0.1), TUY, 16, 8))   # boyun
    govde = birles(K, 'govde', (0, 0, 0))
    # bas (pivot boyun)
    B = [kure((0, 1.42, 0), (0.42, 0.37, 0.37), TUY, 40, 20)]
    B.append(kure((0, 1.3, 0.2), (0.28, 0.17, 0.22), BEY, 32, 16))   # yanak / agiz cevresi
    B.append(kure((0, 1.32, 0.37), (0.11, 0.08, 0.12), BEY, 20, 10))   # burun ucu
    B.append(kure((0, 1.36, 0.485), (0.055, 0.038, 0.038), SIY, 16, 8))   # burun
    for s in (1, -1):
        e = (s * 0.155, 1.48, 0.29)
        B.append(kure(e, (0.11, 0.13, 0.07), GBY, 24, 12))
        B.append(kure((e[0] + s * 0.005, e[1] - 0.01, e[2] + 0.045), (0.085, 0.1, 0.04), IRS, 20, 10))
        B.append(kure((e[0] + s * 0.005, e[1] - 0.01, e[2] + 0.07), (0.052, 0.064, 0.025), SIY, 16, 8))
        B.append(kure((e[0] - 0.03, e[1] + 0.035, e[2] + 0.09), (0.022, 0.022, 0.01), GBY, 10, 6))
        # kulaklar: disari egik koni (turuncu), ici pembe
        ku = tup([(s * 0.28, 1.66, -0.04), (s * 0.4, 1.93, -0.05), (s * 0.52, 2.22, -0.06)], [0.17, 0.11, 0.012], TUY, 3); B.append(ku)
        B.append(tup([(s * 0.29, 1.7, 0.05), (s * 0.39, 1.93, 0.04), (s * 0.49, 2.14, 0.03)], [0.1, 0.065, 0.01], PEM, 3))
    agz = [(x, 1.255 + 0.05 * (x / 0.07) ** 2, 0) for x in [-0.07 + 0.014 * i for i in range(11)]]
    B.append(tup([(x, y, yuzey_z(x, y - 1.3, 0.31, 0.19, 0.23, 0.17 - 0.005)) for x, y, _ in agz], [0.014] * len(agz), SIY, 2))
    # korsan sapkasi: genis kenar, kubbe, kirmizi bant, on yuzde kurukafa
    B.append(kure((0, 1.75, 0.0), (0.5, 0.035, 0.4), SAP, 40, 8))
    for s in (1, -1): B.append(kure((s * 0.4, 1.83, 0.02), (0.09, 0.13, 0.33), SAP, 20, 10))   # yanlari kalkik
    B.append(kure((0, 1.83, -0.33), (0.38, 0.12, 0.08), SAP, 24, 10))   # arkasi kalkik
    B.append(kure((0, 1.83, -0.02), (0.3, 0.18, 0.27), SAP, 32, 16))
    B.append(kure((0, 1.775, -0.02), (0.305, 0.04, 0.275), SAPB, 32, 6))
    B.append(kure((0, 1.88, 0.24), (0.065, 0.06, 0.04), GBY, 16, 8))   # kurukafa
    for s in (1, -1):
        B.append(kure((s * 0.025, 1.885, 0.275), (0.016, 0.018, 0.01), SIY, 8, 6))
        b = tup([(-s * 0.1, 1.8, 0.26), (s * 0.1, 1.93, 0.23)], [0.017, 0.017], GBY, 2); B.append(b)
    for x in (0.0,): B.append(tup([(-0.5, 1.755, 0.0), (0, 1.76, 0.41), (0.5, 1.755, 0.0)], [0.022, 0.022, 0.022], ALT, 2))   # on kenar altin serit
    bas = birles(B, 'bas', (0, 1.08, 0))
    # kollar (pivot omuz): krem kol, turuncu pati. Sol kol (x+) fitil sopasini tutar
    kollar = []
    for s, ad in ((1, 'kol_fitil'), (-1, 'kol_bos')):
        Om = (s * 0.3, 0.98, 0.0); El = (s * 0.42, 0.66, 0.06)
        L = [kure(Om, (0.12, 0.12, 0.12), YEL, 16, 8), tup([Om, (s * 0.37, 0.82, 0.02), El], [0.1, 0.095, 0.085], GOM)]
        L.append(kure(El, (0.095, 0.095, 0.095), TUY, 20, 10))
        if s == 1: L.append(tup([(s * 0.42, 0.5, 0.0), (s * 0.43, 0.66, 0.08), (s * 0.45, 1.12, 0.26)], [0.03, 0.03, 0.028], AHS, 2))   # fitil sopasi (yukari-one)
        kollar.append(birles(L, ad, Om))
    kor = kure((0.455, 1.15, 0.275), (0.05, 0.05, 0.05), mal('kor', '#ff6a1a', 0.4, 0.0), 16, 8); kor.name = 'fitil_kor'
    kor.parent = kollar[0]; kor.matrix_parent_inverse = kollar[0].matrix_world.inverted()
    # kuyruk (pivot kalca arkasi): kalin, yukari kivrik, beyaz uc
    P = [(0, 0.55, -0.18), (0.08, 0.6, -0.42), (0.2, 0.82, -0.55), (0.3, 1.1, -0.52), (0.3, 1.32, -0.42)]
    T = [tup(P[:4], [0.09, 0.2, 0.24, 0.2], TUY, 4), tup([P[3], (0.305, 1.24, -0.48), P[4]], [0.2, 0.15, 0.03], BEY, 4)]
    kuyruk = birles(T, 'kuyruk', P[0])
    hepsi = [govde, bas] + kollar + [kuyruk]
    ao_pisir(hepsi + [kor])
    for d in kor.data.color_attributes['Col'].data: d.color = (1, 1, 1, 1)
    disa(kok_yap('foxi', hepsi), 'foxi')

if __name__ == '__main__' or __name__ == 'canli': foxi()
