# Foxi Smash — kaldigimiz yer (21 Kas 2026, v10.34)

Yeni sohbette once bunu ve `CLAUDE.md`'yi oku. Ayrintili surum notlari: `yapi/pilot_isleri.md` (en altta v9.x - v10.x).

## Bu sohbette yapilanlar (ozet)
- Bloklar: Blender ile tek tarz yeni set (`yapi/uretici/blender/yeni_bloklar.py` -> `yapi/model/blok2/`): tugla, kavanoz (kisa/uzun/buyuk), silindir, kiris, tas, buz, sandik, fici, TNT, direk, kalas. Cila + studyo yansimasi.
- Fizik/his: buz iki atista kirilir; kavanoz kirilinca ince sivi damlalari + saydam cam kiriklari; yildiz/kombo/rakam yok; sade vurus parlamasi; top izi ince.
- Kartlar: akici ve sesli kazanma karti (sevinen Foxi), yeni kaybetme karti (uzgun Foxi, +3 top teklifi). Foxi cizimleri: `karakter/tilki_sevinc_anim.webp`, `tilki_uzgun_anim.webp` (yesil zemin ayiklayici: `yapi/uretici/yesil_ayikla.py`).
- Arayuz: gostergeler ve ana sayfa mor-altin tek tarz (`yapi/hud2.css`), Adem'in Gemini logosu (`yapi/ikon/logo_foxi.webp`).
- Bolumler: ogretici 1-5 (`yapi/pilot/ogretici_kaynak.py`, rehber el), 110 karisik yapi (`yapi/pilot/karma_kaynak.py`, bot olcumlu, `sira.py` ile 7/13/19 ve her dunyanin 3. ve 8. bolumu).
- Acilis hizi: dokular kucultuldu (`yapi/uretici/glb_doku_kucult.py`), gemi resimleri ve Foxi animasyonlari ertelendi. Kalite oncelikli: videolar sikistirilmadi.
- Fonlar: 11 dunya, Adem'in genis manzarali cizimleri (`yapi/fon/yeni/`): tropik, liman, col2, kar2, gunbatimi2, liman2, volkan2, kanyon, orman, gece2, cayir. Seker Diyari cikti.
- Fon hizalama (`fonHizala`): fon, platform ayaginin altina olculmus zemin noktasi (cy) gelecek sekilde buyutulup kaydirilir. Zemin tabani (`zeminTaban`): suda iskele kaziklari, karada resimle ayni renkte tumsek.

## v10.23 (ayni gun, ikinci sohbet: Adem'in telefon geri bildirimi)
- Kamera her bolumde 1196 uzakliginda (kucuk yapida yaklasmaz). Bolum basi yazisi kaldirildi.
- Zemin haritasi (oyun.js ZHARITA): her fonda su / sert zemin / ucurum bolgeleri resimden. Karaya dusen kirilir/gomulur, suya dusen batar, ucuruma dusen gercekten duser.
- Dusen kup artik havada kuculup kaybolmuyor (eski 1.4 sn kurali).
- Yeni mor-altin platformlar (yuvarlatilmis dikdortgen, sekizgen, daire, ada bolumlerinde verideki sekil) ve zemine gomulu, golgeli sutun ayaklar. Fizik sekli gorunusle ayni.
- Eski hallere donus: `?kam=0`, `?yazi=1`, `?harita=0`, `?plat=eski`. Ayrinti: `yapi/pilot_isleri.md` v10.23.

## v10.24 - v10.33 (ayni gun, devam; ayrinti yapi/pilot_isleri.md)
- v10.25 hata: bolum bitince yenisi baslamiyordu (temaSil/ptAt 'kopuk' adi) duzeltildi.
- v10.26-27: engeller Blender modeli (pervane, duvar; uretici/blender/engel_pervane.py), zincirli sarkac, gercekci sesli kilitli kapi, yeni engeller (capa, surgu, yukari), daha cok engelli bolum. Hazine avi kapali, kamera egimi en cok 13 derece, Kale Cayiri fonu sirada yok, kup-platform tasima duzeltmesi.
- v10.28-30: ana sayfa yeni resim + Gemini videosu (fon/ana_ada2.*, 9 sn dongu), Foxi arkasindaki isinlar kalkti.
- v10.31-33: YENI KAVANOZLAR + MATCAP. Model: uretici/blender/kavanoz2.py -> model/blok2/kav2_*.glb. Isik: Blender matcap studyosu uretici/blender/matcap.py -> doku/matcap/ (parlakC kavanozda; yari, mat, metal hazir ama kullanilmiyor). Oyun: yapi/blok3b.js mcMat (?mcAd ?mcS ?mcK ?kvRenk ?matcap=0).

## v10.37-v10.39 (21 Kas)
- Logo gizli (?sade=0), Foxi altinda golge. Tek fon: Adem'in Seedream plaj resmi `yapi/fon/yeni/plaj.webp` (ana sayfa + butun bolumler). Eski: `?dunya=cok` (10 dunya), `?anafon=eski` (ana sayfa videosu).

## v10.40 (21 Kas): oyuncak plastigi denemesi
- `yapi/uretici/blender/oyuncak_plastik.py` (bpy 5.3): 59 blok modeli -> `yapi/model/oyuncak/` (bevel 0.045x4 aci 30, weighted normal, AO %35 dokuya gomulu, PBR degerleri, WebP). Oyunda yalniz `?oyuncak=1` (blok3b.js OYUNCAK). Fark ince: bloklar zaten yuvarlak ve cilaliydi.

## v10.41 - v10.44 (21-22 Kas)
- v10.41: renkli blok + kavanoz MeshPhysicalMaterial (blok3b.js PARLAK2: puruz 0.14, metal 0.04, cila 1.0/0.08); sahneye scene.environment = SENV; FPS sayaci ayarlardan kalkti (yalniz ?fps=1); 'Dokun ve ates et!' bandi yerine kucuk el (?ipucu=eski). Eski malzeme: ?parlak2=0
- v10.42: renk solmasi: envMapIntensity 1.05, kavanoz transmission 0.18 / puruz 0.10.
- v10.43: alt menu ikonlari konturu temizlenmis 3B (yapi/ikon/*_3b.webp), aktif sekme -6px / 1.12 + altin parlama (?altnav=eski).
- v10.44: oyun hissi 2 (oyun.js mikroSars / sokDalgasi / kiymik; ?his2=0), el ipucu ilk atista kaybolur, 4 sn dokunulmazsa doner; Korsan Pilot 'Yakinda' (?korsan=1 ile acik).
- Arayuz notu (Adem onayi bekliyor): koyu mor kutular plaj fonunda agir; parlak mavi + altin + krem sayi kutulari onerildi.

## v11 (22 Kas 2026): BOYALI SET VARSAYILAN (Adem onayladi); eski gorunum ?yeni=0
- SIRADAKI 2. maddenin (sade kavanoz ve tugla) karsiligi. Model: uretici/blender/seker_set.py -> model/blok3/ (dokusuz; kose renginde ton). Boyama: seker.js (sekerMat: isiksiz, ton eslemesiz, saydamliksiz, ucuz). Baglanti: blok3b.js LISTE, oyun.js ESLE.
- Piksel orani: en cok 2.2 (eski 1.75); yavaslarsa prOlc kendiliginden dusurur. Telefonda isinma denenmedi.
- Kapsam disi: oyA (Foxi yuzlu kup), engeller, pl* pilot bloklari, top. kupa1/2/4 (altin cerceve) modelleri kullanilmiyor.

## v11.1 (22 Kas 2026): boyali engeller ve top VARSAYILAN (Adem onayladi); eski ?eng3=0
- uretici/blender/engel_set.py -> model/engel3/; engel3.js (yukleme, kodla kurulan anahtarli kapi ve giyotinin boyanmasi). Fizik ayni. ?engel=kapi (dev kapi, hicbir bolumde yok) eski.

## v11.2 (22 Kas 2026): boyali platform ve ayak, varsayilan; eski ?plat3=0
- plat3.js: tabla dis cizgi boyunca profil supurme (gorunus artik fizik sinirinda; eski tablo pKaydir yonu ters oldugu icin tasiyor ve altin serit gorunmuyordu), ayak parcalari torna. Piston/makas/disli/ray renkleri P3RENK. seker.js sekerDuz: tek renkli boyama.

## v11.3 (22 Kas 2026)
- Kemer (ksKemer) fizigi artik gercek kemer (iki ayak + kiris + kose, oyun.js kemerSekil); top altindan gecer. Eski ?kemer=0.
- Platform renkleri bizim: korsan gemisi guvertesi (tahta, halat, turkuaz, direk ayak). Adem: 'rakibin kopyasi olmasin'. VARSAYILAN turkuaz (Adem secti), eski ?plat3=0, ?prenk=mercan | gece | mor.
- Menu incelemesi (yapilmadi, Adem'in secimine sunuldu): kaybetme karti mor (digerleri ahsap), koyu mor gostergeler, Insa basligi okunmuyor, harita bos, kilitli Foxi yazisi, kazanma ekraninda Foxi yaziyi ortuyor.

## v11.4 (23 Kas 2026): yakin kamera VARSAYILAN (Adem onayladi), eski ?kam2=0
- oyun.js fit() KAM2: yapi (kayan / donen / asansor payi dahil) ekran genisligini doldurur, bir blok en cok ekranin %11.5'i (?kam2b=). Yuksek yapilarda sinir tepe (%15). Pilot cercevesi genis siniri 0.9.
- Test: 60 bolum gecisi + 240 atis sorunsuz. Bir kez sekme coktu (33. bolum, test tarayicisi), yeniden uretilemedi.

## v11.5 (23 Kas 2026)
- 5'in katlarindaki fon karartmasi (#bg.koyu, 13 Kas kurali) kapali; eski ?koyufon=1. Kemer modelinin ayak tabanlari kapatildi (yan yatinca ici bos gorunuyordu).

## v11.6 (23 Kas 2026): menuler VARSAYILAN (Adem onayladi), eski ?menu3=0
- menu3.css (html.menu3): turkuaz-krem-ahsap gostergeler, ahsap kaybetme karti, ana sayfa etiketleri, alt menu adlari, Insa basligi, kazanma Foxi yeri, harita (numara + susler; merkez.js M3). Kalan mor: top arabasi ayrintilari, acilis videosu ustundeki yazilar.

## v11.7 (23 Kas 2026): Foxi yuzlu kup (oyA) ve top arabasi VARSAYILAN (Adem onayladi), eski ?top3=0
- seker_set.py foxikup -> model/blok3/foxi.glb; seker.js TOP3; kaide.js topModeli2(boya, halat): turkuaz namlu, mercan govde, halat halkalar, ahsap tekerlek.

## v11.8 (23 Kas 2026): top fici / silindir icinde kalmiyor
- oyun.js silindirdenCikar: adim sonunda top kirilmamis silindirin icindeyse girdigi yuze konur, kalan hiz momentumla aktarilir. Eski ?sikis=0. Olcum: fici 4/35 -> 0/35, mor sutun 1/21 -> 0, kavanoz 1/18 -> 0; kirilma sayilari ayni.
- Test tarayicisi oturumda 3 kez coktu (33, 1, 582); tekrar uretilemedi, bosta bellek buyumuyor.

## v11.9 (23 Kas 2026): kumdaki yumusak golge, ahsap Yeni Blok karti, kazanma ekrani (v11.10: sade koyu fon, buyuk yildiz, ortada Foxi; ?kzrenk=deniz|kirmizi|orman); VARSAYILAN, kazanma fonu lacivert (Adem secti), eski ?kal3=0
- oyun.js golgeYumusak (GOLGEZ), menu3.css sonu html.kal3. Kalan kalite isleri: acilis ekrani (mor gece, eski yazi), giyotin ve anahtarli kapi sekli, kart arkasi koyu mor, bomba dugmesi mor, asansor / denge ayaklari.

## v11.11 (23 Kas, deneme, yalniz ?efk=1): guclu vurus efektleri
- `yapi/fx/patlama.js`: TNT ates topu, kavanoz boya patlamasi, namlu alevi (2 puf katmani + 1 InstancedMesh). Pufler `derin:false` (bloklarin onunde), `ton:false` (canli renk).
- Kirilan parcalar 1 sn daha uzun kalir (fragPieces 3.2 sn).
- Herkeste acik: parcacik havuzu 700 -> 1500, havuz dolunca tek tek Sprite acilmaz (kalabalik yikimda 700+ cizim cagrisi gidiyordu).
- Adem onaylarsa: `PAT` kosulunu `Q.get('efk') !== '0'` yap.

## v11.12 (23 Kas, deneme, ?efk=1)
- Adem: 'duman gibi, sivi sekilde yayilsin': kavanozda puf kalkti, yalniz dolu sivi damlalari. 'Namluda cok fazla efekt': kisa tek alev, cakma ve duman yok.

## v11.13 (23 Kas, deneme, ?efk=1)
- Adem: 'efekt namlu ucunda degil namlu ustunde': neden: alev derinlik sinamasiz ciziliyordu ve top yonundeydi. Simdi ayri katman (derinlik sinamali), namlu agzina bagli (TC.namlu z ekseni), geri tepmede onunla gider.

## v11.14 (23 Kas): vurus efektleri varsayilan (Adem onayi), eski ?efk=0

## v12.9 DENEME (24 Kas 2026, ?blok6=1): Smash Kingdom kalitesinde boyali bloklar (Adem: 'kalitede yine cok fark var', 23 Kas zip Smash Kingdom ekranlari)
- Rakipte kaliteyi yapan: keskin ince pahli kutu, boyali doku (yuz tek duz renk degil), iri sade kontrastli amblem, yuzde isik gecisi, ust kenarda parlak cizgi.
- blok6.js: BoxGeometry kose pahi (0.065 S), kodla boyanan tek doku atlasi (on/arka amblemli, diger yuzler duz). Stiller: boya (renkli kup/cubuk + iri krem pati),
  kristal (oyL / oyA turkuaz: derin lekeler, ince ic catlaklar, parilti), tahta (ksSandik: kalaslar, damar, demir kose, pati). blok3b.js yap() once B6'ya sorar.
- v12.9b: tas (mavi-gri benekli, oyma halka), kristal buz (ksBuz), kalas (damar, demir uclar), TNT (krem bant, kirmizi yazi), kr3 kiris, kavanoz/sise (LatheGeometry:
  boyali govde, pati, halat serit, bez kapak), fici (tahta cubuklar, demir cember). Olculer mevcut modelin kutusundan (yarim kup katlarina yuvarlanir; fizik degismez).
  Hata dersi: kutuda kose kaydirinca UV yeniden hesaplanmali (yoksa yuzde dokunun yalniz ortasi gorunur).
  Kapsam disi (eski gorunum): oyA Foxi kupu, ksDirek, dalga, ksSutun, ksYildiz, ksKemer. Atis sinamasi bu makinede (swiftshader) zaman asimi; telefonda denenmeli.
- Ornek: uretici/blender/onizleme/blok6_ornek.png. Adem 24 Kas gece: 'sirayla yap, toplu deneyip oyuna aliriz' -> once anahtar arkasinda, sonra birlikte varsayilan.

## v12.8 DENEME (24 Kas 2026, ?blok5=1): sade parlak oyuncak kupler (Adem: 'basla'; 'kuplerdeki cok fazla detay belki kotu gosteriyordur')
- seker_set.py kup5 -> model/blok3/kup5_1..4.glb: oluk ve ic cerceveler yok; tek genis duz pah (2 dilim), hafif cukur duz pano, iri pati. oy* ve uz* (seker.js BLOK5).
- blok3b.js: o.parla -> boyali tonlar korunur, malzeme MeshPhysical (clearcoat 0.85, puruz 0.34, ENV 0.55), toneMapped false (renk solmasin).
- Karsilastirma: uretici/blender/onizleme/blok5_karsilastirma.png (ust yeni, alt simdiki). Adem onaylarsa BLOK5 `!== '0'`; sonra kavanoz, sandik, tas ayni yontem.
- oyun.js?v=236, CACHE v186 (seker.js?v=8: butun ice aktaranlar ayni surum).

## v12.7 (24 Kas 2026): platform sekil cesitleri VARSAYILAN (Adem onayladi), eski platform ?plat5=0. oyun.js?v=235, CACHE v185

## v12.6 DENEME (24 Kas 2026, ?plat5=1): platform sekil cesitleri (Adem: 'platform cesit olsun yuvarlak kare vs')
- plat5.js: sekiller kare (tahta kaplama yan), yuvarlak / hap (turkuaz yumusak kenar), sekizgen / altigen (mercan, keskin pah); tek platformda daire/elips (kupleri icine alir).
  Kamera neredeyse yatay: sekil ailesi yan yuzun renk/stilinden okunur. Ustte ayri pahli guverte kalaslari, 3 iplikli halat, altin bant + percin, MeshPhysical vernik + ENV.
- Tasarim (pilot) bolumleri: tek katli dikdortgen kat yeni sekle doner; yeni cokgen dikdortgeni HER ZAMAN icine alir, fizik ayni cokgen (pilot.js p5Kat).
- Ayak: Blender uretici/blender/platform5.py -> model/plat5/ayak.glb (1.3 MB; Y yuvarlak, K sekizgen takim). Koseli platformda K ayak.
- Deneme: ?psekil=kare|yuvarlak|hap|sekizgen|altigen|daire|elips her bolumde ayni sekil. Selenium (swiftshader) oyun sinamasi cok yavas, yalniz ekran goruntusu alindi.
- YAPILDI v12.7. Sira: ayni Blender yontemiyle bloklar.

## v12.5 (24 Kas 2026): Blender top arabasi ve tek platform sutunu VARSAYILAN (Adem onayladi)
- oyun.js TOP5 / AYAK4 kosulu `!== '0'`. Eski araba `?top5=0`, eski iki ayak `?ayak4=0`. Atis dalgasi kapali: `?dalga=0`. oyun.js?v=233, CACHE v183.

## v12.4 DENEME (24 Kas 2026): Blender top arabasi (Adem: 'bana gorsel kalite ver referanslar gibi, blender dan yapabilir misin')
- uretici/blender/top_arabasi5.py -> model/top5/araba.glb (~49 bin ucgen, 0.97 MB): pahli namlu, 3 iplikli burgulu halat halkalar, altin halkalar ve muylu, kabartma tilki patisi,
  basamakli tahta yanaklar + percin + demir bant, parmakli tekerlek + demir lastik + altin gobek. Malzeme adi = rol (govde namlu ahsap altin krem demir ic halat).
  Onizleme: `-- onizleme` -> uretici/blender/onizleme/top5_arka.png, top5_yan.png.
- Yer (Adem: 'biraz ciksin tamami cikmasin'): namlu agzi ekranin %83'u, genislik %30 (eski araba %86 / %36).
- Atis dalgasi (Adem: 'popo kismi genisleme efekti, animasyon filmlerdeki gibi'): oyun.js namluDalga: atista namlunun arkasi siser, siskinlik 0.3 sn'de agza ilerler (kose deformasyonu, yalniz gorunum). ?dalga=0 kapali. top4/top5/yeni4 denemelerinde.
- oyun.js top5Yukle: ?top5=1 (TOP4 yerlesimi ve animasyonu); once top4.js kod modeli, GLB gelince yerine gecer; malzeme MeshPhysical (clearcoat, ENV). Gardirop rolleri calisir.

## v12.3 DENEME (24 Kas 2026): arkadan okunan top arabasi ve tek platform ayagi (Adem: 'kalite farkini gostermek istedim'; Smash Kingdom / Play Store ekranlari referans/oyun2)
- Sorun: bizim araba ekranin altinda yarisi kesik iri bir top gibi okunuyordu; rakipte arkadan bakinca uzun, kalkik namlu. Platform iki ince ayakta, rakipte tek kalin orta sutun.
- top4.js topModeli3: 26 derece kalkik uzun namlu (turuncu govde, turkuaz agiz, halat/altin halkalar, arkasinda tilki patisi), tahta yanaklar, parmakli tekerlekler. Gardirop rolleri ayni.
  Ekranda namlu agzi %86, genislik %36: eski arabanin yeri ve boyu (Adem 24 Kas: 'araba eski pozisyonda olsun'; ilk deneme %80 ve %22 idi, ?t4y=0.8&t4w=0.22). oyun.js pAyak AYAK4: genis platformda da tek sutun, kalinlik platforma gore x1.35-1.9.
- Anahtar: ?yeni4=1 (ikisi), ?top4=1, ?ayak4=1. Adem onaylayinca varsayilan olacak.

## v12.2 (23 Kas 2026): uzak kamera, genis ilk bolumler, Gardirop (Adem: 'ilk bolumlerde kamera cok yakindi, cok basit; oyuncu cekmek icin iyi olmali; altin yildiz harcayacak bir sey yok'; Kingdom Smash ve Pirate Smash ekranlari: yapi/referans/oyun2/)
- Kamera (oyun.js KAM3, eski ?kam3=0): bir blok ekranin en cok %8.8'i (~34 px; v11.4'te %11.5, ilk bolumlerde 60-74 px oluyordu); sekil (pilot) bolumlerinde de gecerli. Ana kipte platformun tamami cerceveye girer.
- Ilk 25 (uretici/tasarim/ilk25.mjs; t19.json `node ilk_yaz.mjs`): 1-7, 9, 11-14, 17, 18, 21 7-10 sutuna genisledi (desenli, 1-2 renk). Bot olcumu sira.js SEKIL[1..25][2]. Onceki tasarim: git v12.1.
- Gardirop (gorunum.js + gor.css, magazada; eski ?gor=0): 8 top arabasi rengi (kaide.js malzeme rolu govde/namlu/ahsap/altin/krem), 8 gulle rengi (oyun.js gulleBoya: kose parlakligi korunur, ton degisir).
  Altinla alinir (800-30000); pahalilar toplam yildiz ister (yildiz harcanmaz). Kayit SV.gor = { t, g, s: [sahip] }.

## v12.1 (23 Kas 2026): gercekci vurus, ilk 25 bolum, yeni engel ve hareketler (Adem: 'birini vururken cevresindeki kiriliyor, bolumler cok basit, kiymik platforma giriyor, dikey kup donen platformdan geciyor, ilk 25 sade olsun, tanitim karti, engel ve hareket artsin, zorluk egrisi')
- Fizik (eski: ?fiz=eski): oyuncak kup/cubuk (oy*, uz*, kr3) ilk dogrudan vurusta catlar (catlak izi + kiymik), ikinci vurusta kirilir; top ilk carpismada hizinin %32'sini tutar (eski %45);
  ilk vurustan sonra topun ve kuplerin kirma esigi 2.2-2.4 kat, atis basina carpismayla en cok 1 kirilma (eski 3); vurus yalniz 7 birim cevreyi uyandirir (uzak kose kipirdamaz).
- Kiymiklar: pilot zemin() kayan/asansor/donen platformun o anki yerini kullanir; parca platformun yanindan girerse geri seker, yukaridan gelirse konar (kiyZemin).
- Donen platform: dusen kup platform tablasinin icinde kalirsa disari itilir.
- Ilk 25 bolum: uretici/tasarim/ilk25.mjs (yapi 5900-5924, pilot/tasarim/t19.json): az renk, her bolum bir sey ogretir; 12 pervane, 21 sarkac, 24 cark; 16 kayan, 18 asansor, 22 donen, 23 iki platform.
- Kartlar: uzun cubuk, kucuk kavanoz, serit blok ve her platform hareketi (kay, asansor, don, iki, uc, daire, denge) ilk geldigi bolumde (bolum.js AILE, oyun.js yeniSekil).
- Engeller: +3 (dev yengec, doner kapi, marti surusu); engeller sirayla acilir (oyun.js ENGACIL: 12 pervane ... 226 martilar), siklik %30'dan %62'ye.
- Hareketler: +3 (daire: kayar ve iner kalkar, hizli kayan, denge: tahterevalli); sira2.py HACIL ile sirayla acilir, hareketli bolum orani %24'ten %60'a.
- Top sayisi (egri.js sekilTop): bot atisi x (0.45 + genel egri) x testere: 26'da ~1.45 kat, 1000'de ~1.13, 2000'de ~1.09; en az botun %90'i. Butun yapilar yeni fizikle botla olculdu
  (yeni tasarimlarin ornegi, Adem'in 176 cizimi, ilk 25, butun duzenekli bolumler). Duzenekli bolumlerin olcumu sira.js DUZBOT; 45 atista bitirilemeyenler sirada baska bolumle degisti.
  Agir bloga (tas, kemer, sutun, yildiz) carpan top eski gucunu korur (TOPKAYIP 0.45).

## v12.0 (23 Kas 2026): 2000 bolum yeniden dizildi, 6 yeni engel (Adem: 'ayni gorsel ikinci kez olmasin, yeni engelleyiciler, monoton gitmesin; onay sende, tekte yayinla')
- Sorun: 1601-1700 arasinda 100 bolumun yalniz 10'u Adem'in cizimlerinden, 1776'dan sonra hic yoktu; geri kalan 19 kaliptan uretilmis kule/kale/piramit.
- Yeni tasarimlar (pilot 4000+, `yapi/pilot/tasarim/t*.json`, 100'er): izgara harfleri, oyunda `pilot/izgara.js` ile bloklara cevrilir (on sira resim, arka siralar birlesik dolgu).
  Uretici: `yapi/uretici/tasarim/` -- yuz.mjs (60 hayvan/karakter yuzu x aksesuar x ifade), cizim.mjs (117 elle cizim: hayvan govdeleri, cisimler, yiyecek, tasit),
  bina.mjs (kale, ev, gemi, tren, robot, agac, pasta, roket, tapinak, pagoda, sehir, maske, canavar ...), duvar.mjs (simge mozaikleri, desenler), duzen.mjs (kavanoz raflari, dev kavanoz, sutunlu katlar ...).
  `node topla.mjs` kurar + benzerleri eler (on yuz resmi, eski ve yeni tasarimlarla benzerlik > 0.7 alinmaz) -> havuz.json, t*.json.
  `python olc.py i n liste.json ON 0|45`: oyunun fizigiyle denge (0) ya da bot atisi (45). `python sira2.py OLCUM_KLASORU` -> pilot/sira.js (bolum -> yapi).
- Yeni blok renkleri: oyZ lacivert, oyH kahverengi, oyG gri, oyE bej, oyL turkuaz (+ uz2-4 cubuklari; beyaz cubuk uz*B). seker.js + sekil.js.
- Sira: Adem'in 176 cizimi yerinde (26, 36 .. 1776), ogretici 1-5, karisik yapilardan her kaliptan en cok 3; her dunyada 1 kayitli duzenekli bolum (denge, asansor, donen, kopru ...);
  geri kalan her bolum yeni tasarim, her biri bir kez. Eski sira: `uretici/tasarim/sira_eski.js` (geri donus: pilot/sira.js yerine kopyala).
- Engeller (`yapi/engel4.js`, eski havuz `?eng4=0`): delikli cark, ahtapot kollari, papagan, ikiz gulle, balonlu fici (balonu vurunca patlar), ziplayan ficilar. Kayitli bolumlerde %55 engel, tur sirayla doner; yeni engel +2 top.
- egri.js sekilTop: sekil bolumlerinde de zincir/kaptan/altin turu top carpani.

## SIRADAKI (24 Kas 2026, v12.4 sonrasi)
1. YAPILDI v12.5: top5 ve ayak4 varsayilan (eski ?top5=0, ?ayak4=0).
2. Ayni Blender yontemiyle (pahli form + parlak vernik MeshPhysical + ENV) once platform/ayak, sonra bloklar. Referans: yapi/referans/oyun2 (Smash Kingdom, Play Store ekranlari). Rakibin renk/motifini kopyalama.
3. Kurulan eklentiler (Adem 24 Kas): image-generation (Gemini istemleri icin rehber), CellCog (ses/muzik/gorsel/3B uretimi; Adem'in hesabiyla kurulum gerekir, /cellcog-setup). Onerildi: SoundWeaver (52 hazir ses), parallax-threejs (Three.js hata ayiklama).
   CellCog ile oncelik: oyun sesleri ve muzik (simdi kodla uretiliyor), yeni dunya fonlari.

## SIRADAKI (Adem 22 Kas, rakip ekranlariyla karsilastirma)
Rakipte yapi ekran genisliginin %80-90'i, blok ~90-100 px; bizde yapi ~%30, blok ~30 px. En buyuk fark bu.
1. Kamera yakinlastirma denemesi: her bolumde yapi ekran genisliginin ~%80'ini doldursun (v10.23 '1196 kurali' ?kam ile denenebilir yapilacak). Mevcut modellerle telefonda karsilastirma.
2. Blender'da rakip dilinde SADE kavanoz ve tugla: genis sol parlama seridi, iki renkli cizgili kapak, gomuk pano + kucuk tac kabartma (v10.35 kalin altin cerceveli deneme begenilmedi).
3. Seedream/fal yalniz tasarim taslagi icin (gokayfem/reference-to-game incelendi: yontem faydali, blok kalitesini dogrudan yukseltmez).
- Bulutta Blender: `pip download bpy` (5.3, py3.13) -> venv; yapi/uretici/blender/oyuncak_plastik.py ornek hat.

## Siradaki isler (eski liste) (Adem'in onayladigi sira)
1. v10.34-v10.35 (butun bloklarda matcap, rakip tarzi kup/kavanoz) denendi; Adem begenmedi, varsayilan v10.33 gorunumu. Denemeler: ?mc2=1, ?kvYesil=1, ?b35=1.
0. Adem'in telefonda v10.23'e geri bildirimi: platform renk/sekil, ayak oturusu, kamera uzakligi, zemin haritasi (yanlis bolge varsa ZHARITA cokgenleri).
2. Fonlara canlilik: suzulen martilar, suda parilti, karli dunyada kar.
3. Dil destegi (yazilari ayri dosyaya, Ingilizce) ve magaza ekran goruntuleri.
4. Acilis ekranindaki kucuk logo ve magaza ikonu icin yeni logo.

## Notlar
- CapCut AI ciktilari filigranli (ust %6 kirpildi); ticari kullanim sartlari Adem'e hatirlatildi.
- Test betikleri (Playwright) oturum gecici klasorundeydi; gerekirse yeniden yazilir: pilot ekran goruntusu (`?pilot=N`), ana bolum (`?test&sekil=1`), bot olcumu (`uretici/pilot_test.js` botEkran).
- Blender (bpy 5.3) gecici sanal ortamdaydi; yeni oturumda gerekirse `python3 -m venv bpyenv && bpyenv/bin/pip install bpy` ile yeniden kurulur (v10.23'te kuruldu ama platformlar olcuye gore kodla uretildigi icin kullanilmadi).
- Test: `python3 -m http.server 8765` (repo kokunde) + Playwright, `yapi/index.html?sv=<bolum>&kart=0` dogrudan bolumu acar (Yeni Blok karti yok). `&olc` ile window.__kam, __zon, __px, __fon, __it (kupleri it), __cs (kup durumlari).

## v12.9c (24 Kas 2026) — Adem'in iki hatası
- Platform ayağının Blender başlığı (plat5) güverte tahtalarının arasından (-0.05) görünüyordu: P5'te başlık/gövde üstü 0.42 aşağıda (`pAyak` `u.upd`).
- Çatlak izi rastgele x'te ön+arka yüze konuyordu: artık topun değdiği noktaya (b.blast) en yakın yüzde, o noktada (`catlakIz(c, p)`). Eski: `?cat2=0`.

## v12.10 deneme (24 Kas 2026, ?blok6=1) — kalan bloklar
- blok6.js: ksYildiz (sari-turuncu boyali kup, iri krem yildiz), ksDirek (dikey damarli tahta, ust-alt demir bant), ksSutun / ksMorSutun (yivli boyali tas sutun, LatheGeometry; mor yerine turkuaz).
- Kapsam disi kalan: ksKemer (kemer bicimi), oyA (Foxi kupu, bilerek eski). Onizleme: uretici/blender/onizleme/blok6_yildiz_sutun.png.
- Siradaki: Kingdom'daki gibi bloklarin altinda koyu yumusak temas golgesi (anahtar arkasinda), sonra ?blok6=1 varsayilan icin Adem onayi.
- v12.11 denendi, yayinlanmadi: blok altina koyu temas golgesi (Kingdom). Bizim neredeyse yatay kamerada golge gorunmuyor, yan kenarlarda ince siyah cizgi olarak tasiyor. Kingdom'da kamera daha yukaridan bakiyor; once kamera acisi denenmeli.

## v12.12 deneme (24 Kas 2026, ?blok6=1) — kemer
- blok6.js kemerYap: ksKemer boyali tas kemer (ExtrudeGeometry, pahli; aciklik ve yay merkezi kemerSekil fizigiyle ayni). On yuzde acik kemer taslari (iri kilit tasi), ayaklarda iki tas; tas rengi ksTas ile ayni. Onizleme: uretici/blender/onizleme/blok6_kemer.png.
- Boylece ?blok6=1'de bolum bloklarinin hepsi boyali (oyA Foxi kupu bilerek eski). Siradaki: Adem onayi ile ?blok6=1 varsayilan; sonra kamera acisi denemesi (temas golgesi icin).

## v12.13 (24 Kas 2026): boyali bloklar (blok6) VARSAYILAN (Adem onayladi), eski ?blok6=0
- Siradaki: kamera biraz daha yukaridan (Kingdom gibi) denemesi, anahtar arkasinda; sonra temas golgesi yeniden.

## v12.14 deneme (24 Kas 2026, ?ses3=1): CellCog sesleri
- oyun.js SES3 / CCS: atis, vurus, tahta, tas, cam/buz, patlama ses/cc/'den; kazan/kaybet zil yerine kayit (kazan3/kaybet3). Yalniz Yapi modu (K degil). Kaynak: ses/KAYNAKLAR.md.
- CellCog her istekte en az 60 kredi; 8 ses tek istekte uretildi. Adem begenirse varsayilan yapilir.

## v12.15 deneme (24 Kas 2026, ?logo4=1): yeni logo acilista
- Logo: Adem'in Gemini cizimi (tabela + Foxi top arabasinin fitilini yakiyor). Damali sahte saydamlik kodla silindi -> simge/logo4.webp (kaynak simge/cc/logo_g1.png).
- index.html: ?logo4=1'de acilis videosu yerine logo, sade gok-deniz-kum fon, en az 3.2 sn gorunur. Eski: anahtarsiz (video).
- Ikon adayi: simge/cc/ikon4-*.png (Gemini, kesildi). Manifest DEGISMEDI; Adem onaylayinca icon-192/512, maskable, apple-touch-icon yerine konur.
- CellCog logo/ikon adaylari (simge/cc/logo_a,b, ikon_a,b) elde top tutma mantik hatasi yuzunden secilmedi.
- v12.15d: fon tek renk turkuaz (#2fb4d8, ortasi hafif acik), Adem goz yormasin diye istedi; ada resmi denemesi (v12.15c) kaldirildi. logo4.webp altinda kesik golge izi yumusatildi, 40 px bos alan eklendi (?v=4).
- v12.15e: ?logo4=2 ikinci secenek: rakip videolarindaki gibi keskin sahne fonu (fon/ana_ada2.webp, kenarlar hafif koyu), Foxi adanin cimeninde duruyor. ?logo4=1 tek renk turkuaz kaldi.
- v12.15f: ada sahnesi 'cok kalabalik' bulundu; ?logo4=2 fonu sade sahil (fon/sahil3_bos.webp: gok, deniz, kum) oldu.
- v12.15g: ?logo4=3 tam ekran tek parca acilis resmi (Adem'in Gemini cizimi, kaynak simge/cc/acilis_g.jpg; alti kum aynalanarak telefon oranina uzatildi -> yapi/fon/acilis5.webp). Ayri logo gizli.

## v12.16 (24 Kas 2026): yeni acilis varsayilan
- Adem onayladi: acilis ekrani artik tam ekran resim (yapi/fon/acilis5.webp). Eski video acilis: ?logo4=0. Denemeler: ?logo4=1 tek renk + ayri logo, ?logo4=2 sahil + ayri logo.
- Ikon (simge/cc/ikon4-*.png) hala manifest'e konmadi; Adem'in onayini bekliyor.

## v12.17 deneme (24 Kas 2026, ?kam4=1): kamera biraz daha yukaridan (Kingdom gibi)
- oyun.js KAM4: her bolumde (pilot dahil) egim 18 derece (eski: ana kip 9, pilot en cok 13). ?kpit=N ile baska aci denenir (kpit verilince kam4 kendiliginden acik).
- Yuksek egimde top arabasi asagida kalip kuculuyordu: KAM4'te araba boyu gercek derinlige gore yeniden olculur (ekranda ayni genislik).
- Karsilastirma (390x844): 16 / 20 / 24 derece denendi; 18 secildi. Atis sinamasi hatasiz. Adem telefonda begenirse KAM4 varsayilan, sonra temas golgesi (v12.11) yeniden.
- Ikon: CellCog kullanilmayacak (Adem 24 Kas). Aday simge/cc/ikon4-*.png Adem'e gosterildi.

## v12.18 deneme (24 Kas 2026, ?ocak=1): Topcu Ocagi basladi, Osmanli Foxi
- Fikir (Adem): oyuncu karakterini sekillendirsin; tarihten topcular (Osmanli, Sovalye, Samuray, Viking, Roma). Kahraman hep Foxi, kostum degisir. Dini simge, bayrak, savas anlatimi, gercek kisi YOK; sevimli oyuncak tarzi.
- Istemler: yapi/uretici/istem/ocak_kostum.md (referans: acilis resminden kesilen boy Foxi). Adem'in Gemini cizimleri: karakter/ocak/kaynak/*.jpg -> yesil_ayikla.py anahtar() -> karakter/ocak/osmanli_{durus,sevinc,uzgun}.webp.
- ?ocak=1: ana sayfada video yerine osmanli_durus (merkez.js ocakTilki: 2B tuval, nefes/salinim, dokununca ziplar, kendi sozleri); kazanma karti sevinc (kazan2.js), kaybetme karti uzgun (merkez.js UZANIM).
- Siradaki: Topcu Ocagi sayfasi (Gardirop yerine: cag kartlari, parca secimi, gelistirme 1-5), tunc Sahi topu + gulle, kayit SV.ocak. Sonra diger cag kostumleri.

## v12.19 deneme (24 Kas 2026, ?ocak=1): Topcu Ocagi kostum secimi (5 kostum)
- Adem'in Gemini cizimleri (her biri durus/el sallama, sevinc, uzgun): Osmanli, Sovalye, Samuray (miğferde pati), Viking (mavi tunik; yesil tunik zeminle silinirdi), Roma (miğferde pati, hac yok).
  Kaynak: karakter/ocak/kaynak/*.jpg -> karakter/ocak/{kostum}_{durus,sevinc,uzgun,kart}.webp. Sarimsi yesil zeminde (roma_uzgun, samuray_sevinc) yesil_ayikla anahtar() yetmedi: ek temizleme (ton 62-170 derece, kenara bagli; alt gölge g>=r, b<0.4g).
- gorunum.js KOSTUM (fiyat altin + gereken yildiz: Osmanli 2000, Sovalye 4000/40, Samuray 7000/90, Viking 10000/150, Roma 15000/250), kostumSec(SV), kayit SV.gor.k.
- merkez.js: Magaza > Gardirop ustunde 'Topcu Ocagi' kostum kartlari; kostumUygula(): ana sayfa Foxi tuvali yenilenir (korsan = eski video, digerleri ocakTilki resim), kazanma (kazan2.js sevincSec) ve kaybetme resmi degisir.
- Siradaki: Adem onaylarsa OCAK varsayilan; her cagin top arabasi/gullesi (Sahi topu ...), gelistirme seviyeleri.

## v12.20 deneme (24 Kas 2026, ?dost=1): kafesteki dost
- Adem'in tarifi: kafes bir yerde durur; yikimda kupun icinden anahtar cikar, kafesi acar; hayvan oyun icinde gorunmez, bolum sonunda ayri ekranda.
- yapi/dost.js: DOSTLAR (8: baykus, kirpi, tavsan, kunduz, kaplumbaga, sincap, penguen, koala), her 5. bolum sirayla (kurtarilmissa yok), kayit SV.dost.
  Kafes: ekranin sag ustunde SVG (#dkafes), anahtar DOM'da yay cizip ucar, kapi acilir. Bolum sonu #dekran: isinlar, acik kafes, hayvan (karakter/dost/{id}.webp; yoksa emoji), 'X'i kurtardin!', Harika -> kazanma karti.
- oyun.js: bolumBasla one bakan orta yukseklikteki kupe kameraya donuk rozet (dostRozet: turkuaz daire + altin anahtar, nabiz parlama); knock -> dostUc; win -> dostEkran sonra M.kazan.
- Bekleyen: Adem'in Gemini hayvan cizimleri (yesil zemin, sevinen poz) -> karakter/dost/*.webp. Sonra: 'Dostlarim' sayfasi, paylas.

## v12.21 deneme (24 Kas 2026, ?dost=1): korsan murettebati (Adem duzeltti)
- Oyunda kafes YOK: anahtar kupten sag ustteki anahtar yuvasina (#dyuva) ucar. Bolum sonu ayri sayfa (#dekran): kilitli kafes, anahtar yuvadan gelip kilide girer, ceyrek tur doner, kafes sarsilir ve acilir (flas, isinlar), uye cikar: '<ad> kurtuldu! <gorev> · Murettebat n/8'.
- Murettebat (dost.js DOSTLAR): Papagan Pako (Gozcu), Kaplumbaga Tosbi (Dumenci), Ahtapot Ahmo (Asci), Kunduz Kundi (Marangoz), Penguen Pengo (Gulle Ustasi), Kirpi Diken (Haritaci), Kurbaga Virak (Borazanci), Fok Foki (Dalgic).
- Bekleyen Gemini resimleri: karakter/dost/{id}.webp (korsan kiyafetli, sevinerek cikan poz) ve kafes_kapali.webp / kafes_acik.webp. Simdilik kodla kafes ve emoji. Istemler: yapi/uretici/istem/murettebat.md

## v12.22-23 deneme (24 Kas 2026, ?dost=1): murettebat resimleri + video
- Adem'in Gemini cizimleri 8 uye -> karakter/dost/{id}.webp (kaynak karakter/dost/kaynak/). Sarimsi zeminde (kaplumbaga, kirpi) yeni yol: satir satir zemin rengi tahmini (kenar medyanlari), renk orani yakinsa silinir + en buyuk parca disindaki yesil lekeler (scratchpad dostek3.py mantigi). Kurbaga: ton 62-170 kenara bagli silme.
- Video: Adem'in Gemini videosu (kunduz, 4 sn, yesil zemin) -> 15 fps kareler, her kare anahtar() + alt golge -> hareketli saydam WebP karakter/dost/kunduz_anim.webp (61 kare, 359x520, ~950 KB). dost.js once {id}_anim.webp, yoksa {id}.webp, yoksa emoji.
- Bitis ekrani: kafes acilinca sola-geri kucilir, uye onde zipler.
- v12.24: Adem'in Gemini kafesi (kapali/acik) -> karakter/dost/kafes_{kapali,acik}.webp. Kafeste delik doldurma YOK (parmaklik arasi saydam): ayri ayiklama (yesil oran anahtari + kucuk parcalari silme), iki resim ayni kutuyla kirpildi. Anahtar kilit deligine (resmin 0.533, 0.746 noktasi) gider.
- v12.25: Adem'in Gemini anahtari (kulpta pati) -> karakter/dost/anahtar.webp (480x208, kulp bosluklari saydam): oyundaki rozet (oyun.js dostRozet tuvaline cizilir), sag ust yuva, ucan anahtar. Gercek kilit sesleri: Kenney RPG Audio (CC0) -> ses/kilitgir.mp3 (metalClick), kilitac.mp3 (metalLatch), kafesac.mp3 (creak1); oyun.js SFILES/SECILEN + sfx. Kaynak ses/KAYNAKLAR.md.
- Ag: kenney.nl ve opengameart.org icin 'Foxi Smash' kisisel bulut ortami olusturuldu (CC0 ses indirmek icin).
- v12.26: kafesteki murettebat VARSAYILAN (Adem: "oyunda yok"; simgeden/normal baglantidan acinca ?dost=1 yoktu). Kapatmak: ?dost=0.
- v12.27: ?tani=1 tani penceresi (surum, murettebat durumu, ayak modeli yuklendi mi, GPU, hatalar). Adem telefonda anahtar ve platform ayagini goremiyor; bilgisayar ve telefon taklidinde ikisi de var.
- v12.28-29 (Adem: "anahtar delige girip kilidi acmiyor, yuzeyinde yapmaya calisiyor"): anahtar ucu delige hizali (donme merkezi uc), kulp perspektifle bize doner (rotateY 62), iceri itilir, sonra kendi govdesi etrafinda doner (rotateX -80), mandal sesi, kafes acilir.
- v12.30 (Adem: "bakis acisi ters dusmesin"): kafes onden; anahtar govdesi delikte kaybolur (clip-path), delikte kulp kalir ve ekran duzleminde 90 derece doner. Perspektif (v12.29) kaldirildi.
- v12.31: murettebat VIDEOSU (Adem Gemini: uye kafeste, anahtar kilide girer, kafes acilir, uye cikar, kendi sesiyle). karakter/dost/video/{id}.mp4 (sessiz 540x960) + {id}.mp3; dost.js VIDEOLU (simdilik papagan), videoEkran: WebGL canli yesil ayiklama, ses oyun.js kayitCal (AudioContext). Videosu olmayan uye eski resimli akis (dostEkranResim). ?dvid=0 videoyu kapatir. Karaktersiz kafes videosu karakter/dost/kaynak/kafes_video.mp4 (kullanilmiyor).
- v12.32: ?sv= ile acilan deneme bolumunde kurtarilmis uye yine cikar (Adem telefonda tekrar denerken anahtar cikmiyordu: uye bir kez kurtarilinca o bolumde bir daha anahtar olmaz).
- v12.33: Kunduz videosu (Adem, Pro + duzenleme istemi: kafes ayni kaldi). 9.0 sn kesildi (sonda kafese geri giriyordu). VIDEOLU: papagan, kunduz.
- v12.34: Penguen videosu (Adem, Google Flow, 6 sn, kesilmedi). VIDEOLU: papagan, kunduz, penguen.
- v12.35: Kirpi videosu (Flow, 6 sn; yesil fular sarimsi, ayiklamada korunuyor). VIDEOLU: papagan, kunduz, penguen, kirpi.
- v12.36: Kurbaga videosu (Flow). Kaplumbaga videosu kabuksuz/kulakli geldi, kullanilmadi (kaynak/kaplumbaga_kafes_video_kabuksuz.mp4). VIDEOLU: papagan, kunduz, penguen, kirpi, kurbaga.
- v12.37: Ahtapot videosu (Flow). Fok videosu kulakli (kedi gibi) geldi, kullanilmadi (kaynak/fok_kafes_video_kulakli.mp4). Adem: bozulan kaplumbaga ve fok yerine baska karakterler. VIDEOLU 6/8.
- v12.38: kaplumbaga -> Maymun Miko (Direkci, 10. bolum), fok -> Kedi Mirmir (Ambar Bekcisi, 40. bolum). Resimler Adem (CapCut AI, Pixar tarzi istem) -> karakter/dost/{maymun,kedi}.webp. Eski kaplumbaga.webp/fok.webp duruyor (kullanilmiyor). Videolari bekleniyor.
- v12.39: Maymun videosu (Flow). Kedi videosunda yelek YESIL geldi, ayiklamada siliniyor; kullanilmadi (kaynak/kedi_kafes_video_yesilyelek.mp4). VIDEOLU 7/8.
- v12.40: Kedi videosu (Flow, kahverengi yelek). MURETTEBAT TAMAM: 8/8 videolu (papagan 5, maymun 10, ahtapot 15, kunduz 20, penguen 25, kirpi 30, kurbaga 35, kedi 40). 45. bolumden sonra sira basa doner ama hepsi kurtarildiysa anahtar cikmaz.

## v12.41 (25 Kas 2026): korsan tayfasi tasarimi, 1. asama
- Adem kararlari: tarihi figur YOK (Topcu Ocagi ?ocak=1 rafta), korsan dunyasi; kotu karakter Rakun Rako (kuleleri o diziyor, sakar/komik); kurtarma seyrek: 10 (tanisma), 100, 200 ... 700; hikaye kartlari (Rako kuleyi diziyor, tayfa su an ne yapiyor) resim bekliyor. Gelistirme asamasi: eski oyuncu yok, kayit tasima gerekmez.
- dost.js TAKVIM, YARDIM, dostVar, dostSonraki. Yardimlar: papagan sandik 4 bolumde (merkez SANDIK_HEDEF valueOf), maymun sandik +%25 altin, ahtapot gunluk +%25, kunduz insa %10 ucuz (insa.js FY), penguen +1 top (oyun.js shotsFor), kirpi bolum altini +%10, kurbaga 3 yildizda +10, kedi devam 80 (DEVAM_FIYAT valueOf).
- Ana sayfa: 'Korsan' dugmesi yerine 'Tayfa' (n/8), Oyna ustunde 'N bolum sonra kafesten kurtar' seridi (siradaki uyenin golgesi). Tayfa sayfasi: 8 kart (kurtarilan renkli + gorev + yardim, kalan golge + Bolum N).
- Siradaki: Rako resmi (Adem) -> hikaye kartlari sistemi; gemi ekraninda tayfa; paylas dugmesi.
- v12.42: hikaye kartlari yapi/hikaye.js (KARTLAR: L, id, bas, yazi). Tam ekran dikey (karakter/kart/{id}.webp 720x1280, Adem Gemini), alt yazi + Devam, bolum basinda bir kez (SV.kart); ?hikaye=0 kapatir, ?sv= her seferinde gosterir. Ilk iki: firtina (1. bolum), rako (3. bolum). Not: firtina kartinda papagan/kurbaga yesil (tayfadan farkli).

- v12.43: 8. bolum karti pako_kafes (Rako Pako'yu kafese kilitliyor). Resim Higgsfield Nano Banana Pro, 3 referansla (kart/rako, dost/papagan, dost/kafes_kapali; Pages adresinden media_import_url) Adem claude.ai sohbetinde sinirsiz haktan uretti (Claude Code'dan sinirsiz hak kullanilamiyor, kredi harciyor). Kaynak kart/kaynak/pako_kafes.jpg.

- v12.44: Foxi'nin Yolculugu (yapi/yolculuk.js, ?yol=0 kapatir). karakter/yolculuk/parca0..8.mp4 (540x960 sesli, 6 sn; Higgsfield Seedance 2.5 omni_reference, Adem claude.ai sohbetinde sinirsiz hakla). parca0 Foxi yalniz, parcaN = DOSTLAR[N-1] gemiye katilir. Kurtarma ekraninda 'Harika!' sonrasi o parca + 'Siradaki kurtarma: Bolum N'. Tayfa sayfasinda 'Yolculugu izle' (0 + kurtarilanlarin parcalari arka arkaya). Istem kalibi: ayni acilis cekimi (guverte) / yeni uye girisi / herkes sevinir + kamera geri ve yukari, gemi adaya. Dersler: gemi resmi referansken Foxi bas heykeliyle karisiyor (parca0'da GEMI referansi verilmedi); 'herkes sevinsin' yabanci hayvan ekleyebiliyor; kalabalikta karakter ikizlenebiliyor ('every character exactly once'). Tam film 50 sn (Adem'e gonderildi, repoda yok).

- v12.45: Insa videolari karakter/insa/asama02..10.mp4 (12 sn; Seedance 2.5 start_image=gemiNN, end_image=gemiNN+1, Foxi calisir, sonda kadrajdan cikar). asama09 (8->9) 4.6 sn'de kesildi: yelken bir asama erken cikiyordu, yeniden uretilecek. 'Insa Et' -> video -> parlama + yeni resim. Son asamadan sonra denize.mp4 (15 sn) + yolculuk [0 + kurtarilanlar]. Hikaye: yolculuk parcalari ancak gemi denize indikten sonra (gemi < 10 iken kurtarmada parca oynamaz, denize inince hepsi sirayla). Tayfa sayfasindaki 'Yolculugu izle' de gemi bitince. ?insav=0 insa videolarini kapatir.

- v12.47: Foxi duygulari yeniden (Seedance 2.5, start=end=foxi_referans.jpg yesil fon, kesintisiz dongu). tilki_dans.mp4 (10 sn, 480x700 kirpildi, final ekrani), tilki_sevinc_anim.webp / tilki_uzgun_anim.webp (260x380, 61 kare, 12 fps, oyunun yesil esigiyle saydam). Eskileri karakter/kaynak_eski/.

- v12.48: tam ekran kurtarma videolari karakter/dost/kurtar/{id}.mp4 (15 sn, Seedance 2.5; Foxi anahtarla kafesi acar). Yerler: papagan fener, maymun selale, ahtapot batik gemi, kunduz nehir sali, penguen buz magarasi, kirpi tapinak zindani, kurbaga atesbocekli bataklik (timsah), kedi Rako'nun ambari (Rako kapaktan duser). oyun.js kurtarSonra: kurtarma videosu + (gemi denizdeyse) yolculuk parcasi + tek yazi (gorev, tayfa n/8, yardim, siradaki bolum). Eski kafes ekrani ?kurt2=0. Deneme: konsolda BSKURTAR('penguen').

- v12.50: acilis videosu (varsayilan ?logo4=5): karakter/acilis/acilis6.mp4 (10 sn, Seedance 2.5 genis yan cekim: Rako kuleyi diziyor, Foxi topla yikar, TNT, altin, kafes acilir, Pako kurtulur) + ilk kare poster. Tabela simge/tabela.webp (logo4.webp'den yalniz tabela kesildi) 6.8. sn'de iner ve sallanir. Video biterse ya da dokununca oyun acilir. Onceki tam ekran resim ?logo4=3, eski sarki videosu ?logo4=0. Sinematik B surumu (yakin cekimler) kullanilmadi, ileride hikaye girisi olabilir.

- v12.51: acilis videosu yeniden: karakter/acilis/acilis7.mp4 (sinematik, gun batimi, az ama iri bloklar; Rako kulenin tepesinde anahtari korur, kafes palmiyede atis hattinin disinda; patlama, anahtar kafesin kilidine ucar, Pako cikar, Foxi + Pako poz). Ders: oyun ekran goruntusunu referans vermek kaliteyi oyunun sade gorunusune indirdi, kalabaliklasti; kafes kulede olunca top papagana ates ediyor gibiydi. Tabela 9.2. sn'de iner (62vw), video bitince son kare 1.6 sn kalir. Onceki genis cekim ?logo4=6.

- v12.52: hikaye kartlari videolu (hikaye.js KARTLAR v alani; yolculukOynat ile tam ekran, baslik+yazi sonda; eski resim ?hvid=0). karakter/kart/firtina.mp4 (12 sn: firtina, Pako savrulur, gemi parcalanir, Foxi adaya vurur) ve rako.mp4 (10 sn: Rako cuvalla gelir, kuleyi dizer, anahtari koyar). Not: ana sayfa foxi_korsan.mp4 zaten yeni Foxi, yenilenmesi gerekmiyor.

- v12.53: ipucu kartlari (hikaye.js): 2 gemi ('Once bir gemi lazim', resim gemi01), 5 pako_kafes (8'den alindi), 8 fener, 90/190/.../690 her tayfa uyesi (yer, kurtarma bolumu, yardimi); resimler kurtarma videolarinin acilis karesi (karakter/kart/ipucu_{id}.webp). Ayarlar > 'Oyunu sifirla' (onayli; ses/muzik/titresim kalir; oyun.js oyunSifirla, save() __bsSifir iken yazmaz).

- v12.54 (Adem: tutarsizlik, yazilar boguyor, her yenide kart): Foxi bastan acik (profil.js sart 1, 'kazandin' karti yok). Ana sayfa tayfa seridi tek satir. Kartsiz engellere kart: kurek, kalkan, kayan, capa, kapi. Engel karti blok kartiyla ayni gorunum, ortada engelin kendi modeli (pervane doner, zincirliler sarkan parcaya odakli). Platform mekanik kartlarinda (kay, asansor, daire, don, iki, uc) donen sandik yerine platform hareketi SVG cizimi.

- v12.55: tanitim bolumleri (yapi/tanit.js TANIT, oyun.js tanitY; ?tanit=0 kapatir). Yeni blok ailesinin ilk geldigi bolumde asil yapi yerine yalniz o turden duzenli kule (kup: piramit, uzun: tugla orgusu, uzun boylu: sutun duvari), engel ve platform mekanigi yok. Bir bolumde iki yeni aile varsa en cok blogu olan tanitilir, digeri sonraki gelisinde. 16 bolum: 2 oyuncak kup, 3 sandik, 4 kalas, 5 tas, 6 recel kavanozu, 7 cubuk, 9 TNT, 11 buz, 12 fici, 13 sutun, 14 yildiz, 26 mor sutun, 27 sise, 31 direk, 33 serit, 96 kemer. Tablo: 2000 bolum oyunda acilip bloklari sayildi (konsol BSBASLA(L), BSAILEL()). Ayrica aileOf cilali turleri (ksSandikC...) tanir: bu bloklarin Yeni Blok karti hic cikmiyordu.

- v12.56: yukleme ekraninda hikaye kartlari (Adem'in gosterdigi rakip ornegi gibi ama kendi karakterlerimizle). Acilis videosu bir kez izlenince (localStorage bs_acv) sonraki acilislarda rastgele kart: karakter/acilis/yk/y01..17.webp (videolarimizin kareleri) + komik cumle (index.html YK listesi), en az 3.5 sn; ?logo4=7 her seferinde kart, ?logo4=5 her seferinde video. Video src artik yalniz video kipinde verilir.

- v12.57 (Adem: 'kartlar bolum baslamadan hazirlanirken cikiyor'): hikaye kartlari bolume geciste (yapi/yukkart.js, ?ykart=0 kapatir): oyun.js start(L), L !== LV iken (ayni bolum yeniden degil, acilista degil). Kart once cizilir, agir kurulum bir sonraki karede baslar (yoksa kart hic gorunmuyordu); hazirlik bitince ve en az 1.6 sn sonra kapanir, dokununca gecer. Acilis yine video (?logo4=7 acilista kart).

- v12.58 (Adem rakip oyun ekranlarini gosterdi: 'bu kalite, temiz oyun alani'): oyun arka plani hafif bulanik ve yumusak (index.html #bg blur 3px), yapi one cikar. Eski hal ?fonnet=0. Rakiple farklar ve plan: sade fon resimleri (ortasi bos), iri parlak plastik bloklar (Blender, derin pah, net kabartma), nesne gibi yapi tasarimlari, sade ust bar.

## SIRADAKI (25 Kas 2026 aksam guncel)
Higgsfield sinirsiz deneme 28 Kas 10:36'da biter (Claude Code'dan sinirsiz yok; Adem claude.ai sohbetinde uretir, ben oyuna eklerim). Otomatik yenileme iptali Adem'in kararinda.
Once uretim isteyenler (deneme bitmeden):
4. Komik Rako karti (50. bolum). ('Pako gemide' karti artik gereksiz: gemi o zaman henuz yapilmiyor.)
Sonra (uretim gerektirmez):
5. Kazanma ekraninda 'sonraki tayfaya N bolum' sayaci.
6. Paylas dugmesi (kurtarma ani).
7. Telefonda denenecek: kurtarma/yolculuk/insa videolarinin sesi ve Oynat dugmesi (iPhone), acilis videosu.
8. Bekleyen eski onaylar: ?kam4=1 kamera, yeni ikon (simge/cc/ikon4), platform ayagi (?tani=1).

## v12.59 (25 Kas 2026)
- Sade üst bar VARSAYILAN: "Yapı N · Küp N" ve ilerleme çubuğu gizli, yalnız top kutusu ve duraklat (index.html `html.ustsade`), eski `?ustbar=eski`. Hazine bölümlerinde kalan sayacı da gizli (parlayan küpler ve vuruşta "1/4" yazısı duruyor).
- DENEME `?blok7=1` (yapi/blok7.js): iri pah, parlak plastik, kabarık çerçeve, 3B korsan işareti. Renkli küp/çubuk -> kurukafa, sandık -> çapa, taş -> dümen. İşaret yalnız ön yüzde, blok başına ~3 bin üçgen. Telefonda hız ve Adem onayı bekliyor; onaylanırsa kalan türler (kalas, direk, kavanoz, fıçı ...).
- Boş kumsal fon istemi: uretici/istem/fon_kumsal.md (resimler gelince fon + zemin haritası (su/kara) ayarlanacak).

## v12.60 (26 Kas 2026)
- Arka plan bulanıklığı KAPALI (Adem: 'bulandırma yapma'), eski bulanık hal yalnız ?fonnet=1.
- 4 sade kumsal fonu (Adem, Higgsfield): fon/yeni/kumsal_{altin,koy,palmiye,lagun}.webp, 10 bölümde bir sırayla (oyun.js KUMSAL), zemin haritası su şeridi + koy kayaları. Eski tek plaj ?fon3=0, deneme ?fonsec=1..4. Ana sayfa fonu değişmedi.

## v12.61 (26 Kas 2026): AGIR fizik VARSAYILAN (Adem: 'tek vurusla bircok sekil ucuyor, daha agir, balon gibi olmasin'), eski ?agir=0
- oyun.js: kutle katsayisi KAGIR 1.8 -> 4, taban kutle KMIN 1 (makaron, kola, kurabiye gibi hafifler artik balon degil), yercekimi -32 -> -38,
  blok-blok surtunme 0.48 -> 0.6, top-blok sekme 0.25 -> 0.08, top ilk carpista hizinin %30'unu tutar (eski %60), carpisma cevresi hiz siniri 13 -> 7, yukari 1.6 -> 0.7, donme 4 -> 2.8, sonum 0.09 / 0.32.
- Olcum (390x844, 2 atis, bolum 60): yerinden oynayan blok 38 -> 12. Top sayilari degismedi: telefonda bolumler cok zorlasirsa top sayisi (egri.js) artirilacak.

## v12.62 (26 Kas 2026): yukleme karti rakip tarzi (Adem rakip ekranlari, 'suresi cok az')
- yukkart.js: en az 3.6 sn (eski 1.6), cubuk soldan saga dolar (hazirlik uzarsa %90'da bekler), 'Yukleniyor...' noktalari, kalin kenarli beyaz yazi, koyu perde hafif, ucusan yaprak + isilti. Dokununca gecme en erken 1.5 sn.
- Resimler hala video kareleri (yk/y01..17): yeni tam sahne resimleri (Higgsfield) gelince degisecek, istem uretici/istem/yukleme_kartlari.md.

## v12.63 (26 Kas 2026): Adem'in 14 yukleme karti (Higgsfield) oyunda
- karakter/acilis/yk2/k01..k14.webp (900x1612), yazilar yukkart.js YK2. Tayfa kartlari (Pako, Miko, Mirmir, Virak, Diken, Pengo, Kundi, Ahmo) o uye kurtarilinca cikar. Karisik deste: hepsi gorunmeden tekrar yok. Eski video kareleri ?ykart=eski.

## v12.64 (26 Kas 2026): 4 yeni fon sirada (Adem, Higgsfield): kale_kum, kale_cim (zem cim), magara_koy, koy_orman (zem cim)
- Sira (10 bolumde bir): Altin Kumsal, Kale Koyu, Korsan Koyu, Kale Cayiri, Palmiye, Magara Limani, Lagun, Orman Koyu. Deneme ?fonsec=1..8, yalniz eski 4 kumsal ?fon4=0.
- koy_orman: Adem 'cimi asagi uzat' dedi: ust 420 px gokyuzu kirpildi, alttaki duz cim aynalanip eklendi (koy ekranin yarisina cikti).
- Bu fonlarda deniz ust kisimda: platform ve dusen bloklar karada (kum/cim), batma yalniz deniz seridinin arkasinda.

## v12.65 (26 Kas 2026): CILA2 varsayilan (Adem'in yapay zeka ile iyilestirdigi ekran goruntusu hedef), eski ?cila2=0
- blok6.js: renkli bloklarda leke yok, renk %18 daha doygun, ust yuz acik, on yuzde belirgin ustten alta gecis, ustte kalin beyaz parlama bandi, pah 0.065 -> 0.11 (yuvarlak), vernik 1.0 + studyo yansimasi (SENV). Kavanoz parlama seridi daha belirgin.
- Kalan fark (sirada): platform ve top arabasi da ayni parlak plastik tarzina; genel isikta ust-sol ana isik ve bloklarin altinda temas golgesi.

## v12.66 (26 Kas 2026): Blender Royal seti DENEME ?b8=1 (Adem'in Blender kurallari)
- uretici/blender/royal_set.py -> model/royal/{kup1-4, buz1, buz3, kav1, sandik, varil}.glb (toplam ~1.3 MB). Bulutta bpy 4.2 (pip, Python 3.11) ile uretildi.
  Kutu: bmesh pah (4 dilim), on/arka kademeli ic cerceve (inset + iceri), pati 3B silindirler + Boolean fark (gomulu, ince pah), Principled (rough 0.25, coat 0.85/0.12),
  ahsap Wave damar, sandikta koyu ic panel, buz turkuaz-mavi gecis (rough 0.12), renk + AO 512/1024 pisirme, smooth + weighted normal, tek parca glb.
- blok8.js: kup/kavanozda dokunun gri kismi blok rengiyle boyanir, krem pati parlatilir; olcu eski modelin kutusuna oturur (fizik ayni). blok3b.js'te B6'dan once.
- Ucgen: kup1 ~1.9k, kup4 ~6.8k, kav1 ~2.3k, sandik 540, varil 1.8k. Telefonda hiz ve Adem onayi bekliyor; onaylanirsa varsayilan + kalan turler (tas, TNT, yildiz, kalas).

## v12.67-v12.68 (26 Kas 2026): Royal set VARSAYILAN + gorsel kalite calismasi (rapor: yapi/GORSEL_RAPOR.md)
- Adem'in 3 ince ayari: kup rough 0.22 / coat 0.90 / 0.10; pati oyugu gunesle pisirildi (ust ic kenar golge); kavanozda pati yok, dikey cam parlamasi.
- b8 varsayilan (?b8=0 eski), buz blok6 kristal (?b8buz=1 Royal buz denemesi). Temas karartmasi ?temas=0. Halat golgesi kapali ?halatg=1. bs_dpr: uyarlamali cozunurluk saklanir.
- Royal kupler %35-40 az ucgen. Bolum dizilimi 6 bolumde birebir ayni dogrulandi.

## v12.69 (26 Kas 2026): Royal A-G plani uygulandi (rapor: GORSEL_RAPOR.md sonu). Yedek dal: yedek-v12.68
- Buz gri nedeni ornek.js program anahtari (duzeltildi), Royal buz varsayilan (?b8buz=0). Uzun bloklarda 1 buyuk + 2 kucuk pati.
- Yeni Royal turler: tas1-4, tnt, yildiz, kalas1-3, direk, varilK, sandik M/K (?b8yeni=0). Metal ?metal=0, birlesim ?fuga=0, LOD ?lod=0, halatlar ?halat=eski.
- Ucgen: 1200. bolum 310k -> 236k (220k hedefi tutmadi), digerleri 220k alti. Dizilim 5 bolumde ayni.

## v12.70 (29 Kas 2026): cila3 denemesi ?cila3=1 + varsayilan hata duzeltmeleri
Adem'in 6 maddelik 'casual mobil standardi' istegi. Gorunus/his degisiklikleri anahtar arkasinda (gorunum-goz-esas), hatalar varsayilan. (?cila2 adi v12.65'te kullanildigi icin anahtar cila3.)
- Yeni: yapi/cila3.js (parca havuzu, vurus parlamasi + olcek darbesi, asamali catlak, kombo, yildiz cubugu, temas golgesi, fon dolgusu/atmosfer), yapi/cila3.css.
- ?cila3=1: kirik parcalar 0.6-0.9 sn kuculup saydamlasir (carpismasiz, kameraya dogru hiz <= 1.6, havuzdan); topun vurdugu blokta 0.08 sn parlama + 1.06 olcek; agir tas/metal blokta 2 asamali catlak (yalniz gorunus); TNT/bomba sarsintisi 0.15 sn + yatay sok dalgasi; ses perde 0.93-1.07 / seviye 0.92-1.0, metal kirilmada metal kaydi, 0.4 sn kombo tonu (+0.04, en cok 1.35); top kutusunun altinda 1-2-3 yildiz esik cubugu (win() oranlari 0.15 / 0.4); el ipucu yalniz ilk 5 bolumde ya da 6 sn atissizlikta; menu/kazanma gecisleri 0.2 sn; fon arkasinda tasan bulanik dolgu (sarsintida kenar acilmaz), atmosfer katmani, platform temas golgesi; Royal kupte krem pati govde renginde (blok8 uPati, oyuk AO'su hafifletildi), blok6 kalanlarda pati yerine capraz destek / gomuk pano / kavanoz etiketi; pati yalniz hazine hedef cercevesinde; engel4 isikli malzeme + yengec golgesi; 'Patili Oyuncak Kup' -> 'Oyuncak Kup'.
- Varsayilan duzeltmeler: 'Tum bloklari platformdan dusur!'; yukleme karti (yukkart.js) ve acilis ekrani: resim/video gelmeden isiltilar, yaprak ve cubuk parlamasi gizli, gelince 0.2 sn'de belirir; kapanislar 0.2 sn; kazanma ekraninda Foxi kirmizi levhanin ustunde (menu3.css kal3); kazanmadan ana sayfaya donuste ana sayfa altta hazir (cift goruntu yok); ana sayfa tayfa seridi ('Ahmo kafeste') ve bolum adi kirpilmasin.
- Deneme linki: index.html?cila3=1 . Test: 7 bolum (3-1200) atisli, hata yok; varsayilan 60. bolum atisli, hata yok.

## v12.71 (29 Kas 2026): Adem'in 3 gorsel duzeltmesi (varsayilan)
- Atilan top gorunusu %25 iri (oyun.js TOPOLC 1.25, mesh olcegi); fizik yaricapi BR 0.47 ayni. Eski ?topolc=1.
- Ahsap sandik (Royal sandik.glb) yeniden uretildi: dalgali Wave damar yerine temiz duz cerceve + panelde esit, paralel 3 tahta sirasi (ust ince parlaklik, alt golge, oluklar panel boyunca), cok hafif duz damar. royal_set.py duz_ahsap(); eski model sandik_eski.glb, ?tahta=eski (uretim: SANDIK_ESKI=1).
- Acilis tabelasi (simge/tabela.webp, video ustunde HTML resim; videoya gomulu degil) %15 kucuk ve yukarida (ust ~%1-28): son karede Pako ve Foxi'nin sapkalarini kapatmiyor. index.html #load.logo5.tbk, eski ?tabela=eski.

## v12.72 (29 Kas 2026): cila3 VARSAYILAN (Adem onayladi), eski hal ?cila3=0
- cila3.js / blok6.js / blok8.js bayragi tersine: yildiz esik cubugu, 5. bolumden sonra el ipucu kurali, kirik parca 0.6-0.9 sn solma, catlaklar, ses cesitliligi, patisiz bloklar, isikli engeller ana URL'de.
- Doner kapi (198. bolum, engel4.js kapi3): ahsap cerceve (kiris, dikme, demir koseler), sirayla tahta kapi (dikey tahta + percinli demir kusak) ve hafif siskin yelken (kanvas dokusu, dikis, kirmizi serit) panelleri, metal orta direk + altin halkalar ve tepe. Fizik kutulari ayni. Eski gorunum ?cila3=0.
- Yukleme: yukleme karti (yukkart.js) ve acilis resmi img.decode() bitene kadar cubuk/isilti gizli (display:none); zaman asimi yok (video acilista loadeddata + 3 sn).
- Zafer ekrani Foxi 12 px daha yukari (menu3.css kal3 bottom: 100% + 24px).

## v12.73 (30 Kas 2026): zafer ekrani Foxi ayak alti titremesi
- karakter/tilki_sevinc_anim.webp (61 kare): bazi karelerde ayak altinda yesil perde / golge artigi (yesilimsi koyu yari saydam pikseller) cikip kayboluyordu; Foxi levhanin ustune alininca gorunur oldu.
  Temizlik: yesil tasma giderildi, alt %25'te yari saydam yesilimsi / koyu soluk artik silindi, alpha < 24 kirintilar silindi. Kare suresi ve dongu ayni (son->ilk gecis zaten puruzsuz). Eski dosya tilki_sevinc_anim_eski.webp.

## v12.74 (30 Kas 2026): sise seti, siseli yapilar, ucan dost kurali (Adem)
- Sise seti (Blender, royal_set.py sise(): kendi oraninda tornalanmis govde, mantar tapa, cam parlamasi; damacanada hasir + halat): model/royal/sise1 (ksSise 1x1), sise2 (kvU 1x2), sise3 (kvL 1x3), damacana (kvB 2x2). Eskiden hepsi kav1'in uzatilmisiydi (dar/bozuk). blok8.js SISE8, eski ?sise=eski. kj (kucuk kavanoz) kav1'de kaldi.
- Siseli yapilar (pilot.js siseEk): 30. bolumden sonra L % 4 === 2 olan sekil bolumlerinde yapinin duz, egik olmayan tepe parcalarinin ustune 2-5 sise (kucuk/orta/uzun, genis yuzde damacana); bolume gore sabit (tohumlu). Yapi ayni, siseler ek parca. Kapatma ?siseek=0.
  Olcum: 38, 50, 602 -> 2-3 sise eklendi, baslangicta dusen yok. 302 ve 1002'de eklenmedi (uygun duz tepe yok ya da veri bolumu).
- Ucan dostlar (oyun.js CANLI): papagan ve martiya top degerse top kaybolur, tuy patlamasi + cigilik, 0.75 sn sonra kaybetme karti 'DOSTU VURDUN!' (+3 top devam yine var). Ilk gorunuste yeni kart 'Papagan Dostumuz' / 'Marti Dostlarimiz'. Eski hal (engel gibi seker) ?canli=0.
- Not: pilot.js kur() icindeki for dongusunde fonksiyon bildirimleri var (blok kapsamli); yeni yardimci fonksiyonlar kur()'dan once tanimlanmali.

## v12.75 deneme ?r2=1 (30 Kas 2026): render/sunum kalitesi (Adem: Smash Kingdom / Royal Match)
Zaten vardi (degismedi): sRGB + ton esleme (Adem v9.5'te ACES'i sari soldugu icin istemedi; ACES ?ton=aces, pozlama 1.12), PMREM studyo yansimasi (SENV),
3 isik (gunes + PCFSoft golge 1024, Hemisphere, arka/kenar isigi), Royal pahli bloklar + temas karartmasi + birlesim cizgisi, namlu alevi + duman (fx/patlama.js),
gercek golge haritasi (GOLGEZ) + platform temas golgesi (cila3), donen platform bolumleri (v6.5), Royal tasta yuvarlak girinti.
?r2=1 ile yeni:
- Temas kivilcimi: topun ilk degdigi noktada 0.12 sn altin-beyaz 4 kollu yildiz (havuz 6 sprite, depthTest kapali).
- Enkaz: kirilan blok Voronoi/Blender parcasi yerine blok renginde 9-14 kucuk yuvarlak kup + 4 damla, 0.5 sn'de kuculup solar (paylasimli geometri, renk basina tek malzeme, havuz). Sivili kavanoz ayni kaldi.
- Bolum acilisi: bloklar alttan uste sirayla, 3.2 birim yukaridan 0.35 sn'de kucuk sicramayla iner + yumusak tikirti (yalniz gorunus, govdeler yerinde uyur). Yukleme/yeni blok/hikaye karti ya da ana sayfa kapanana kadar bekler.
- Buz (blok8): yari saydam (0.86), cok parlak (rough 0.06, clearcoat 1), kenarda fresnel mavi-beyaz ic isik.
Test: 25 (tekli) ve 23 (ciftli platform), 11 (buz): hata yok, dalga 33 blokta ~1 sn. Masaustu 60 fps, 119 cizim. Telefonda olculmedi.
Bir kez (25. bolum, r2) beyaz bloklarin kahverengi gorundugu goruldu; 4 tekrar denemede yeniden olmadi (test sirasinda kart DOM'u elle silinmisti).

## v12.76 (30 Kas 2026): Mermer Teras fonu + tek tek inis VARSAYILAN
- Adem'in resmi fon/yeni/teras_mermer.webp (900x1600): KUMSAL sirasinin 9. fonu 'Mermer Teras' (deniz korkulugun arkasinda: su bolgesi yok, zemin kum tozu). Deneme ?fonsec=9.
- Bolum acilisi (Adem'in rakip videosu, Smash Kingdom 50. seviye: bloklar ekranin ustunden yagar, alttan uste dizilir): bloklar TEK TEK, alttan uste / soldan saga,
  ekranin ustunden hizlanarak duser (0.32 sn), inince kisa cokme + tizlesen tikirti; iki blok arasi 0.025-0.07 sn (toplam ~1.5 sn). Kart/menu kapanana kadar bekler, inis surerken atis yok. VARSAYILAN, kapatma ?inis=0.
  Olcum: 25. bolum 44 blok, 23. bolum (iki platform) 33 blok ~1.7 sn; bitince gorunus = fizik (fark 0).

## v12.77 (30 Kas 2026): EL4CTEO/blender-skills denemesi GERI ALINDI
- 6 skill kurulup pisirilmis kenar parlamasi (?kenar=1: kup1, sandik, tas1) denendi; Adem: 'bizimkisi daha iyi, bu skiller bozdu'. Skill'ler, royal_kenar modelleri ve kod kaldirildi. Mevcut Royal set aynen kaldi.

## v12.78 (30 Kas 2026): PBR bloklar — Ahsap Kasa, Buz, Tas/Demir
- Uretici: `yapi/uretici/blender/pbr_bloklar.py` (Blender 5.3; bulutta `pip install bpy==5.3.0` ile `python pbr_bloklar.py -- <klasor> [ad...]`) -> `yapi/model/pbr/{sandik, buz1, buz3, tas1..tas4}.glb`.
- Yontem: dusuk poligon oyun modeli (kalin 3 dilim pah + geri cekik panel, ucgenli, 220-284 ucgen) + yuksek detay kopyasi (oluklar, kosebent, civi, yuvarlak girinti + percin, Boolean; ahsap lifi / buz kristali / tas gozenegi Bump) -> secilenden etkine pisirme.
  512'lik 3 doku: BaseColor (sRGB, %25-45 AO carpimli), Normal (tangent, OpenGL), ORM (R AO, G Roughness, B Metal). Tek malzeme, JPEG; dosya 60-90 KB.
- Degerler: kasa cerceve 0.45 / tahta 0.62 / oluk 0.85 roughness, kosebent metal; buz 0.16 (pah 0.12), turkuaz-mavi dikey gecis; tas govde 0.65 (metal 0.05), pah 0.35 + metal 0.4, percin 0.3.
- Oyun: `blok8.js` pbrMat (BaseColor SRGBColorSpace, digerleri NoColorSpace; envMapIntensity kasa 0.34, tas 0.42, buz 0.45; buz yari saydam 0.94 + fresnel). Isik degerleri degismedi.
  Olcu, pivot, fizik ayni (model eski kutuya eksen eksen oturur). PBR inmezse Royal'e duser.
- Geri donus: hepsi `?pbr=0`; tek tek `?pbr=-sandik`, `?pbr=-buz`, `?pbr=-tas` (virgulle birlesir). Royal modeller silinmedi.
- Test 390x844: bolum 156 (kasa + tas3), 159 (kasa + tas + buz), 166 (tas2/3/4 + kasa). Cizim cagrisi ayni (145), ucgen ~3 bin az. Karsilastirma: `uretici/rapor/pbr_156_159.jpg`.
- Not: istenen blender-hardsurface-modeling / pbr-materials / texture-baking / export-pipelines / asset-qa skill'leri repoda kurulu degil (v12.77'de kaldirildi); kurallari betikte dogrudan uygulandi.

## v12.79 (30 Kas 2026): PBR ikinci tur — TNT, top arabasi, platform ayagi + tabla, butun buzlar
- v12.78 (kasa, buz, tas) Adem onayiyla main'e alindi (varsayilan).
- TNT: `pbr_bloklar.py tnt` -> `model/pbr/tnt.glb` (kasayla ayni govde, koyu kirmizi boyali ahsap 0.60, koyu metal kosebent 0.50 / 0.35, kabartmali krem plaka + 3B kalin "TNT"; UV'de on yuze 2 kat alan). Geri: `?pbr=-tnt`.
- Buz tutarliligi: blok6 'kristal' ile cizilen oyA (piramit tepesi), oyL ve uz2L/uz3L/uz4L artik PBR buz (buz1..buz4, blok6 ile ayni olcu yuvarlamasi). Geri: `?pbr=-kristal` (hepsi `?pbr=-buz`).
- Top arabasi ve ayak: `uretici/blender/pbr_top_ayak.py` mevcut GLB'yi ice aktarir; geometri / dugum adlari / pivot / olcu AYNI (betik dogrular: kutu farki 0).
  Butun parcalar tek atlasa (1024) pisirilir: notr BaseColor (renk kodda: Gardirop calisir), Normal (fircalanmis metal, halat lifi, ahsap damari), ORM (parcalar arasi temas AO'su).
  `model/top5/araba_pbr.glb` (namlu govdesi 0.35 / 0.35, pirinc 0.28 / 0.75; varsayilan renk koyu kirmizi-bordo #b01e2c, ceviz #6e4226; gorunum.js ARABA[0]). Geri: `?toppbr=0`.
  `model/plat5/ayak_pbr.glb` (Y ve K takimlari AO'da ayri pisirilir; ahsap AO yogunlugu 0.45). Geri: `?ppbr=0`.
- Tabla (kodla kurulur, sekli bolume gore degisir): guverte tahtalari `doku/pbr/guverte_*` (tahta boyunca dosenir, enine tek tahta, kenar AO'su komsu tahtalarla pisirilmis), kenar halati dikissiz UV + `doku/pbr/halat_*`. Ust yuz y=0, fizik ayni. Geri: `?ppbr=0`.
- Not: Cycles DIFFUSE renk pisirmesi metal yuzeyi metallikle karartir; yeni betiklerde renk metal 0 iken pisirilir. Onayli v12.78 modelleri (kasa / tas / buz) degistirilmedi (`metal_renk=False`).
- Test 390x844: bolum 156 ve 199 once/sonra (uretici/rapor/pbr2_156_199.jpg), 159 buz. Cizim cagrisi 145 -> 147 (156), 181 -> 182 (199).

## v12.80 (30 Kas 2026): PBR Paket 1 — patili kup / uzun blok, kalas, fici, yildiz kutusu
- `pbr_bloklar.py kup1..4 kalas1..3 varil varilK yildiz` -> `model/pbr/`. Olcu kutulari Royal ile birebir (kalasta bant + percin dusuk modelde gercek geometri: kutu +-0.529 / +-0.258).
- Patili kup / uzun blok: kalin pah + panel, patiler yuksek modelde gomulu oyuk -> Normal + AO. Doku NOTR, renk blok renginden (her renk tek modelden).
  Malzeme lake 0.36 + vernik 0.5; renk x1.6, AO 0.7 (olculdu: eskiyle parlaklik ayni, doygunluk biraz yuksek; yansima 0.45).
- Kalas: kasayla ayni duz ahsap, bantlar arasinda duz oluklar, celik bant 0.50 / 0.35. Fici: 16 cita olugu, kapakta 3 tahta, 2 celik cember 0.55 / 0.35 + 8 percin.
  Not: acik profilli cember EXACT birlesimde kapagi siliyordu -> kapali profil.
- Yildiz kutusu: amber pahli cerceve, kabarik krem-altin yildiz (0.30, metal 0.06-0.08).
- Geri: `?pbr=-kup`, `-kalas`, `-varil`, `-yildiz` (hepsi birlikte v12.79 gorunumu).
- Test 390x844: 156, 199, 159 once/sonra (uretici/rapor/pbr3_156_199_159.jpg). Cizim cagrisi ayni, ucgen 159'da 165k -> 103k.

## v12.81 (30 Kas 2026): PBR son paket — sise / kavanoz, tabla yan seridi, engeller, gulle
- Sise (sise1..3, damacana) ve kavanoz (kav1): `pbr_bloklar.py`; profil ve olcu Royal ile ayni. Notr cam + beyaz dikey parlama, mantar / hasir / pirinc kapak dokulu, kapak-cam AO.
  blok8.js camMat: Royal boyama kurali + Normal / AO / Roughness, vernik; renk x1.5, AO 0.6 (olculdu). Geri: `?pbr=-sise`.
- Tabla yan seridi: `doku/pbr/yan_*` (ust halka ve guverte cikintisinin AO'su pisirilmis), pirinc bant / percin `doku/pbr/pirinc_*` (0.75 / 0.28). Geri: `?ppbr=0`.
- Engeller: capa (eski geometri aynen; dovme demir 0.65 / 0.35 + pirinc), zincir baklasi, gulle -> `model/engel3/<ad>_pbr.glb`. Gulle notr, renk Gardirop'tan; olcek 1.25 ayni.
  engel4 (yengec, doner kapi, cark, ahtapot ...): dosenebilir PBR dokular (`doku/pbr/boya|ahsap|demir|pirinc|yelken`), ton eslemeli isik, kapida pahli kutular, parcalar arasi golge. Geri: `?epbr=0`.
- Duzeltme: camMat'te yorum satiri `return m`'i yutmustu (siseler beyaz). Duzeltildi.
- Test 390x844: 152, 156, 159, 198, 199 once/sonra (uretici/rapor/pbr4_son_paket.jpg). Gulle oyunda kamera gecisi yuzunden cekilemedi; malzeme oyunda dogrulandi, yakin plan ayri cizildi.

## v12.82 (1 Ara 2026): kapanis cilasi — inis tavani, yukleme parlamasi, el ipucu
- Kule inisi: toplam sure tavani 1.5 sn (son blogun dususu + cokmesi dahil); bloklar arasi ara blok sayisina gore (en fazla 0.07 sn, alt sinir yok).
  Olcum (planlanan sure): 256 (336 blok) 8.8 -> 1.5 sn, 257 2.2 -> 1.5, 258 1.9 -> 1.5, 25 1.8 -> 1.5. Eski: ?inis=eski.
- Yukleme karti parlamasi: lacivert zemindeki egik gri cizgi dugme parlamasi (.bs-parla, dokun.css, z 99990) idi. Kart acilinca silinir, resim
  img.decode() bitene kadar yenisi cikmaz (html.ykbekle); kartin arka plan resmi de decode sonrasi atanir, resim + yazi + cubuk ayni karede belirir. Acilis ekraninda (#load.resimyok) da parilti yok.
- El ipucu: kural her bolum basinda (onceden yalniz kart yolunda); 6 sn sayaci yalniz oynanabilirken isler (inis bitmis, kart / menu kapali). #hint baslangicta gizli.
  Olcum: 6 / 156 / 256'da el bolum basinda yok, oynanabilir andan 6.2-7.1 sn sonra cikiyor; 1-5. bolumlerde hemen. Test icin ?olc ile window.__el.

## v12.83 (1 Ara 2026): PBR — direk, kurek, kalkan
- Direk: `pbr_bloklar.py direk` -> `model/pbr/direk.glb` (Royal ile ayni kutu +-0.508 x 2; kasa ahsabi, 4 yuzde dikey duz oluk, uclarda celik bant 0.50 / 0.35). Renk x1.15. Geri: `?pbr=-direk`.
- Kurek (kol, uc, gobek) ve kalkan: eski engel3 geometrisi AYNEN (olcu, pivot, donus / salinim ekseni), parcalar eski boyama kodundan ya da merkeze uzakliktan malzemeye ayrildi:
  kurek: cilali ahsap kanat + demir koruyucu serit, gobek dovme demir + pirinc halka; kalkan: koyu celik cerceve + 12 percin (0.60 / 0.35), ahsap govde, ortada pirinc tilki amblemi.
  `model/engel3/{kol,uc,gobek,kalkan}_pbr.glb`; renk x1.35 / x1.2 / x1.15 (eski ton eslemesiz parlaklik). Geri: `?epbr=-kurek`, `?epbr=-kalkan` (hepsi `?epbr=0`).
- Test 390x844: 31 (direk), 37 (kurek), 21 (kalkan) once / sonra (uretici/rapor/pbr5_kurek_kalkan_direk.jpg); geri anahtarlariyla eski gorunum birebir.

## v12.84 (1 Ara 2026): PBR son sert yuzey paketi — duvarlar, sutun, kiris, kemer
- Kayan / surgulu / inip kalkan duvar: engel3 duvar geometrisi AYNEN (olcu, hareket ekseni / hizi kodda ayni). Ahsap panel, koyu celik dikme + percin (0.55 / 0.35),
  krem bantlar ince pirinc aksan, orta tilki amblemi pirinc. `model/engel3/duvar_pbr.glb`, renk x1.25. Geri: `?epbr=-duvar`.
- Sutun / mor sutun: `pbr_bloklar.py sutun` (Royal pl_sutun kutusu): yivli lake govde, pahli taban / baslik bilezikleri; doku notr, renk bugunku blok6 renginden
  (sutun #8790c4, mor sutun turkuaz #2aa9b4). Geri: `?pbr=-sutun`.
- Kiris kr3: `kiris3` (3 x 1 x 1, kalas / direk ahsabi, duz oluk, iki celik kelepce). Adem'in istegiyle renkli kirisler ahsap oldu. Geri: `?pbr=-kiris`.
- Tas kemer: sahnede kullaniliyor (or. bolum 202; 26-156 arasi 8 bolumde yoktu). `kemer` blok6 kemerYap ile ayni profil (fizik kemerSekil ayni):
  yontma tas siralari, 9 dilimli acik tonlu kemer halkasi, kilit tasi; derzler kemer merkezine gore malzemede cizilip Normal + AO'ya pisirildi (Boolean derz daginik kaliyordu). Geri: `?pbr=-kemer`.
- Test 390x844: 43, 60, 68, 202, 49 once / sonra (uretici/rapor/pbr6_duvar_sutun_kiris_kemer.jpg); geri anahtarlariyla eski gorunum birebir.

## DEVIR NOTU (1 Ara 2026, oturum sonu) — yeni oturum buradan baslasin
Durum: main = v12.84 (oyun.js v336, sw CACHE bloksmash-v278). Calisma dali claude/pbr-blocks-upgrade-557apt main ile ayni.

Bu oturumda yapilanlar (ayrinti yukarida v12.78-v12.84):
- PBR (512 BaseColor + Normal + ORM, tek malzeme GLB): kasa, TNT, tas, butun buzlar, patili kup / uzun blok, kalas, fici, yildiz, sise / kavanoz, direk, sutun, kiris, kemer
  (`model/pbr/`, uretici `uretici/blender/pbr_bloklar.py`); top arabasi, platform ayagi + tabla (`pbr_top_ayak.py`, `doku/pbr/`); capa, zincir, gulle, kurek, kalkan, duvarlar
  (`model/engel3/*_pbr.glb`); engel4 engelleri dosenebilir PBR doku. Her birinin geri anahtari CLAUDE.md'de.
- v12.82: kule inisi 1.5 sn tavan, yukleme kartinda parlama decode sonrasi, el ipucu 5. bolumden sonra yalniz 6 sn atissizlikta.

Kalan isler (oncelik sirasiyla):
1. engel4 engellerinin kodla kurulan SEKLI (yengec, ahtapot, papagan, martilar, cark, balon, fici3, ikiz gulle): doku PBR, ama sekil kure / silindir; Blender modeli gerekir (35-49 bolum her biri).
2. Kiris kr3 renkli idi, Adem istegiyle ahsap oldu (bolum 49 gibi renkli serit tasarimlarinda fark buyuk). Adem begenmezse: `?pbr=-kiris` ya da rengi koruyan (kup gibi notr doku) kiris modeli.
3. Roket / bomba mermisi (ggRoket / rokMesh, kodla) ve kirilan blok parcalari (model/parcali) PBR degil (dusuk oncelik).
4. Scenario Blender eklentisi (github.com/scenario-labs/blender-plugin) degerlendirildi: bloklar icin gereksiz; organik engel / karakter icin Adem'in bilgisayarinda tek modelle denenebilir (ucretli kredi, Blender 5.0-5.2).

Calisma ipuclari (bulut oturumu):
- Blender: `pip install bpy==5.3.0` (Python 3.13 venv) -> `python uretici/blender/pbr_bloklar.py -- <cikti> <ad...>`. Cycles CPU; bir model ~10-30 sn.
- Yerel http sunucusu baslatma izni otomatik denetimden gecmeyebilir: ekran goruntusu icin `uretici/ekran_pw.js` (Playwright istekleri dosyadan karsilar, sunucu gerekmez).
  `NODE_PATH=$(npm root -g) node yapi/uretici/ekran_pw.js . cikti 156,199 once_ "&pbr=0"`. Once / sonra icin main'i ayri klasore `git worktree add` ile ac.
- Envanter: `envanter_bolum.js` (tarayicida 1-1200 tasarim + engel) sonra `envanter.mjs` (tur -> bolum sayisi). Kemer gibi turler dosyada olup sahnede olmayabilir: sahnede dogrula.
- Pisirme dersleri: Cycles DIFFUSE renk pisirmesi metali karartir (metal_renk=True ile metal 0 iken pisir); yorum satiri ayni satirdaki kodu yutmasin (iki kez sisenin / sutunun cizimi bozuldu);
  acik profilli torna parcasi EXACT Boolean birlesimde kapagi siler (kapali profil kullan); PBR modellerde renk oyunda eski parlakliga katsayiyla esitlenir (x1.15-1.6), yansima 0.45'i asmaz.

## v12.85 (1 Ara 2026) — ASILI / SALLANAN BOLUM (deneme, ?asili=1|2|3)
- Duvar, sutun, kemer, kiris PBR'i zaten varsayilandi (v12.84; blok8 PBR listesi, engel3 duvar). Degisiklik gerekmedi.
- Yeni modul `yapi/asili.js` (yalniz `?asili=` varken yuklenir). Platform yok; bloklar ekran ustunun disindaki capadan sarkan 3 iplikli burgulu
  halatin (doku/pbr/halat_*) ucundaki pirinc halkada (doku/pbr/pirinc_*; celik blokta demir), blogun ustunde goz civatasi.
- Fizik: blok dinamik; capa (sekilsiz sabit govde) ile PointToPoint rijit sarkac. Genlik aci ama yana en cok ~0.3 birim (komsuya degmez);
  her halat kendi boyuna gore dogal periyot, farkli faz (altin aci). Enerji hedefte tutulur; vurulunca buyuk sallanir, yavasca soner.
- Kancadan kurtulma: top darbesi > 7 (celik 13), blok hizi > 8.5, TNT yaricapinin %80'i icinde; kirilan blok normal kirilir.
  Bos halat + halka analitik sarkacla (fizik govdesi yok) once hizli sallanir, sonra ~1.4 derece (en cok 0.22 birim) salinimla kalir.
- oyun.js: levelOf/buildLevel -> asiliBuild (tabla fizigi ve gorunusu kapali, cila3 temas golgesi kapali), engel yok, egri plani yok,
  kayit yok; asili blogun salinimi 'hareket' sayilmaz (yoksa toplar bitince kaybetme gelmezdi). Dusen blok GONE_Y altina inince sayilir -> kazanma ayni.
- Test bolumleri: 1 Asili V (7, TNT ortada), 2 Sallanan Dalga (8, celik + sise + patili kup), 3 Halat Basamaklari (11, iki sira, arkada TNT).
- Dogrulama (390x844, Playwright + YP.run): 1 kazanildi (10 atis), 2 toplar bitince kaybet geldi, 3 oynandi; bos halatlar sahnede kaldi.
  Ucgen: asili bolum ~115-130 bin (halat basina ~3-4 bin). Not: basliksiz tarayici oyunu ~0.1x hizla akitir; testte YP.run kullan.
- Kalan: gercek bolum dizisine yerlestirme (hangi bolumler), yeni tur karti ('Asili Bolum'), telefonda 60 FPS olcumu.

## v12.86 (1 Ara 2026) — Asili bolum: kalabalik 3B dizilim
- Adem: 'tek sira, az blok, ekran bos'. Uc test bolumu yeniden: 1 3D Avize (18), 2 Cift Dalga (20), 3 Patlayici Salkim (18). Z'de 3 katman
  (on +1.3, orta 0, arka -1.3 blok), orta sira yarim aralik kaymis, katmanlar arkaya dogru ~1.5 blok yukari: arka sira gorunur.
- Sutun araligi 1.25 blok (eski 1.55), yana salinim 0.18: yapi dar, kamera yakin. On sira blogu 26.5 px -> 32 px (%21 iri, 390x844 olculdu).
- uz2 (2 birim yatay patili) ve ksDirek (2 birim dikey) uzun bloklar; her bolumde 2-3 TNT. Sert sallanan / kurtulan blok komsuya carpip
  onu da kirabiliyor (kup-kup carpismasi: kir esigi x2.2); TNT yaricapin %80'i icindekini kancadan kurtarir.
- Top: tek tek nisan alan bot 16 / 16 / 15 atista bitirdi -> top 20 / 20 / 19 (3 yildiz en cok ~12 atis: zincir ister).
- PERFORMANS: halat, uc halkasi, goz civatasi InstancedMesh (halatlar uzunluk kovalarina gore, x1.12). Cizim cagrisi 18-20 halatli bolumde
  ~110-117 (eski 11 halatta 176); ucgen ~135-146 bin (halat ~3 bin x 20). oyun.js asiliKur'a mergeGeometries verir, ASL.bitir() kovalari kurar.

## v12.87 (1 Ara 2026) — Asili bolum: esnek halat temasi
- Adem: 'top halatlarin icinden hayalet gibi geciyor'. Halatlarin hala fizik govdesi YOK (top hic yavaslamaz / sapmaz; olculdu 79.1 -> 78.5,
  yalniz yercekimi). asili.js temasBak(): her karede topun bu kareki yolu (onceki -> simdiki konum) ile her halat dogrusu arasindaki en kisa
  uzaklik (iki dogru parcasi); top yaricapi + halat kalinligindan kucukse temas. Ayni top ayni ipe 0.4 sn'de bir. 18 halat x 2 top: 0.0035 ms / kare.
- Tepki: bos halat aciya itki (gidis yonu %55 + topun siyirdigi yan %45, uca yakin temas daha cok; olculen yana savrulma 0.64 birim, sonra soner);
  dolu halatta blok en cok 1.1 birim/sn sarsilir (kurtulma esigi 8.5'in cok altinda).
- Kivrilma / yaylanma dalgasi: halat malzemesinde vertex shader (aU: ip boyunca 0..1, kopya basina aD = genlik, zaman, temas noktasi, yon).
  Temas noktasinda 0.2-0.42 birim kivrilma + iki yana yayilan sonumlu dalga (1.6 sn); uclar sabit (sin(pi u)).
- oyun.js halatTemasFx: 2-3 havuzlu lif / toz sprite (sari-kahve), bandpass hisirti (3200 -> 1100 Hz) + hafif ucgen vinlama (60 ms'de bir).

## v12.88 (1 Ara 2026) — Asili bolum: halat cekilir, top halata carpar, 4 katman
- Adem: 'halat vurulduktan sonra yukari cekilsin', 'halat boylari kisadan uzuna', 'top halata carpsin, icinden gecmesin', 'cisim sayisi artsin'.
- Halat yukari cekilme: blok kirilinca / kancadan kurtulunca halat + halka 0.45 sn'de hizlanarak (q^2) yukari cekilir ve gizlenir (olculdu
  20.7 -> 0, 0.4 sn), kisa yukselen 'fiiit' sesi. Eski (sahnede kalip sallanan bos halat): ?halat=kal.
- Top - halat FIZIKSEL temas (v12.87 matematik kontrolu ustune): top ipin yuzeyine geri alinir, ipe dik hizi seker (e 0.35, ip etkin kutlesi:
  bos 0.35 / dolu 0.55), teget hiz %8 azalir. Olculdu: z hizi -34.5 -> -9, top ipin onunde kaldi. Dolu ipte blok hafif sarsilir (dusmez).
  Eski (top ipten gecer): ?ipfiz=0. Not: top arabasi asagida oldugu icin ust katmana atilan top cogunlukla on blogun govdesine carpar; ip
  carpmasi blogun ustundeki ip kismina nisan alininca olur.
- 4 katman (z = +1.95, +0.65, -0.65, -1.95 blok), 24 / 26 / 24 blok; her sekil soldan saga egik (EGIM 0.3: solda halat kisa, sagda uzun).
- Top: bot 19 (1), 18 (2) atis -> 23, 22; 3. bolum olcumu yarim kaldi (Adem testi kesti), 1. bolumle ayni blok sayisi -> 23.
- Ucgen ~170-180 bin, cizim cagrisi ~116-120 (24-26 halat).

## DEVIR NOTU (1 Ara 2026, bulut oturumu sonu) — PC oturumu buradan baslasin
Durum: main = v12.88 (oyun.js v340, asili.js v4, sw CACHE bloksmash-v282). Adem PC'ye (Claude Code + canli Blender) geciyor.
- Asili bolum (deneme, ?asili=1|2|3): 4 katman 24-26 blok, soldan saga egik (halat kisadan uzuna), vurulan blogun halati yukari cekilir,
  top halata fiziksel carpar. Adem telefonda deneyecek; geri bildirim bekleniyor. 3. bolum top sayisi (23) tahmin, botla olculmedi.
- Bekleyen karar: EL4CTEO/blender-skills'ten secili skill'leri (core, pbr-materials, texture-baking, game-optimization, export-pipelines,
  stylized-npr, asset-qa, hardsurface-modeling) proje .claude/skills'e eklemek (Adem onaylarsa). 3dviz-pro-max oyun deposuna EKLENMEYECEK
  (159 MB, kendi Three.js surumu); arjun988 zaten kurulu.
- Siradaki buyuk is (oncelik): engel4 engelleri icin Blender modelleri (yengec, ahtapot, papagan, martilar, cark, balon, fici3, ikiz gulle;
  35-49. bolumler). PC'de canli BlenderMCP ile yapilmali.
- PC ipucu: test / ekran goruntusu PC'de gercek GPU ile hizli (bulutta swiftshader ~0.1x hiz, ekran goruntusu dakikalar suruyordu).

## v12.89 DENEME (2 Ara 2026) — engel4 Blender modelleri, ilki yengec (?e4m=1)
- Uretici: `yapi/uretici/blender/engel4_set.py` (canli BlenderMCP ya da `blender -b --python ... -- yengec`) -> `yapi/model/engel4/yengec.glb` (18 bin ucgen, 416 KB, AO COLOR_0'da).
- Oyuncak plastik mercan kabuk, krem karin, sapli iri gozler, gulumseme, yanak, iri kiskaclar; parcalar adla: kol_R/kol_L, bacak_R0..L2 (pivot eklemde).
- engel4.js: `?e4m=1` ile model, yoksa eski kodla kurulan yengec. Fizik/hareket ayni. Sirada: papagan, martilar, ahtapot, cark, gulle, balon, fici3.
- Canli Blender baslatma: `blender --python C:\Users\elgin\araclar\blender-mcp-indir\baslat2.py` (yeni eklenti blender_mcp'yi acar, sunucuyu baslatir).

## v12.90 IPTAL (2 Ara 2026): topu atesleyen 3B Foxi (?foxi3=1) Adem istemedi ("istedigim gibi olmadi"), geri alindi (git gecmisinde 9971a12).

## v12.91 DENEME (2 Ara 2026) — yeni buz kup (?buz5=1)
- Adem: gercek buz, referans buz gibi (Smash oyunlari ekranlari). Uretici `yapi/uretici/blender/buz5_set.py` (pbr_bloklar yardimcilari, 1024 doku, on yuz UV 2.2 kat) -> `yapi/model/buz5/buz1.glb`.
- Canli kobalt-gok mavisi gecis, acik pah cercevesi, kirik / dallanan beyaz catlaklar + soluk ince catlak, kiragi benegi. blok8.js `BUZ5` yalniz buz1 (uzun buzlar buz2-4 onaydan sonra pisirilecek, her biri ~10 dk).
- Duzeltme: blok8 PBR tespiti yalniz model/pbr/ klasorune bakiyordu; buz5 duz boyali yuklenip koyu kaliyordu (Adem: cok koyu). Artik model/buz5 de PBR; cilali buz esleri (ksBuzC, oyLC ...) de yeni buzla; buz1 malzemesi ton eslemesiz, ic isik 0.55.
- v12.92 (2 Ara): uzun buzlar buz2-4 de yeni buz (pisirildi, ?buz5=1). Adem onaylarsa ?buz5=1 varsayilan yapilacak.

## v12.93 (2 Ara 2026) — Hareketli platform bolumleri sik + KARMA
- Adem: 'donen, asansor, saga sola giden platform bolumleri cok seyrek, sik olsun; 3 platformda ondeki donsun arkadakiler asansor (karma)'.
- oyun.js hareketSec(L, ht) (sekilY): ogretici 1-15 aynen. Sabit tek platformlu bolumlerin ~%55'i bolum numarasina gore sabit (rnd3) hareket alir:
  don / kay / asansor / daire. Cok platformlu (iki / uc) bolumlerin ~%65'i karma. Top: hareketli bolum kurali (+2). Eski hal: ?har2=0
- 1-200: hareketli ~%22 -> ~%59 (kay 16->31, asansor 13->28, don 5->21, daire 3->12, karma 6).
- pilot.js: B kopyalanip hareket eklenir (veri dosyalari degismez). hkDuzelt (parcalar kurulduktan sonra): 'don' yalniz ana ada merkezde, tek katli
  ve yapi derin (z >= 2.2) ise; yassi yuz tasarimi -> kay. Karma: ana platform doner, yan platformlar 2.1 rad faz farkiyla iner kalkar; donme
  dairesi (yapi dahil) yan adaya 0.4'ten fazla yaklasirsa ana platform da asansor. Cerceve: donme dairesi + yan platformlarin inisi.
  Bulgu: bu oyunda cok platformlu bolumlerde adalar ONLU-ARKALI degil YAN YANA (ana ortada); 'ondeki' = ana platform.
- oyun.js adaDon (merkez disindaki ana ada donerse kendi merkezinde), slide'da ayaksiz platform asansorunde cokme duzeltildi (q.leg null).
- Test (8 sn hareket, hicbir blok dusmedi): 23 karma -> ikisi asansor (yakin), 56 karma -> ana doner + yan asansor, 34 don -> kay (yassi), 16 kay.

## v12.94 (2 Ara 2026) — Rakip olcusunde kamera, kucuk yapilar buyutuldu, donen platform cok
- Adem: 'kuplerin ekrandaki olcusu ve kapladigi alan rakiple ayni olsun', 'blok smash ekranda az yer kapliyor', 'hareketli, ozellikle donen platform az'.
- Rakip olcumu (6 ekran, 923x2000 -> 390x844): blok ~42 px (ekran eninin %10.9'u), yapi eni %55-99, boyu %40-52, 8-10 sira x 7-9 sutun.
- Kamera KAM5 (oyun.js, eski ?kam5=0): blok en cok %10.9 (eski %8.8), yan sinir %98 (pilot yolu dahil; eski %88 / %90), tepe ustten %12 (eski %15).
- Buyutme BOL5 (pilot/izgara.js buyut, eski ?bol5=0): 8 siradan kisa / 7 sutundan dar izgara tasarimlari: dolu desen siralari tekrarlanir
  (resim m:'r' altina dolgu harfi kaide), en cok 4 sutunluk govde iki kat genisler, digeri kenar harfiyle 7'ye; <= 8 sutun ve 2 sira derin -> 3 sira (donebilsin).
  Top sayisi: top * buyume^0.6 (en cok 32; buyume = blok sayisi orani). Botla olculmedi: Adem'in telefon denemesine gore ayarlanacak.
- Hareket (BOL5): sabit bolumlerin %72'si hareketli (eski %55), dar yapi (<= 8 sutun) her zaman tam doner; genis yapida 'don'/'daire' -> SALLA
  (yeni: platform +-0.5 rad gidip gelir, oyun.js spin g.salla; tam donen genis duvarin uclari top arabasina geliyordu); genis kayan yapi a 1 (eski 2).
  Tahmin (izgara bolumleri): 16-200 donen+salla %6 -> %34, 201-2000 %1 -> %23.
- Olcum (390x844, swiftshader): kucuk bolumler (18-24) 8 sira kule, blok 32-39 px; genis tasarimlar (11-12 sutun) ekran eninin ~%90'i, blok 26-34 px
  (11 sutun 42 px ile sigmaz; rakip en cok 9 sutun). Izgara disi bolumler (Adem cizimleri, karma, tanitim 1-15) degismedi.

## v12.97 (2 Ara 2026) — Isik takibi, yan yuz yansimasi
Adem (2 ekran): saga sola donerken kuplerin rengi degisiyor; yildiz kutusunun yan yuzu gri-beyaz.
- oyun.js `isikTakip()`: gunes ve kenar isigi platform acisini (PANG) en cok +-35 derece izler (spin her karede). Sallanan platformda bloga gelen isik sabit,
  tam donende degisim yavaslar; golge yapiyla doner. Eski: `?isiktakip=0`. Olcum (bolum 1014, ortadaki turuncu yuz, +30 derece): v12.95 243,120,42 -> 175,83,3;
  v12.96 -> 239,116,27; v12.97 -> 245,124,51 (degismez).
- blok8.js mat malzemeler: Fresnel yansimasi (dolayli parlama) %25, gunes parlamasi %50, kenar parlamasi (ornek.js rim) yok: yan yuz beyaza kaymaz.
  Deneme: `?yans=` `?gpar=`. Isik deneme: `?gyaw=` `?gegim=` `?gsid=` `?hsid=`. Olcum kancasi `window.__aci(rad)` (yalniz ?olc).

## v12.96 (2 Ara 2026) — Isik ve mat malzeme (donen platformda parlaklik dalgalanmasi)
Adem: donen platformda ahsap / tas kuplerde parlaklik dalgalaniyor, golgeli yan yuzler asiri kararıyor, 1x1 ile 2x1 ahsap tutarsiz. Eski hal hepsi birden: `?isik2=0`.
- oyun.js isik: gunes konumu (-8,18,10) [egim 55, kameradan 39 derece sapma] -> egim 50, sapma 18 (kameraya yakin ust-on), siddet 3.6 -> 2.9;
  yarikure 0.78 -> 1.15, zemin rengi #6a5a7a -> #8c8090; arka kenar isigi 0.9 -> 0.55. Bloklardaki gunes golgesi gucu 1.0 -> 0.55
  (r160'ta shadow.intensity yok: lights_fragment_begin yamasi; deneme `?ggucu=0.45`). Zemindeki golge (ShadowMaterial 0.42) degismedi.
  Hesap: on yuz +-30 derece donerken N.L x gunes farki 1.30 -> 0.58 (yaklasik %55 az dalgalanma).
- blok8.js PBR malzeme (ahsap: sandik, kalas, direk, kiris, fici, TNT, yildiz; tas: tas1-4, kemer; patili kup / uzun blok, sutun):
  puruz alt siniri ahsap 0.80 / tas 0.85 / kup 0.78 (dokuda 0.35-0.58), metal 0 (dokuda 0.12-0.21), kup verniği 0.5 -> 0,
  yansima ahsap 0.34 -> 0.25, tas 0.42 -> 0.30, kup 0.45 -> 0.30. Aile ici doku parlakligi esitlendi (olculen kup 0.93-0.95, tas 0.44-0.49,
  kalas 0.43-0.44 -> 0.94 / 0.475 / 0.435). Temas karartmasi (blok alti) 0.60 -> 0.72.
- Kalan: 2x1 / 3x1 modellerin dokusu da 512 piksel, yani metrede 174 -> 124 / 105 piksel (desen olcegi ayni, cozunurluk dusuk). Esitlemek icin uzun bloklar Blender'da 1024 doku ile yeniden pisirilmeli.

## v12.95 (2 Ara 2026) — Hareketli %85, tasarimlar en cok 8 sutun x 10 sira (blok ~35-42 px)
- Adem: 'hareketli bolum %85 olsun', 'kupler sekiller yine referansa gore kucuk, buyutelim'.
- Hareket: sabit bolumlerin %85'i, iki/uc adali bolumlerin %85'i (karma) hareketli (BOL5; eski %72 / %65). Tahmin 201-2000: hareketsiz izgara bolumu %8.
- Neden kucuktu: izgara tasarimlarinin ~1000'i 10-12 sutun; 11 sutun 390 px ekrana ~30 px blokla sigar. Ayrica kamera cercevesi (pilot.js) parca kosesini
  en uzun kenarla hem x hem z'de sayiyordu (4'luk cubuk derinlikte de 4 blok: on kose kameraya yakin) -> donuksuz parcada en / derinlik ayri (KAM5P).
  Platformun yan uclari (altigen / sekizgen) cerceveyi yapi eninden en cok 0.3 tasirir.
- izgara.js buyut: 8 sutundan genis tasarimdan komsusuna en benzeyen sutun cikarilir (bos sutun once; alti bos / tek basina ince sutun birakan
  cikarma cezali), 10 siradan yuksekte ayni yolla sira (cati sirasi kalir). 9 sutun perspektif + platform payiyla ~36 px'te kaliyordu.
  Tam donme <= 7 sutun (3 sira derin), 8 sutun genis -> yarim donus (salla) / asansor; genis kayan a 0.7. Top: top * buyume^0.6 (kuculende azalir, en az 8).
- Olcum (390x844): tek platformlu bolumler blok 34-40 px (29: 37, 47: 40); iki/uc adali karma bolumler ~30 px (yan adalar ekrana sigmali).

## v12.98 - giris dususu, kirilma efekti, buyuk kup
- Giris dususu varsayilan kapali (eski: ?inis=1).
- Kirilan parcalar yatayda %30, dikeyde %50 hizla sacilir, toz kucuk (eski: ?yayil=eski).
- Kamera platform kenarlarini degil kupleri cerceveler (eski: ?buyuk=0). 375 px olcum: cogu bolum 41-43 px; 16, 23 (iki ada) 34 px, donen 24/29 36.6 px.

## v12.99 - telefon hatalari (6 Ara)
- Tam donen platformda isik yonden bagimsiz (eski: ?donisik=eski).
- Catlak izi kup yuzunu asmaz. Mekanik karti platform cizimi ortalandi (CSS animasyonu SVG transform niteligini eziyordu).
- 15 sonrasi 24 ve az parcali 34 bolum dolu tasarimla degisti (eski: ?dolu=0). Tanitim bolumleri (or. 33) ve 1-15 degismedi.

## v13.0 (6 Ara)
- Ustteki ek siseler kapali (?siseek=1). Cok adali bolumde suslu platform sekli yok (ic ice giriyordu).
- Kirilan parcalar kenardan zemine duser (?dusus=eski). Dolgu esigi: tasarim disi yapilarda 40 parca (?dolu=0).

## v13.1 (6 Ara) — 2000 bolum denetimi ve mimari sablonlar
- 26-2000: yeni bolum kaynagi `yapi/mimari.js` (48 temiz sablon + 26-49 elle + 20 Kaptan taslagi x 2 tur). Kalibrasyon (bot atisi, tohum, engelsiz) `yapi/mimari/veri.json`. Eski kaynak: `?mimari=0`.
- Dalga egrisi (26+): her 10 bolumde x1/x6 rahat (TNT agirlikli, "Barutlu"), x5 ve x0 ZOR. Eski: `?dalga=0`. 1-25 eski egride.
- Yildiz esigi bolume gore (bot atisi: 3 yildiz <= 0.9 x bot, 2 yildiz <= 1.25 x bot). Eski: `?yildiz=eski`.
- Tanit 96 (yalniz kemer, kendiliginden cokuyordu) mimari bolum oldu. Tanit 26/27/31/33 topu bot atisina gore (en az bot+2).
- Cok platformlu bolumde ayak kopyasi artik THREE "Unable to serialize Texture" uyarisi vermiyor.
- Denetim: `python3 -m http.server 8770` + `node yapi/uretici/denetim_2000.js ONEK bas son "&mimari=1"`, ozet `node yapi/uretici/denetim_ozet.mjs ONEK`, tablo `denetim_tablo.mjs`. Rapor: `DENETIM_2000_RAPOR.md`.

## v13.2 (6 Ara) — anitsal olcek, Adem'in cizimleri geri
- mimari.js: buyut/hafiflet/katman/doldur/tntYay (ZENGIN, ?zengin=0 eski). Tek platform 55-110 blok, cok platform 50-90. Buyuk engel (cark, donerkapi, ahtapot, kalkan) yalniz 7x7+ kulenin onunde.
- oyun.js: topV2 = clamp(bot+3, 18, 28 | zor/kaptan/resim 32); engel ek topu 32'yi asmaz. levelOf sarmalayici cizim/tanit bolumlerine de uygular.
- pilot.js: resim bolumunde (A.resimKir) tum parcalar tek vurusta kirilir (c.tkir/pkir), TNT'siz resmin arka sirasina gizli TNT (?resimkir=0 eski).
- Kalibrasyon: yapi/uretici/mimari_kalibre.js + mimari_veri.mjs (tohum, bot, resimYok). 1986/1986 gecer. Denetim: Kritik 0 (DENETIM_2000_RAPOR.md).

## v13.3 (6 Ara 2026) — yeni nesil cam kavanoz / uzun sise serisi
- Blender 5.3 PBR GLB: model/pbr/kav3k, kav3kd (damlali), kav3u2, kav3u2d (damlali), kav3u3 — uretici/blender/kavanoz3.py.
- Esleme (blok8.js dosyaOf): kj* -> kav3k (kjS -> kav3kd), kvU* -> kav3u2 (kvUT -> kav3u2d), kvL* -> kav3u3. Geometri eski kutuya eksen eksen oturtulur: collider / pivot / kutle degismez.
- camMat: kav3 icin envMapIntensity 0.35, clearcoatRoughness 0.04.
- Kirilma FX (oyun.js kav3Fx): 7 cam kiymigi + sivi renginde damlalar, havuzlu (64), en gec 0.6 sn'de temizlenir.
- Geri donus: ?kav3=0 (eski kavanozlar + eski cam FX).
- Surumler: blok8 v38, blok6 v38, blok3b v89, oyun.js v363, sw.js bloksmash-v303.

## v13.4 (6 Ara 2026) — kavanoz yuzeyi (Adem geri bildirimi)
- Damla isareti kaldirildi (kav3kd / kav3u2d silindi; tum kj* -> kav3k, kvU* -> kav3u2).
- Sert beyaz serit + sivi cizgisi + bos cam bandi kaldirildi. Govde dolu parlak renk, kenarlara dogru koyulasir, solda yumusak beyaza kayan parlama, sagda ince ikinci yansima.
- Model URL'si kav3 icin ?v=2. Surumler: blok8/blok6 v39, blok3b v90, oyun.js v364, sw.js bloksmash-v304.
- v13.4b: Adem guclu parlamayi (belirgin beyaz serit) istemedi; onayladigi soluk/yumusak parlamaya donuldu. Model ?v=3, blok8/blok6 v40, blok3b v91, oyun.js v365, sw v305.

## v13.5 (7 Ara 2026) — Anitsal vitrinler (Adem: 24 referans, "cılız olmasın")
- mimari.js ANITLAR (9 sablon, anit:1): buyut/katman/doldur uygulanmaz; t0>=1'de hafiflet + 2*t0 TNT. olc: kvU [1,2], kvL [1,3], kvB [2,2]. 110 ust siniri budamasi.
- Kalibrasyon k20..k28 (1738 bolum). Final denetim sonra3: Kritik 0. Geri donus ?anit=0.
- Surumler: mimari.js v5, veri.json v5, oyun.js v366, sw v306.

## v13.6 (7 Ara 2026) — "renk degistirme" (siyah / koyu kutu)
- Neden: blok8 LOD. Onunde baska blok olan blok keskin koseli sade kutuya geciyordu; kutunun butun UV'leri dokudaki TEK noktaya bagliydi (renk + AO + normal o noktadan).
  Telefonda bu nokta koyu / siyah cikabiliyordu; blok one gecince ya da onundeki kirilinca rengi aniden degisiyordu. Bolum 8'de turuncu kup siyah kutu gorundu.
- Cozum: LOD varsayilan KAPALI (eski: ?lod=1). Bolum 64: 150 bin -> 186 bin ucgen, cizim 174 -> 158.
- Surumler: blok8/blok6 v41, blok3b v92, oyun.js v367, sw v307.
- v13.6b: Adem'in telefonunda arka bloklar hala sade kutuydu: LOD artik ornek.js'te de (butun blok turleri: sandik, sutun, patili kup...) varsayilan KAPALI (?lod=1 eski). ornek.js v5, oyun.js v368, sw v308.
- v13.6c: ekranin altinda kucuk surum etiketi (v13.6c); telefonda yeni kodun yuklendigini dogrulamak icin. ornek.js v6, oyun.js v369, sw v309.
- v13.7 (Adem 7 Ara, 5 istek):
  1) Cilis kuleler: onden 30'dan az blok gorunen mimari bolumler 234 bolum anit vitrine cevrildi: veri.json anitZorla[L] (uretici/anit_zorla.mjs), kalibre k29-k32. 4 turda gecemeyen 17 bolum (asansor / kayan tablada devrilen) eski sablonunda ve eski bot verisiyle kaldi. Zorla anit 1. turda gecemezse platform sabit.
  2) Oval platform: plat5 'daire' artik tam daire degil, yapinin derinligine oturan basik super elips (eski: ?daire0=1). Donen disk ayni.
  3) Sutunda catlak izi: yuvarlak blokta (sil) iz capin %55'i, yuzeye teget (eski: ?catsil=0).
  4) Kirilan parcalar yerinde duser: yana ~hic sacilmaz, yere degince durur, sonra soner (eski: ?yerinde=0).
  5) Gokyuzu: yeni fonlarda yavas suzulen bulutlar + uzak martilar (canli.js gokKur/gokKare, kapali: ?gok=0).
  Surumler: oyun.js v370, canli v5, plat5 v11, mimari v6, veri v6, ornek v7, sw v310. Ekran etiketi v13.7.
