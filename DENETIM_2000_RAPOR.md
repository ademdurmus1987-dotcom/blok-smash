# Foxi Smash — 2000 Bölüm Denetim Raporu (v13.1, 6 Ara 2026)

Geri dönüş dalı: **`yedek-2000-oncesi`** (commit a394de4 = değişiklik öncesi main). Tek tek geri dönüş anahtarları: `?mimari=0` (eski bölüm kaynağı), `?dalga=0` (eski zorluk eğrisi), `?yildiz=eski` (eski yıldız eşiği).

## Sonuç
- 2000 bölümün hepsi headless tarayıcıda açılıp ölçüldü (390x844, gerçek oyun sayfası).
- **Kritik: 342 → 0.** Konsol hatası: 0 → 0.
- 26–2000 arasındaki 1971 yeni yapı bot tarafından en fazla 40 atışta bitirildi; top sayısı en az bot atışı + 2.
- 1–25 (1–14 öğretici dahil) önceki hâliyle birebir aynı (blok sayısı, türler, top sayısı karşılaştırıldı).

## Önce / Sonra
| Ölçüt | Önce | Sonra |
|---|---:|---:|
| **KRİTİK bölüm sayısı** | **342** | **0** |
| Açılmayan bölüm | 0 | 0 |
| 0 bloklu bölüm | 0 | 0 |
| Tanımsız blok | 0 | 0 |
| Kendiliğinden yıkılan (2 sn, atışsız) | 46 | 0 |
| Platformdan taşan blok | 51 | 0 |
| İç içe giren blok | 0 | 0 |
| Engelle başlangıçta çarpışan | 29 | 0 |
| Geçilemez top (top < bot atışı) | 270 | 0 |
| Konsol hatası | 0 | 0 |
| Aşırı top (> 2,2 × bot) (uyarı) | 28 | 14 |
| 3 yıldız neredeyse imkânsız (uyarı) | 208 | 0 |
| Mobil için aşırı blok (> 110) (uyarı) | 162 | 1 |
| 5 bölüm içinde aynı şablon (uyarı) | 101 | 0 |
| 5 bölüm içinde aynı engel (uyarı) | 1 | 0 |
| Farklı şablon / yapı ailesi (51-2000) | 260 | 69 |
| Ortalama blok / bölüm | 71.2 | 37.8 |
| En çok blok | 336 | 168 |
| Zor bölüm (26-2000) | 253 | 355 |
| Rahat / ödül bölümü | 39 | 395 |
| Kaptan bölümü | 40 | 40 |

Notlar:
- "Farklı şablon" önce eski üreticinin her bölüm için ayrı tasarım adlarını sayıyordu (çoğu aynı yapının küçük farklı hâli). Şimdi 48 temiz şablon + 20 Kaptan taslağı (iki turda) + 26–49 elle yapılmış bölümler var. Ardışık 5 bölümde aynı şablon ya da aynı engel tekrar etmiyor.
- Kalan uyarılar kritik değil: "aşırı top" listesi 1, 16, 18, 24 (dokunulmayan ilk bölümler) ve 51, 101, 151… (Altın Yağmuru ödül bölümleri; bilerek bol top). "Aşırı blok" yalnızca 21 (Sarkaç Duvarı, dokunulmayan bölüm).

## Ne yapıldı
1. **Denetim aracı** (`yapi/uretici/denetim_2000.js`, `denetim_sayfa.js`, `denetim_ozet.mjs`, `denetim_tablo.mjs`): açılmayan / boş / tanımsız blok, platformdan taşma, iç içe blok, engelle başlangıç teması, atış yapmadan 2 sn'de kendiliğinden yıkılma, top < bot atışı (geçilemez), konsol hatası, aşırı top/blok, 3 yıldızın imkânsızlığı, 5 bölümde tekrar.
2. **Yeni mimari** (`yapi/mimari.js`): 48 temiz şablon (ikiz kule, kemer geçit, piramit, köprü, kale burcu, çift platform, tahterevalli, TNT kasası, avize, merdiven, … bayrak, kuyu), 6 tema. Her yapı statik olarak destek/çakışma doğrulamasından geçer. 26–49 elle; her Kaptan bölümü (her 50.) 20 elle taslaktan, belirgin bir TNT zayıf noktasıyla; 1001+ ikinci turda aynası ve biraz sertleştirilmiş hâli.
3. **Testere eğrisi** (`yapi/egri.js`, 26+): her 10 bölümde 3–4 akıcı → 1 ZOR → 1 rahatlatıcı (TNT ağırlıklı, adı "Barutlu …"), sonu ZOR; her 50. Kaptan, her 51. Altın Yağmuru. Rahatlatıcı bölümler TNT ağırlıklı yapıldı; Asılı format deneme anahtarı (`?asili=1|2|3`) olarak olduğu gibi bırakıldı (bölüm sırasına eklenmedi, çünkü kayıt yapmayan test modu).
4. **Kalibrasyon** (`yapi/uretici/mimari_kalibre.js`, `mimari_veri.mjs` → `yapi/mimari/veri.json`): 8 tur; yıkılan/geçilemeyen bölüm yeni tohumla yeniden kuruldu (daha hafif blok, ağır kemer yerine sandık duvarı, gerekirse yedek şablon), 4 bölümde engel kaldırıldı. Bot atışı kaydedildi.
5. **Bölüme göre yıldız**: 3★ ≤ ⌈0.9 × bot⌉ atış, 2★ ≤ ⌈1.25 × bot⌉ atış (yıldız çubuğundaki işaretler de buna göre).
6. Tanıt 96 (yalnız kemerden, kendiliğinden çöken kule) mimari bölüm oldu; 27 (Cam Şişe Kulesi) top 12 → 21.
7. Çok platformlu bölümlerde THREE "Unable to serialize Texture" uyarısı giderildi (ayak kopyası).

## Değişen dosyalar
`yapi/mimari.js` (yeni), `yapi/mimari/veri.json` (yeni), `yapi/oyun.js`, `yapi/egri.js`, `yapi/cila3.js`, `yapi/index.html` (oyun.js?v=359), `sw.js` (CACHE bloksmash-v300), `CLAUDE.md`, `yapi/DEVAM.md`, `yapi/uretici/denetim_*.js|mjs`, `yapi/uretici/mimari_*.js|mjs`, ölçüm çıktıları `yapi/uretici/rapor/denetim/`.
Dokunulmayanlar: PBR modeller/dokular, 1–14 öğretici bölümler, Kaptan kurtarma mekaniği, Asılı bölüm (`asili.js`).

## Ekran görüntüleri (390x844, `yapi/uretici/rapor/denetim/ekran/`)
Toplu: `kontak.jpg`. Tek tek: s_1 (açılış sinematiği), s_14 (öğretici), s_26, s_28, s_35, s_37, s_45 (ilk 50, elle), s_50 / s_100 / s_1000 / s_1500 / s_2000 (Kaptan), s_105 (zor), s_106 (rahat, Barutlu), s_1003 (ikiz kule), s_1008 (avize), s_1010 (tahterevalli), s_1014 (TNT kasası), s_1018 (çift platform), s_asili1 (Asılı format). Hepsinde sayfa hatası 0, konsol hatası 0; görsel olarak taşma, boşta duran ya da iç içe blok görülmedi.

## Yeniden çalıştırma
```
python3 -m http.server 8770 &
node yapi/uretici/denetim_2000.js sonra_1 1 500 "&mimari=1"    # 4 parça paralel
node yapi/uretici/denetim_ozet.mjs sonra && node yapi/uretici/denetim_tablo.mjs
```
