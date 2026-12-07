// Blok Smash v3.1 (10 Kas 2026): kodla cizilen 3B sekiller (sekil.js) ve uc yeni yapi: Oyuncak Duvar, Buz Tapinagi, Seker Rafi. v3.0 (10 Kas 2026): (Adem: Royal Smash videosundaki kalite) acilis ekrani, 3B tilkili ana sayfa, magaza, hazine haritasi, bolum karti, havai fisekli kazanma sahnesi, 'Devam Et?' karti, gunluk odul, hazine sandigi, profil istatistikleri, duraklatma - hepsi yapi/merkez.js + merkez.css. v2.0 (10 Kas 2026): gercek 3B kamera (yandan/yukaridan + bolum basi donus), bolum haritasi, gunluk gorevler, ayarlar, muzik, yildiz kaydi, golge hafifletme, denge ve hata duzeltmeleri. v1.7: (Adem 9 Kas 2026) cayir ve karli koy fonlari da video oldu (Adem'in Gemini videolari); sahil videosu 10. saniyede dalga atlamasin diye dikissiz donguye cevrildi (bas ve sona en iyi uyan kareler arandi, son 1 sn baslangicla harmanlandi: sahil 7,6 sn, cayir 7 sn, kar 6,5 sn; mp4 + webm). Video fonlarda canli.js cizimleri (koyun, kus, nehir, on kar) kapali, cunku videonun kendisinde var. Blok Smash v1.6: (Adem 9 Kas 2026) tum modeller sikistirildi (yapi/model, model/parcali ve live_pofi.glb: dokular WebP en fazla 1024px, geometri meshopt, dedup ve prune; toplam 78 MB -> 34 MB); GLTFLoader yerel meshopt_decoder.module.js ile cozer; oyun mantigi degismedi. v6.18: (Adem) sahilde platformun alti 3B kum (bloklar suya batar gibi gorunmuyor), kum ve karda saplanan blok asagi inmez; koyunlar daha uzakta; nehir akiyor; karli koyde kar yagiyor. v6.17: (Adem 5 Kas 2026) kuma dusen kuma gomulur, kara dusen kara saplanir, suya dusen batar (tahta/buz/fici yuzer); sahil bolumlerinde platformun arkasi gercek dalgali deniz; fondaki koyun ve kuslar canli (canli.js). v6.16: (Adem 5 Kas 2026) bloklar Blender ile parcalanmis gercek parcalarina ayrilir (model/parcali), 5 yeni model (buz kup 2, ahsap kup 2, buz/mor dikey ve alev tas sutun) ve 4 yeni kule (bolum 28-31). v6.6: top gorunusu fizige baglandi (v6.3 hatasi), Adem in top mermisi ve platform 2/3 modelleri, denize batis, yumusak kazanma zili, alcak kamera, zor devrilme. v6.5: dusen blok kara/kuma/cimene gomulur (sekmez), yumusak sesler, buyuk 3B top, simetrik kuleler, bazi bolumlerde 360 derece donen platform. v6.4: cam sekiller ve boyali dokular yok, tum bloklar Tripo modeli orijinal renginde; top parlamasi yok; yuksek genis kuleler. v6.3: kayitli (sentezlenip mp3'e basilmis) sesler, yeni yazilar ve bolum bandi, atis dengesi. v6.2: 7 yeni model, platform kameraya duz bakar, top arabasi yerlesimi/olcusu yeniden, top ve kirilma gorunumu, atis/yikilma dengesi. v6.1: cam sekiller, her sey kirilir, boyama yok (Adem'in model renkleri), duz/esit atis, temiz platform ayagi, fon degisimi. v6.0: Royal Smash kalitesi icin atis/kirilma/ses/efekt yenilendi, kamera hafif yandan. v5.5: Pofi yok; onden bakis, altta yakindan buyuk top arabasi, metal kupler boyali. v5.4: cayir fonu + Adem'in Tripo modelleri (cizgili platform, top arabasi, top, ahsap/kirmizi/metal kupler). Direk ustundeki platformda iri metal kuplerden bir yapi; altta Pofi durur.
// Oyuncu yapida bir yere dokunur, Pofi hortumuyla oraya top atar. Kupler gercek fizikle (cannon-es) devrilir, platformdan
// dusen her kup sayilir. Hepsi dusunce bolum biter; toplar biterse kaybedilir.
import * as THREE from '../three.module.min.js';
import * as CANNON from '../cannon.min.js';
import { GLTFLoader } from '../GLTFLoader.js?v=2';   // v1.6: meshopt cozuculu surum (eski onbellek kalmasin)
import { canliFon, canliKare } from './canli.js?v=5';   // v6.17: fondaki canli koyun ve kuslar
import { clone as skClone } from '../SkeletonUtils.js';
import { mergeGeometries } from '../BufferGeometryUtils.js';
import { Tilki, tilkiYukle } from '../karakter/karakter.js?v=1';   // v2.1: Korsan Tilki (kazanilan karakter)
import { KARAKTERLER, acikMi, seciliKarakter } from '../karakter/profil.js?v=2';
import { sekilKur, YAPI } from './sekil.js?v=13';
import { sekilKutuphanesi } from './gorsel/sekiller.js?v=4';   // v6.11: parlak sekil kutuphanesi
import { hdrOrtam } from './gorsel/ortam.js?v=2';
import { blok3bKur } from './blok3b.js?v=92';   // v6.1: ana oyun bloklari icin Blender modelleri (?b3=0 eski gorunum)
import { ENG3, engel3Kur } from './engel3.js?v=11';   // v11.1: boyali engeller ve top (eski ?eng3=0)
import { PLAT3, plat3Kur, P3ALTIN, P3YAN, P3KOYU, P3AK } from './plat3.js?v=7';
import { PLAT5, plat5Kur } from './plat5.js?v=11';   // v12.6 deneme ?plat5=1: platform sekil cesitleri, Blender ayak, parlak vernik   // v11.2: boyali platform (eski ?plat3=0)
import { TOP3, sekerMat, sekerDuz } from './seker.js?v=8';
import { GOR, gorSec } from './gorunum.js?v=3';
import { hikayeKart } from './hikaye.js?v=4';
import { TANIT } from './tanit.js?v=2';
import { ykGoster, ykKapat } from './yukkart.js?v=8';   // v12.57 bolum hazirlanirken hikaye karti   // v12.55 yeni blogun ilk bolumu yalniz o bloktan   // v12.42 hikaye kartlari (Rako, firtina)
import { DOST, DOSTLAR, YARDIM, dostBolum, dostKafes, dostUc, dostEkran, dostOnYukle, dostVar, dostSonraki } from './dost.js?v=23';   // v12.20 deneme ?dost=1: kafesteki dost
import { YOLCULUK, yolculukOynat, yolOnYukle } from './yolculuk.js?v=3';   // v12.44 Foxi'nin Yolculugu: kurtarmadan sonra gemi parcasi
import { topModeli3 } from './top4.js?v=1';   // v12.3 deneme: arkadan okunan top arabasi (?top4=1)   // v12.2 Gardirop (eski ?gor=0)   // v11.7 (eski ?top3=0)
import { patiYukle } from './pati.js?v=2';   // v5.1: Adem'in patili oyuncak kupu
import { kapaliHucre, kapaliMi } from './kapali.js?v=2';   // v5.1: kapali bloklar (kaliteli karsiligiyla kurulur)
import { ornekKur } from './ornek.js?v=7';
import { CILA } from './cila.js?v=1';   // v5.1: bloklar tur basina tek InstancedMesh
import { kaleYapi, hazineYapi } from './kale.js?v=4';
import { kaideKur } from './kaide.js?v=6';   // v4.4: turkuaz-bakir kaide platform ve yeni top arabasi   // v4.3: Korsan Kalesi ve Hazine Kulesi yapilari   // v3.1: kodla cizilen 3B sekiller ve uc yeni yapi
import { merkezKur } from './merkez.js?v=64';
import * as EG from './egri.js?v=9';   // v8.0 (Adem 18 Kas): zorluk egrisi, bolum turleri (hazine, zincir, kaptan, altin yagmuru), Foxi yardimi. Kapatma: ?egri=0
import { finalSahne } from './final.js?v=3';   // v5.0: son bolum gecilince
import { BOLUMLER, uret2, AILE, aileOf, MEKBLOK } from './bolum.js?v=10';
import { parcacikKur } from './fx/parcacik.js?v=2';   // v4.0 Faz 1A: tek cizim cagrili parcacik havuzu
import { patlamaKur } from './fx/patlama.js?v=4';
import { ENG4, ENG4HAVUZ, ENG4KART, engel4Kur } from './engel4.js?v=7';   // v12: 6 yeni engel (eski havuz ?eng4=0)   // v11.11: guclu vurus efektleri (eski ?efk=0)
import { sesSinirKur } from './fx/ses.js?v=1';
import { hisKur } from './fx/his.js?v=1';
import { C3, cila3Kur } from './cila3.js?v=3';   // v12.70 deneme ?cila3=1: kirik parca, vurus hissi, HUD, ses cilasi
import { vurusKur } from './fx/vurus.js?v=3';   // v7.0 (Adem 18 Kas): vurus hissi B+A (sok halkasi, bum, yildizlar, kombo sayaci, son blok agir cekim). Kapatma: ?vurus=0   // v4.2 Faz 1C: malzemeye gore vurus/kirilma geri bildirimi   // v4.0 Faz 1B: ses turu basina tekrar araligi ve es zamanli ses siniri   // v3.16: bolum dizilisi bastan, yeni sekil kartlari   // v3.0: ana sayfa, kartlar, kazanma/kaybetme sahneleri

const $ = (id) => document.getElementById(id);
const Q = new URLSearchParams(location.search), TEST = Q.has('test'), TEST_TILKISIZ = Q.get('tilki') === '0';
// v12.27 (Adem: telefonda anahtar ve platform ayagi yok): ?tani=1 ekranin altinda tani penceresi (surum, murettebat, ayak modeli, hatalar)
const TANI = Q.has('tani'), THATA = []; if (TANI) { addEventListener('error', (e) => THATA.push((e.message || (e.target && (e.target.src || e.target.href)) || 'hata').slice(0, 140)), true); addEventListener('unhandledrejection', (e) => THATA.push(String(e.reason).slice(0, 140))); }
// v6.19: (Adem) Korsan modu pilotu: beta/korsan/index.html ayni motoru window.KORSAN ile acar; korsan.js sahneyi, hedefleri ve kartlari kurar.
// KORSAN yoksa (Yapi modu) K null'dur ve asagidaki 'if (K)' satirlarinin hicbiri calismaz.
const K = window.KORSAN ? await import('../korsan/korsan.js?v=9') : null;
const SKEY = K ? 'blokpop_korsan_v1' : 'blokpop_yapi_v3';
// PILOT v5.4 (16 Kas 2026): ?pilot=N yeni bolum bicimi denemesi (yapi/pilot.js, pilot_sekil.js, pilot/pilot.json). Pilot kipte kayda HIC yazilmaz.
// Geri donus: o uc dosya/klasor ve bu dosyadaki 'PILOT' isaretli satirlar silinir; eski oyun aynen kalir.
const PILOTQ = !K && Q.has('pilot');   // PILOT
// v9.0 (19 Kas 2026, Adem: 'zorluk egrisine gore araya serpistir'): sekil bolumleri (pilot 31+) ana oyunun bolumleri arasinda (pilot/sira.js).
// Ayni motor (pilot.js ana kipi); kayit, ilerleme, top sayisi ve kartlar ana oyunun. Kapatma: ?sekil=0 (o bolumlerde eski uretilmis yapi).
const SEKQ = !K && !PILOTQ && !Q.has('dene') && Q.get('sekil') !== '0' && (!TEST || Q.get('sekil') === '1');
const FIZ2Q = Q.get('fiz') !== 'eski';
const SKM = SEKQ ? await import('./pilot/sira.js?v=6') : {}, SKS = SKM.SEKIL || {}, DZB = (FIZ2Q && SKM.DUZBOT) || {};   // v12.1 DUZBOT: duzenekli bolumlerin yeni fizikle bot atisi
// v12.99 (Adem: 'platforma bazen cok az urun diziliyor'): 15. bolumden sonra 24 ve daha az parcali yapilar, yakindaki dolu bir tasarimin kaydiyla degisir. Eski: ?dolu=0
if (!/[?&]dolu=0/.test(location.search)) { const D = {"19":29,"20":30,"22":104,"23":84,"28":35,"33":37,"34":41,"48":52,"68":69,"72":71,"73":70,"75":79,"78":80,"83":82,"87":88,"93":100,"98":99,"105":115,"113":112,"128":127,"143":142,"175":177,"188":189,"413":412,"977":979,"995":993,"1015":1032,"1034":1035,"1054":1045,"1073":1074,"1090":1087,"1111":1110,"1120":1117,"1129":1138,"1140":1134,"1150":1149,"1159":1160,"1168":1165,"1174":1180,"1185":1189,"1192":1194,"1202":1200,"1214":1249,"1223":1178,"1231":1228,"1242":1224,"1251":1281,"1262":1264,"1271":1269,"1279":1280,"1291":1311,"1300":1301,"1309":1310,"1320":1302,"1327":1345,"1337":1360,"1347":1463,"1354":1352,"1364":1363,"1373":1365,"1382":1435,"1393":1392,"1404":1401,"1413":1405,"1422":1439,"1432":1458,"1440":1448,"1451":1449,"1459":1472,"1468":1473,"1477":1474,"1487":1489,"1495":1492,"1504":1505,"1515":1503,"1524":1523,"1535":1533,"1543":1542,"1551":1570,"1560":1558,"1568":1565,"1579":1569,"1587":1614,"1595":1604,"1605":1649,"1613":1611,"1622":1621,"1631":1642,"1641":1640,"1651":1650,"1661":1663,"1671":1682,"1680":1677,"1692":1701,"1698":1681,"1709":1710,"1714":1705,"1724":1751,"1735":1733,"1743":1741,"1752":1750,"1761":1748,"1770":1787,"1781":1782,"1788":1789,"1792":1785,"1795":1799,"1803":1832,"1812":1807,"1819":1805,"1830":1839,"1891":1890,"1955":1962,"1988":1983,"1991":1968}, A = Object.assign({}, SKS); for (const L in D) if (SKS[L] && A[D[L]]) SKS[L] = A[D[L]].slice(0, 4).concat(SKS[L].slice(4)); }
// v13.1 (Adem 6 Ara: '2000 bolum denetim, el yapimi hibrit mimari'): 26-50 ve Kaptan bolumleri el yapimi, 51-2000 48 mimari sablondan (yapi/mimari.js).
// Bot atisi ve denetim duzeltmeleri yapi/mimari/veri.json'da. 1-25 (ogretici ve Adem'in tasarimlari) aynen. Eski hal (sekil / kayitli bolumler): ?mimari=0
const MIMQ = !K && !PILOTQ && !Q.has('dene') && Q.get('mimari') !== '0' && (!TEST || Q.get('mimari') === '1');
const MIMM = MIMQ ? await import('./mimari.js?v=6') : null;
let TBOT = {};   // v13.1: tanit bolumlerinin (26+) bot atisi -> top ve yildiz esigi
let VBOT = {}, VRES = {};   // v13.2: butun 15+ bolumlerin bot atisi (mimari, cizim, tanit); VRES: bot bitiremeyen cizim -> mimari yapi
// v13.2 top kurali (Adem 6 Ara: '43-46 top sisirme; 18-28, en zor 32'): bot atisi + 3, 18..28 (zor / kaptan 32)
function topV2(L, bot, dev) { const ro = MIMM.rol(L), cap = dev || ro === 'zor' || ro === 'kaptan' ? 32 : 28; return Math.min(cap, Math.max(18, Math.round(bot) + 3)); }
if (MIMM) { try { const v = await (await fetch('mimari/veri.json?v=6')).json(); MIMM.veriAyar(v); TBOT = v.tanitBot || {}; VBOT = v.bot || {}; VRES = v.resimYok || {}; } catch (e) {} for (let L = MIMM.ILK; L <= MIMM.SON; L++) if (!(MIMM.ZENGIN && L >= 26 && SKS[L] && SKS[L][0] < 900 && !(VRES[L]))) delete SKS[L];   /* v13.2: Adem'in 172 cizimi (yapi < 900) yerinde kalir */ delete TANIT[96]; }   // 96: yalniz kemerden kule kendiliginden cokuyordu (denetim); kemer 29'da tanitilir
const mimMi = (L) => !!MIMM && L >= MIMM.ILK && L <= MIMM.SON;
const MYC = new Map();
function mimY(L) {
  if (MYC.has(L)) return MYC.get(L);
  const v = MIMM.mimari(L), har = !!((v.pl && v.pl.some((p) => p.kay || p.asn)) || v.don || v.denge), bot = v.bot || Math.max(5, Math.round(v.c.length / 3.4));
  const top = MIMM.ZENGIN ? topV2(L, bot) : EGRI ? Math.max(EG.sekilTop(L, bot, har ? 'kay' : 'sabit', EG.planY(L, v).tip), bot + 2) : Math.max(bot + 3, Math.round(bot * 1.4));   // gecilebilir: en az bot + 2
  const Y = { ad: v.ad, veri: 1, mimari: 1, ybot: v.bot || 0, sablon: v.sablon, rol: v.rol, a: 'mim_' + v.sablon, ip: v.ip, engel: v.engel.map((e) => Object.assign({}, e)), top, ek: 0, make: () => v.c.map((x) => [x[0], x[1], x[2], x[3], x[4] || 0]) };
  if (v.pl) Y.pl = v.pl.map((p) => JSON.parse(JSON.stringify(p))); if (v.don) Y.don = v.don; if (v.denge) Y.denge = 1;
  MYC.set(L, Y); return Y;
}
// v13.1: bolume gore 1-2-3 yildiz esigi (olculen bot atisi): 3 yildiz en cok bot x 0.9, 2 yildiz bot x 1.25 atis. Botu olculmemis bolumde eski oran (kalan top %40 / %15). Eski: ?yildiz=eski
const YILQ = Q.get('yildiz') !== 'eski';
function yilEsik() {
  if (!YILQ || !g || !g.ybot || !g.max) return [0.4, 0.15];
  const y3 = Math.ceil(g.ybot * 0.9), y2 = Math.ceil(g.ybot * 1.25), e3 = Math.min(0.6, Math.max(0.05, (g.max - y3) / g.max));
  return [e3, Math.max(0, Math.min(e3 - 0.05, (g.max - y2) / g.max))];
}
const PLTM = PILOTQ || SEKQ ? await import('./pilot.js?v=58') : null;
const ASLQ = +(Q.get('asili') || 0), ASLM = ASLQ ? await import('./asili.js?v=4') : null; let ASL = null;   // v12.85 ASILI / SALLANAN BOLUM testi: ?asili=1|2|3 (asili.js); kayit yapilmaz
 let PLT = null, PLTA = null;   // PILOT (PLT: bu bolumu kuran pilot motoru; PLTA: ana kipteki motor)
const TOP5 = Q.get('top5') !== '0';   // v12.5 VARSAYILAN (Adem onayladi), eski araba ?top5=0   // v12.4 deneme: Blender top arabasi (model/top5/araba.glb), parlak vernikli malzeme
const TOP4 = (Q.get('top4') === '1' || Q.get('yeni4') === '1' || TOP5) && TOP3 && !window.KORSAN;   // v12.3 deneme: arkadan okunan top arabasi; namlu agzi ekranin %76'sinda, araba tamamen gorunur
const AYAK4 = Q.get('ayak4') !== '0' || Q.get('yeni4') === '1';   // v12.5 VARSAYILAN (Adem onayladi), eski iki ayak ?ayak4=0   // v12.3 deneme: tek kalin platform ayagi
let SV = { L: 1, max: 1 };
try { const d = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (d) SV = Object.assign(SV, d); } catch (e) {}
// v12.49 (Adem: 'Tayfa 11/8 yaziyor'): kayitta eski murettebat (kaplumbaga, fok...) ve tekrarlar kalmisti; yalniz bugunku 8 uye, birer kez
if (Array.isArray(SV.dost)) SV.dost = SV.dost.filter((id, i, a) => DOSTLAR.some((x) => x.id === id) && a.indexOf(id) === i);
// v6.12 (Adem 18 Kas): bolum duzenleyici (duzenle.html) -> index.html?dene=1: her bolum cizilen bolumle kurulur, ilerleme kaydedilmez
const DENEQ = !K && !PILOTQ && Q.has('dene') ? (() => { try { const v = JSON.parse(localStorage.getItem('bs_dene') || 'null'); if (!v || !v.c || !v.c.length) return null; const Y = { ad: v.ad || 'Benim Bölümüm', veri: 1, engel: [], ek: 0, make: () => v.c.map((x) => [x[0], x[1], x[2], x[3], x[4] || 0]) }; if (v.top) Y.top = v.top; if (v.pl) Y.pl = v.pl; if (v.don) Y.don = v.don; return Y; } catch (e) { return null; } })() : null;
const save = () => { if (PILOTQ || DENEQ || ASLQ || window.__bsSifir) return;   /* PILOT / DENE: kayit yok */ try { localStorage.setItem(SKEY, JSON.stringify(SV)); } catch (e) {} };
// v3.0: M = merkez (yapi/merkez.js). Korsan modunda ve testte yoktur; o zaman eski kartlar calisir.
let M = null;
const FIZ2 = Q.get('fiz') !== 'eski';   // v12.1: gercekci vurus ve kirilma, kiymik-platform carpismasi (eski: ?fiz=eski)
const OYUNCAK = (k) => typeof k === 'string' && /^(oy[A-Z]|uz\d|kr3)/.test(k) && k !== 'oyA';
const KAL3 = Q.get('kal3') !== '0' && !window.KORSAN;   // v11.9 (golge, yeni blok karti, kazanma ekrani)
if (KAL3 && !window.KORSAN) document.documentElement.classList.add('kal3', 'kz-' + (Q.get('kzrenk') || 'deniz'));   // v11.9: yeni blok karti ve kazanma ekrani (menu3.css sonu)
if (Q.get('menu3') !== '0' && !window.KORSAN) document.documentElement.classList.add('menu3');   // v11.6: gostergeler, kartlar, harita yeni kimlikte (menu3.css)
const SURUM = 'v12.4', ZOR_ODUL = 20;   // ayarlar ekraninda gorunen surum: her surumde guncellenir
const EGRI = !K && !PILOTQ && !Q.has('dene') && (Q.get('egri') === '1' || (!TEST && Q.get('egri') !== '0'));   // v8.0: dogrulayici (test) eski kurallarla calisir
const zorMu = (L) => (EGRI && L > 25 ? !!EG.plan(L, BV.el).etiket : L >= 5 && (L <= 25 ? L % 5 === 0 : L % 10 === 0));   // v5.0: 1-25'te her 5. bolum, sonra 10'luk dongunun sonu 'zor bolum': mor dugme, +20 altin
// ================= v5.0 (Adem 15 Kas): sabit bolumler =================
// 26-TOPLAM arasi bolumler bir kez uretilip (yapi/uretici) fizikle test edildi ve yapi/bolumler/*.json'a kaydedildi; oyun sirasinda bolum uretilmez.
// yapi/bolumler.json: toplam bolum sayisi, parca boyu, bolum adlari. Parcalar ilk gerektiginde indirilir. ?uret=eski eski uretici (deneme).
const BV = { toplam: 2000, el: 25, parca: 100, ad: [], p: new Map(), yuk: new Map(), Y: new Map() };
try { const a = await (await fetch('bolumler.json?v=3')).json(); Object.assign(BV, a); } catch (e) {}
const TOPLAM = () => BV.toplam;
const bvNo = (L) => Math.floor((L - 1) / BV.parca);
function bolumYukle(L) {
  if (mimMi(L) && !SKS[L]) return Promise.resolve();   // v13.1: mimari bolum kodla kurulur (veri acilista)
  if (SKS[L] && PLTA) return PLTA.onyukle(SKS[L][0]);   // v9.0: sekil bolumu
  if (K || L <= BV.el || L > BV.toplam || Q.get('uret') === 'eski') return Promise.resolve();
  const n = bvNo(L); if (BV.p.has(n)) return Promise.resolve();
  if (!BV.yuk.has(n)) BV.yuk.set(n, fetch('bolumler/p' + String(n).padStart(2, '0') + '.json?v=' + (BV.surum || 1)).then((r) => r.json()).then((a) => { BV.p.set(n, a); }).catch(() => { BV.yuk.delete(n); }));
  return BV.yuk.get(n);
}
// kayittaki bolum -> oyunun bolum nesnesi
function bvY(L) {
  if (BV.Y.has(L)) return BV.Y.get(L);
  const p = BV.p.get(bvNo(L)); if (!p) return null; const v = p.b[L - p.ilk]; if (!v) return null;
  const c = v.c, Y = { ad: v.ad, veri: 1, a: v.a, ip: v.ip, zor: v.zor, engel: v.engel || [], top: EGRI ? (DZB[L] ? EG.sekilTop(L, DZB[L], (v.pl && v.pl.some((p) => p.kay || p.asn)) || v.don || v.denge ? 'kay' : 'sabit', EG.planY(L, v).tip) : FIZ2Q && L > 25 ? Math.round(EG.topSay(L, v) * 1.4) : EG.topSay(L, v)) : v.top,   /* v12.1: yeni fizikte olculmemis kayitli bolume pay */ ek: v.ek || 0, yeni: v.yeni, make: () => c.map((x) => [x[0], x[1], x[2], x[3], x[4] || 0]) };
  if (v.pl) Y.pl = v.pl; if (v.don) Y.don = v.don; if (v.denge) Y.denge = 1;
  BV.Y.set(L, Y); return Y;
}
// v9.0: sekil bolumunun oyun nesnesi (yapi pilot.js ana kipinde kurulur; make bos). Top sayisi egri.js sekilTop (botun atisi + egri).
const SKY = new Map();
// v12.93 (Adem 2 Ara: 'donen, asansor, saga sola giden platform bolumleri cok seyrek; sik olsun. 3 platformda ondeki donsun, digerleri asansor: karma').
// Eskiden 1-200. bolumlerin ~%17'si hareketliydi. Ogretici 1-15 aynen; sonrasinda sabit tek platformlu bolumlerin ~%55'i bolum numarasina gore
// (her acilista ayni) hareket alir: don / kay / asansor / daire (kayarak inip kalkar). Cok platformlu (iki / uc) bolumlerin ~%65'i KARMA: ortadaki
// ana platform kendi merkezinde doner, yan platformlar farkli fazla iner kalkar (pilot.js karmaKur; donerken yan adaya degecekse ana platform da
// asansor olur). Uygulama pilot.js kur'da (B kopyasi, veri dosyalari degismez). Eski hal: ?har2=0
const HAR2 = Q.get('har2') !== '0', HAR2T = ['don', 'kay', 'asansor', 'kay', 'don', 'asansor', 'daire'];
const BOL5Q = Q.get('bol5') !== '0', HAR3T = ['don', 'kay', 'don', 'asansor', 'don', 'daire', 'don', 'kay'];   // v12.94: genis (donemeyen) yapida 'don' pilot.js'te kayana doner
function hareketSec(L, ht) {
  if (!HAR2 || L <= 15) return null;
  const r = rnd3(L, 41, 7, 3);
  if (ht === 'sabit' && BOL5Q) return r < 0.85 ? { tip: HAR3T[Math.floor(rnd3(L, 5, 9, 1) * HAR3T.length)] } : null;   // v12.94 (Adem: 'hareketli platform, ozellikle donen az'): %55 -> %72, v12.95 %85; dar yapilar (pilot.js) her zaman doner
  if (ht === 'sabit') return r < 0.55 ? { tip: HAR2T[Math.floor(rnd3(L, 5, 9, 1) * HAR2T.length)] } : null;
  if (ht === 'iki' || ht === 'uc') return r < (BOL5Q ? 0.85 : 0.65) ? { tip: 'karma', karma: 1 } : null;   // v12.95 (Adem: 'hareketli bolum %85')
  return null;
}
function sekilY(L) {
  if (SKY.has(L) && SKY.get(L).sekil === SKS[L][0]) return SKY.get(L);   // v12: olcum araci ayni bolume baska yapi koyabilir
  const [n, ad, bot, ht] = SKS[L], hk = hareketSec(L, ht), Y = { ad, veri: 1, engel: SKS[L][4] ? [{ t: SKS[L][4], hiz: 0.8, ek: 2 }] : [], sekil: n, hk, top: EG.sekilTop(L, bot, hk ? 'kay' : ht, EGRI ? EG.plan(L).tip : null), make: () => [] };   // v12.93: hk -> hareketli bolum top kurali (+2)
  SKY.set(L, Y); return Y;
}
const ist = () => SV.ist || (SV.ist = { ilk: 0, seri: 0, enSeri: 0, kazan: 0, blok: 0 });   // profil istatistikleri

// ---------------- olculer ----------------
const S = 1.55;          // kup kenari (iri)
const R0 = 6.1;          // platform modelinin yaricapi
let R = R0, RZ = R0, RZB = R0, TOPY = 6;   // v3.19: RZB: platformlarin arkaya uzanimi (cok platformda arkadakiler)   // R: platformun yarim genisligi (x), RZ: yarim derinligi (z)              // bu bolumdeki yaricap: yapinin hemen disi, itilen kup kenardan dussun
let GY = -4.0;           // v6.19: korsan modunda deniz seviyesi hedefe gore degisir (sal alcak, kule yuksek)         // zemin: platform kisa bir direk ustunde durur, dusen kupler direk dibindeki zeminde yuvarlanir
const PT = 1.1;          // platform tablasinin kalinligi (ust yuzey y=0)
const POFI = new THREE.Vector3(1.35, GY, 9.6);   // v5.4: Pofi top arabasinin yaninda; ikisi birlikte ortada   // v5.3: Pofi ortada (Adem: kenarda durmasin)
//     // Pofi kaidesiz, cimende durur; direkli platforma yukari atar   // Pofi'nin ayak yeri (z bolume gore platformun onune konur)
const GONE_Y = -0.45;    // bunun altina inen kup platformdan dusmus sayilir

// ---------------- cizim ----------------
const glc = $('gl');
const ren = new THREE.WebGLRenderer({ canvas: glc, antialias: true, alpha: true, preserveDrawingBuffer: TEST }); ren.setClearColor(0, 0);
ren.setPixelRatio(Math.min(Math.min(innerWidth, innerHeight) < 600 ? (Q.get('yeni') !== '0' && Q.get('b3') !== '0' ? 2.2 : CILA ? 1.75 : 1.25) : 2, devicePixelRatio || 1));   // v5.3: (Adem: sekiller kalitesiz) 1.25 bloklari bulanik ve tirtikli gosteriyordu; kontur cizimleri kalkti, yerine cozunurluk   // v3.18: (Adem: telefon cok isiniyor) 1.5 -> 1.25   // v6.29: (Adem: telefon cok isiniyor) telefonda en cok 1.5 (2 yerine %44 daha az piksel)
try { const sd = +localStorage.getItem('bs_dpr'); if (CILA && sd >= 1 && sd < ren.getPixelRatio() && !Q.has('olc')) ren.setPixelRatio(sd); } catch (e) {}   // v12.68: daha once dusurulen cozunurluk
ren.outputColorSpace = THREE.SRGBColorSpace; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.12;
// v9.5 (Adem 19 Kas: 'acik renkler, mesela sari, referansa yaklasmadi'): ACES parlak renkleri kremlestiriyordu (sari -> soluk krem).
// Khronos PBR Neutral ton eslemesi rengi korur; three r160'ta yok, CustomToneMapping olarak yazildi. ?ton=aces eski
if (Q.get('ton') !== 'aces') {
  THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
    'vec3 CustomToneMapping( vec3 color ) { const float SC = 0.76; const float DS = 0.15; color *= toneMappingExposure; float x = min( color.r, min( color.g, color.b ) ); float off = x < 0.08 ? x - 6.25 * x * x : 0.04; color -= off;' +
    ' float pk = max( color.r, max( color.g, color.b ) ); if ( pk < SC ) return color; float d = 1.0 - SC; float np = 1.0 - d * d / ( pk + d - SC ); color *= np / pk; float gg = 1.0 - 1.0 / ( DS * ( pk - np ) + 1.0 ); return mix( color, vec3( np ), gg ); }');
  ren.toneMapping = THREE.CustomToneMapping; ren.toneMappingExposure = +(Q.get('pozlama') || 0.92);
}   // v6.1: daha parlak · v5.2: (Adem: referans kalitesi) 1.32 renkleri pastele kaydiriyordu
ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, 1, 0.5, 200);
const KONT = Q.get('kontrast') !== '0';   // v9.5b (Adem: 'turuncu, her acik renk soluk'): ortam isigi azaldi, gunes artti: golgeli yuz koyulasir, renk derinlesir (referanstaki gibi). ?kontrast=0 eski
// v12.96 (Adem 2 Ara: 'donen platformda ahsap ve tas kuplerde parlaklik dalgalaniyor, golgede kalan yan yuzler asiri kariyor'):
// gunes kameraya yakin ust-on caprazdan (egim 50, kameradan sapma 18 derece; eskisi 55 / 39): platform donerken on yuzde N.L yavas degisir.
// Gunes 3.6 -> 2.9, yarikure 0.78 -> 1.15 (zemin rengi acildi), arka kenar isigi 0.9 -> 0.55, bloklardaki gunes golgesinin gucu 1 -> 0.55. Eski: ?isik2=0
const ISIK2 = Q.get('isik2') !== '0', GGUC = Math.min(1, Math.max(0, +(Q.get('ggucu') || 0.55)));
if (ISIK2) THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace('directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]',
  'directLight.color *= ( directLight.visible && receiveShadow ) ? ' + (1 - GGUC).toFixed(3) + ' + ' + GGUC.toFixed(3) + ' * getShadow( directionalShadowMap[ i ]');
const HEMI = (ISIK2 ? new THREE.HemisphereLight(0xfffaf0, 0x8c8090, +(Q.get('hsid') || 1.15)) : new THREE.HemisphereLight(0xfffaf0, 0x6a5a7a, KONT ? 0.78 : 1.15)); scene.add(HEMI);   // v5.2: ortam isigi azaldi, gunes artti: hacim ve golge belirgin
const sun = new THREE.DirectionalLight(0xfff0d0, ISIK2 ? +(Q.get('gsid') || 2.9) : KONT ? 3.6 : 3.2); if (ISIK2) { const e = +(Q.get('gegim') || 50) * Math.PI / 180, y = -(+(Q.get('gyaw') || 18)) * Math.PI / 180; sun.position.set(22 * Math.cos(e) * Math.sin(y), 22 * Math.sin(e), 22 * Math.cos(e) * Math.cos(y)); } else sun.position.set(-8, 18, 10); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 16, bottom: -14, near: 2, far: 60 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
scene.add(sun);
const rim = new THREE.DirectionalLight(0xcfe0ff, ISIK2 ? 0.55 : 0.9); rim.position.set(9, 6, -8); scene.add(rim);

function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
// platform temalari: Gemini ile uretilen yan seridi ve ust daire (doku/plat/*), kenar halkasinin rengi
const PTEMA = {
  ahsap: { halka: '#ffc43d' }, buz: { halka: '#9ff0ff', isik: 0.5 }, mercan: { halka: '#ffd6e6' },
  seker: { halka: '#ffd36b' }, neon: { halka: '#c890ff', isik: 0.9 }, tas: { halka: '#d8dcc8' }
};
const PMAT = {}, PTL = new THREE.TextureLoader();
function platMats(t) {
  if (PMAT[t]) return PMAT[t];
  const ld = (n, rep) => { const x = PTL.load('doku/plat/' + t + '_' + n + '.webp?v=1'); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; if (rep) { x.wrapS = THREE.RepeatWrapping; x.repeat.set(rep, 1); } return x; };
  const T = PTEMA[t], side = new THREE.MeshStandardMaterial({ map: ld('yan', 6), roughness: 0.5 }), top = new THREE.MeshStandardMaterial({ map: ld('ust'), roughness: 0.6 });
  const halka = new THREE.MeshStandardMaterial({ color: T.halka, roughness: 0.3, metalness: 0.45, emissive: T.halka, emissiveIntensity: T.isik || 0.15 });
  const alt = side.clone(); alt.color = new THREE.Color('#9a9a9a');
  return (PMAT[t] = { side, top, halka, alt });
}

// platform: zemine oturan alcak kalin tabla + biraz dar bir taban (yuksek direk yok); Pofi de alcak bir kaidede
const stage = new THREE.Group(), pedG = new THREE.Group(); scene.add(stage, pedG);
const PL = {};
{
  const g1 = new THREE.CylinderGeometry(R0, R0, 1.1, 72), g2 = new THREE.CylinderGeometry(1.05, 1.3, -GY - PT, 40);
  PL.top = new THREE.Mesh(g1); PL.top.position.y = -0.55; PL.top.receiveShadow = PL.top.castShadow = true; stage.add(PL.top);
  // kisa direk ve zemine oturan ayak: platform buyuyunce direk kalinlasmasin diye stage disinda
  PL.base = new THREE.Mesh(g2); PL.base.position.y = (GY - PT) / 2; PL.base.receiveShadow = PL.base.castShadow = true; scene.add(PL.base);
  PL.foot = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.15, 0.35, 48)); PL.foot.position.y = GY + 0.175; PL.foot.receiveShadow = true; scene.add(PL.foot);
  PL.ring = new THREE.Mesh(new THREE.TorusGeometry(R0, 0.13, 12, 96)); PL.ring.rotation.x = Math.PI / 2; stage.add(PL.ring);
  PL.ring2 = PL.ring.clone(); PL.ring2.position.y = -1.1; stage.add(PL.ring2);
  const ph = POFI.y - GY;
  PL.ped = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.6, ph, 48)); PL.ped.position.y = -ph / 2; PL.ped.receiveShadow = true; pedG.add(PL.ped);
  PL.pr = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.09, 10, 48)); PL.pr.rotation.x = Math.PI / 2; pedG.add(PL.pr);
  // zemin golgesi: yumusak koyu leke, platform ve kaide arka plan resmindeki yere oturmus gibi gorunur
  const blob = canvasTex(128, 128, (x, w, h) => { const gg = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gg.addColorStop(0, 'rgba(20,10,30,.55)'); gg.addColorStop(0.7, 'rgba(20,10,30,.35)'); gg.addColorStop(1, 'rgba(20,10,30,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, h); });
  const bm = new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false });
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(R0 * 2.7, R0 * 2.7), bm); sh.rotation.x = -Math.PI / 2; sh.position.y = GY + 0.02; stage.add(sh); PL.sh = sh;
  const sh2 = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), bm); sh2.rotation.x = -Math.PI / 2; sh2.position.y = GY - POFI.y + 0.02; pedG.add(sh2);
}
// harabe temasi (Adem'in col harabesi resmi): kare tas tabla, ustunde oyuk izgara; kare tas direk ve ayak.
// dokular resmin kendisinden kesildi (doku/plat/harabe_*). Tabla stage icinde (bolume gore buyur), direk disarida.
const HQ = {};
{
  const ld = (n, rx, ry) => { const x = PTL.load('doku/plat/harabe_' + n + '.webp?v=3'); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; if (rx) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(rx, ry || 1); } return x; };
  // resimdeki gibi acik renkli boyali tas: dokunun kendisi biraz isik da verir, golgede kahverengiye bogulmaz
  const mk = (tx, c, e, r) => new THREE.MeshStandardMaterial({ map: tx, color: c, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: e, roughness: r });
  const top = mk(ld('ust'), '#ffffff', 0.12, 0.82);
  const yan = mk(ld('yan'), '#ffe6d2', 0.45, 0.85);
  const dir = mk(ld('direk', 1, 1), '#fff2e6', 0.35, 0.9);
  const alt = new THREE.MeshStandardMaterial({ color: '#8a6a5a', roughness: 0.95 });
  HQ.slab = new THREE.Mesh(new THREE.BoxGeometry(2 * R0, PT, 2 * R0), [yan, yan, top, alt, yan, yan]); HQ.slab.position.y = -PT / 2;
  HQ.slab.castShadow = HQ.slab.receiveShadow = true; stage.add(HQ.slab);
  const ph = -GY - PT;
  HQ.col = new THREE.Mesh(new THREE.BoxGeometry(2.7, ph, 2.7), [dir, dir, alt, alt, dir, dir]); HQ.col.position.y = -PT - ph / 2;
  HQ.col.castShadow = HQ.col.receiveShadow = true; scene.add(HQ.col);
  HQ.foot = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.3, 3.5), [yan, yan, alt, alt, yan, yan]); HQ.foot.position.y = GY + 0.15; HQ.foot.receiveShadow = true; scene.add(HQ.foot);
}
const KARE = (t) => t === 'harabe';
// ---------------- Tripo modelleri (model/*.glb) ----------------
// Adem'in Gemini resimlerinden Tripo'da yapilan gercek 3B modeller (kucultulmus: ~6 bin ucgen kup, ~25 bin platform).
// Renkli kup, sandik ve fici modeli kupun yerine gecer; ahsap ve tas temalarinda platform da model olur.
const MOD = {};
// v5.4: Adem'in yeni Tripo modelleri (4 Kas 2026): ahsap kup sandigin, kirmizi patlayici kup ficinin, metal kup celigin yerine;
// cizgili platform, top ve top arabasi. Anahtar -> dosya adi.
const MFILE = { kup: 'kup_metal', metal: 'kup_metal', ahsap: 'kup_ahsap', kirmizi: 'kup_kirmizi', sandik: 'kup_ahsap', fici: 'varil', tugla: 'kup_tas', tas: 'kup_tas', buz: 'buz_silindir', altin: 'kup_altin', ahsapmetal: 'kup_ahsap_metal', piramitTas: 'piramit_tas', kabak: 'bal_kabagi', platform_ahsap: 'platform_ahsap', platform_tas: 'platform_tas', platform_sirk: 'platform_sirk', platform_2: 'platform_2', platform_3: 'platform_3', platform_4: 'platform_4', top: 'top_mermisi', topcu: 'top_arabasi',
  // v6.4: (Adem) benim dokularim/boyam yok: ozel bloklar da Tripo modeli, orijinal renginde
  celik: 'kup_metal', bomba: 'fici', hediye: 'sandik', yildiz: 'kup_altin', jole: 'kup_kirmizi', cam: 'kup',
  // v6.16: (Adem 5 Kas 2026) yeni Tripo modelleri: buz kup 2, ahsap kup 2 ve uc dikey (iki kat boyunda) sutun
  buz2: 'buz_kup_2', ahsap2: 'ahsap_kup_2', buzDikey: 'buz_dikey_kup', alevUzun: 'alev_tas_uzun_kup', morDikey: 'mor_dikey_kup', kola: 'teneke_kola' };
const KUCUK = new Set(['kup_metal', 'top_mermisi']);   // v10.15: dokulari 1024->512/384 kucultuldu (uretici/glb_doku_kucult.py)
const V1FILE = new Set(['kup', 'sandik', 'fici', 'platform_ahsap', 'platform_tas']);   // ilk Tripo modelleri (?v=1)
const NEWM = new Set(['kola', 'kup', 'metal', 'ahsap', 'kirmizi', 'sandik', 'platform_sirk', 'top', 'topcu', 'fici', 'tugla', 'tas', 'buz', 'altin', 'ahsapmetal', 'piramitTas', 'kabak', 'celik', 'bomba', 'hediye', 'yildiz', 'jole', 'cam', 'buz2', 'ahsap2', 'buzDikey', 'alevUzun', 'morDikey']);
const GLBP = {};   // ayni dosya iki anahtarda (kup, celik) bir kez yuklenir
// v4.7: modeller artik acilista hepsi birden degil, bolum hangi modelleri kullaniyorsa o bolum acilmadan once yuklenir (modelYukle / gerekliModel / start)
const MYUK = {}, MHAZIR = new Set();
function modelYukle(keys) {
  return Promise.all(keys.filter((n) => MFILE[n]).map((n) => MYUK[n] || (MYUK[n] = new Promise((res) => {
    const url = 'model/' + MFILE[n] + '.glb?v=' + (V1FILE.has(MFILE[n]) ? 1 : KUCUK.has(MFILE[n]) ? 3 : 2);
    (GLBP[url] || (GLBP[url] = new Promise((ok) => new GLTFLoader().load(url, ok, undefined, () => ok(null))))).then((gl) => {
      if (gl) {
        let m = null; gl.scene.updateMatrixWorld(true); gl.scene.traverse((o) => { if (o.isMesh && !m) m = o; });
        if (m) { const geo = m.geometry.clone().applyMatrix4(m.matrixWorld); geo.computeBoundingBox(); MOD[n] = { geo, mat: m.material }; if (!m.material.envMap && !/^platform|^topcu$/.test(n)) { m.material.envMap = NENV; m.material.envMapIntensity = 1; } }   // v6.4: renk degismez; sadece Tripo onizlemesindeki gibi notr (beyaz-gri) ortam isigi
      }
      MHAZIR.add(n); res();
    });
  }))));
}
// kup modeli: kenari S olan, merkezi orijinde bir kupe olceklenir
function fitCube(n) {
  const M = MOD[n]; if (!M) return null; if (M.cube) return M.cube;
  const g = M.geo.clone(), b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3());
  g.translate(-c.x, -c.y, -c.z); g.scale(S / z.x, S / z.y, S / z.z); g.computeBoundingSphere();
  M.fc = c; M.fsC = new THREE.Vector3(S / z.x, S / z.y, S / z.z);   // v6.16: Blender parcalari ayni olcekle yerlesir
  return (M.cube = g);
}
// v6.2: oranini koruyan modeller: varil ve buz silindir (silindir), tas piramit (koni), bal kabagi (top). Yukseklik S (kabak genislik).
const KEEP = { fici: 'cyl', buz: 'cyl', piramitTas: 'cone', kabak: 'ball', buzDikey: 'tall', alevUzun: 'tall', morDikey: 'tall', kola: 'tall' };   // v6.16: tall = iki kat boyunda dikey sutun (oranı korunur)
function fitKeep(n) {
  const M = MOD[n]; if (!M) return null; if (M.keep) return M.keep;
  const g = M.geo.clone(), b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3());
  const k = KEEP[n] === 'ball' ? S * 0.9 / Math.max(z.x, z.z) : KEEP[n] === 'tall' ? 2 * S / z.y : S / z.y;
  g.translate(-c.x, -c.y, -c.z); g.scale(k, k, k); g.computeBoundingBox(); g.computeBoundingSphere();
  const bb = g.boundingBox; M.dim = { r: Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2, h: bb.max.y - bb.min.y, w: bb.max.x - bb.min.x, d: bb.max.z - bb.min.z };
  M.fc = c; M.fsK = new THREE.Vector3(k, k, k);
  return (M.keep = g);
}
function keepShape(n) {
  const d = MOD[n].dim, t = KEEP[n];
  if (t === 'cyl') return new CANNON.Cylinder(d.r * 0.96, d.r * 0.96, d.h, 14);
  if (t === 'cone') return new CANNON.Cylinder(d.r * 0.12, d.r * 0.92, d.h, 10);
  if (t === 'tall') return new CANNON.Box(new CANNON.Vec3(d.w * 0.47, d.h / 2, d.d * 0.47));
  return new CANNON.Sphere(Math.min(d.r, d.h / 2) * 1.02);
}
// platform modeli: genisligi 2*R0, ortadaki ust yuzey y=0'da, alti zemine (GY) kadar basik
function fitPlat(n, R1, bottom) {
  const M = MOD[n]; if (!M) return null;
  const g = M.geo.clone(), b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), pa = g.attributes.position;
  let top = b.min.y; const rr = Math.min(z.x, z.z) * 0.18;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) - c.x, w = pa.getZ(i) - c.z; if (x * x + w * w < rr * rr) top = Math.max(top, pa.getY(i)); }
  const sx = 2 * R1 / z.x, sz = 2 * R1 / z.z, sy = -bottom / Math.max(0.01, top - b.min.y);
  g.translate(-c.x, -top, -c.z); g.scale(sx, sy, sz); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
// v5.4: dikdortgen platform: model genislik 2*rx, derinlik 2*rz olacak sekilde gerilir, ust yuzey y=0, ayagi zeminde (GY)
// v6.1: platform modelinin sadece tablasi kullanilir (gerilmis ayagi cirkin duruyordu); ayak kodla: cizgili direk + kaide
function fitPlatRect(n, rx, rz) {
  const M = MOD[n]; if (!M) return null;
  const src = M.geo, b = src.boundingBox, c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), pa = src.attributes.position;
  // tabla: disariya yakin (direk olamayacak) noktalarin en alti tablanin alt yuzu
  let top = b.min.y, bot = b.max.y; const rr = Math.min(z.x, z.z) * 0.18;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) - c.x, w = pa.getZ(i) - c.z, y = pa.getY(i); if (x * x + w * w < rr * rr) top = Math.max(top, y); if (Math.abs(x) > z.x * 0.3) bot = Math.min(bot, y); }
  const cut = bot - (top - bot) * 0.05, idx = src.index ? src.index.array : null, keep = [];
  const n3 = idx ? idx.length : pa.count;
  for (let t = 0; t < n3; t += 3) { const a0 = idx ? idx[t] : t, a1 = idx ? idx[t + 1] : t + 1, a2 = idx ? idx[t + 2] : t + 2; if (pa.getY(a0) >= cut && pa.getY(a1) >= cut && pa.getY(a2) >= cut) keep.push(a0, a1, a2); }
  const g = src.clone(); g.setIndex(keep);
  const sx = 2 * rx / z.x, sz = 2 * rz / z.z, sy = 0.75 / Math.max(0.001, top - bot);   // tabla kalinligi ~0.75
  g.translate(-c.x, -top, -c.z); g.scale(sx, sy, sz);
  // v6.13: (Adem) tabla ustunde piksel/leke vardi: normaller bastan hesaplaninca Tripo modelinde ucgen ucgen leke oluyordu.
  // Modelin kendi normali korunur, sadece esit olmayan olcekleme icin duzeltilir.
  const nr = g.attributes.normal; if (nr) { for (let i = 0; i < nr.count; i++) { const x = nr.getX(i) / sx, y = nr.getY(i) / sy, z2 = nr.getZ(i) / sz, l = Math.hypot(x, y, z2) || 1; nr.setXYZ(i, x / l, y / l, z2 / l); } nr.needsUpdate = true; } else g.computeVertexNormals();
  if (M.mat && M.mat.map) { M.mat.map.anisotropy = ren.capabilities.getMaxAnisotropy(); M.mat.map.needsUpdate = true; }
  g.computeBoundingSphere();
  return g;
}
const LEG = new THREE.Group(); scene.add(LEG);
{
  const st = canvasTex(128, 256, (x, w, h) => { x.fillStyle = '#2f6fe0'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23f'; for (let i = -4; i < 12; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32 - 40); x.lineTo(w, i * 32 - 22); x.lineTo(0, i * 32 + 18); x.fill(); } }, [2, 2]);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 1, 32), new THREE.MeshStandardMaterial({ map: st, roughness: 0.35, metalness: 0.1 })); pole.castShadow = pole.receiveShadow = true;
  const gold = new THREE.MeshStandardMaterial({ color: '#ffc93a', roughness: 0.28, metalness: 0.55 }), blue = new THREE.MeshStandardMaterial({ color: '#3a6fe8', roughness: 0.35 });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.7, 0.35, 40), gold), base = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.75, 0.55, 48), blue), ring = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.1, 10, 48), gold), cap = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.25, 0.32, 40), gold);
  ring.rotation.x = Math.PI / 2; base.castShadow = base.receiveShadow = cap.castShadow = collar.castShadow = true;
  LEG.add(pole, collar, base, ring, cap); LEG.userData = { pole, collar, base, ring, cap };
  // v6.29: (Adem) ayak karda ve kumda hafif gomulu: ayagin etrafinda duzensiz kar/kum yigini ve kucuk yumusak temas golgesi
  const LEGRG = new THREE.SphereGeometry(1, 10, 7), mound = new THREE.Group(), mm = new THREE.MeshStandardMaterial({ color: '#eef4ff', roughness: 1, emissive: '#9db4d8', emissiveIntensity: 0.1 });
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + Math.sin(i * 7.3) * 0.1, rr = 1.8 + 0.08 * Math.sin(i * 3.1), sz = 0.42 + 0.08 * Math.sin(i * 5.7 + 1);
    const bl = new THREE.Mesh(LEGRG, mm); bl.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); bl.scale.set(sz * 1.5, sz * (0.32 + 0.1 * Math.sin(i * 2.3)), sz * 1.5); bl.receiveShadow = true; mound.add(bl); }
  const shd = canvasTex(64, 64, (x, w, h) => { const gg = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gg.addColorStop(0, 'rgba(30,20,20,.42)'); gg.addColorStop(0.55, 'rgba(30,20,20,.22)'); gg.addColorStop(1, 'rgba(30,20,20,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, h); });
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), new THREE.MeshBasicMaterial({ map: shd, transparent: true, depthWrite: false })); shade.rotation.x = -Math.PI / 2;
  mound.visible = shade.visible = false; LEG.add(mound, shade); Object.assign(LEG.userData, { mound, shade, mm });
}
function legBoy(L, oy) {   // v3.10: asansor platformda direk ust ucu platformla iner/kalkar, alt ucu yerde kalir
  const [pole, collar] = L.children, y0 = -0.75; if (L.userData.bot == null) L.userData.bot = pole.position.y - pole.scale.y / 2;
  const top = y0 - 0.3 + oy, bot = L.userData.bot; collar.position.y = y0 - 0.17 + oy; pole.scale.set(1, Math.max(0.05, top - bot), 1); pole.position.y = (top + bot) / 2;
}
function setLeg(sink, leg) {   // sink: ayagin yere gomulme derinligi (yalniz yerin alti gizlenen karda/kumda)
  sink = sink || 0; const L = leg || LEG; L.userData.bot = null; const [pole, collar, base, ring, cap, mound, shade] = L.children, y0 = -0.75, top = y0 - 0.3, bot = GY + 0.82 - sink;
  collar.position.y = y0 - 0.17; pole.scale.set(1, top - bot, 1); pole.position.y = (top + bot) / 2;
  base.position.y = GY + 0.275 - sink; ring.position.y = GY + 0.42 - sink; cap.position.y = GY + 0.7 - sink;
  if (mound) { mound.visible = sink > 0; mound.position.y = GY + 0.02; shade.visible = sink > 0; shade.position.y = GY + 0.012; }
}
setLeg();

// v3.2: (Adem 11 Kas) sahilde platform ayagi suya gomulu: ayagin etrafinda sig, dalgalanan turkuaz su birikintisi; ayak suyun icine iner,
// dibinde kopuk halkasi, disa dogru yayilan halkalar ve isik parlamalari. Su kenari kuma yumusakca karisir.
const HAVUZ = (() => {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vU; uniform float t;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        float r = length(vU), a = atan(vU.y, vU.x);
        float kenar = 2.55 + 0.22 * sin(a * 3.0 + 1.3) + 0.14 * sin(a * 7.0 + t * 0.6) + 0.1 * n(vU * 1.6 + t * 0.2);
        if (r > kenar) discard;
        float d = kenar - r;
        vec3 derin = vec3(0.04, 0.55, 0.68), sig = vec3(0.35, 0.88, 0.86);
        vec3 col = mix(sig, derin, smoothstep(0.1, 1.6, d));
        float hal = sin(r * 7.0 - t * 2.6) * 0.5 + 0.5; hal = pow(hal, 8.0) * smoothstep(0.6, 1.2, r) * (1.0 - smoothstep(1.8, kenar, r));
        float kost = pow(n(vU * 3.2 + vec2(t * 0.35, -t * 0.27)) * n(vU * 2.1 - vec2(t * 0.22, t * 0.31)), 1.4) * 2.6;
        col += vec3(0.75, 1.0, 1.0) * (hal * 0.35 + kost * 0.28);
        float ic = 1.0 - smoothstep(0.42, 0.78, r + 0.06 * sin(a * 5.0 + t * 3.0));
        float kop = smoothstep(0.0, 0.16, d) * (1.0 - smoothstep(0.16, 0.42, d));
        col = mix(col, vec3(1.0), clamp(ic * 0.85 + kop * 0.8 * (0.6 + 0.4 * n(vec2(a * 3.0, t))), 0.0, 1.0));
        float al = smoothstep(0.0, 0.3, d) * 0.88 + kop * 0.1;
        gl_FragColor = vec4(col, al);
      }` });
  const m = new THREE.Mesh(new THREE.CircleGeometry(2.9, 96), mat); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; m.visible = false;
  m.onBeforeRender = () => { mat.uniforms.t.value = performance.now() / 1000; };
  LEG.add(m); return m;
})();
const SIRK = { mesh: null };
// v5.5: platform direginin dibinde yuvarlak zemin lekesi; v6.1: rengi fona gore (cayirda toprak, karda kar, sahilde kum)
let TOZ = '#d9c3a0';
const DIRT = (() => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 1 }));
  m.rotation.x = -Math.PI / 2; m.position.y = GY + 0.015; scene.add(m); return m;   // v6.29: golge almaz (platform golgesi fonda koyu leke yapiyordu)
})();
// v9.4 (Adem 19 Kas: referanstaki golge oyuna hos duruyor): zeminde yalniz golgeyi gosteren saydam duzlem (platform, ayak ve yapi golgesi fona duser). ?golge=0 kapali
// v11.9 (Adem: kalite, kumdaki golge): gri, sert kenarli golge yerine sicak renkli, yumusak kenarli golge. Golge haritasi 5-13 noktadan (piksele gore dondurulen
// Vogel diski) okunur; tek dokuda PCFSoft kadar is yapar. Varsayilan, eski ?kal3=0. Ayar: ?gyum= yumusaklik (harita birimi), ?gkoyu=
function golgeYumusak(m) {
  const R = +(Q.get('gyum') || 0.021);
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `
      float yumGolge() {
        #if NUM_DIR_LIGHT_SHADOWS > 0
        vec4 sc = vDirectionalShadowCoord[ 0 ]; sc.xyz /= sc.w; sc.z += directionalLightShadows[ 0 ].shadowBias;
        if (sc.x < 0.0 || sc.x > 1.0 || sc.y < 0.0 || sc.y > 1.0 || sc.z > 1.0) return 1.0;
        float d = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), t = 0.0;
        t = texture2DCompare(directionalShadowMap[ 0 ], sc.xy, sc.z);
        for (int i = 0; i < 4; i++) { float a = float(i) * 1.5707963 + d; t += texture2DCompare(directionalShadowMap[ 0 ], sc.xy + vec2(cos(a), sin(a)) * ${(R * 0.95).toFixed(4)}, sc.z); }
        if (t > 4.99) return 1.0; if (t < 0.01) return 0.0;   // acik ya da tam golgeli kum: 5 okuma yeter
        for (int i = 0; i < 8; i++) { float r = 0.25 + 0.65 * fract(float(i) * 0.618), a = float(i) * 0.7853982 + d * 1.7; t += texture2DCompare(directionalShadowMap[ 0 ], sc.xy + vec2(cos(a), sin(a)) * r * ${R.toFixed(4)}, sc.z); }
        float k = smoothstep(0.0, 0.06, min(min(sc.x, 1.0 - sc.x), min(sc.y, 1.0 - sc.y))); return mix(1.0, t / 13.0, k);
        #else
        return 1.0;
        #endif
      }
      void main() {`).replace('getShadowMask()', 'yumGolge()');
  };
  return m;
}
const GOLGEZ = Q.get('golge') === '0' ? null : (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), KAL3 ? golgeYumusak(new THREE.ShadowMaterial({ color: '#7a3d0c', opacity: +(Q.get('gkoyu') || 0.42), depthWrite: false })) : new THREE.ShadowMaterial({ color: '#2a1840', opacity: 0.3, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = GY + 0.02; m.receiveShadow = true; m.renderOrder = 1; scene.add(m); return m; })();
const DIRTT = {};
// v4.0: her ayagin dibine kendi toprak lekesi (DIRT ile ayni malzeme, fona gore rengi degisir); LEG.clone() ile kopyalara da gecer
{ const lk = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), DIRT.material); lk.rotation.x = -Math.PI / 2; lk.position.y = GY + 0.016; lk.scale.set(5.6, 4.6, 1); lk.visible = false; lk.userData.leke = 1; LEG.add(lk); }
function setDirt(fo) {
  TOZ = fo.toz;
  DIRT.material.map = DIRTT[fo.f] || (DIRTT[fo.f] = canvasTex(256, 256, (x, w, h) => {
    const [a, b, c] = fo.dirt, gg = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gg.addColorStop(0, 'rgba(' + a + ',1)'); gg.addColorStop(0.72, 'rgba(' + b + ',0.95)'); gg.addColorStop(0.86, 'rgba(' + c + ',0.55)'); gg.addColorStop(1, 'rgba(' + c + ',0)');
    x.fillStyle = gg; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const an = Math.random() * 6.283, r = Math.random() * w * 0.36; x.fillStyle = Math.random() < 0.5 ? 'rgba(90,60,30,.12)' : 'rgba(255,255,255,.18)'; x.beginPath(); x.ellipse(w / 2 + Math.cos(an) * r, h / 2 + Math.sin(an) * r, 2 + Math.random() * 9, 1 + Math.random() * 4, Math.random() * 3, 0, 6.283); x.fill(); }
  }));
  DIRT.material.needsUpdate = true;
}
function setSirk(rx, rz, pn) {
  if (SIRK.mesh) { scene.remove(SIRK.mesh); SIRK.mesh.geometry.dispose(); SIRK.mesh = null; }
  if (KAIDE) { const k = KAIDE.tabla(rx, rz); SIRK.mesh = new THREE.Mesh(k.geo, k.mat); SIRK.mesh.castShadow = SIRK.mesh.receiveShadow = true; scene.add(SIRK.mesh); return; }
  pn = MOD[pn] ? pn : 'platform_sirk'; const geo = fitPlatRect(pn, rx, rz); if (!geo) return;
  SIRK.mesh = new THREE.Mesh(geo, MOD[pn].mat); SIRK.mesh.castShadow = SIRK.mesh.receiveShadow = true; scene.add(SIRK.mesh);
}
const PLM = {};
function platModel(t) {
  if (PLM[t] !== undefined) return PLM[t];
  const n = 'platform_' + t; if (!MOD[n]) return (PLM[t] = null);
  const big = new THREE.Mesh(fitPlat(n, R0, -PT), MOD[n].mat), ped = new THREE.Mesh(fitPlat(n, 1.55, GY - POFI.y), MOD[n].mat);
  big.receiveShadow = ped.receiveShadow = true; big.castShadow = true; big.visible = ped.visible = false; stage.add(big); pedG.add(ped);
  return (PLM[t] = { big, ped });
}
function setPlat(t) {
  const kare = KARE(t); for (const k in HQ) HQ[k].visible = kare;
  if (SIRK.mesh) SIRK.mesh.visible = t === 'sirk'; LEG.visible = t === 'sirk'; PL.sh.visible = !(t === 'sirk' && !K);   // v6.29: (Adem) platformun altindaki genis koyu leke fonda tuhaf duruyordu
  if (kare || t === 'sirk') { for (const k in PLM) if (PLM[k]) PLM[k].big.visible = PLM[k].ped.visible = false; for (const o of [PL.top, PL.ring, PL.ring2, PL.ped, PL.pr, PL.base, PL.foot]) o.visible = false; return; }
  PL.base.visible = PL.foot.visible = true;
  const m = platMats(t), pm = platModel(t);
  for (const k in PLM) if (PLM[k]) PLM[k].big.visible = PLM[k].ped.visible = k === t;
  for (const o of [PL.top, PL.ring, PL.ring2, PL.ped, PL.pr]) o.visible = !pm;
  PL.top.material = [m.side, m.top, m.alt]; PL.base.material = PL.foot.material = [m.side, m.top, m.alt]; PL.ring.material = PL.ring2.material = PL.pr.material = m.halka;
  PL.ped.material = [m.side, m.top, m.alt];
  if (POFI.y - GY < 0.2) { PL.ped.visible = PL.pr.visible = false; if (pm) pm.ped.visible = false; }
}
setPlat('ahsap');
// renkli kup modeli: gri metal doku kupun rengiyle carpilir, hafif kendi isigi
const KMOD = {};
let KGRAY = null;
function kupGray() {
  if (KGRAY) return KGRAY;
  const src = MOD.kup.mat.map; if (!src || !src.image) return (KGRAY = src);
  const im = src.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
  let sum = 0; for (let i = 0; i < a.length; i += 4) sum += 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2];
  const mean = sum / (a.length / 4) || 1;
  for (let i = 0; i < a.length; i += 4) { const L = 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2], v = Math.max(0, Math.min(255, 215 + (L - mean) * 1.5)); a[i] = a[i + 1] = a[i + 2] = v; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = src.flipY; t.anisotropy = 4;
  return (KGRAY = t);
}
function kupModelMat(col) {
  if (KMOD[col]) return KMOD[col];
  // v5.5: metal kup modeli (koyu gri doku) bolum rengine boyanir: dokunun acik gri hali detay olarak kalir, rengi bolum verir
  const m = MOD.kup.mat.clone(); m.map = kupGray(); m.color = new THREE.Color(col).multiplyScalar(1.05);
  m.emissive = new THREE.Color(col); m.emissiveIntensity = 0.16; m.metalness = 0.15; m.roughness = 0.42;
  return (KMOD[col] = m);
}

// ---------------- kup gorunusu ----------------
// Adem'in metal-disli kup yuzu (kup_yuz.webp); metal kupun rengine boyanir, ortadaki cekirdek parlar
function roundBox(w, h, d, r, seg) {
  const g0 = new THREE.BoxGeometry(w, h, d, seg, seg, seg), p = g0.attributes.position, nr = g0.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r, cl = (x, a) => Math.max(-a, Math.min(a, x));
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); c.set(cl(v.x, hw), cl(v.y, hh), cl(v.z, hd)); v.sub(c);
    const L = v.length(); if (L > 1e-6) v.multiplyScalar(1 / L); else v.fromBufferAttribute(nr, i); nr.setXYZ(i, v.x, v.y, v.z);
    p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
  }
  return g0;
}
const CUBEGEO = roundBox(S, S, S, S * 0.09, 5);
const CORE = { x: 0.4961, y: 0.5181, r: 0.2079 };
const FACE = new Image(); const KMAT = {};
const GLOWMASK = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const gr = x.createRadialGradient(CORE.x * w, CORE.y * h, 0, CORE.x * w, CORE.y * h, CORE.r * w * 1.02); gr.addColorStop(0, '#fff'); gr.addColorStop(0.75, '#c8c8c8'); gr.addColorStop(1, '#000'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
function kupMat(col) {
  if (KMAT[col]) return KMAT[col];
  const ok = FACE.complete && FACE.naturalWidth > 0;
  const t = canvasTex(256, 256, (x, w, h) => {
    if (ok) x.drawImage(FACE, 0, 0, w, h); else { x.fillStyle = '#8a8478'; x.fillRect(0, 0, w, h); }
    // metal once aydinlatilir, sonra rengine boyanir: sari/turuncu camurlasmasin, golge ve vida dokusu kalsin
    x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.35; x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.restore();
    x.save(); x.globalCompositeOperation = 'color'; x.globalAlpha = 1; x.fillStyle = col; x.fillRect(0, 0, w, h); x.restore();
    x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.55; x.fillStyle = col; x.fillRect(0, 0, w, h); x.restore();
    x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.18; x.fillStyle = col; x.fillRect(0, 0, w, h); x.restore();
    const cx = CORE.x * w, cy = CORE.y * h, Rr = CORE.r * w, c = new THREE.Color(col), hi = '#' + c.clone().lerp(new THREE.Color('#ffffff'), 0.55).getHexString();
    const gr = x.createRadialGradient(cx - Rr * 0.25, cy - Rr * 0.3, Rr * 0.05, cx, cy, Rr * 0.98); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.2, hi); gr.addColorStop(0.75, col); gr.addColorStop(1, '#' + c.clone().multiplyScalar(0.45).getHexString());
    x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, Rr * 0.98, 0, 6.283); x.fill();
    x.lineWidth = w * 0.014; x.strokeStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(cx, cy, Rr * 0.8, 3.6, 5.2); x.stroke();
  });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.38, metalness: 0.05, emissive: col, emissiveMap: GLOWMASK, emissiveIntensity: 0.75 });
  KMAT[col] = m; return m;
}
const faceReady = new Promise((res) => { FACE.onload = FACE.onerror = res; FACE.src = 'kup_yuz.webp?v=1'; });

// ---------------- ozel malzemeler ----------------
// Gemini ile uretilen dokular (doku/*.webp). Her malzemenin agirligi, kayganligi, sekmesi ve ozel isi farkli:
// cam belli hizda carpinca kirilir; fici/bomba patlar ve cevresini iter (yakindaki ficiyi de patlatir);
// hediye dusunce +2 top, altin hazine, yildiz bolum sonunda +1 yildiz verir.
const TL = new THREE.TextureLoader(), TX = {};
const texReady = Promise.all(['fici_yan', 'fici_kapak', 'sandik', 'cam', 'buz', 'altin', 'celik', 'tugla', 'jole', 'hediye', 'bomba', 'yildiz', 'recel_etiket'].map((n) => new Promise((res) => {
  TX[n] = TL.load('doku/' + n + '.webp?v=1', res, undefined, res); TX[n].colorSpace = THREE.SRGBColorSpace; TX[n].anisotropy = 4; })));
TX.fici_yan.wrapS = THREE.RepeatWrapping; TX.fici_yan.repeat.set(2, 1);
const KIND = {
  sandik: { mass: 0.6, f: 0.6, r: 0.15 },
  metal: { mass: 1.3, f: 0.62, r: 0.12 }, ahsap: { mass: 0.8, f: 0.62, r: 0.15 }, kirmizi: { mass: 1, f: 0.62, r: 0.15 },
  tas: { mass: 1.1, f: 0.7, r: 0.08 }, ahsapmetal: { mass: 1.1, f: 0.65, r: 0.12 }, piramitTas: { mass: 0.8, f: 0.7, r: 0.08 }, kabak: { mass: 0.7, f: 0.55, r: 0.2 },   // v6.2   // v6.1: Adem'in kup modelleri, orijinal renkleri
  tugla: { mass: 1.4, f: 0.75, r: 0.1 },   // v6.11: (Adem) karli koyde kaya kupler gecilmiyordu
  celik: { mass: 2.6, f: 0.7, r: 0.05 },
  kola: { mass: 0.45, f: 0.5, r: 0.25 },
  buz: { mass: 1, f: 0.12, r: 0.1, kir: 7 },
  jole: { mass: 0.8, f: 0.6, r: 0.95, kir: 9 },
  cam: { mass: 0.9, f: 0.5, r: 0.1, kir: 5 },                  // bu hizla carpinca kirilir
  fici: { mass: 0.8, f: 0.6, r: 0.15, boom: 2.3, guc: 15 },   // v6.3: testte tek patlama 63 blogun 44'unu yikiyordu   // patlama yaricapi (kup cinsinden) ve itis hizi
  bomba: { mass: 1.2, f: 0.6, r: 0.1, boom: 3.2, guc: 22 },
  altin: { mass: 1.6, f: 0.6, r: 0.1 },
  hediye: { mass: 0.7, f: 0.6, r: 0.15 },
  yildiz: { mass: 0.9, f: 0.6, r: 0.15 },
  buz2: { mass: 1, f: 0.12, r: 0.1, kir: 7 }, ahsap2: { mass: 0.8, f: 0.62, r: 0.15 },   // v6.16: Adem'in yeni modelleri
  buzDikey: { mass: 1.3, f: 0.15, r: 0.1, kir: 7 }, alevUzun: { mass: 2, f: 0.7, r: 0.08 }, morDikey: { mass: 1.4, f: 0.62, r: 0.1 },
  recel: { mass: 1.3, f: 0.55, r: 0.08, kir: 7, esya: 1 }   // devrilince kirilmaz, ustune kup duserse ya da yere dusunce kirilir
};
const KM = {};
function kindMat(k) {
  if (KM[k]) return KM[k];
  const t = TX[k === 'fici' ? 'fici_yan' : k]; let m;
  if (k === 'cam') m = new THREE.MeshPhysicalMaterial({ map: t, transparent: true, opacity: 0.6, roughness: 0.05, clearcoat: 1, depthWrite: false });
  else if (k === 'buz') m = new THREE.MeshPhysicalMaterial({ map: t, transparent: true, opacity: 0.9, roughness: 0.1, clearcoat: 1 });
  else if (k === 'jole') m = new THREE.MeshPhysicalMaterial({ map: t, transparent: true, opacity: 0.88, roughness: 0.15, clearcoat: 1, emissive: '#ff5aa0', emissiveIntensity: 0.18 });
  else if (k === 'altin') m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.25, metalness: 0.5 });
  else if (k === 'bomba') m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, metalness: 0.3, emissive: '#ff2020', emissiveMap: t, emissiveIntensity: 0.4 });
  else if (k === 'yildiz') m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.3, emissive: '#ffcc33', emissiveMap: t, emissiveIntensity: 0.35 });
  else m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: k === 'celik' ? 0.35 : 0 });
  if (k === 'fici') { const top = new THREE.MeshStandardMaterial({ map: TX.fici_kapak, roughness: 0.6 }); m = [m, top, top]; }
  return (KM[k] = m);
}
const FR = S * 0.46, FICIGEO = new THREE.CylinderGeometry(FR, FR, S, 32);

// ---------------- mutfak esyalari: recel kavanozu ----------------
// Tripo yerine burada torna (Lathe) ile kurulur: cam gercekten seffaf, icindeki recel gorunur, kirilinca parcalara ayrilir.
// Kavanoz fici gibi bir izgara hucresine oturan silindirdir (FICISHAPE): devrilir, yuvarlanir; sert carpinca kirilir,
// cam kiriklari ve bez kapak savrulur, recel topaklari sicrar, dustugu yerde yapiskan leke kalir (ustundeki kupler kaymaz).
const JR = FR * 0.97, JB = -S / 2, JT = S / 2 - 0.15;   // govde yaricapi, taban, cam agzi (ustunde bez kapak)
const JS = JT - 0.2, JN = JR * 0.84, JMID = (JB + JS) / 2;  // omuz yuksekligi, boyun yaricapi, kirilma cizgisi
// cam ve recel icin yumusak bir mutfak yansimasi (pencere isiklari); sadece bu malzemeler kullanir
const ENV = (() => {
  const t = canvasTex(512, 256, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#ffeedd'); gr.addColorStop(0.55, '#d9b8a0'); gr.addColorStop(1, '#6a5048');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    const blob = (cx, cy, rx, ry, a) => { x.save(); x.translate(cx, cy); x.scale(1, ry / rx); const g2 = x.createRadialGradient(0, 0, 0, 0, 0, rx); g2.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g2.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g2; x.beginPath(); x.arc(0, 0, rx, 0, 6.283); x.fill(); x.restore(); };
    blob(150, 70, 70, 50, 1); blob(380, 80, 50, 40, 0.7); blob(260, 40, 120, 30, 0.5);
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(ren), e = pm.fromEquirectangular(t).texture; pm.dispose(); return e;
})();
// v6.4: Adem'in modelleri icin renksiz ortam isigi (stüdyo gibi: ustte beyaz, altta gri). Modelin rengini degistirmez, koyulugunu acar.
const NENV = (() => {
  const t = canvasTex(512, 256, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#d8d8d8'); gr.addColorStop(1, '#7a7a7a');
    x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(w * 0.15, h * 0.12, w * 0.18, h * 0.2); x.fillRect(w * 0.62, h * 0.1, w * 0.2, h * 0.16);
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(ren), e = pm.fromEquirectangular(t).texture; pm.dispose(); return e;
})();
// v9.7 (Adem: 'referanstaki gibi islak, seker gibi parlak'): cilali bloklar icin STUDYO yansimasi. Koyu-orta zemin + keskin beyaz isik panolari:
// vernik (clearcoat) yuzeyde net beyaz parlama seritleri olur, aradaki koyu yansima rengi soldurmaz. Kapatma: ?parla=0
const PARLA = Q.get('parla') !== '0';
const SENV = !PARLA ? ENV : (() => {
  const t = canvasTex(1024, 512, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f4f6fb'); gr.addColorStop(0.4, '#c9cedb'); gr.addColorStop(0.5, '#8c8898'); gr.addColorStop(1, '#3a3346');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    const pano = (u0, v0, u1, v1, a) => { const X = u0 * w, Y = v0 * h, W = (u1 - u0) * w, H = (v1 - v0) * h, g = x.createLinearGradient(X, 0, X + W, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.12, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.88, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(X, Y, W, H); };
    pano(0.6, 0.08, 0.9, 0.3, 1);      // kameranin arkasinda ustte buyuk softbox (on yuzlerin ust kenari)
    pano(0.66, 0.34, 0.69, 0.62, 0.95); pano(0.82, 0.34, 0.845, 0.62, 0.8);   // dikey seritler (kavanoz / silindir uzun parlama)
    pano(0.1, 0.1, 0.35, 0.26, 0.7);   // arkada tepe isigi (ust yuzler)
    pano(0.0, 0.0, 1.0, 0.04, 0.9);    // zenit
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(ren), e = pm.fromEquirectangular(t).texture; pm.dispose(); return e;
})();

// v3.1: (Adem 10 Kas 2026) kodla cizilen 3B sekiller (sekil.js): parlak oyuncak kup, tas kiris, mermer tambur, buz, ahsap dikme, kavanoz, raf.
// KIND'e eklenir (sek: 1); olculeri kup kenari cinsinden SEK.TUR'da, govde ve malzemesi ilk kullanimda SEK.al(ad) ile kurulur.
// v9.8: kavanoz / silindir icin KARANLIK studyo: her yer siyah, yalniz genis isik kutulari. Siyah kisim hicbir sey eklemez (renk solmaz),
// isik kutusu silindir uzerinde referanstaki gibi genis, net parlama bandi olur. Kapatma: ?bant=0
const YAYVAN = Q.get('yayvan') !== '0';
const JENV = !PARLA || Q.get('bant') === '0' ? null : (() => {
  const t = canvasTex(1024, 512, (x, w, h) => {
    x.fillStyle = '#000000'; x.fillRect(0, 0, w, h);
    const kutu = (u0, v0, u1, v1, a) => { const X = u0 * w, Y = v0 * h, W = (u1 - u0) * w, H = (v1 - v0) * h; x.fillStyle = 'rgba(255,255,255,' + a + ')'; x.fillRect(X, Y, W, H); };
    if (YAYVAN) {   // v10.0 (Adem: 'isik yayvan referansta'): genis, yumusak kenarli isik kutulari
      const yk = (u0, v0, u1, v1, a) => { const X = u0 * w, W = (u1 - u0) * w, g = x.createLinearGradient(X, 0, X + W, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.3, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.7, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(X, v0 * h, W, (v1 - v0) * h); };
      yk(0.72, 0.12, 0.9, 0.82, 0.85); yk(0.5, 0.02, 1.0, 0.2, 0.7); yk(0.62, 0.25, 0.7, 0.7, 0.3);
    } else {
    kutu(0.775, 0.18, 0.835, 0.78, 1);    // kameranin sol arkasinda dikey isik kutusu (dik kavanozda uzun parlama)
    kutu(0.6, 0.06, 0.95, 0.16, 0.85);    // ust onde yatay isik kutusu (yatik kavanozda boyuna parlama, ust kenarlar)
    kutu(0.69, 0.3, 0.705, 0.7, 0.45);    // sagda ince ikinci serit
    }
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(ren), e = pm.fromEquirectangular(t).texture; pm.dispose(); return e;
})();
// v10.31 (Adem: 'siseler referans kalitesinde'): kavanozlara ozel studyo: siyah ortam + kameranin sol onunde genis, yumusak kenarli dikey isik
// kutusu (govdede soldan ~%30'da genis beyaz parlama) + ust onde yatay kutu (kapak ve omuz parlar) + sagda ince kenar isigi. Ayar: ?ku=, ?kg=, ?kG=
const KENV = !PARLA || Q.get('sise') === 'eski' ? null : (() => {
  const u0 = +(Q.get('ku') || 0.91), gw = +(Q.get('kg') || 0.15), G = +(Q.get('kG') || 1);
  const t = canvasTex(1024, 512, (x, w, h) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    const yk = (uc, wd, v0, v1, a) => { const X = (uc - wd / 2) * w, W = wd * w, g = x.createLinearGradient(X, 0, X + W, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.25, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.75, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(X, v0 * h, W, (v1 - v0) * h); };
    yk(u0, gw, 0.2, 0.8, Math.min(1, G));        // ana dikey isik kutusu
    yk(0.75, 0.5, 0.0, 0.16, 0.6);               // ust onde genis yatay kutu
    yk(u0 - 0.17, 0.02, 0.3, 0.7, 0.45);         // karsi kenarda ince kenar isigi
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(ren), e = pm.fromEquirectangular(t).texture; pm.dispose(); return e;
})();
// v10.41 (Adem 21 Kas): sahne geneline studyo yansimasi (PMREMGenerator ile uretilen SENV: ustte softbox, dikey isik seritleri, zenit).
// Kendi envMap'i olan bloklar zaten bunu kullaniyordu; simdi envMap'i olmayan platform, top arabasi, zemin gibi nesneler de yansitir. Eski: ?parlak2=0
if (Q.get('parlak2') !== '0' && !scene.environment) scene.environment = SENV;
const B3K = blok3bKur({ THREE, ENV, SENV, JENV, KENV, GLTFLoader, mergeGeometries }), b3Ready = B3K.yukle();   // v6.1
const SEK = sekilKur({ THREE, S, canvasTex, ENV, b3: B3K });
if (C3 && AILE.oy) AILE.oy[0] = 'Oyuncak Küp';   // v12.70 (?cila3=1): pati yalniz ozel/hedef bloklarda
// v6.11 (Adem 17 Kas: 'Bagla'): parlak sekil kutuphanesi (gorsel/sekiller.js) bolumlerdeki bloklara baglandi. Yalniz GORUNUM degisir:
// turun adi, olcusu, fizik govdesi, kirilmasi ve sesi ayni kalir (kavanoz eski sisenin, kutuk eski ficinin yerinde). Eski gorunum: ?parlak=0
const GRI = {}, GRIK = ['ksTas', 'ksFici', 'ksFiciK', 'ksSiseM', 'ksSiseY', 'ksSiseB'];
if (Q.get('parlak') !== '0') {
  try {
    const PK = sekilKutuphanesi({ THREE, env: hdrOrtam(ren), mergeGeometries, dusuk: true });   // dusuk: buzda saydamlik gecisi yok (telefon)
    const ESLE = { oyK: ['plaka-kare', 'kirmizi'], oyY: ['plaka-kare', 'yesil'], oyM: ['plaka-kare', 'mavi'], oyS: ['plaka-kare', 'sari'], oyP: ['plaka-kare', 'mor'], oyT: ['plaka-kare', 'turuncu'],
      oyA: ['foxi'], ksTas: ['tas'], ksBuz: ['buz'], ksBuz3: ['buz-3'], ksFici: ['kutuk'], ksFiciK: ['kutuk'],
      ksSiseM: ['kavanoz-kisa', 'mor'], ksSiseY: ['kavanoz-kisa', 'yesil'], ksSiseB: ['kavanoz-kisa', 'mavi'] };
    const PARCA = { kirmizi: '#d4142f', yesil: '#12a83c', mavi: '#1270e0', sari: '#f0b000', mor: '#7426d9', turuncu: '#ef6400' };
    // v8.3: resim bolumlerinde (?pilot=31..36) tas, fici ve sise Adem'in cizimindeki gibi gri tas / fici / sise (oyunun Blender modelleri, blok3b.js) kalir
    const RESIMQ = PILOTQ && +Q.get('pilot') >= 31 && +Q.get('pilot') <= 999;
    if (RESIMQ) for (const k of ['ksTas', 'ksFici', 'ksFiciK', 'ksSiseM', 'ksSiseY', 'ksSiseB']) delete ESLE[k];
    if (Q.get('b2') !== '0' && Q.get('parla') !== '0') for (const k of ['ksTas', 'ksBuz', 'ksBuz3', 'ksFici', 'ksFiciK']) delete ESLE[k];   // v9.9: tas ve buz yeni yastik tarzli Blender modeli (blok3b.js)
    if (Q.get('b35') === '1') for (const k of ['oyK', 'oyY', 'oyM', 'oyS', 'oyP', 'oyT']) delete ESLE[k];   // v10.35: patili kupler rakip tarzi altin cerceveli Blender modeli (blok3b.js kup3), eski: ?b35=0
    if (Q.get('yeni') !== '0' && Q.get('b3') !== '0') for (const k of Object.keys(ESLE)) if (k !== 'oyA' || TOP3) delete ESLE[k];   // v11 (seker.js): boyali set, eski ?yeni=0
    for (const k in ESLE) {
      const t = SEK.TUR[k]; if (!t) continue; const [ad, renk] = ESLE[k], eski = t.yap;
      if (GRIK.includes(k)) { SEK.TUR[k + 'G'] = Object.assign({}, t, { yap: eski }); GRI[k] = k + 'G'; }   // v9.0: ana oyundaki sekil bolumleri icin eski (gri tas, fici, sise) gorunumlu es tur
      t.yap = () => {
        try {
          const geo = PK.geometri(ad).clone(); geo.computeBoundingBox(); const b = geo.boundingBox, hb = b.max.y - b.min.y;
          const ky = Math.abs(hb - t.h) > 0.3 && ad !== 'foxi' ? t.h / hb : 1;   // boyu farkli olan (kutuk) turun boyuna oturur
          geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); geo.scale(S, S * ky, S); geo.translate(0, -t.h * S / 2, 0);   // taban fizik kutusunun tabanina
          geo.computeBoundingBox(); geo.computeBoundingSphere();
          const pr = PARCA[renk] || (ad === 'tas' ? '#2a3a8c' : ad.startsWith('buz') ? '#8fd8ff' : ad === 'kutuk' ? '#ffb347' : '#ff8a1c');
          const mat = PK.malzemeler(ad, renk || 'turuncu');
          for (const m of mat) if (!m.userData.oyun) { m.userData.oyun = 1; m.envMapIntensity *= 0.45; if (m.clearcoat) m.clearcoat *= 0.7; }   // oyunun gunes+yarikure isigi zaten guclu: renk soluklasmasin
          return { geo, mat, golgeKutu: 1, parca: new THREE.MeshStandardMaterial({ color: pr, roughness: 0.4 }) };
        } catch (e) { return eski(); }
      };
    }
  } catch (e) { /* kutuphane kurulamazsa bloklar eski gorunumde kalir */ }
}
// v9.2 (19 Kas 2026, Adem: 'bizim eksik olan sey parlak cilali sekiller'): sekil bolumlerinde blok turlerinin CILALI esi (k + 'C'):
// ayni geometri ve doku, ustune vernik katmani (clearcoat) ve guclu yansima. Normal bolumler degismez. Kapatma: ?cila=0
const CILA_T = {};
function cilaMat(m) {
  if (Array.isArray(m)) return m.map(cilaMat);
  if (!m || !m.isMeshStandardMaterial || (m.userData && m.userData.yeni)) return m;
  let p;
  if (m.isMeshPhysicalMaterial) p = m.clone();
  else { p = new THREE.MeshPhysicalMaterial(); THREE.MeshStandardMaterial.prototype.copy.call(p, m); p.defines = { STANDARD: '', PHYSICAL: '' }; }
  p.clearcoat = 1; p.clearcoatRoughness = 0.07; p.roughness = Math.min(0.3, (m.roughness == null ? 0.5 : m.roughness) * 0.6);
  p.envMapIntensity = Math.max(0.9, (m.envMapIntensity || 0.4) * 1.8); if (PARLA) { p.envMap = SENV; p.clearcoatRoughness = 0.04; } p.needsUpdate = true; return p;
}
if (Q.get('cila') !== '0') for (const k of Object.keys(SEK.TUR)) {
  if (!/^(ks|oy)/.test(k)) continue; const t = SEK.TUR[k];
  SEK.TUR[k + 'C'] = Object.assign({}, t, { yap: () => { const y = t.yap(); return Object.assign({}, y, { mat: cilaMat(y.mat) }); } }); CILA_T[k] = k + 'C';
}
const ORNEK = ornekKur({ THREE, scene, S, kontur: CILA ? 0 : 0.04, rim: CILA ? 0.1 : 0.28 });   // v5.3: cila setinde siyah kontur yok, kenar parlamasi hafif
let PATI = null; const patiReady = (CILA ? Promise.resolve(null) : patiYukle({ THREE, S, ENV, GLTFLoader })).then((p) => { PATI = p; if (p) SEK.patiAyar(p); });
// v4.4: (Adem 13 Kas) kaide platform (turkuaz-bakir) ve yeni top; ?kaide=0 eski Tripo platformu ve eski top
const KAIDE = Q.get('kaide') === '0' ? null : kaideKur({ THREE, canvasTex, ENV }); if (KAIDE) KAIDE.ayakBoya(LEG);
for (const k in SEK.TUR) { const t = SEK.TUR[k]; KIND[k] = { mass: t.mass, f: t.f, r: t.r, sek: 1 }; if (t.carp) KIND[k].kir = t.carp; if (t.boom) { KIND[k].boom = t.boom; KIND[k].guc = t.guc; } }
const SEKSH = {};
// v6.13 (Adem 18 Kas, 168 blokta agirlik): kavanoz carpismasi kutu, diger silindirler 8 kenarli (eskiden 16 kenar = 32 kose, fizigi yariya yakin yavaslatiyordu)
function sekShape(k) { if (SEKSH[k]) return SEKSH[k]; const s = SEK.al(k); return (SEKSH[k] = s.sil && /^ksSise/.test(k) ? new CANNON.Box(new CANNON.Vec3(s.r * 0.94, s.h / 2, s.r * 0.94)) : s.sil ? new CANNON.Cylinder(s.r, s.r, s.h, 8) : new CANNON.Box(new CANNON.Vec3(s.w / 2, s.h / 2, s.d / 2))); }
// v11.3 (Adem: 'koprunun altindan top gecmiyor'): kemer tek dolu kutuydu (gorunuste delik var, fizikte yok). Simdi iki ayak + ust kiris + iki kose.
// Olcu: seker_set.py kemer (aciklik yaricapi 0.66 kup, yay merkezi tabandan 0.62 kup). Eski: ?kemer=0
const KEMERDELIK = Q.get('kemer') !== '0';
function kemerSekil(b) {
  const s = SEK.al('ksKemer'), R0 = 0.66 * S, ym = -s.h / 2 + 0.62 * S, hz = s.d / 2, ky = (s.h / 2 - (ym + R0)) / 2, ax = (s.w / 2 - R0) / 2, K = (hx, hy, x, y, a) => { const q = new CANNON.Quaternion(); q.setFromAxisAngle(new CANNON.Vec3(0, 0, 1), a || 0); b.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)), new CANNON.Vec3(x, y, 0), q); };
  for (const sg of [-1, 1]) { K(ax, s.h / 2, sg * (R0 + ax), 0); const t = 0.16 * S, c = Math.SQRT1_2 * (R0 + t); K(0.26 * S, t, sg * c, ym + c, -sg * Math.PI / 4); }
  K(R0, ky, 0, s.h / 2 - ky);
}
// parcanin yarim genisligi, yuksekligi, yarim derinligi (kup kenari cinsinden): platform ve kamera yapiya gore ayarlanir
function olcu(col) { const t = SEK.TUR[col]; return t ? [t.w / 2, t.h, t.d / 2] : [0.5, KEEP[col] === 'tall' ? 2 : 1, 0.5]; }

// ---------------- v6.1 cam sekiller (Adem'in 2. sayfasi): kodla, parlak yari saydam cam + beyaz kenar cizgisi ----------------
// 'yig': ust uste konabilen (tam hucre), 'tepe': sadece sutunun tepesine konur. Her biri kirilir: topla vurulunca, sert carpinca, yere dusunce.
const GS = S * 0.98;
function glassGeo(n) {
  const s = GS, h = s / 2; let g, hh = s;   // hh: sekil yuksekligi
  const box = (w, y, d, r) => roundBox(w, y, d, r || s * 0.07, 3);
  const at = (geo, x, y, z) => { geo.translate(x, y, z); return geo; };
  switch (n) {
    case 'kup': g = box(s, s, s); break;
    case 'silindir': g = new THREE.CylinderGeometry(s * 0.42, s * 0.42, s, 36); break;
    case 'altigen': g = new THREE.CylinderGeometry(s * 0.49, s * 0.49, s, 6); break;
    case 'prizma': g = new THREE.CylinderGeometry(s * 0.56, s * 0.56, s, 3); break;
    case 'kare': g = box(s * 0.62, s, s * 0.62); break;
    case 'yivli': { g = new THREE.CylinderGeometry(s * 0.4, s * 0.4, s, 64, 1); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 1e-4) continue; const a = Math.atan2(z, x), k = 1 - 0.07 * Math.max(0, Math.cos(a * 12)); p.setX(i, x * k); p.setZ(i, z * k); }
      g.computeVertexNormals(); break; }
    case 'L': g = mergeGeometries([at(box(s * 0.4, s, s * 0.9), -s * 0.3, 0, 0), at(box(s, s * 0.36, s * 0.9), 0, -s * 0.32, 0)]); break;
    case 'kemer': { const sh = new THREE.Shape(), R = s * 0.5, r = s * 0.27; sh.moveTo(-R, 0); sh.absarc(0, 0, R, Math.PI, 0, true); sh.lineTo(r, 0); sh.absarc(0, 0, r, 0, Math.PI, false); sh.lineTo(-R, 0);
      g = new THREE.ExtrudeGeometry(sh, { depth: s * 0.7, bevelEnabled: true, bevelSize: s * 0.03, bevelThickness: s * 0.03, bevelSegments: 2, curveSegments: 24 });
      g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.max.x + b.min.x) / 2, -(b.max.y + b.min.y) / 2, -(b.max.z + b.min.z) / 2); g.scale(1, s / (b.max.y - b.min.y), 1); break; }
    case 'buz': g = box(s, s, s, s * 0.12); break;
    // tepe sekilleri
    case 'kure': g = new THREE.SphereGeometry(s * 0.46, 32, 20); hh = s * 0.92; break;
    case 'kapsul': g = new THREE.CapsuleGeometry(s * 0.3, s * 0.38, 8, 24); hh = s * 0.98; break;
    case 'piramit': g = new THREE.ConeGeometry(s * 0.6, s * 0.85, 4); g.rotateY(Math.PI / 4); hh = s * 0.85; break;
    case 'koni': g = new THREE.ConeGeometry(s * 0.46, s * 0.9, 36); hh = s * 0.9; break;
    case 'kubbe': g = new THREE.SphereGeometry(s * 0.48, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.translate(0, -s * 0.24, 0); hh = s * 0.48; break;
    case 'kristal': g = new THREE.LatheGeometry([new THREE.Vector2(0.001, -h), new THREE.Vector2(s * 0.27, -h), new THREE.Vector2(s * 0.22, s * 0.18), new THREE.Vector2(0.001, h)], 6); break;
    case 'kama': { const sh = new THREE.Shape(); sh.moveTo(-h, -s * 0.33); sh.lineTo(h, -s * 0.33); sh.lineTo(-h, s * 0.33); sh.lineTo(-h, -s * 0.33);
      g = new THREE.ExtrudeGeometry(sh, { depth: s * 0.8, bevelEnabled: false }); g.translate(0, 0, -s * 0.4); hh = s * 0.66; break; }
    case 'cubuk': g = box(s, s * 0.42, s * 0.5); hh = s * 0.42; break;
    case 'ince': g = box(s, s * 0.24, s * 0.24); hh = s * 0.24; break;
    case 'mazgal': g = mergeGeometries([box(s, s * 0.4, s * 0.62), at(box(s * 0.26, s * 0.24, s * 0.62), -s * 0.37, s * 0.3, 0), at(box(s * 0.26, s * 0.24, s * 0.62), 0, s * 0.3, 0), at(box(s * 0.26, s * 0.24, s * 0.62), s * 0.37, s * 0.3, 0)]);
      g.translate(0, -s * 0.12, 0); hh = s * 0.64; break;
    case 'Y': g = mergeGeometries([at(box(s * 0.36, s * 0.5, s), 0, 0, 0), at(box(s, s * 0.5, s * 0.36), 0, 0, -s * 0.32)]); hh = s * 0.5; break;
  }
  if (g.index === null) g = g; g.computeBoundingSphere();
  return { g, hh };
}
const GLASS = {   // ad: [renk, tur]   (renkler Adem'in resmindeki gibi)
  kup: ['#cfeaf6', 'yig'], silindir: ['#6fb8ff', 'yig'], altigen: ['#8fc8ff', 'yig'], prizma: ['#2fd8c8', 'yig'], kare: ['#2f63ff', 'yig'],
  yivli: ['#cfe3ea', 'yig'], L: ['#b5e6f4', 'yig'], kemer: ['#a5dcef', 'yig'], buz: ['#a9dcff', 'yig'],
  kure: ['#3fd65a', 'tepe'], kapsul: ['#ff63d0', 'tepe'], piramit: ['#ffbe2e', 'tepe'], koni: ['#ff8424', 'tepe'], kubbe: ['#5fb0ea', 'tepe'],
  kristal: ['#a9c6ff', 'tepe'], kama: ['#e27ff0', 'tepe'], cubuk: ['#9ed6ff', 'tepe'], ince: ['#bfe7ff', 'tepe'], mazgal: ['#b5e6f4', 'tepe'], Y: ['#b864ff', 'tepe']
};
const GYIG = Object.keys(GLASS).filter((k) => GLASS[k][1] === 'yig'), GTEPE = Object.keys(GLASS).filter((k) => GLASS[k][1] === 'tepe');
const GG = {}, GM = {}, EDGEM = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 });
function glassMat(n) {
  if (GM[n]) return GM[n];
  const c = new THREE.Color(GLASS[n][0]), solid = n === 'kure' || n === 'kapsul' || n === 'piramit' || n === 'koni' || n === 'kare' || n === 'prizma' || n === 'Y' || n === 'kama';
  return (GM[n] = new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: solid ? 0.8 : 0.58, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04,
    envMap: ENV, envMapIntensity: 1.3, emissive: c, emissiveIntensity: solid ? 0.22 : 0.14, side: THREE.DoubleSide, depthWrite: false }));
}
function glassInfo(n) { return GG[n] || (GG[n] = glassGeo(n)); }
function makeGlass(n) {
  const { g } = glassInfo(n), m = new THREE.Mesh(g, glassMat(n));
  if (!g.userData.edges) g.userData.edges = new THREE.EdgesGeometry(g, 28);
  m.add(new THREE.LineSegments(g.userData.edges, EDGEM)); m.renderOrder = 2; return m;
}
function glassShape(n) {
  const s = GS, { hh } = glassInfo(n);
  if (n === 'silindir' || n === 'yivli') return new CANNON.Cylinder(s * 0.42, s * 0.42, s, 12);
  if (n === 'altigen') return new CANNON.Cylinder(s * 0.48, s * 0.48, s, 6);
  if (n === 'kure') return new CANNON.Sphere(s * 0.46);
  if (n === 'piramit' || n === 'koni' || n === 'kristal') return new CANNON.Cylinder(s * 0.06, s * 0.42, hh, 8);
  if (n === 'kubbe') return new CANNON.Cylinder(s * 0.3, s * 0.48, hh, 10);
  if (n === 'kare') return new CANNON.Box(new CANNON.Vec3(s * 0.31, s / 2, s * 0.31));
  if (n === 'kapsul') return new CANNON.Cylinder(s * 0.3, s * 0.3, hh, 10);
  if (n === 'cubuk') return new CANNON.Box(new CANNON.Vec3(s / 2, hh / 2, s * 0.25));
  if (n === 'ince') return new CANNON.Box(new CANNON.Vec3(s / 2, hh / 2, s * 0.12));
  if (n === 'mazgal') return new CANNON.Box(new CANNON.Vec3(s / 2, hh / 2, s * 0.31));
  return new CANNON.Box(new CANNON.Vec3(s / 2, hh / 2, s / 2));
}
for (const n in GLASS) KIND['g_' + n] = { mass: GLASS[n][1] === 'tepe' ? 0.5 : 0.75, f: 0.5, r: 0.12, kir: 6.5, cam: n };

const V2D = (x, y) => new THREE.Vector2(x, y);
// alttan uste cam profili: yuvarlak dip kosesi, duz govde, omuz, boyun
function jarProfile() {
  const p = [V2D(0, JB)];
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; p.push(V2D(JR - 0.1 + 0.1 * Math.sin(a), JB + 0.1 - 0.1 * Math.cos(a))); }
  p.push(V2D(JR, JMID), V2D(JR, JS));
  for (let i = 1; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; p.push(V2D(JN + (JR - JN) * Math.cos(a), JS + (JT - 0.06 - JS) * Math.sin(a))); }
  p.push(V2D(JN, JT), V2D(JN - 0.04, JT));
  return p;
}
let JM = null;
function jarKit() {
  if (JM) return JM;
  const glass = new THREE.MeshPhysicalMaterial({ color: '#f4fbff', transparent: true, opacity: 0.16, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, envMap: ENV, envMapIntensity: 1.1, side: THREE.DoubleSide, depthWrite: false });
  const shard = glass.clone(); shard.opacity = 0.55; shard.color = new THREE.Color('#dff4ff'); shard.emissive = new THREE.Color('#bfe8ff'); shard.emissiveIntensity = 0.25;
  const jamTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#a00a22'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { x.fillStyle = 'rgba(120,0,20,' + (0.2 + Math.random() * 0.4) + ')'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 14, 4 + Math.random() * 8, Math.random() * 3, 0, 6.283); x.fill(); }
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,70,90,' + (0.3 + Math.random() * 0.4) + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 8, 0, 6.283); x.fill(); }
    x.fillStyle = '#ffd36b'; for (let i = 0; i < 70; i++) { x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 1.6, 2.6, Math.random() * 3, 0, 6.283); x.fill(); }
  }, [3, 2]);
  const jam = new THREE.MeshPhysicalMaterial({ map: jamTex, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMap: ENV, envMapIntensity: 0.6, color: '#d8d0d0', emissive: '#5a0010', emissiveIntensity: 0.12 });
  // kareli bez: yari saydam kirmizi seritler ust uste binince kesisimler koyulasir
  const ging = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#fff8f0'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(226,36,58,.55)';
    for (let k = 0; k < 4; k++) { x.fillRect(k * 32, 0, 16, h); x.fillRect(0, k * 32, w, 16); }
    for (let i = 0; i < 400; i++) { x.fillStyle = 'rgba(0,0,0,' + Math.random() * 0.05 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 1); }
  }, [7, 3]);
  const cloth = new THREE.MeshStandardMaterial({ map: ging, roughness: 0.85, side: THREE.DoubleSide });
  const rib = new THREE.MeshPhysicalMaterial({ color: '#ffc43d', roughness: 0.3, clearcoat: 1, envMap: ENV, envMapIntensity: 0.7 });
  const lab = new THREE.MeshStandardMaterial({ map: TX.recel_etiket, roughness: 0.55 });
  const prof = jarProfile(), glassGeo = new THREE.LatheGeometry(prof, 40);
  // recel: camin biraz icinde, omzun altina kadar dolu, ustu hafif kubbe
  const ri = JR - 0.035, jb = JB + 0.04, jt = JS - 0.03, jp = [V2D(0, jb)];
  for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI / 2; jp.push(V2D(ri - 0.08 + 0.08 * Math.sin(a), jb + 0.08 - 0.08 * Math.cos(a))); }
  jp.push(V2D(ri, jt), V2D(ri - 0.06, jt + 0.04), V2D(ri * 0.5, jt + 0.07), V2D(0, jt + 0.075));
  const jamGeo = new THREE.LatheGeometry(jp, 32);
  // etiket: on yuzde kavisli kagit (4:3 resim, yay uzunlugu = yukseklik*4/3)
  const lh = 0.6, lr = JR + 0.012, labGeo = new THREE.CylinderGeometry(lr, lr, lh, 20, 1, true, -lh * 4 / 3 / lr / 2, lh * 4 / 3 / lr);
  labGeo.translate(0, JB + 0.1 + (JS - JB - 0.1) / 2 - 0.02, 0);
  // bez kapak (kapak grubunun merkezi y=JT): kubbe ust, boyna sarilan kurdele, asagi sarkan dalgali etek
  const cp = [V2D(0, 0.14), V2D(0.25, 0.135), V2D(JN * 0.8, 0.12), V2D(JN + 0.05, 0.08), V2D(JN + 0.08, 0.03), V2D(JN + 0.1, -0.02), V2D(JR + 0.02, -0.12), V2D(JR + 0.07, -0.21)];
  const clothGeo = new THREE.LatheGeometry(cp, 72), pa = clothGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); if (y >= 0.03) continue;
    const t = (0.03 - y) / 0.24, ph = Math.atan2(x, z), k = 1 + 0.07 * t * Math.sin(9 * ph);
    pa.setXYZ(i, x * k, y + 0.03 * t * Math.sin(9 * ph + 1), z * k);
  }
  clothGeo.computeVertexNormals();
  const ribGeo = new THREE.TorusGeometry(JN + 0.105, 0.035, 8, 48); ribGeo.rotateX(Math.PI / 2);
  const loopGeo = new THREE.TorusGeometry(0.085, 0.03, 8, 18), knotGeo = new THREE.SphereGeometry(0.05, 12, 10);
  // kirilinca: cam 4 dilim x 2 kat = 8 kavisli parca (her biri kendi merkezine gore)
  const shards = [], lo = prof.filter((v) => v.y <= JMID + 1e-6), hi = prof.filter((v) => v.y >= JMID - 1e-6);
  for (let a = 0; a < 4; a++) for (const band of [lo, hi]) {
    const g0 = new THREE.LatheGeometry(band, 5, a * Math.PI / 2 + (Math.random() - 0.5) * 0.3, Math.PI / 2 * (0.8 + Math.random() * 0.3));
    g0.computeBoundingBox(); const c = g0.boundingBox.getCenter(new THREE.Vector3()); g0.translate(-c.x, -c.y, -c.z); shards.push({ geo: g0, c });
  }
  return (JM = { glass, shard, jam, cloth, rib, lab, glassGeo, jamGeo, labGeo, clothGeo, ribGeo, loopGeo, knotGeo, shards, blobGeo: new THREE.SphereGeometry(0.2, 14, 10) });
}
function makeJar() {
  const K = jarKit(), gr = new THREE.Group();
  const add = (geo, mat, par) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; (par || gr).add(m); return m; };
  add(K.jamGeo, K.jam); add(K.labGeo, K.lab);
  const gl = add(K.glassGeo, K.glass); gl.castShadow = false; gl.renderOrder = 2;
  const lid = new THREE.Group(); lid.position.y = JT; gr.add(lid);
  add(K.clothGeo, K.cloth, lid); add(K.ribGeo, K.rib, lid);
  const bz = JN + 0.14;   // kurdele fiyonku onde
  const l1 = add(K.loopGeo, K.rib, lid); l1.position.set(-0.08, 0.02, bz); l1.rotation.set(0, 0.5, 0.5);
  const l2 = add(K.loopGeo, K.rib, lid); l2.position.set(0.08, 0.02, bz); l2.rotation.set(0, -0.5, -0.5);
  const kn = add(K.knotGeo, K.rib, lid); kn.position.set(0, 0, bz + 0.02);
  gr.userData.lid = lid;
  return gr;
}
// ucusan parcalar (cam, kapak, recel topagi): basit kinematik; platformun ustune ya da zemine duser, sonra kuculup kaybolur
const DEB = [], SPL = [];
const rndV = (k) => new THREE.Vector3((Math.random() - 0.5) * k, (Math.random() - 0.5) * k, (Math.random() - 0.5) * k);
function floorAt(x, z) {
  if (K) return K.floorAt(x, z);
  if (PLT) return PLT.zemin(x, z);   // PILOT: adalarin gercek ust yuzeyi
  if (PLS.length > 1 || (PLS[0] && PLS[0].cx)) { for (const q of PLS) if (q.poly ? icinde(q.poly, x - q.cx, z - (q.z || 0)) : Math.abs(x - q.cx) < q.r && Math.abs(z - q.z) < q.rz) return 0; return GY; } if (PANG) { const c = Math.cos(PANG), s2 = Math.sin(PANG), lx = x * c - z * s2, lz = x * s2 + z * c; x = lx; z = lz; } if (PLS[0] && PLS[0].poly) return icinde(PLS[0].poly, x, z) ? 0 : GY; return (TEMA_YAPI[1] === 'sirk' ? Math.abs(x) < R && Math.abs(z) < RZ : KARE(TEMA_YAPI[1]) ? Math.abs(x) < R && Math.abs(z) < R : x * x + z * z < R * R) ? 0 : GY; }
function debris(m, pos, vel, spin, life, kind, h, sr) { if (C3F && kind !== 'blob') { life = Math.min(life, C3F.omur()); C3F.zSinir(vel, pos); } m.position.copy(pos); scene.add(m); DEB.push({ m, v: vel, w: spin, life, kind, s: m.scale.clone(), h, sr }); return DEB[DEB.length - 1]; }
// v3.2: (Adem 11 Kas) sivi damlasi: hiz yonunde uzar (gercek damla gibi), carpinca kucuk damlalar sacar
const UPV = new THREE.Vector3(0, 1, 0), TVV = new THREE.Vector3();
function damla(mat, geo, p, v, s, col, sr, cok) { const m = new THREE.Mesh(geo, mat); m.scale.setScalar(s); m.castShadow = !!cok; const d = debris(m, p, v, new THREE.Vector3(), 3, 'blob', 0.05, sr); d.str = true; d.col = col; d.mat = mat; d.cok = cok; return d; }
const SPLGEO = new THREE.PlaneGeometry(2, 2);
const SPLMATS = {};
function splat(x, y, z, r, col, ang, el) {
  col = col || '#c4142c'; let SPLMAT = SPLMATS[col];
  if (!SPLMAT) {
    const t = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 128, 78, 0, 6.283); c.fill();
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + Math.random() * 0.3, d = 66 + Math.random() * 30, rr = 10 + Math.random() * 16; c.beginPath(); c.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, rr, 0, 6.283); c.fill(); }
      for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, d = 104 + Math.random() * 18, rr = 3 + Math.random() * 6; c.beginPath(); c.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, rr, 0, 6.283); c.fill(); }
      const gr = c.createRadialGradient(128, 128, 10, 128, 128, 110); gr.addColorStop(0, 'rgba(60,60,60,.45)'); gr.addColorStop(1, 'rgba(60,60,60,0)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(100, 98, 30, 14, -0.6, 0, 6.283); c.fill();
    });
    SPLMAT = SPLMATS[col] = new THREE.MeshStandardMaterial({ map: t, color: col, transparent: true, roughness: 0.12, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, envMap: ENV, envMapIntensity: 0.6 });
  }
  const m = new THREE.Mesh(SPLGEO, SPLMAT); m.rotation.set(-Math.PI / 2, 0, ang == null ? Math.random() * 6.283 : ang); m.position.set(x, y + 0.012 + (SPL.length % 8) * 0.002, z);
  m.scale.setScalar(0.01); m.receiveShadow = true; scene.add(m); SPL.push({ m, x, y, z, r, k: 0, el: el || 1 });
}
function updateDebris(dt) {
  for (let i = DEB.length - 1; i >= 0; i--) {
    const d = DEB[i], m = d.m; d.life -= dt; d.v.y -= 22 * (d.gk || 1) * dt; m.position.addScaledVector(d.v, dt);
    if (d.str) { const sp = d.v.length(); if (sp > 0.01) m.quaternion.setFromUnitVectors(UPV, TVV.copy(d.v).divideScalar(sp)); const e = Math.min(2.8, 1 + sp * 0.11); m.scale.set(d.s.x / Math.sqrt(e), d.s.y * e, d.s.z / Math.sqrt(e)); }
    else { m.rotation.x += d.w.x * dt; m.rotation.y += d.w.y * dt; m.rotation.z += d.w.z * dt; }
    const f0 = floorAt(m.position.x, m.position.z), fy = f0 + (d.h || 0.04);
    if (m.position.y < fy && d.v.y < 0 && m.position.y > fy - 0.8) {
      if (d.kind === 'blob' && d.ince) { splat(m.position.x, f0, m.position.z, 0.1 + Math.random() * 0.08, d.col || '#c4142c', null, 1); SPL[SPL.length - 1].sure = 0.9; d.life = 0; }   // v10.1: ince damla: kucuk leke, kisa surede silinir
      else if (d.kind === 'blob') { const hz = Math.hypot(d.v.x, d.v.z), col = d.col || '#c4142c';
        splat(m.position.x, f0, m.position.z, d.sr || 0.3 + Math.random() * 0.25, col, hz > 0.5 ? -Math.atan2(d.v.z, d.v.x) : null, 1 + Math.min(1.4, hz * 0.16));
        if (d.cok || d.sr > 0.5) for (let j = 0; j < (d.sr > 0.5 ? 9 : 4); j++) { const a = Math.random() * 6.283, sp = 1.5 + Math.random() * 2.5; damla(d.mat || jarKit().jam, jarKit().blobGeo, new THREE.Vector3(m.position.x, f0 + 0.08, m.position.z), new THREE.Vector3(Math.cos(a) * sp + d.v.x * 0.15, 2.5 + Math.random() * 3, Math.sin(a) * sp + d.v.z * 0.15), 0.18 + Math.random() * 0.2, col, 0.08 + Math.random() * 0.1, false); }
        burst(new THREE.Vector3(m.position.x, f0 + 0.1, m.position.z), col, d.sr ? 10 : 3, 3); d.life = 0; }
      else if (f0 <= GY + 0.01) { if (!d.gr) { d.gr = true; d.life = Math.min(d.life, 0.9); } d.v.set(0, -0.9, 0); d.w.set(0, 0, 0); }   // v6.5: yerde sekmez, gomulur
      else { m.position.y = fy; d.v.y *= -0.18; d.v.x *= 0.5; d.v.z *= 0.5; d.w.multiplyScalar(0.5); }
    }
    { const fz = d.ince ? 0.2 : 0.5; if (d.life < fz) m.scale.copy(d.s).multiplyScalar(Math.max(0, d.life / fz)); }
    if (d.life <= 0 || m.position.y < GY - 3) { scene.remove(m); DEB.splice(i, 1); }
  }
  for (const s of SPL) if (s.k < 1) { s.k = Math.min(1, s.k + dt * 7); const f = s.r * (0.3 + 0.7 * (1 - (1 - s.k) ** 3)); s.m.scale.set(f * s.el, f / Math.sqrt(s.el), 1); }
  for (let i = SPL.length - 1; i >= 0; i--) { const s = SPL[i]; if (s.sure == null) continue; s.sure -= dt; if (s.sure < 0.35) s.m.scale.multiplyScalar(Math.max(0.001, s.sure / 0.35) / Math.max(0.001, (s.sure + dt) / 0.35)); if (s.sure <= 0) { scene.remove(s.m); SPL.splice(i, 1); } }   // v10.1: gecici leke
}
function breakJar(c) {
  const K = jarKit(), p = new THREE.Vector3().copy(c.body.position), q = new THREE.Quaternion().copy(c.body.quaternion);
  for (const sh of K.shards) {
    const m = new THREE.Mesh(sh.geo, K.shard); m.quaternion.copy(q); m.renderOrder = 2;
    const ctr = sh.c.clone().applyQuaternion(q), v = new THREE.Vector3(ctr.x, 0, ctr.z).normalize().multiplyScalar(2.5 + Math.random() * 3.5); v.y += 3 + Math.random() * 4;
    debris(m, p.clone().add(ctr), v, rndV(12), 1.8 + Math.random() * 0.6, 'cam');
  }
  const lid = c.mesh.userData.lid, lp = new THREE.Vector3(0, JT, 0).applyQuaternion(q).add(p);
  lid.removeFromParent(); lid.position.set(0, 0, 0); lid.quaternion.copy(q);
  debris(lid, lp, new THREE.Vector3((Math.random() - 0.5) * 3, 7 + Math.random() * 2, (Math.random() - 0.5) * 2), rndV(9), 2.6, 'kapak');
  // icindeki recel tek bir koca topak olarak duser, yere carpinca buyuk leke olur; cevreye damlalar sacilir
  const lump = new THREE.Mesh(K.jamGeo, K.jam); lump.quaternion.copy(q); lump.castShadow = true;
  debris(lump, p.clone(), new THREE.Vector3((Math.random() - 0.5) * 1.5, 1.5, (Math.random() - 0.5) * 1.5), rndV(1.5), 4, 'blob', 0.55, 0.9);
  // v3.2: recel her yone sacilir: iri topaklar, orta damlalar ve ince serpinti; hepsi ucarken uzar, dustugu yerde uzun leke birakir
  for (let i = 0; i < 26; i++) {
    const iri = i < 7, a = Math.random() * 6.283, h = iri ? 2 + Math.random() * 2.5 : 2.5 + Math.random() * 5, v = new THREE.Vector3(Math.cos(a) * h, (iri ? 3.5 : 4.5) + Math.random() * 4, Math.sin(a) * h);
    damla(K.jam, K.blobGeo, p.clone().add(new THREE.Vector3(Math.cos(a) * 0.25, Math.random() * 0.4, Math.sin(a) * 0.25)), v, iri ? 0.7 + Math.random() * 0.5 : 0.22 + Math.random() * 0.3, '#c4142c', iri ? 0.28 + Math.random() * 0.18 : 0.1 + Math.random() * 0.1, iri);
  }
  burst(p, '#e8203a', 18, 6); burst(p, '#ffffff', 8, 5); sfx('cam'); sfx('slap');
  const at = screenAt(p, 0.6); floatText('Şlap!', at[0], at[1]);
  shake = Math.min(0.6, shake + 0.25); wakeAll(); g.busy = Math.max(g.busy, 1.5);
}

// ---------------- bolumler ----------------
const C = { kir: '#ff4256', tur: '#ff9a1f', sar: '#ffd23f', mav: '#3d7bff', mor: '#a25cff', yes: '#2fcf73', pem: '#ff6fcf', tur2: '#22c8e8' };
// her bolum: kup listesi [i, j(kat), k, renk] (izgara birimi), top sayisi, arka plan
function box(o, i0, i1, j0, j1, k0, k1, col) { for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) o.push([i, j, k, typeof col === 'function' ? col(i, j, k) : col]); return o; }
// zorluk egrisi: bolum ilerledikce top sayisi azalir, yapilar agirlasir (tugla/celik) ve ozel bloklar artar.
// renk (#...) yerine malzeme adi da yazilabilir: sandik, tugla, celik, buz, jole, cam, fici, bomba, altin, hediye, yildiz
const LEVELS = [
  { ad: 'Reçel Rafı', top: 7, tema: ['cayir1', 'seker'], make: () => { const o = box([], 0, 4, 0, 0, 0, 1, (i) => [C.kir, C.tur, C.sar, C.yes, C.mav][i]);
    box(o, 0, 4, 1, 1, 0, 1, (i, j, k) => (k === 1 && (i === 1 || i === 3) ? 'recel' : k === 1 ? C.mor : C.tur)); box(o, 0, 4, 2, 2, 0, 1, C.sar);
    o.push([1, 3, 1, 'recel'], [2, 3, 1, 'hediye'], [3, 3, 1, 'recel'], [0, 3, 0, 'recel'], [4, 3, 0, 'recel']); return o; } },
  { ad: 'Renkli Duvar', top: 8, bg: 1, make: () => { const o = box([], 0, 5, 0, 3, 0, 1, (i, j) => (j < 2 ? ((i + j) % 4 === 1 ? C.sar : C.kir) : (i % 3 === 1 && j === 3 ? C.sar : C.tur))); o.push([2.5, 4, 0.5, 'hediye']); return o; } },
  { ad: 'Barut Fıçısı', top: 6, bg: 1, make: () => box([], 0, 5, 0, 2, 0, 1, (i, j, k) => (j === 0 && k === 1 && (i === 1 || i === 4) ? 'fici' : j === 2 ? C.mav : C.kir)) },
  { ad: 'İkiz Kuleler', top: 8, bg: 1, make: () => { const o = []; box(o, 0, 1, 0, 5, 0, 1, (i, j) => (j === 5 ? C.sar : C.mav)); box(o, 5, 6, 0, 5, 0, 1, (i, j) => (j === 5 ? C.sar : C.mav)); box(o, 2, 4, 0, 2, 0, 0, (i, j) => (j === 0 && i === 3 ? 'fici' : j === 1 && i === 3 ? C.sar : C.kir)); box(o, 2, 4, 0, 1, 1, 1, C.tur); return o; } },
  { ad: 'Sandık Piramidi', top: 6, bg: 3, make: () => { const o = []; for (let l = 0; l < 6; l++) box(o, l / 2, 5 - l / 2, l, l, 0, 1, l === 5 ? 'altin' : 'sandik'); return o; } },
  { ad: 'Kale', top: 8, bg: 1, make: () => { const o = []; box(o, 0, 6, 0, 2, 0, 1, (i, j, k) => (i === 3 && j < 2 && k === 1 ? 'celik' : k === 1 && j === 0 && (i === 1 || i === 5) ? 'fici' : 'tugla')); box(o, 0, 0, 3, 5, 0, 1, (i, j) => (j === 5 ? C.mor : C.mav)); box(o, 6, 6, 3, 5, 0, 1, (i, j) => (j === 5 ? C.mor : C.mav)); box(o, 2, 4, 3, 4, 1, 1, (i, j) => (i === 3 && j === 4 ? 'yildiz' : C.tur)); return o; } },
  { ad: 'Cam Kule', top: 6, bg: 2, make: () => { const o = box([], 0, 2, 0, 5, 0, 2, (i, j) => (j % 2 ? 'cam' : [C.yes, C.tur2, C.mav][j / 2])); o.push([1, 6, 1, 'yildiz']); return o; } },
  { ad: 'Buz Basamakları', top: 5, bg: 3, make: () => { const o = []; for (let i = 0; i < 6; i++) box(o, i, i, 0, 5 - i, 0, 1, (ii, j) => (j === 5 - i ? 'jole' : 'buz')); return o; } },
  { ad: 'Cephanelik', top: 4, bg: 1, make: () => box([], 0, 5, 0, 2, 0, 1, (i, j, k) => (i === 2 && j === 1 && k === 1 ? 'bomba' : (i + j + k) % 3 === 0 ? 'fici' : 'sandik')) },
  { ad: 'Buz Sarayı', top: 6, bg: 2, make: () => { const o = []; box(o, 0, 6, 0, 1, 0, 1, 'buz'); box(o, 0, 1, 2, 4, 0, 1, 'cam'); box(o, 5, 6, 2, 4, 0, 1, 'cam'); box(o, 2, 4, 2, 2, 0, 1, (i) => (i === 3 ? 'hediye' : C.tur2)); return o; } },
  { ad: 'Hazine Odası', top: 7, bg: 3, make: () => { const o = box([], 0, 6, 0, 3, 0, 1, (i, j, k) => ((i === 0 || i === 6) && j === 0 ? 'celik' : k === 1 && j === 1 && (i === 2 || i === 4) ? 'altin' : 'tugla')); o.push([3, 4, 0.5, 'yildiz']); return o; } },
  { ad: 'Jöle Kuleleri', top: 5, bg: 2, make: () => { const o = []; box(o, 0, 1, 0, 4, 0, 1, (i, j) => (j % 2 ? 'jole' : C.pem)); box(o, 4, 5, 0, 4, 0, 1, (i, j) => (j % 2 ? 'jole' : C.mor)); box(o, 2, 3, 0, 1, 0, 1, (i, j, k) => (j === 0 && k === 1 && i === 2 ? 'bomba' : 'hediye')); return o; } },
  { ad: 'Dev Kule', top: 6, bg: 2, make: () => box([], 0, 2, 0, 6, 0, 2, (i, j, k) => (j === 3 ? 'cam' : j === 0 && i === 1 && k === 2 ? 'fici' : [C.yes, C.tur2, C.mav, 0, C.pem, C.kir, C.sar][j])) }
];
// her bolumun arka plani (Adem'in Gemini resimleri, fon/*.webp) ve ona uyan platform temasi
const TEMALAR = [['cayir1', 'ahsap'], ['cayir2', 'ahsap'], ['sahil1', 'mercan'], ['col', 'tas'], ['orman', 'tas'], ['kar1', 'buz'],
  ['kar2', 'buz'], ['uzay', 'neon'], ['deniz', 'mercan'], ['sahil2', 'ahsap'], ['seker', 'seker'], ['cayir3', 'ahsap']];
// Yapi bolumunun tek fonu ve platformu (Adem 4 Kas 2026): col harabesi resmi + kare tas platform. Eski temalar yukarida duruyor.
const TEMA_YAPI = ['cayir4', 'sirk'];
// v6.1: fon her 3 bolumde bir degisir: cayir, karli koy, sahil. Zemin lekesi ve toz rengi fona uyar.
const FONLAR = [{ f: 'cayir4', vid: 'cayir4', dirt: ['176,128,82', '160,112,70', '120,92,50'], toz: '#d9c3a0' }, { f: 'koy', vid: 'koy', dirt: ['120,78,40', '104,66,32', '80,50,24'], toz: '#e8c896' }, { f: 'kar3', vid: 'kar3', bs: 'auto 135%', bp: '50% 100%', dirt: ['236,242,252', '222,232,248', '200,214,236'], toz: '#ffffff' }, { f: 'sahil3', vid: 'sahil4', dirt: ['240,214,160', '228,198,140', '210,180,120'], toz: '#f3dfb4' }];
const BOSFON = new Set(['cayir4', 'sahil3']);   // v6.17: cizili koyun/martilari silinmis fon; canlilari canli.js cizer
function fonEski(L) { return FONLAR[Math.floor((L - 1) / 3) % FONLAR.length]; }   // v5.4: Adem'in cayir resmi + cizgili Tripo platformu (harabe kodu duruyor)
// v3.19: (Adem) ?fon=yeni deneme anahtari: 8 tam resim fon (fon/yeni/*.webp, 768x1376), her dunya 10 bolum. Eski gorunum varsayilan.
// cy: resimdeki bos yuvarlak zemin alaninin orta noktasi (yukseklik orani); platform ayagi kamera ile tam buraya oturur (fit).
// isi: gunes/ay/isik huzmesinin resimdeki yeri (yalniz transform+opacity ile yavas parilti). pn: zemine gore zit renkli platform modeli.
// v6.6 (Adem 17 Kas: '1000. bolum 1. bolum gibi'): 9 dunya artik varsayilan; eski 4 fon (cayir, koy, kar, sahil) ?fon=eski ile.
// Oynanisi degistiren deneme kurallari (9/14 kapi-giyotin tanitimi, denge tahtasi, arka dizilis) yalniz ?fon=yeni adresinde (FONYENIQ): el yapimi bolumler ayni kalir.
const FONYENIQ = Q.get('fon') === 'yeni';
const FONYENI = FONYENIQ || (Q.get('fon') !== 'eski' && !PILOTQ);
// v3.21: (Adem 13 Kas) resimlerdeki zemin halkasi silindi (yeni resimler); 1. dunya Adem'in dalgali koy videosu: platform denizin icinde.
// zem: platformun cevresindeki zemin (kum/kar: dusen gomulur, su: batar). sy: resimde suyun bittigi (kumun basladigi) yukseklik orani;
// bunun arkasina dusen suya batar (v6.6: koy, gun batimi, volkan, gece resimden yeniden olculdu; eski degerler sig suyu kum sayiyordu). hep: her yer su (video koy). zr: gomulme seti/toz rengi.
const YFON = {
  dalga: { f: 'y_dalga', r: 'koy_dalga', vid: 'yeni/koy_dalga', cy: 0.70, pn: 'platform_4', toz: '#e8f8ff', ad: 'Dalgalı Koy', zem: 'su', hep: 1 },
  koy: { f: 'y_koy', r: 'koy_gunduz', cy: 0.685, pn: 'platform_4', toz: '#e8c896', ad: 'Korsan Koyu', zem: 'kum', sy: 0.625 },
  col: { f: 'y_col', r: 'col', cy: 0.688, pn: 'platform_4', toz: '#e8c48a', ad: 'Altın Çöl', zem: 'kum' },
  seker: { f: 'y_seker', r: 'seker', cy: 0.700, pn: 'platform_4', toz: '#ffd0e4', ad: 'Şeker Diyarı', zem: 'kum', zr: ['#ffc6de', '#ffb0d0', '#ffe0ee'] },
  buz: { f: 'y_buz', r: 'buz', cy: 0.678, pn: 'platform_3', toz: '#ffffff', ad: 'Buz Koyu', isi: [0.49, 0.36, 0.5], zem: 'kar', sy: 0.565 },
  gunbatimi: { f: 'y_gunbatimi', r: 'koy_gunbatimi', cy: 0.695, pn: 'platform_4', toz: '#f0c090', ad: 'Gün Batımı Koyu', isi: [0.51, 0.44, 0.6], zem: 'kum', sy: 0.635 },
  volkan: { f: 'y_volkan', r: 'volkan', cy: 0.675, pn: 'platform_3', toz: '#b8a090', ad: 'Volkan Adası', zem: 'kum', sy: 0.625, zr: ['#5e4c40', '#6e5a4c', '#4e3e34'] },
  gece: { f: 'y_gece', r: 'gece', cy: 0.670, pn: 'platform_3', toz: '#c8d4e8', ad: 'Gece Koyu', isi: [0.68, 0.26, 0.4], zem: 'kum', sy: 0.635, zr: ['#4c5868', '#5a6676', '#3e4858'] },
  magara: { f: 'y_magara', r: 'magara', cy: 0.650, pn: 'platform_3', toz: '#e0c890', ad: 'Hazine Mağarası', isi: [0.55, 0.12, 0.7], zem: 'kum', zr: ['#d8b064', '#c89a50', '#e8c47a'] }
};
// v10.18 (Adem 20 Kas: 'arka fonlar daha genis, manzarali'): yeni genis manzarali fonlar (Adem'in cizimleri, 1080 genis). Eski sira: ?fon2=0
Object.assign(YFON, {
  tropik: { f: 'y_tropik', tb: '#f2dca8', r: 'tropik', cy: 0.76, pn: 'platform_4', toz: '#f4e4c0', ad: 'Tropik Ada', zem: 'kum', sy: 0.735 },
  liman: { f: 'y_liman', r: 'liman', cy: 0.70, pn: 'platform_4', toz: '#e8f8ff', ad: 'Korsan Limanı', zem: 'su', hep: 1 },
  col2: { f: 'y_col2', tb: '#efc97a', r: 'col2', cy: 0.70, pn: 'platform_4', toz: '#f0d8a0', ad: 'Altın Çöl', zem: 'kum' },
  kar2: { f: 'y_kar2', tb: '#f2f7ff', r: 'kar2', cy: 0.70, pn: 'platform_3', toz: '#ffffff', ad: 'Karlı Dağ Gölü', zem: 'kar' },
  gunbatimi2: { f: 'y_gunbatimi2', r: 'gunbatimi2', cy: 0.71, pn: 'platform_4', toz: '#f8d0a8', ad: 'Gün Batımı Adası', zem: 'su', hep: 1 },
  volkan2: { f: 'y_volkan2', tb: '#3e3836', r: 'volkan2', cy: 0.715, pn: 'platform_3', toz: '#a89080', ad: 'Volkan Adası', zem: 'kum', sy: 0.665, zr: ['#4e4440', '#5e524c', '#3e3632'] },
  kanyon: { f: 'y_kanyon', tb: '#c8663a', r: 'kanyon', cy: 0.72, pn: 'platform_4', toz: '#e8a070', ad: 'Kızıl Kanyon', zem: 'kum', zr: ['#d87a4a', '#c86a3e', '#e89a6a'] },
  orman: { f: 'y_orman', r: 'orman', cy: 0.72, pn: 'platform_4', toz: '#c8e8a0', ad: 'Şelaleli Orman', zem: 'su', hep: 1 },
  gece2: { f: 'y_gece2', r: 'gece2', cy: 0.70, pn: 'platform_3', toz: '#c8d8f8', ad: 'Ay Işığı Koyu', zem: 'su', hep: 1 },
  cayir: { f: 'y_cayir', tb: '#5cb043', r: 'cayir', cy: 0.76, pn: 'platform_4', toz: '#c8e8a0', ad: 'Kale Çayırı', zem: 'cim' },
  liman2: { f: 'y_liman2', r: 'liman2', cy: 0.70, pn: 'platform_4', toz: '#e8f8ff', ad: 'Korsan Körfezi', zem: 'su', hep: 1 },
  // v10.39 (Adem 21 Kas: 'cok dunya olmasina gerek yok, boyle net guzel olsun'): Adem'in Seedream plaj resmi (1440x2560), tek dunya. Eski 10 dunya: ?dunya=cok
  plaj: { f: 'y_plaj', tb: '#fce1aa', r: 'plaj', cy: 0.72, pn: 'platform_4', toz: '#fbe6bc', ad: 'Korsan Plajı', zem: 'kum', sy: 0.53 }
});
// v12.60 (Adem 26 Kas): ortasi bos sade kumsallar (Higgsfield), 10 bolumde bir degisir. f 'y_plaj' kalir (platform temasi ayni). Eski tek plaj: ?fon3=0; deneme: ?fonsec=1..4
const FON3 = Q.get('fon3') !== '0';
// v12.64 (Adem 26 Kas): kale (kum/cim), magara limani, orman koyu (Higgsfield). Koy resminde ust gokyuzu kirpildi, alttaki cim aynalanarak uzatildi. Eski 4 kumsal: ?fon4=0
const KUMSAL = [['kumsal_altin', '#f5cf8c', 0.513, 'Altın Kumsal'], ['kale_kum', '#f8dc96', 0.335, 'Kale Koyu'], ['kumsal_koy', '#fee087', 0.545, 'Korsan Koyu'], ['kale_cim', '#6cc23a', 0.335, 'Kale Çayırı', 'cim'],
  ['kumsal_palmiye', '#fee599', 0.638, 'Palmiye Plajı'], ['magara_koy', '#f3cf8e', 0.405, 'Mağara Limanı'], ['kumsal_lagun', '#f6eddb', 0.529, 'Lagün'], ['koy_orman', '#86cc3c', 0, 'Orman Köyü', 'cim'], ['teras_mermer', '#f6d9a8', 0, 'Mermer Teras']].filter((k) => Q.get('fon4') !== '0' || k[0].startsWith('kumsal'));
const KUFUK = KUMSAL.map((k) => ({ teras_mermer: 0.215, kumsal_altin: 0.456, kumsal_koy: 0.491, kumsal_palmiye: 0.581, kumsal_lagun: 0.472, kale_kum: 0.255, kale_cim: 0.25, magara_koy: 0.32 })[k[0]] || 0);   // resimde denizin basladigi yukseklik
for (const [r, tb, sy, ad, zem] of KUMSAL) YFON[r] = Object.assign({ f: 'y_plaj', tb, r, cy: 0.72, pn: 'platform_4', toz: zem === 'cim' ? '#c8e8a0' : '#fbe6bc', ad, zem: zem || 'kum' }, sy ? { sy } : {});
for (const k in YFON) Object.assign(YFON[k], { yeni: 1, dirt: ['200,170,120', '180,150,100', '150,120,80'] });
// v10.23 (Adem 20 Kas: 'fonun her yeri su efekti var, cisim karaya dusuyor ama suya batiyor'; 'ucurumdan dusen kup havada kalip yok oluyor'):
// ZEMIN HARITASI. Her fonda resmin uzerinde (x, y oranlari) bolgeler: su (batar), cim (sert zemin, iskele, kaya: kirilir), bos (ucurum: kup
// gercekten asagi duser, kenarin arkasinda kaybolur). Haritada olmayan yer fonun kendi zemini (zb, yoksa zem). Dusen cismin zemindeki noktasi
// kameradan ekrana, ekrandan resme cevrilir. Eski hesap (su cizgisi / her yer su): ?harita=0
const ZHARITA = {
  tropik: [['su', [[0, 0.545], [1, 0.545], [1, 0.72], [0.75, 0.73], [0.5, 0.738], [0.25, 0.742], [0, 0.745]]]],
  liman: { zb: 'su', zp: [['cim', [[0, 0.4], [0.17, 0.42], [0.4, 0.465], [0.4, 0.495], [0.26, 0.5], [0.24, 0.6], [0.12, 0.66], [0, 0.69]]], ['cim', [[0.64, 0.535], [0.85, 0.52], [1, 0.48], [1, 0.64], [0.93, 0.64], [0.86, 0.6], [0.64, 0.572]]], ['cim', [[0, 0.74], [0.2, 0.755], [0.19, 0.83], [0, 0.85]]], ['cim', [[0.72, 0.8], [1, 0.74], [1, 1], [0.8, 1]]]] },
  col2: [['su', [[0.12, 0.385], [0.56, 0.38], [0.55, 0.415], [0.4, 0.44], [0.12, 0.45]]]],
  kar2: [],
  gunbatimi2: [['su', [[0, 0.55], [1, 0.55], [1, 0.77], [0.7, 0.776], [0.4, 0.78], [0, 0.77]]], ['cim', [[0, 0.55], [0.12, 0.6], [0.14, 0.7], [0.08, 0.76], [0, 0.78]]]],
  liman2: { zb: 'su', zp: [['cim', [[0, 0.24], [0.55, 0.3], [0.55, 0.37], [0, 0.38]]], ['cim', [[0, 0.36], [0.26, 0.42], [0.25, 0.6], [0.12, 0.61], [0, 0.62]]], ['cim', [[0.7, 0.33], [1, 0.26], [1, 0.52], [0.86, 0.51], [0.72, 0.47]]]] },
  volkan2: [['su', [[0, 0.43], [1, 0.43], [1, 0.672], [0.85, 0.668], [0.6, 0.658], [0.3, 0.656], [0.1, 0.645], [0, 0.64]]], ['cim', [[0, 0.5], [0.08, 0.55], [0.12, 0.62], [0.08, 0.66], [0, 0.66]]], ['cim', [[0.9, 0.5], [1, 0.5], [1, 0.66], [0.9, 0.62]]]],
  kanyon: [['bos', [[0.2, 0.3], [0.78, 0.3], [0.78, 0.5], [0.73, 0.56], [0.7, 0.62], [0.6, 0.66], [0.45, 0.668], [0.3, 0.664], [0.22, 0.62], [0.17, 0.6], [0.2, 0.5]]]],
  orman: { zb: 'cim', zp: [['su', [[0.14, 0.5], [0.86, 0.5], [0.8, 0.7], [0.72, 0.755], [0.64, 0.8], [0.2, 0.81], [0.1, 0.76], [0.12, 0.66]]]] },
  gece2: [['su', [[0, 0.6], [1, 0.6], [1, 0.84], [0.7, 0.845], [0.4, 0.85], [0, 0.835]]], ['cim', [[0, 0.48], [0.3, 0.5], [0.34, 0.66], [0.2, 0.7], [0, 0.72]]]],
  plaj: [['su', [[0, 0.40], [1, 0.40], [1, 0.495], [0.8, 0.495], [0.65, 0.505], [0.5, 0.532], [0.35, 0.528], [0.2, 0.556], [0, 0.565]]]],
  cayir: [['su', [[0, 0.34], [0.6, 0.35], [0.52, 0.46], [0.36, 0.53], [0.3, 0.6], [0, 0.61]]], ['su', [[0.6, 0.6], [0.9, 0.59], [0.9, 0.75], [0.72, 0.735], [0.6, 0.665]]]]
};
KUMSAL.forEach(([r, , sy], i) => { const u = KUFUK[i] - 0.01; ZHARITA[r] = sy ? [['su', [[0, u], [1, u], [1, sy], [0, sy]]]] : []; });
if (ZHARITA.kumsal_koy) ZHARITA.kumsal_koy.push(['cim', [[0, 0.40], [0.09, 0.47], [0.11, 0.57], [0, 0.60]]], ['cim', [[1, 0.40], [0.9, 0.49], [0.85, 0.57], [1, 0.62]]]);   // iki yandaki kayalar
const HARITA = Q.get('harita') !== '0';
if (HARITA) for (const k in ZHARITA) { const h = ZHARITA[k]; YFON[k].zp = Array.isArray(h) ? h : h.zp; if (h.zb) YFON[k].zb = h.zb; }
function icinde(P, x, y) { let ic = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ic = !ic; } return ic; }
// ekran pikselinin (sx, sy) fon resmindeki bolgesi
function ekranZon(fo, sx, sy) {
  let fx, fy; if (BGT) { fx = (sx - BGT.ox) / BGT.iw; fy = (sy - BGT.oy) / BGT.ih; } else { const W = innerWidth, H = innerHeight, k = Math.max(W / 768, H / 1376); fx = (sx - (W - 768 * k) / 2) / (768 * k); fy = (sy - (H - 1376 * k) / 2) / (1376 * k); }
  let zn = fo.zb || fo.zem || 'kum'; for (const [t, P] of fo.zp) if (icinde(P, fx, fy)) zn = t; return zn;
}
const ZK = new THREE.Vector3();
function zemPx(x, z) { const c0 = cam.userData.base; let cp = null; if (c0) { cp = cam.position.clone(); cam.position.copy(c0); cam.updateMatrixWorld(true); }   // kamera sarsintisi bolgeyi oynatmasin
  ZK.set(x, GY, z).project(cam); if (cp) { cam.position.copy(cp); cam.updateMatrixWorld(true); } return [(ZK.x + 1) / 2 * innerWidth, (1 - ZK.y) / 2 * innerHeight]; }

const FON2 = Q.get('fon2') !== '0';
const TEKDUNYA = Q.get('dunya') !== 'cok';   // v10.39: tek fon (plaj); eski dunyalar ?dunya=cok
const FSEC = +Q.get('fonsec');
const YSIRA = TEKDUNYA ? (!FON3 ? ['plaj'] : KUMSAL[FSEC - 1] ? [KUMSAL[FSEC - 1][0]] : KUMSAL.map((k) => k[0])) : FON2 ? ['tropik', 'liman', 'col2', 'kar2', 'gunbatimi2', 'liman2', 'volkan2', 'kanyon', 'orman', 'gece2'].concat(Q.get('cayir') === '1' ? ['cayir'] : []) :   // v10.27 (Adem: 'manzara olan fon cok yokus, kaldiralim'): Kale Cayiri sirada yok. Eski: ?cayir=1
  Q.get('seker') === '1' ? ['dalga', 'koy', 'col', 'seker', 'buz', 'gunbatimi', 'volkan', 'gece', 'magara'] : ['dalga', 'koy', 'col', 'buz', 'gunbatimi', 'volkan', 'gece', 'magara'];   // v10.17 (Adem: 'Seker Diyari olmasin'): 8 dunya; eski: ?seker=1   // 1-10 dalgali koy (video), 11-20 kumsal koy, ... 81-90 magara, sonra basa doner
let ZW = -1e9;   // v3.21: resim fonda suyun basladigi z (fit hesaplar); bunun arkasi su
// v6.6: her dunya 10 bolum; 9 dunya (90 bolum) bitince sira kayar (her turda baska dunyadan baslar), boylece 1000. bolum 1.'nin dunyasinda olmaz
function dunyaNo(L) { const b = Math.floor((L - 1) / 10), tur = Math.floor((L - 1) / 90); return (b + 4 * tur) % YSIRA.length; }
function fonOf(L) { return FONYENI && !K ? YFON[YSIRA[dunyaNo(L)]] : fonEski(L); }
function platAd(fo) { return fo.pn || (fo.f.startsWith('kar') ? 'platform_3' : fo.f.startsWith('sahil') ? 'platform_2' : 'platform_4'); }
// resim fonun (cover, ortali) ekrandaki yeri: resimdeki (fx, fy) oranlari -> ekran pikseli
function fonPx(fx, fy) { if (BGT) return [BGT.ox + fx * BGT.iw, BGT.oy + fy * BGT.ih, BGT.iw / 768]; const W = innerWidth, H = innerHeight, s = Math.max(W / 768, H / 1376); return [(W - 768 * s) / 2 + fx * 768 * s, (H - 1376 * s) / 2 + fy * 1376 * s, s]; }
// v10.21 (Adem: 'platformu rastgele yerlestiriyorsun'): FON HIZALAMA. Kamera yerlesince platform ayaginin ekrandaki yeri bulunur; fon resmi
// gerektigi kadar buyutulup kaydirilir ki resimde olculen zemin noktasi (cy, ortada) tam ayagin altina gelsin. Ekranda bosluk kalmaz. Kapatma: ?fonhiza=0
let BGT = null;
function fonHizala(fo, ax, ay) {
  const bg = $('bg'); BGT = null; if (!bg) return; if (Q.get('fonhiza') === '0' || !fo || !fo.yeni || fo.vid) { bg.style.backgroundSize = fo && fo.bs || ''; bg.style.backgroundPosition = fo && fo.bp || ''; return; }
  const W = innerWidth, H = innerHeight, cy = fo.cy, ih0 = Math.max(W / 768, H / 1376) * 1376;
  const ih = Math.max(ih0, ay / cy, (H - ay) / (1 - cy), (W / 768) * 1376), iw = ih * 768 / 1376;
  const ox = Math.min(0, Math.max(W - iw, ax - 0.5 * iw)), oy = ay - cy * ih;
  bg.style.backgroundSize = iw.toFixed(1) + 'px ' + ih.toFixed(1) + 'px'; bg.style.backgroundPosition = ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px'; BGT = { ox, oy, iw, ih };
}
function fonIsi(fo) {
  let d = $('bgisi'); if (!d) { d = document.createElement('div'); d.id = 'bgisi'; $('bg').after(d); }
  if (!fo || !fo.isi) { d.style.display = 'none'; return; }
  const [x, y, s] = fonPx(fo.isi[0], fo.isi[1]), r = 260 * s * fo.isi[2];
  Object.assign(d.style, { display: 'block', left: (x - r) + 'px', top: (y - r) + 'px', width: 2 * r + 'px', height: 2 * r + 'px' });
}
// v6.1: bolum tasarimindaki renkler artik boya degil; renk ailesine gore Adem'in kup modeline (orijinal rengiyle) ya da cam sekle donusur.
// Sutun tepeleri cogunlukla cam tepe sekli (kure, piramit, koni, kristal...), govdenin bir kismi cam yigin sekli olur. Bolume gore sabit.
const NOMETAL = { metal: 'tas', celik: 'tas' };   // v6.27: (Adem) metal kup ve sesi istemiyor
const COLFAM = { '#ff4256': 'kirmizi', '#ff6fcf': 'kirmizi', '#ff9a1f': 'ahsap', '#ffd23f': 'ahsapmetal', '#3d7bff': 'tas', '#a25cff': 'tas', '#22c8e8': 'tas', '#2fcf73': 'ahsapmetal' };
const MTEPE = ['piramitTas', 'kabak', 'buz'];   // v6.2: Adem'in modelleri de sutun tepesinde
function rnd3(a, b, c, d) { let h = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791) ^ (d * 2654435761); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
// v6.10 (Adem 17 Kas: 'mucevher de kalksin'): yakut/elmas mucevher ve mucevher karosu bolumlerde ayni renkte patili kupe doner
// (kup govdesi: ust uste duz oturur, havada duruyormus gibi gorunmez). Bolum verisi degismez; eski hal: ?mucevher=1
const MUCDEG = Q.get('mucevher') === '1' ? {} : { ksYakut: 'oyK', ksElmas: 'oyM', ksKaro: 'oyM' };
const mucDeg = (t) => MUCDEG[t] || t;
// v12.55 (Adem: 'her yeni cisimde ilk bolum sadece o cisim olsun, sonra kazanilan cisimlerden karma kule'): TANIT[L] bolumunde asil yapi yerine
// yalniz yeni gelen turlerden duzenli bir kule. Kup boyundakiler piramit, uzun olanlar tugla orgusu, uzun boylular sutun duvari. Hareket, engel yok.
const TANITQ = !/[?&]tanit=0/.test(location.search), TANY = new Map();
function tanitY(L) {
  if (TANY.has(L)) return TANY.get(L);
  const ts = TANIT[L].filter((t) => SEK.TUR[t] || KIND[t]), ol = (t) => { const o = olcu(t); return [o[0] * 2, o[1], o[2] * 2]; };
  const grup = {}; for (const t of ts.length ? ts : TANIT[L]) { const [w, h, d] = ol(t), k = w.toFixed(2) + 'x' + h.toFixed(2) + 'x' + d.toFixed(2); (grup[k] || (grup[k] = [])).push(t); }
  const T = Object.values(grup).sort((a, b) => b.length - a.length)[0] || ['oyK'], [w, h, d] = ol(T[0]), tur = (n) => T[n % T.length];
  const ozel = ts.some((t) => /^(ksTNT|hediye|yildiz|kkA|kkL|kola)/.test(t)), o = [], Dp = d > 1.2 ? 1 : 2;
  if (w > 1.5) { const n = Math.max(3, Math.min(8, Math.round(4 / h)));   // uzun: tugla orgusu (cift sira iki parca, tek sira ortada bir)
    for (let j = 0; j < n; j++) for (let k = 0; k < Dp; k++) { if (j % 2 === 0) { o.push([0, j * h, k, tur(j), 0]); o.push([w, j * h, k, tur(j + 1), 0]); } else o.push([w / 2, j * h, k, tur(j), 0]); } }
  else if (h > 1.5) { for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) for (let k = 0; k < Dp; k++) o.push([i * w, j * h, k, tur(i + j), 0]); }   // uzun boylu: 4 x 2 sutun
  else { const B = ozel ? 4 : 5; for (let l = 0; l < B; l++) for (let n = 0; n < B - l; n++) for (let k = 0; k < Dp; k++) o.push([(l / 2 + n) * w, l * h, k, tur(l), 0]); }   // kup: piramit
  if (MIMM && MIMM.ZENGIN && L >= 15) {   // v13.2: tanitim bolumu de dolu duvar (55+ parca): yeni blok dama duzeninde, aralari kasa / cam / TNT
    o.length = 0; const C = Math.max(3, Math.round(6 / w)), R = Math.max(2, Math.min(Math.floor(8.6 / h), Math.round(6 / h))), D = 2;
    const sertT = /Sutun|Tas|Kemer|Yildiz|oyA/.test(T[0]);   // agir (kirilmaz) yeni blok ustte: alt kat kirilinca duser
    const DOL = ['ksSandikC', 'ksSiseYC', 'ksSandikKC', 'ksBuzC'], tam = Math.abs(h - Math.round(h)) < 1e-6 && Math.abs(w - Math.round(w)) < 1e-6; let say = 0;
    for (let j = 0; j < R; j++) { const kay = w > 1.5 && j % 2 && !tam ? w / 2 : 0, n = kay ? C - 1 : C;
      for (let i = 0; i < n; i++) { const yeni = !tam || (sertT ? j === R - 1 || (j === R - 2 && i % 2 === 0) : w > 1.5 ? j % 2 === 0 : h > 1.5 ? (i + 2 * j) % 3 === 0 : (i + j) % 2 === 0), x0 = kay + i * w;
        for (let k = 0; k < D; k++) { if (yeni) { o.push([x0, j * h, k, tur(i + j), 0]); continue; }
          for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { say++; o.push([x0 - (w - 1) / 2 + a, j * h + b, k, say % 5 === 2 ? 'ksTNTC' : DOL[(a + b + i + k) % DOL.length], 0]); } } } }
  }
  const ad = (AILE[aileOf(T[0])] || ['Yeni Blok'])[0], Y = { ad: ad + ' Kulesi', veri: 1, tanit: 1, engel: [], top: Math.max(6, Math.min(12, Math.round(o.length / 4) + 4), L > 25 && TBOT[L] ? TBOT[L] + 2 : 0), ybot: L > 25 ? TBOT[L] || 0 : 0, make: () => o.map((c) => c.slice()) };
  TANY.set(L, Y); return Y;
}
function convertLevel(list, L) {
  list = list.map((c) => { if (typeof c[3] !== 'string' || !MUCDEG[c[3]]) return c; const d = c.slice(); d[3] = MUCDEG[c[3]]; return d; });
  let ia = 1e9, ib = -1e9; for (const [i] of list) { ia = Math.min(ia, i); ib = Math.max(ib, i); }
  const mir = (i) => Math.min(i - ia, ib - i);   // v6.5: sag-sol ayna: rastgele secimler simetrik
  const top = {}; for (const [i, j, k] of list) { const key = i + ',' + k; top[key] = Math.max(top[key] ?? -1, j); }
  return list.map(([i, j, k, col]) => {
    if (col[0] !== '#') return [i, j, k, col];
    const a = rnd3(L, Math.round(mir(i) * 2), j, Math.round(k * 2)), b = rnd3(L + 99, Math.round(mir(i) * 2), j, Math.round(k * 2));
    if (top[i + ',' + k] === j && a < 0.3) return [i, j, k, MTEPE[Math.floor(b * MTEPE.length)]];   // v6.4: cam sekiller kaldirildi
    return [i, j, k, COLFAM[col] || 'tas'];
  });
}
// v6.4: referans oyundaki gibi yuksek ve sik kuleler (renkler COLFAM ile Adem'in modellerine doner). Eski bolumlerin arasina girer.
// v6.5: (Adem) simetrik ve cesitli dizilimler. ayna(W) -> merkezden uzaklik. don: platform 360 derece doner (rad/sn).
const ayna = (W) => (i) => Math.round(Math.min(i, W - 1 - i));
const KULELER = [
  // v3.1: (Adem 10 Kas 2026) uc yeni yapi, kodla cizilen 3B sekillerle (sekil.js)
  { ad: 'Oyuncak Duvar', ek: 4, make: () => YAPI.duvar() },
  { ad: 'Buz Tapınağı', ek: 4, make: () => YAPI.tapinak() },
  { ad: 'Şeker Rafı', make: () => YAPI.raf() },
  // v3.11: (Adem 11 Kas) yeni kodla cizilen sekillerle uc yapi daha
  { ad: 'Pastane', ek: 4, make: () => YAPI.pastane() },
  { ad: 'Hediye Kulesi', ek: 4, make: () => YAPI.hediye() },
  { ad: 'Hazine Deposu', ek: 4, make: () => YAPI.depo() },
  { ad: 'Renkli Kule', make: () => { const m = ayna(5); return box([], 0, 4, 0, 9, 0, 1, (i) => [C.kir, C.sar, C.mav][m(i)]); } },
  { ad: 'Kayan Kule', pl: [{ x: 0, z: 0, kay: { a: 2.6, h: 1.1 } }], make: () => box([], 0, 3, 0, 7, 0, 1, (i, j) => (j % 3 === 2 ? C.sar : i === 0 || i === 3 ? C.kir : C.mav)) },
  { ad: 'Basamaklı Kule', make: () => { const o = []; [[0, 6, 0, 2, C.kir], [1, 5, 3, 5, C.sar], [2, 4, 6, 8, C.mav], [3, 3, 9, 9, 'altin']].forEach(([a, b, c, d, col]) => box(o, a, b, c, d, 0, 1, col)); return o; } },
  { ad: 'Dönen Kule', don: 0.55, make: () => box([], 0, 2, 0, 8, 0, 2, (i, j, k) => (j === 8 && i === 1 && k === 1 ? 'altin' : j % 3 === 2 ? C.sar : (i === 1 && k === 1) ? C.mav : C.kir)) },
  { ad: 'İkiz Platform', pl: [{ x: -4.3, z: 0 }, { x: 4.3, z: 0 }], make: () => { const yap = (n) => box([], 0, 2, 0, 7, 0, 1, (i, j) => (i === 0 || i === 2 || j === 0 || j === 7 ? C.tur : C.mav)).map((c) => (c.push(n), c)); return yap(0).concat(yap(1)); } },
  { ad: 'Kuleli Kale', make: () => { const o = box([], 0, 6, 0, 2, 0, 1, (i, j) => (j === 2 ? C.sar : C.mor)); box(o, 0, 1, 3, 7, 0, 1, (i, j) => (j === 7 ? C.sar : C.kir)); box(o, 5, 6, 3, 7, 0, 1, (i, j) => (j === 7 ? C.sar : C.kir)); box(o, 3, 3, 3, 4, 0, 1, (i, j) => (j === 4 ? 'altin' : C.mav)); return o; } },
  { ad: 'Piramit', make: () => { const o = []; for (let l = 0; l < 7; l++) box(o, l / 2, 6 - l / 2, l, l, 0, 1, l === 6 ? 'altin' : [C.kir, C.kir, C.sar, C.sar, C.mav, C.mav][l]); return o; } },
  { ad: 'Ön ve Arka', pl: [{ x: 0, z: -3.4 }, { x: 0, z: 3.2, kay: { a: 2.8, h: 0.9 } }], make: () => { const o = box([], 0, 5, 0, 5, 0, 1, (i, j) => (j % 2 ? C.sar : ayna(6)(i) === 2 ? C.mav : C.kir)).map((c) => (c.push(0), c)); return o.concat(box([], 0, 2, 0, 3, 0, 0, (i, j) => (j === 3 ? 'altin' : C.mor)).map((c) => (c.push(1), c))); } },
  { ad: 'Dönen Kale', don: 0.5, make: () => box([], 0, 3, 0, 6, 0, 3, (i, j, k) => (i > 0 && i < 3 && k > 0 && k < 3 ? (j === 0 ? 'fici' : null) : j === 6 ? C.sar : (i === 0 || i === 3) && (k === 0 || k === 3) ? C.mor : C.kir)).filter((c) => c[3]) },
  { ad: 'Çizgili Kule', make: () => box([], 0, 5, 0, 10, 0, 1, (i, j) => (Math.floor(j / 2) % 2 ? C.sar : ayna(6)(i) === 2 ? C.mav : C.kir)) },
  { ad: 'Dönen Piramit', don: 0.5, make: () => { const o = box([], 0, 4, 0, 1, 0, 4, (i, j, k) => (Math.min(i, k, 4 - i, 4 - k) === 0 ? C.kir : C.tur)); box(o, 1, 3, 2, 3, 1, 3, C.sar); box(o, 2, 2, 4, 5, 2, 2, (i, j) => (j === 5 ? 'altin' : C.mav)); return o; } },
  { ad: 'Kayan İkizler', pl: [{ x: -4.3, z: 0, kay: { a: 1.3, h: 1.3 } }, { x: 4.3, z: 0, kay: { a: 1.3, h: 1.3 } }], make: () => { const yap = (n) => box([], 0, 2, 0, 6, 0, 1, (i, j) => (j === 6 ? C.sar : i === 1 ? C.mav : C.kir)).map((c) => (c.push(n), c)); return yap(0).concat(yap(1)); } },
  { ad: 'Barut Kulesi', make: () => box([], 0, 4, 0, 9, 0, 1, (i, j, k) => (i === 2 && k === 0 && (j === 2 || j === 6) ? 'fici' : j % 4 === 3 ? C.sar : i === 2 ? C.mav : C.kir)) },
  { ad: 'Dev Kule', don: 0.45, make: () => box([], 0, 3, 0, 9, 0, 3, (i, j, k) => (j === 9 && (i === 1 || i === 2) && (k === 1 || k === 2) ? 'altin' : [C.kir, C.sar, C.mav][Math.floor(j / 3) % 3])) },
  // v6.16: (Adem 5 Kas 2026) yeni modellerle kuleler. Dikey sutunlar iki kat boyundadir (j ve j+1'i kaplar), ustlerine kup kati oturur.
  { ad: 'Buz Sütunları', make: () => { const o = []; box(o, 0, 4, 0, 0, 0, 1, 'buzDikey'); box(o, 0, 4, 2, 2, 0, 1, 'buz2'); box(o, 0, 4, 3, 3, 0, 1, 'buzDikey'); box(o, 0, 4, 5, 5, 0, 1, (i) => (i === 2 ? 'altin' : 'buz2')); return o; } },
  { ad: 'Ahşap Kule', make: () => { const o = []; box(o, 0, 3, 0, 2, 0, 1, 'ahsap2'); box(o, 0, 3, 3, 3, 0, 1, 'morDikey'); box(o, 0, 3, 5, 6, 0, 1, 'ahsap2'); o.push([0, 7, 0.5, 'kabak'], [3, 7, 0.5, 'kabak']); return o; } },
  { ad: 'Alev Kalesi', make: () => { const o = []; box(o, 0, 5, 0, 0, 0, 1, 'alevUzun'); box(o, 0, 5, 2, 2, 0, 1, (i, j, k) => ((i === 2 || i === 3) && k === 1 ? 'fici' : 'ahsap2')); box(o, 1, 4, 3, 3, 0, 1, 'alevUzun'); box(o, 1, 4, 5, 5, 0, 1, (i) => (i === 1 || i === 4 ? 'buz2' : 'ahsap2')); return o; } },
  { ad: 'Renkli Sütunlar', don: 0.4, make: () => { const m = ayna(5), SUT = ['alevUzun', 'morDikey', 'buzDikey']; const o = []; box(o, 0, 4, 0, 0, 0, 1, (i) => SUT[m(i)]); box(o, 0, 4, 2, 2, 0, 1, 'ahsap2'); box(o, 0, 4, 3, 3, 0, 1, (i) => SUT[2 - m(i)]); box(o, 0, 4, 5, 5, 0, 1, 'buz2'); box(o, 1, 3, 6, 6, 0, 1, (i) => (i === 2 ? 'altin' : 'ahsap2')); return o; } }
];
// sira: 1. bolum Recel Rafi, sonra her eski bolumden sonra bir kule
const LSIRA = (() => { const o = [], e = LEVELS.slice(); o.push(e.shift()); for (let i = 0; i < Math.max(e.length, KULELER.length); i++) { if (KULELER[i]) o.push(KULELER[i]); if (e[i]) o.push(e[i]); } return o; })();
// ================= Blok Smash 2. asama (Adem 9 Kas 2026) =================
// Bolum uretici: 1-31 el yapimi bolumler (LSIRA) bir kez oynanir; 32'den sonra her bolum kendi tohumundan uretilir, hicbiri tekrar etmez.
// Zorluk bolumle artar: daha saglam malzeme (tas, tugla, altin), daha az fici, donen/kayan platform ve hareketli engel daha sik.
function mul32(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const zorluk = (L) => Math.min(1, Math.max(0, (L - 1) / 100));
const USIF = ['Taş', 'Ahşap', 'Kızıl', 'Altın', 'Gizli', 'Eski', 'Dev', 'Sarı', 'Mor', 'Yüksek', 'Çifte', 'Kayıp', 'Güneş', 'Kum', 'Rüzgâr', 'Demir'];
function uretBolum(L) {
  const r = mul32(L * 7919 + 13), d = zorluk(L), ri = (a, b) => a + Math.floor(r() * (b - a + 1)), sec = (a) => a[Math.floor(r() * a.length)];
  if (L % 3 === 2) {   // v3.1: her uc bolumde bir yeni yapilardan biri, her seferinde baska olcu ve renkte
    const OY = ['oyK', 'oyY', 'oyM', 'oyS', 'oyP'], a = ri(0, 4), b = (a + ri(1, 4)) % 5, tip = Math.floor(L / 3) % 8;   // v4.3: 6 kale, 7 hazine kulesi
    if (tip >= 6) { const op2 = { d: ri(1, 2), sise: sec(['ksSiseM', 'ksSiseB']), sise2: sec(['ksSiseY', 'ksSiseM']), fici: sec(['ksFici', 'ksFiciK']) }; return { ad: sec(USIF) + (tip === 6 ? ' Kale' : ' Hazine Kulesi'), ek: 4, uretim: 1, make: () => (tip === 6 ? kaleYapi : hazineYapi)(op2) }; }
    const op = tip === 0 ? { r1: OY[a], r2: OY[b], kat: ri(1, 2), desen: ri(0, 3) } : tip === 1 ? { sut: ri(2, 4) } : tip === 2 ? { kat: ri(2, 3), kay: ri(0, 2) } : tip === 3 ? { kay: ri(0, 2), tepe: sec(['krM', 'krT']) } : tip === 4 ? { kat: ri(1, 2), kay: ri(0, 2) } : { sut: ri(2, 3), kay: ri(0, 1) };
    return { ad: sec(USIF) + ' ' + ['Duvar', 'Tapınak', 'Raf', 'Pastane', 'Hediye Kulesi', 'Depo'][tip], ek: 3, uretim: 1, make: () => YAPI[['duvar', 'tapinak', 'raf', 'pastane', 'hediye', 'depo'][tip]](op) };
  }
  if (Q.get('eski') !== '1') return uret2(L, d, fonEski(L).f === 'koy');   // v3.16: yeni uretici (eski kod asagida duruyor, ?eski=1)
  const KIRIK = [C.kir, C.tur, C.pem], SAGLAM = d > 0.45 ? [C.mav, C.sar, C.mor, 'tugla', 'altin'] : [C.mav, C.sar, C.yes, 'tugla'];
  // her kat (j) ve aynaya gore sutun (m) icin malzeme: saglam payi zorlukla artar; sag-sol simetrik kalir
  const ps = 0.18 + 0.5 * d, katR = [], memo = {};
  const mal = (m, j) => { const key = m + ',' + j; if (memo[key]) return memo[key]; if (!katR[j]) katR[j] = [sec(KIRIK), sec(SAGLAM), r()];
    const [a, b, s] = katR[j]; return (memo[key] = (s < ps ? b : a) === b && r() < 0.25 ? a : (s < ps ? b : a)); };
  const ozel = (o, sayi, tur) => { for (let n = 0; n < sayi && o.length; n++) { const c = o[Math.floor(r() * o.length)]; if (c[3][0] === '#' || c[3] === 'tugla') c[3] = tur; } };
  const SEKIL = ['Kale', 'Kule', 'Duvar', 'Piramit', 'Hisar', 'Merdiven', 'Sütunlar', 'İkizler'];
  const sk = SEKIL[(L * 5 + ri(0, 7)) % SEKIL.length];
  let o = [], pl = null, don = 0;
  const Hmax = Math.round(5 + 5 * d);
  if (sk === 'Duvar') { const W = ri(5, 7), H = ri(3, Hmax), m = ayna(W); box(o, 0, W - 1, 0, H - 1, 0, 1, (i, j) => mal(m(i), j)); }
  else if (sk === 'Kule') { const W = ri(3, 4), H = ri(6, Math.max(7, Hmax + 2)), D = r() < 0.5 ? W : 2, m = ayna(W); box(o, 0, W - 1, 0, H - 1, 0, D - 1, (i, j) => mal(m(i), j)); if (D === W && r() < 0.35 + 0.3 * d) don = 0.35 + 0.25 * r(); }
  else if (sk === 'Piramit') { const B = ri(5, 7), D = r() < 0.3 ? 3 : 2; for (let l = 0; l < B; l++) box(o, l / 2, B - 1 - l / 2, l, l, 0, D - 1, (i, j) => mal(0, j)); }
  else if (sk === 'Kale') { const W = 7, H = ri(2, 3), T = ri(H + 2, H + 3 + Math.round(3 * d)), m = ayna(W);
    box(o, 0, W - 1, 0, H - 1, 0, 1, (i, j) => mal(m(i) + 3, j)); box(o, 0, 1, H, T - 1, 0, 1, (i, j) => mal(m(i), j)); box(o, 5, 6, H, T - 1, 0, 1, (i, j) => mal(m(i), j)); box(o, 3, 3, H, H + 1, 0, 1, (i, j) => mal(2, j)); }
  else if (sk === 'Hisar') { const W = 4, H = ri(3, 4 + Math.round(3 * d)); box(o, 0, W - 1, 0, H - 1, 0, W - 1, (i, j, k) => (i > 0 && i < W - 1 && k > 0 && k < W - 1 && j < H - 1 ? null : mal(Math.min(i, k, W - 1 - i, W - 1 - k), j))); o = o.filter((c) => c[3]); if (r() < 0.5 + 0.3 * d) don = 0.3 + 0.2 * r(); }
  else if (sk === 'Merdiven') { const W = 7, m = ayna(W), b0 = ri(1, 2), st = ri(1, 2); for (let i = 0; i < W; i++) box(o, i, i, 0, b0 + m(i) * st, 0, 1, (ii, j) => mal(m(ii), j)); }
  else if (sk === 'Sütunlar') { const W = 7, H = ri(4, Hmax + 1), m = ayna(W); box(o, 0, W - 1, 0, 0, 0, 1, (i, j) => mal(9, j)); for (let i = 0; i < W; i += 2) box(o, i, i, 1, H, 0, 1, (ii, j) => mal(m(ii), j)); }
  else { const H = ri(5, Hmax + 2), yap = (n) => box([], 0, 2, 0, H - 1, 0, 1, (i, j) => mal(i === 1 ? 1 : 0, j)).map((c) => (c.push(n), c)); o = yap(0).concat(yap(1)); pl = [{ x: -4.3, z: 0 }, { x: 4.3, z: 0 }]; if (r() < 0.25 + 0.35 * d) pl.forEach((q) => (q.kay = { a: 1.3, h: 1 + 0.5 * d })); }
  if (!pl && !don && r() < 0.12 + 0.2 * d && sk !== 'Kale') pl = [{ x: 0, z: 0, kay: { a: 2.2 + r(), h: 0.8 + 0.5 * d } }];
  // telefon yorulmasin: en cok 110 blok, fazlasi en ust katlardan kesilir
  while (o.length > 110) { const jm = Math.max(...o.map((c) => c[1])); o = o.filter((c) => c[1] < jm); }
  // ozel bloklar: fici (yardimci, zorlukla azalir), cam/buz/jole, nadiren hediye (+2 top) ve yildiz
  ozel(o, Math.max(0, Math.round((1.6 - 1.4 * d) * r() * 1.5)), 'fici'); if (r() < 0.4) ozel(o, ri(1, 3), sec(['cam', 'buz', 'jole'])); if (r() < 0.2) ozel(o, 1, 'hediye'); if (r() < 0.25) ozel(o, 1, 'yildiz');
  if (d > 0.5 && r() < 0.3) ozel(o, 1, 'bomba');
  const Y = { ad: sec(USIF) + ' ' + sk, make: () => o.map((c) => c.slice()), uretim: 1 };
  if (pl) Y.pl = pl; if (don) Y.don = don;
  return Y;
}
// hareketli engeller: top yolunda donen kurek, sallanan kalkan, kayan tahta. 1-3 yok; 4, 7, 10 tanitim; sonra sansla.
// v10.27 (Adem: 'farkli engelleyiciler ilave edelim, engelleyici olan bolumleri arttiralim'): kayitli bolumlerde engel yoksa bolume gore
// (hep ayni) ~%45 olasilikla bir engel eklenir; havuzda yeni engeller (capa, surgulu kapi, inip kalkan duvar). Anahtarli kapi, giyotin,
// denge tahtasi ve cok platformlu bolumlere eklenmez. Eklenen engel basina +1 top (engKur). Eski: ?engel2=eski
const ENGACIL = [['kurek', 12], ['kalkan', 21], ['cark', 24], ['kayan', 31], ['capa', 42], ['surgu', 55], ['yukari', 68], ['papagan', 82], ['gulle', 97], ['balon', 113], ['fici3', 131], ['yengec', 152], ['ahtapot', 174], ['donerkapi', 198], ['martilar', 226]];   // v12.1: engelin ilk geldigi bolum
const ENGFAZLA = Q.get('engel2') !== 'eski', ENGHAVUZ = ['kurek', 'kalkan', 'kayan', 'capa', 'surgu', 'yukari'].concat(ENG4 ? ENG4HAVUZ : []);
function engelEk(L, Y) {
  const ve = Y.engel || []; if (Y.mimari) return ve;   /* v13.1: mimari bolumun engeli sirayla secildi (5 bolumde tekrar yok) */ if (ve.length || L < (SKS[L] ? 26 : 12) || Y.anahtar || Y.denge || (Y.pl && Y.pl.length > 1)) return ve;
  const r = mul32(L * 7919 + 31);
  // v12.1 (Adem: 'zorluk egrisi mutlaka olsun'): engeller sirayla acilir (her biri kendi bolumunde kartla tanitilir), siklik ilerledikce artar
  if (ENG4) { const ac = ENGACIL.filter(([, l]) => l <= L), yeni = ac.find(([, l]) => l === L); if (yeni) return [{ t: yeni[0], hiz: 0.85, ek: 2 }];
    if (r() > Math.min(0.62, 0.3 + L / 2400)) return ve; const t = ac[(L * 5 + Math.floor(L / 12)) % ac.length][0], d = zorluk(L); return [{ t, hiz: 0.9 + 0.4 * d, ek: ENG4HAVUZ.includes(t) ? 2 : 1 }]; }
  if (r() > 0.45) return ve;
  const t = ENGHAVUZ[Math.floor(r() * ENGHAVUZ.length)], d = zorluk(L);
  return [{ t, hiz: 0.9 + 0.4 * d, ek: ENG4HAVUZ.includes(t) ? 2 : 1 }];
}
function engelOf(L, Y) {
  if (Y && Y.asili) return [];   // v12.85: asili bolumde engel yok
  if (Y && Y.tanit) return [];   // v12.55: tanitim bolumunde engel yok, yalniz yeni blok
  { const qe = Q.get('engel'); if (['kapi', 'kapi2', 'giyotin', 'kurek', 'kalkan', 'kayan', 'capa', 'surgu', 'yukari'].concat(ENG4HAVUZ).includes(qe)) return [{ t: qe }]; }   // deneme: ?engel=<tur> her bolumde   // deneme: ?engel=kapi|kapi2|giyotin her bolumde
  if (Y && Y.veri) return ENGFAZLA ? engelEk(L, Y) : Y.engel;   // v5.0: kayitli bolumun engeli uretimde secildi
  if (FONYENIQ && !K && L === 9) return [{ t: 'kapi2' }]; if (FONYENIQ && !K && L === 14) return [{ t: 'giyotin' }];   // v3.21: yalniz resim fonda tanitim bolumleri
  if (L < 4) return [];
  if (L === 4) return [{ t: 'kurek' }]; if (L === 7) return [{ t: 'kalkan' }]; if (L === 10) return [{ t: 'kayan' }];
  const r = mul32(L * 104729 + 7), d = zorluk(L); if (r() > (ENGFAZLA ? 0.6 + 0.3 * d : 0.38 + 0.35 * d)) return [];
  const t = ENGFAZLA ? ENGHAVUZ[Math.floor(r() * ENGHAVUZ.length)] : ['kurek', 'kalkan', 'kayan'][Math.floor(r() * 3)];
  if (d > 0.4 && r() < 0.3 && !(Y.pl && Y.pl.length > 1)) return [{ t: 'kurek', x: -0.5, ters: 1 }, { t: 'kurek', x: 0.5 }];
  return [{ t, hiz: 1 + 0.6 * d }];
}
const UCACHE = new Map(); let DENE = null;   // v5.0: DENE: dogrulayicinin verdigi bolum (YP.dene)
function asansorMu(L) { return Q.get('asansor') === '1' || (Q.get('asansor') !== '0' && L >= 5 && L % 4 === 1); }
function levelOf(L) { const Y = levelOf0(L); if (MIMM && MIMM.ZENGIN && L >= 15 && Y && !Y.mimari && (Y.sekil != null || Y.tanit) && VBOT[L] && !Y.v2) { Y.top = topV2(L, VBOT[L], Y.sekil != null); Y.ybot = VBOT[L]; Y.v2 = 1; } return Y; }
function levelOf0(L) { if (PILOTQ && PLT) return PLT.Y;   /* PILOT */ if (ASLM && ASLM.ASILI_TEST[ASLQ]) return asiliY(); if (DENEQ) return DENEQ; if (K) return K.bolum(L); if (TANITQ && TANIT[L]) return tanitY(L); if (SKS[L]) return sekilY(L); if (mimMi(L)) return mimY(L); if (Q.get('eski') === '1' ? L <= LSIRA.length : L <= BOLUMLER.length) return Q.get('eski') === '1' ? LSIRA[L - 1] : BOLUMLER[L - 1]; if (DENE && DENE.L === L) return DENE.Y; { const v = bvY(L); if (v) return v; } if (!UCACHE.has(L)) UCACHE.set(L, uretBolum(L)); return UCACHE.get(L); }
// v6.13: kup listesindeki 5. alan platform numarasi (0, 1, ...); bolumun pl dizisi platformlarin yeri ve hareketi

// ---------------- fizik ----------------
// v12.61 (Adem 26 Kas: 'tek vurusla bircok sekil ucuyor, daha agir olmali, balon gibi olmamali'): AGIR fizik. Eski: ?agir=0
const AGIR = Q.get('agir') !== '0';
const KAGIR = AGIR ? 4 : 1.8;
const KMIN = AGIR ? 1 : 0;   // en hafif blok bile bu taban kutlenin altinda olmaz (makaron, kola, kurabiye balon gibi ucmasin)   // v6.10: 2 de zordu (v6.9), 3 cok zordu   // v6.8: (Adem) kupler hafif (kagit gibi) hissettiriyordu: tum kup kutleleri bu katsayiyla carpilir
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, Q.get('agir') !== '0' ? -38 : -32, 0) });   // v6.8: (Adem) kupler agir dussun
world.broadphase = new CANNON.SAPBroadphase(world); world.allowSleep = true; world.solver.iterations = 14; world.solver.tolerance = 0.0005;
// ozel malzemelerin kendi Material'i var; onlarla carpismada surtunme/sekme iki tarafin carpimidir (cannon-es)
const PM = { cube: new CANNON.Material({ friction: 0.62, restitution: 0.2 }), ball: new CANNON.Material({ friction: 0.45, restitution: 0.5 }), plat: new CANNON.Material({ friction: 0.65, restitution: 0.25 }) };
world.addContactMaterial(new CANNON.ContactMaterial(PM.cube, PM.cube, { friction: Q.get('agir') !== '0' ? 0.6 : 0.48, restitution: 0 }));   // v6.7: eski 0.38, biraz daha tutunur
world.addContactMaterial(new CANNON.ContactMaterial(PM.cube, PM.plat, { friction: 0.45, restitution: 0 }));
world.addContactMaterial(new CANNON.ContactMaterial(PM.ball, PM.cube, { friction: 0.2, restitution: Q.get('agir') !== '0' ? 0.08 : 0.25 }));
world.addContactMaterial(new CANNON.ContactMaterial(PM.ball, PM.plat, { friction: 0.3, restitution: 0.3 }));
const platBody = new CANNON.Body({ mass: 0, material: PM.plat }); platBody.collisionFilterGroup = 4; world.addBody(platBody);   // v6.11: mermi (grup 2) platforma carpmaz
const GB = new CANNON.Body({ mass: 0, material: PM.plat }); GB.addShape(new CANNON.Plane()); GB.quaternion.setFromEuler(-Math.PI / 2, 0, 0); GB.position.y = GY; world.addBody(GB);
const SHBOX = new THREE.BoxGeometry(1, 1, 1), GOLGEM = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const CUBESHAPE = new CANNON.Box(new CANNON.Vec3(S / 2, S / 2, S / 2)), FICISHAPE = new CANNON.Cylinder(FR, FR, S, 16);

// ---------------- oyun durumu ----------------
let LV = 1, g = null;
const cubes = [], balls = [], CUBE_OF = new Map();
function clearLevel() {
  clearPX(); if (PAT) PAT.temizle(); if (ASL) ASL.temizle();
  for (const c of cubes) { world.removeBody(c.body); scene.remove(c.mesh); if (c.cr) { scene.remove(c.cr); c.cr.material.dispose(); } if (c.rim) { scene.remove(c.rim); c.rim = null; } }   // v6.29: onceki bolumden kalan kar/kum yiginlari sahnede kaliyordu
  for (const b of balls) { world.removeBody(b.body); scene.remove(b.mesh); }
  for (const d of DEB) scene.remove(d.m); for (const s of SPL) scene.remove(s.m);
  CUBE_OF.clear(); cubes.length = 0; balls.length = 0; DEB.length = 0; SPL.length = 0;
}
// ---------------- hareketli engeller (Blok Smash 2. asama) ----------------
// Yapinin onunde, top yolunda: donen kurek, sallanan kalkan, kayan tahta. Kinematik govde: kupleri iter, ona carpan top hizinin
// cogunu kaybeder ve kup kiramaz (top bosa gider). Zamanlamayi oyuncu tutturur.
const ENG = [];
const ENGTAH = canvasTex(256, 64, (x, w, h) => {
  x.fillStyle = '#b8783a'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { x.strokeStyle = 'rgba(' + (i % 2 ? '120,70,30' : '220,160,95') + ',0.45)'; x.lineWidth = 1 + (i % 3); x.beginPath(); const y = (i * 37) % h; x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + 2); x.stroke(); }
  x.fillStyle = 'rgba(70,38,14,0.55)'; x.fillRect(0, 0, w, 5); x.fillRect(0, h - 5, w, 5); x.fillRect(0, 0, 5, h); x.fillRect(w - 5, 0, 5, h);
  x.fillStyle = '#6f7680'; for (const px of [16, w - 16]) for (const py of [14, h - 14]) { x.beginPath(); x.arc(px, py, 5, 0, 7); x.fill(); }
});
const ENGM = { tahta: new THREE.MeshStandardMaterial({ map: ENGTAH, roughness: 0.72 }), kirmizi: new THREE.MeshStandardMaterial({ color: '#e8333f', roughness: 0.35, emissive: '#5a0010', emissiveIntensity: 0.25 }),
  beyaz: new THREE.MeshStandardMaterial({ color: '#fff6e8', roughness: 0.4 }), altin: new THREE.MeshStandardMaterial({ color: '#ffc531', roughness: 0.28, metalness: 0.65, emissive: '#6a4200', emissiveIntensity: 0.35 }) };
if (B3K.mcRenk) { const ma = B3K.mcRenk('metal', '#ffc531'); if (ma) ENGM.altin = ma; }   // v10.34: engel altini matcap metal (blok3b.js), eski: ?mc2=0
const KAPIEN = 508 / 512, KAPITEX = PTL.load('engel/kapi.webp?v=1'); KAPITEX.colorSpace = THREE.SRGBColorSpace; KAPITEX.anisotropy = 8;
ENGM.kapi = new THREE.MeshStandardMaterial({ map: KAPITEX, roughness: 0.6, metalness: 0.15 }); ENGM.demir = new THREE.MeshStandardMaterial({ color: '#4a4f58', roughness: 0.45, metalness: 0.7 });
function kapiSekil(w, h) {   // kemerli ust, resmin dis cizgisi; doku merkezden olculur
  const hw = w / 2, hh = h / 2, ar = h * 0.1, s = new THREE.Shape();
  s.moveTo(-hw, -hh); s.lineTo(hw, -hh); s.lineTo(hw, hh - ar); s.quadraticCurveTo(hw * 0.92, hh, 0, hh); s.quadraticCurveTo(-hw * 0.92, hh, -hw, hh - ar); s.lineTo(-hw, -hh);
  KAPITEX.repeat.set(1 / w, 1 / h); KAPITEX.offset.set(0.5, 0.5); return s;
}
// ================= v3.21 (Adem) anahtarli kapi ve giyotin =================
// Anahtarli kapi (?engel=kapi2; ?fon=yeni'de 9. bolum): arkada yuksek platformdaki yapi iki kanatli, tas cerceveli dev kapiyla ortulu.
// Ondeki kucuk yapida altin ANAHTAR KUP var; kup dusunce/kirilinca anahtar yay cizip kilide ucar, bir tur doner, klik, kanatlar iki yana kayar.
// Kapi kirilmaz; kapaliyken carpan top yavaslar ve kup kiramaz. Giyotin (?engel=giyotin; ?fon=yeni'de 14. bolum): ustten ve alttan dişli
// celik ceneler ortada birlesip yapiyi orter; kapanmadan once kirmizi parlama + sing sesi; kapaliyken carpan top parcalanir.
let AKUP = -1;
function anahtarBolum(Y0) {
  const m0 = Y0.make(), say = {}; for (const c of m0) say[c[4] || 0] = (say[c[4] || 0] || 0) + 1;
  let pa = 0; for (const k in say) if (say[k] > (say[pa] || 0)) pa = +k;
  let ana = m0.filter((c) => (c[4] || 0) === pa).map((c) => [c[0], c[1], c[2], c[3], 0]);
  while (ana.length > 36) { const jm = Math.max(...ana.map((c) => c[1])); ana = ana.filter((c) => c[1] < jm); }   // tanitim: arkadaki yapi en cok 36 kup
  const sik = {}; for (const c of ana) if (typeof c[3] === 'string' && c[3] !== 'altin') sik[c[3]] = (sik[c[3]] || 0) + 1;
  const rk = Object.keys(sik).sort((a, b) => sik[b] - sik[a]), r0 = rk[0] || 'tas', r1 = rk[1] || r0;
  const on = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) for (let k = 0; k < 1; k++) on.push([i, j, k, (i + j) % 2 ? r1 : r0, 1]);
  const ai = on.findIndex((c) => c[0] === 1 && c[1] === 1 && c[2] === 0); on[ai][3] = 'altin';
  const Y = Object.assign({}, Y0, { anahtar: 1, don: 0, ek: (Y0.ek || 0) + 6, pl: [{ x: 0, z: 0 }, { x: 0, z: 0 }] });
  Y.make = () => ana.map((c) => c.slice()).concat(on.map((c) => c.slice())); Y.anahtarI = ana.length + ai;
  return Y;
}
// v6.8 (Adem 17 Kas, referans video: 'metal engele degince metal ses cikiyor'): kisa, parlak metal 'klank'.
// Eski metal kaydi 2 sn cinliyordu (Adem begenmemisti); bu ses 0.35 sn icinde soner: carpma tiki + 4 uyumsuz (inharmonik) metal frekansi.
// Engel (kurek, kalkan, kayan, giyotin) ve altin/metal kupe carpan topta calar. Eski: ?metal=0.
const KLANK = Q.get('metal') !== '0';
// v6.10 (Adem 17 Kas: 'kupe degen top metal ses cikariyor, rahatsiz ediyor'): kuplerde metal ses kapali; yalniz engellerde kalir. Eski: ?metalkup=1
const KLANKKUP = Q.get('metalkup') === '1';
let KLT = 0;
function klank(s, perde) {
  if (!AC || !KLANK) return; const now = AC.currentTime; if (now - KLT < 0.06) return; KLT = now;
  s = Math.max(0.25, Math.min(1.2, s || 0.8)); const o = out(), t = now + 0.005, f0 = (perde || 880) * (0.94 + Math.random() * 0.12) * RS;
  const ana = AC.createGain(); ana.gain.value = 0.32 * s * VS; ana.connect(o);
  [[1, 1, 0.34], [2.32, 0.55, 0.22], [4.25, 0.32, 0.13], [6.63, 0.18, 0.08]].forEach(([r, a, d]) => {
    const os = AC.createOscillator(), gg = AC.createGain(); os.type = 'sine'; os.frequency.value = f0 * r;
    gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(a, t + 0.002); gg.gain.exponentialRampToValueAtTime(0.0001, t + d * (0.8 + 0.4 * s));
    os.connect(gg); gg.connect(ana); os.start(t); os.stop(t + d + 0.1);
  });
  // carpma tiki: cok kisa, tiz gurultu
  const n = Math.floor(AC.sampleRate * 0.02), buf = AC.createBuffer(1, n, AC.sampleRate), dd = buf.getChannelData(0);
  for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const src = AC.createBufferSource(), bp = AC.createBiquadFilter(), gn = AC.createGain(); src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 3800; bp.Q.value = 0.8; gn.gain.value = 0.9;
  src.connect(bp); bp.connect(gn); gn.connect(ana); src.start(t);
}
function e2Ses(tip) {
  if (!AC) return; const o = out(), t = AC.currentTime;
  const ton = (f, v, d, ty, t0) => { const os = AC.createOscillator(), gg = AC.createGain(); os.type = ty || 'sine'; os.frequency.value = f; gg.gain.setValueAtTime(0.0001, t + (t0 || 0)); gg.gain.exponentialRampToValueAtTime(v, t + (t0 || 0) + 0.004); gg.gain.exponentialRampToValueAtTime(0.0001, t + (t0 || 0) + d); os.connect(gg); gg.connect(o); os.start(t + (t0 || 0)); os.stop(t + (t0 || 0) + d + 0.05); };
  if (tip === 'klik') { ton(2400, 0.25, 0.05, 'square'); ton(1600, 0.2, 0.08, 'triangle', 0.07); ton(900, 0.15, 0.12, 'sine', 0.07); }
  else if (tip === 'sing') { ton(2793, 0.12, 0.9); ton(4186, 0.06, 0.6); ton(3520, 0.05, 0.7, 'triangle'); }
  else if (tip === 'kapan') { ton(140, 0.35, 0.25, 'square'); ton(1900, 0.08, 0.35); play('tas', 0.5, 0.7); }
  // v10.27 (Adem: 'kilit daha gercekci ve sesli acilsin'): anahtar ucusu, kilit mandali, kilit acilisi, kapi gicirtisi ve kapanis gumu
  else if (tip === 'vuus') gurultu(0.75, 400, 2600, 0.18, 'bandpass', 1.2);
  else if (tip === 'tik') { ton(3100, 0.12, 0.03, 'square'); ton(1250, 0.1, 0.05, 'triangle', 0.008); gurultu(0.03, 4200, 4200, 0.25, 'bandpass', 2); }
  else if (tip === 'klonk') { if (KLANK) klank(1.15, 330); ton(95, 0.4, 0.35, 'sine'); ton(190, 0.18, 0.22, 'triangle'); gurultu(0.18, 900, 250, 0.35, 'lowpass', 0.7); }
  else if (tip === 'gicir') {   // eski menteşe/ray gicirtisi: titreyen testere dalgasi, dar bant suzgec
    const d = 1.25, os = AC.createOscillator(), lf = AC.createOscillator(), lg = AC.createGain(), bp = AC.createBiquadFilter(), gg = AC.createGain();
    os.type = 'sawtooth'; os.frequency.setValueAtTime(118, t); os.frequency.linearRampToValueAtTime(86, t + d); lf.frequency.value = 23; lg.gain.value = 14; lf.connect(lg); lg.connect(os.frequency);
    bp.type = 'bandpass'; bp.frequency.setValueAtTime(950, t); bp.frequency.linearRampToValueAtTime(650, t + d); bp.Q.value = 7;
    gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(0.16 * VS, t + 0.08); gg.gain.setValueAtTime(0.16 * VS, t + d * 0.7); gg.gain.exponentialRampToValueAtTime(0.0001, t + d);
    os.connect(bp); bp.connect(gg); gg.connect(o); os.start(t); lf.start(t); os.stop(t + d + 0.05); lf.stop(t + d + 0.05);
    gurultu(d, 500, 300, 0.07, 'lowpass', 0.5);   // tas ustunde surtunme
  }
  else if (tip === 'gum') { ton(62, 0.5, 0.5, 'sine'); ton(124, 0.2, 0.25, 'triangle'); gurultu(0.3, 700, 160, 0.4, 'lowpass', 0.6); play('tas', 0.45, 0.6); }
}
// suzulmus gurultu: d sn, frekans f0 -> f1 kayar, v ses, tur filtre, q
function gurultu(d, f0, f1, v, tur, q) {
  if (!AC) return; const t = AC.currentTime, n = Math.floor(AC.sampleRate * d), buf = AC.createBuffer(1, n, AC.sampleRate), dd = buf.getChannelData(0);
  for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1;
  const src = AC.createBufferSource(), fl = AC.createBiquadFilter(), gg = AC.createGain(); src.buffer = buf; fl.type = tur; fl.Q.value = q || 1;
  fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + d);
  gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(v * VS, t + Math.min(0.03, d * 0.3)); gg.gain.exponentialRampToValueAtTime(0.0001, t + d);
  src.connect(fl); fl.connect(gg); gg.connect(out()); src.start(t);
}
function anahtarMesh(s) {
  const g = new THREE.Group(), m = ENGM.altin;
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.3 * s, 0.09 * s, 10, 24), m); bow.position.z = 0.55 * s; bow.rotation.y = Math.PI / 2; g.add(bow);
  const sap = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * s, 0.075 * s, 1.0 * s, 10), m); sap.rotation.x = Math.PI / 2; g.add(sap);
  for (const [z, h] of [[-0.42, 0.26], [-0.25, 0.18]]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.07 * s, h * s, 0.1 * s), m); d.position.set(0, -h * s / 2, z * s); g.add(d); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  E3.boya(g, new Map([[m, ['#ffc41c', 'kutu']]]));   // v11.1
  return g;
}
function kapiDoku() {
  return PTD.kapi || (PTD.kapi = canvasTex(256, 512, (x, w, h) => {
    const rk = ['#7a4a26', '#6c4021', '#85532b', '#71441f'];
    for (let i = 0; i < 4; i++) { x.fillStyle = rk[i]; x.fillRect(i * 64, 0, 64, h); x.strokeStyle = 'rgba(40,20,6,.35)'; x.lineWidth = 1.5;
      for (let k = 0; k < 6; k++) { const x0 = i * 64 + 6 + Math.random() * 52; x.beginPath(); x.moveTo(x0, 0); for (let y = 32; y <= h; y += 32) x.lineTo(x0 + (Math.random() - 0.5) * 5, y); x.stroke(); }
      x.fillStyle = 'rgba(25,12,4,.7)'; x.fillRect(i * 64, 0, 4, h); }
  }));
}
function kilitDoku() {
  return PTD.kilit || (PTD.kilit = canvasTex(128, 160, (x, w, h) => {
    const gg = x.createLinearGradient(0, 0, w, h); gg.addColorStop(0, '#fff3a8'); gg.addColorStop(0.5, '#f2bd3a'); gg.addColorStop(1, '#a8740e'); x.fillStyle = gg; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#7a4e08'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8);
    x.fillStyle = '#2a1a06'; x.beginPath(); x.arc(w / 2, h * 0.42, 17, 0, 6.283); x.fill(); x.beginPath(); x.moveTo(w / 2 - 9, h * 0.45); x.lineTo(w / 2 + 9, h * 0.45); x.lineTo(w / 2 + 14, h * 0.75); x.lineTo(w / 2 - 14, h * 0.75); x.fill();
    x.fillStyle = '#fff6c8'; for (const [a, b] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) { x.beginPath(); x.arc(a, b, 6, 0, 6.283); x.fill(); }
  }));
}
// kapi: E.grp merkezi kapinin alt-orta noktasi; kanatlar E.sol / E.sag
function kapi2Kur(E, grp, body) {
  const q = PLS[0], w = 2 * q.r + 0.5, h = Math.max(3, TOPY - q.cy + 0.6), z = q.z + q.rz + 0.45, demir = ENGM.demir;
  const tas = ptMat('#ffffff', 0.85, 0, { map: ptDoku('acik') }), ah = new THREE.MeshStandardMaterial({ map: kapiDoku(), roughness: 0.75 });
  kapiDoku().repeat.set(1, 1);
  E.x0 = 0; E.y0 = q.cy; E.z0 = z; E.w2 = w / 2; E.h = h; E.ky = h * 0.5;
  const kanat = (sg) => {
    const k = new THREE.Group(), ww = w / 2;
    const lv = new THREE.Mesh(new THREE.BoxGeometry(ww, h, 0.36), ah); lv.position.set(sg * ww / 2, h / 2, 0); lv.castShadow = lv.receiveShadow = true; k.add(lv);
    const uv = lv.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * ww / 2.4, uv.getY(i) * h / 4.8);
    const st = []; for (const fy of [0.14, 0.5, 0.86]) { const b = new THREE.Mesh(new THREE.BoxGeometry(ww - 0.1, 0.26, 0.46), demir); b.position.set(sg * ww / 2, h * fy, 0); b.castShadow = true; k.add(b); for (let xx = 0.3; xx < ww - 0.15; xx += 0.55) st.push([sg * xx, h * fy, 0.24]); }
    for (const fy of [0.32, 0.68]) for (let xx = 0.3; xx < ww - 0.15; xx += 0.9) st.push([sg * xx, h * fy, 0.19]);
    k.add(ptDizi(new THREE.SphereGeometry(0.08, 8, 6), ptMat('#9aa2ac', 0.3, 0.8), st));
    const ken = new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.42), demir); ken.position.set(sg * 0.08, h / 2, 0); k.add(ken);
    grp.add(k); return k;
  };
  E.sol = kanat(-1); E.sag = kanat(1);
  const ck = 0.75, cer = [[-w / 2 - ck / 2, h / 2 + 0.1, ck, h + 0.2], [w / 2 + ck / 2, h / 2 + 0.1, ck, h + 0.2]];
  for (const [x, y, ww, hh] of cer) { const p = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, 0.8), tas); p.position.set(x, y, -0.05); p.castShadow = p.receiveShadow = true; grp.add(p); }
  const ust = new THREE.Mesh(new THREE.BoxGeometry(w + 2 * ck + 0.3, 0.75, 0.9), tas); ust.position.set(0, h + 0.375, -0.05); ust.castShadow = true; grp.add(ust);
  const esik = new THREE.Mesh(new THREE.BoxGeometry(w + 2 * ck, 0.2, 0.9), tas); esik.position.set(0, 0.1 - 0.2, -0.05); grp.add(esik);
  grp.add(ptDizi(new THREE.BoxGeometry(0.95, 0.95, 0.95), demir, [[-w / 2 - ck / 2, h + 0.375, 0], [w / 2 + ck / 2, h + 0.375, 0], [-w / 2 - ck / 2, 0.25, 0], [w / 2 + ck / 2, 0.25, 0]]));
  const kil = new THREE.Group(), pl = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.25, 0.16), [ENGM.altin, ENGM.altin, ENGM.altin, ENGM.altin, ptMat('#ffffff', 0.3, 0.5, { map: kilitDoku(), emissive: '#6a4200', emissiveIntensity: 0.3 }), ENGM.altin]);
  kil.add(pl);
  if (ENGYENI) {   // v10.27: gercek asma kilit: govdenin ustunde U kanca (acilinca yukari firlar ve doner), kanca ayaklari govdeye girer
    pl.geometry.dispose(); pl.geometry = new THREE.BoxGeometry(1.0, 0.95, 0.42); pl.position.y = -0.1;
    const kc = new THREE.Group(), kgeo = new THREE.TorusGeometry(0.3, 0.085, 10, 22, Math.PI); kc.add(new THREE.Mesh(kgeo, ENGM.demir));
    for (const x of [-0.3, 0.3]) { const ay = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.4, 10), ENGM.demir); ay.position.set(x, -0.2, 0); kc.add(ay); }
    kc.position.y = 0.42; kil.add(kc); E.kanca = kc;
  } else { const hl = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 8, 20), ENGM.altin); hl.position.set(0, -0.85, 0.1); kil.add(hl); }
  kil.position.set(0, E.ky, 0.3); grp.add(kil); E.kil = kil;
  E3.boya(grp, new Map([[demir, ['#5b68b8', 'kutu']], [tas, ['#b9c4ec', 'tas']], [ah, ['#f5922e', 'tahta', 2]], [ENGM.altin, ['#ffc41c', 'kutu']]]));   // v11.1
  engKutu(body, w / 2, h / 2, 0.3, 0, h / 2); body.position.set(0, q.cy, z); grp.position.set(0, q.cy, z);
  E.durum = 'kapali'; E.kup = cubes[AKUP] || null;
  if (E.kup) { const am = anahtarMesh(0.62); am.position.set(0, 0, S / 2 + 0.05); am.rotation.x = -Math.PI / 2; E.kup.mesh.add(am); E.kup.anahtar = E; E.km = am; E.kup.body.addEventListener('collide', (ev) => { const b = balls.find((q) => q.body === ev.body); if (b && !b.eng && E.durum === 'kapali') E.vur = 1; });
    const par = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color: '#ffd23f', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); par.scale.setScalar(S * 1.9); scene.add(par); E.par = par; }
}
// v12.20 ?dost=1: kupun onunde kameraya donuk rozet: turkuaz daire, krem kenar, altin anahtar (blok ~30 px: iri ve kontrastli)
let DROZ = null;
function dostRozet() { if (DROZ) return DROZ; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fillStyle = '#fff4d6'; x.fill(); x.beginPath(); x.arc(64, 64, 50, 0, 7); const gr = x.createRadialGradient(54, 50, 6, 64, 64, 52); gr.addColorStop(0, '#3fd2e6'); gr.addColorStop(1, '#0b7f99'); x.fillStyle = gr; x.fill();
  DROZ = new THREE.CanvasTexture(cv); DROZ.colorSpace = THREE.SRGBColorSpace;
  const im = new Image(); im.onload = () => { x.save(); x.translate(64, 64); x.rotate(-0.6); const w = 96, h = w * im.height / im.width; x.shadowColor = 'rgba(40,20,0,.55)'; x.shadowBlur = 4; x.shadowOffsetY = 2; x.drawImage(im, -w / 2, -h / 2, w, h); x.restore(); DROZ.needsUpdate = true; };   // v12.25 Gemini anahtari
  im.src = '../karakter/dost/anahtar.webp?v=1'; return DROZ; }
function anahtarUc(c) {
  const E = c.anahtar; if (!E || E.durum !== 'kapali') return;
  if (E.km) c.mesh.remove(E.km);
  E.durum = 'uc'; E.ta = g.t; E.p0 = new THREE.Vector3().copy(c.body.position);
  E.p1 = new THREE.Vector3(E.x0, E.y0 + E.ky, E.z0 + 1.1); E.pc = E.p0.clone().lerp(E.p1, 0.5); E.pc.y = Math.max(E.p0.y, E.p1.y) + 3.5;
  E.key = anahtarMesh(1); scene.add(E.key); E.key.position.copy(E.p0); sfx('bonus'); burst(E.p0.clone(), '#ffd23f', 16, 6); if (ENGYENI) e2Ses('vuus');
}
function kapi2Kare(E, t) {
  if (E.par) { if (E.durum === 'kapali' && E.kup && !E.kup.gone) { E.par.visible = true; E.par.position.copy(E.kup.body.position); E.par.material.opacity = 0.35 + 0.2 * Math.sin(t * 4); } else E.par.visible = false; }
  if (E.vur && E.durum === 'kapali' && E.kup && !E.kup.out) { E.vur = 0; breakBlock(E.kup, null, 16); }   // topun dogrudan carptigi anahtar kup kirilir
  if (E.durum === 'kapali' || E.durum === 'acik') return;
  const k = t - E.ta, a = E.key;
  if (E.durum === 'uc') {
    const u = Math.min(1, k / 1.1), e = u * u * (3 - 2 * u), v = 1 - e;
    a.position.set(v * v * E.p0.x + 2 * v * e * E.pc.x + e * e * E.p1.x, v * v * E.p0.y + 2 * v * e * E.pc.y + e * e * E.p1.y, v * v * E.p0.z + 2 * v * e * E.pc.z + e * e * E.p1.z);
    a.rotation.set(0, (1 - e) * Math.PI * 4, 0); a.scale.setScalar(0.7 + 0.3 * e);
    if (u >= 1) { E.durum = 'gir'; E.ta = t; }
  } else if (E.durum === 'gir') {
    const u = Math.min(1, k / 0.3); a.position.z = E.p1.z - 0.75 * u; if (u >= 1) { E.durum = 'don'; E.ta = t; if (ENGYENI) { e2Ses('tik'); E.tk = 0; } }
  } else if (E.durum === 'don') {
    const sure = ENGYENI ? 0.75 : 0.5, u = Math.min(1, k / sure); a.rotation.z = u * u * (3 - 2 * u) * Math.PI * (ENGYENI ? 0.5 : 2);   // v10.27: anahtar gercekteki gibi ceyrek tur doner, mandal tikirdar
    if (ENGYENI && E.tk < 3 && k > 0.15 + E.tk * 0.17) { E.tk++; e2Ses('tik'); E.kil.position.x = (E.tk % 2 ? 0.03 : -0.03); }
    if (u >= 1) { E.durum = 'ac'; E.ta = t; E.kil.position.x = 0; if (ENGYENI) e2Ses('klonk'); else e2Ses('klik'); buzz(40); shake = Math.max(shake, 0.35); world.removeBody(E.body); E.bgit = 1;
      const p = new THREE.Vector3(E.x0, E.y0 + E.ky, E.z0 + 0.4); burst(p, '#ffd23f', 28, 9); burst(p.clone().add(new THREE.Vector3(0, 0.6, 0)), '#fff2a0', 14, 6); }
  } else if (E.durum === 'ac' && ENGYENI) {
    // v10.27 (Adem: 'kilit ucup aciliyor, daha gercekci ve sesli olsun'): kanca yukari firlar ve yana doner; kilit anahtarla birlikte yere duser
    // (kuculup kaybolmaz); sonra kanatlar gicirdayarak iki yana kayar, dipten toz kalkar, sonunda ağır gum.
    if (E.kanca) { const u = Math.min(1, k / 0.18); E.kanca.position.y = 0.42 + 0.28 * u; E.kanca.rotation.y = Math.min(1, Math.max(0, (k - 0.12) / 0.25)) * 1.3; }
    const kd = Math.max(0, k - 0.35), dy = 0.5 * 26 * kd * kd, yy = E.ky - dy;
    if (yy > -E.y0 - 2) { E.kil.position.y = yy; E.kil.rotation.z = kd * 1.6; E.kil.position.x = kd * 0.6; a.position.y = E.y0 + E.ky - dy; a.rotation.x = kd * 2.4; }
    else if (E.kil.visible) { E.kil.visible = false; scene.remove(a); }
    if (k > 0.5 && !E.gc) { E.gc = 1; e2Ses('gicir'); for (const sg of [-1, 1]) burst(new THREE.Vector3(E.x0 + sg * E.w2 * 0.5, E.y0 + 0.2, E.z0 + 0.3), '#c8b08a', 10, 3); }
    const u = Math.min(1, Math.max(0, (k - 0.5) / 1.3)), e = u < 1 ? 1 - (1 - u) ** 3 : 1, dx = E.w2 * 1.02 * e;
    E.sol.position.x = -dx; E.sag.position.x = dx;
    if (u >= 1 && !E.gum) { E.gum = 1; e2Ses('gum'); buzz(30); shake = Math.max(shake, 0.2); for (const sg of [-1, 1]) burst(new THREE.Vector3(E.x0 + sg * E.w2 * 1.6, E.y0 + 0.4, E.z0 + 0.3), '#c8b08a', 12, 4); }
    if (u >= 1 && !E.kil.visible) { E.durum = 'acik'; }
  } else if (E.durum === 'ac') {
    const u = Math.min(1, k / 1.1), e = u * u * (3 - 2 * u), dx = E.w2 * 1.02 * e;
    E.sol.position.x = -dx; E.sag.position.x = dx; const s = Math.max(0.001, 1 - e * 1.4); E.kil.scale.setScalar(s); a.scale.setScalar(s);
    if (u >= 1) { E.durum = 'acik'; scene.remove(a); E.kil.visible = false; }
  }
}
function giyotinKur(E, grp, body, d) {
  const w = 2 * R + 0.8, zg = RZ + 1.0, ym = Math.min(TOPY / 2, 2.8), ht = TOPY + 0.5 - ym, hb = ym + 0.25, dis = 0.45, pit = 0.62;
  E.x0 = 0; E.y0 = 0; E.z0 = zg; E.ym = ym; E.ht = ht; E.hb = hb; E.dis = dis;
  E.To = 2.5 - 0.8 * d; E.Tc = 1.2 + 0.6 * d; E.P = E.To + 0.6 + 0.3 + E.Tc + 0.5;
  const celik = new THREE.MeshStandardMaterial({ color: '#c3ccd6', roughness: 0.28, metalness: 0.75, emissive: '#ff1a1a', emissiveIntensity: 0 }), celik2 = celik.clone(); celik2.color.set('#7f8994'); E.cm = celik; E.cm2 = celik2;
  const cene = (hh, ust) => {   // ust cene: disler asagi bakar (alt kenar y=0'da), alt cene: disler yukari
    const s = new THREE.Shape(), n = Math.max(2, Math.round(w / pit)), p = w / n;
    s.moveTo(-w / 2, ust ? hh : -hh); s.lineTo(w / 2, ust ? hh : -hh);
    for (let i = 0; i <= 2 * n; i++) { const uc = (i % 2 === 1) === !!ust; s.lineTo(w / 2 - i * p / 2, uc ? (ust ? -dis : dis) : 0); }
    s.lineTo(-w / 2, ust ? hh : -hh);
    const ge = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }); ge.translate(0, 0, -0.15);
    const m = new THREE.Group(), me = new THREE.Mesh(ge, ust ? celik : celik2); me.castShadow = true; m.add(me);
    for (const x of [-w / 3, 0, w / 3]) { const kb = new THREE.Mesh(new THREE.BoxGeometry(0.28, hh - 0.5, 0.42), ENGM.demir); kb.position.set(x, ust ? hh / 2 + 0.05 : -hh / 2 - 0.05, 0); m.add(kb); }
    const bant = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.28, 0.4), ENGM.altin); bant.position.y = ust ? hh - 0.3 : -hh + 0.3; m.add(bant);
    const rv = []; for (let x = -w / 2 + 0.4; x < w / 2 - 0.2; x += 0.8) rv.push([x, ust ? hh - 0.3 : -hh + 0.3, 0.22]);
    m.add(ptDizi(new THREE.SphereGeometry(0.08, 8, 6), ENGM.demir, rv));
    grp.add(m); return m;
  };
  E.ust = cene(ht, 1); E.alt = cene(hb, 0);
  const demir = ENGM.demir, ray = (x) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, TOPY + ht + 1.6 - GY, 0.55), demir); p.position.set(x, (GY + TOPY + ht + 1.6) / 2, 0); p.castShadow = true; grp.add(p); };
  ray(-w / 2 - 0.22); ray(w / 2 + 0.22);
  const ub = new THREE.Mesh(new THREE.BoxGeometry(w + 1.0, 0.5, 0.7), demir); ub.position.y = TOPY + ht + 1.6; grp.add(ub);
  const kasa = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, -GY - 0.05, 0.75), ptMat('#3c434c', 0.5, 0.5)); kasa.position.y = GY / 2 - 0.05; kasa.castShadow = true; grp.add(kasa);
  const ser = canvasTex(128, 32, (x, ww, hh) => { x.fillStyle = '#ffcc1a'; x.fillRect(0, 0, ww, hh); x.fillStyle = '#1a1a1a'; for (let i = -2; i < 10; i++) { x.beginPath(); x.moveTo(i * 16, hh); x.lineTo(i * 16 + 8, hh); x.lineTo(i * 16 + 16, 0); x.lineTo(i * 16 + 8, 0); x.fill(); } }, [w / 2, 1]);
  const sm = new THREE.Mesh(new THREE.BoxGeometry(w + 0.92, 0.22, 0.77), new THREE.MeshStandardMaterial({ map: ser, roughness: 0.6 })); sm.position.y = -0.16; grp.add(sm);
  if (ENG3) { const a3 = E3.emisMat(), b3 = E3.emisMat(), kasaM = kasa.material; E.cm = a3; E.cm2 = b3; E3.boya(grp, new Map([[celik, ['#a9bcec', 'kutu', 0, a3]], [celik2, ['#8aa0dc', 'kutu', 0, b3]], [demir, ['#4d5bb0', 'kutu']], [kasaM, ['#6a2fc4', 'kutu']], [ENGM.altin, ['#ffc41c', 'kutu']]])); }   // v11.1
  engKutu(body, w / 2, ht / 2 + dis / 2, 0.25, 0, ht / 2 - dis / 2);
  const b2 = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, material: PM.plat }); b2.collisionFilterGroup = 8; engKutu(b2, w / 2, hb / 2 + dis / 2, 0.25, 0, -hb / 2 + dis / 2); E.body2 = b2; body.collisionFilterMask = b2.collisionFilterMask = 2;
  E.kir = 1; E.k = 1; E.dongu = -1;
}
// acik oran (1 acik, 0 kapali) ve evre
function giyAcik(E, t) {
  const f = t % E.P, a = E.To, b = a + 0.6, c = b + 0.3, e = c + E.Tc;
  if (f < a) return [1, 'acik', f]; if (f < b) return [1, 'uyari', f];
  if (f < c) { const u = (f - b) / 0.3; return [1 - u * u, 'kapan', f]; } if (f < e) return [0, 'kapali', f];
  const u = (f - e) / 0.5; return [u * u * (3 - 2 * u), 'acil', f];
}
function giyotinKare(E, t) {
  const [k, ev] = giyAcik(E, t), cyc = Math.floor(t / E.P), dt = Math.max(1e-3, t - (E.pt == null ? t - 0.016 : E.pt));
  E.k = k; E.ev = ev;
  if (ev === 'uyari' && E.dongu !== cyc) { E.dongu = cyc; e2Ses('sing'); }
  if (ev === 'kapali' && E.kpn !== cyc) { E.kpn = cyc; e2Ses('kapan'); buzz(25); }
  E.cm2.emissiveIntensity = E.cm.emissiveIntensity = ev === 'uyari' ? 0.35 + 0.35 * Math.sin(t * 40) : ev === 'kapan' ? 0.4 : 0;
  const yu = E.ym + 0.2 + (1 - k) * 0 + k * (E.ht + 0.7), ya = E.ym - 0.2 - k * (E.hb + 0.5);
  const vu = (yu - (E.pyu == null ? yu : E.pyu)) / dt, va = (ya - (E.pya == null ? ya : E.pya)) / dt; E.pyu = yu; E.pya = ya; E.pt = t;
  E.ust.position.y = yu; E.alt.position.y = ya;
  E.body.position.set(E.x0, yu, E.z0); E.body.velocity.set(0, vu, 0); E.body.aabbNeedsUpdate = true;
  E.body2.position.set(E.x0, ya, E.z0); E.body2.velocity.set(0, va, 0); E.body2.aabbNeedsUpdate = true;
  E.grp.position.set(E.x0, 0, E.z0);
}
// v12.74 (Adem): ucan canlilar (papagan, marti) dostumuz: top degerse bolum kaybedilir. Vurmadan, aralarindan atilir. Eski hal (engel gibi seker): ?canli=0
const CANLI = Q.get('canli') !== '0' && !K, CANLIT = new Set(['papagan', 'martilar']);
function canliVurdu(E, b) {
  const p = new THREE.Vector3().copy(b.body.position);
  b.eng = 1; b.hit = true; b.body.collisionFilterMask = 0; b.body.velocity.set(0, 0, 0); b.t = 99; b.mesh.visible = false;
  burst(p, '#ffffff', 22, 9); burst(p, E.t === 'papagan' ? '#ea1f31' : '#97a0b6', 14, 7); burst(p, '#ffc310', 8, 6); hitFlash(p);
  if (AC) { out(); const t = AC.currentTime; tone('square', 1400, 700, t, 0.12, 0.05); tone('square', 1700, 900, t + 0.13, 0.14, 0.05); }   // cigilik
  buzz([60, 40, 80], 0); shake = Math.max(shake, 0.3);
  if (!g || g.state !== 'play') return; g.state = 'lose'; g.canli = 1; setTimeout(() => { if (g && g.state === 'lose' && g.canli) lose(); }, 750);
}
function engCarp(E, ev) {
  const b = balls.find((q) => q.body === ev.body); if (!b || b.eng || E.durum === 'acik' || E.durum === 'ac') return;
  if (CANLI && CANLIT.has(E.t)) { canliVurdu(E, b); return; }
  if (E.k4 && E4.carp(E, b.body.position.y)) { sfx('kir', 'ahsap2'); buzz(25); return; }   // v12: balon patladi, top yoluna devam eder
  const p = new THREE.Vector3().copy(b.body.position);
  if (E.kir) {   // giyotin: top parcalanir, atis bosa gider
    b.eng = 1; b.hit = true; b.body.collisionFilterMask = 0; b.body.velocity.set(0, 0, 0); b.t = 99; b.mesh.visible = false;
    burst(p, '#cfd6de', 18, 8); burst(p, '#ffcc66', 8, 5); if (KLANK) klank(1.1, 640); else sfx('metal'); e2Ses('kapan'); buzz(30); shake = Math.max(shake, 0.15); return;
  }
  b.eng = 1; b.yavas = 1; b.hit = true; burst(p, '#ffe0a0', 8, 5); if (KLANK) { klank(0.95, E.t === 'kalkan' ? 760 : 980); withS(0.45, 1, () => sfx('kir', 'ahsap2')); } else sfx('kir', 'ahsap2'); buzz(20);
}
const ENGKART = { kapi2: ['Anahtarlı Kapı', '🔑', 'Önce altın anahtar küpü düşür: anahtar kilide uçar, kapı açılır. Sonra arkadaki yapıyı da yık!'],
  giyotin: ['Giyotin', '⚔️', 'Çelik çeneler açılıp kapanır. Açıkken at! Kapalıyken çarpan top parçalanır. Kırmızı parlarsa kapanıyor.'],
  surgu: ['Sürgülü Kapı', '🚪', 'İki kanat ortada birleşip ayrılır. Aralık açılınca at!'],
  yukari: ['Asansör Duvar', '↕️', 'Duvar iner kalkar. Yukarıdayken alttan, aşağıdayken üstten nişan al!'],
  // v12.54 (Adem: 'her yeni engelde mutlaka bilgilendirme karti'): kartsiz kalan engeller
  kurek: ['Dönen Pervane', '🌀', 'Kocaman pervane döner durur. Kanatlar yana dönünce aradan at!'],
  kalkan: ['Sallanan Kalkan', '🛡️', 'Zincirli kalkan sarkaç gibi sallanır. Kenara gidince at!'],
  kayan: ['Kayan Duvar', '↔️', 'Duvar sağa sola kayar. Önünden çekilince at!'],
  capa: ['Gemi Çapası', '⚓', 'Dev çapa zincirden sallanır. Çarpan top yavaşlar, uzaklaşınca at!'],
  kapi: ['Dev Kapı', '🚪', 'Kapı kalkar ve iner. Yukarıdayken altından at!'], ...ENG4KART,
  papagan_dost: ['Papağan Dostumuz', '🦜', 'Dikkat, ona değme! Top papağana değerse bölümü kaybedersin. Uzaklaşınca at.'], martilar_dost: ['Martı Dostlarımız', '🕊️', 'Dikkat, onlara değme! Top bir martıya değerse bölümü kaybedersin. Aralarından at.'] };   // v12.74
function yeniEngel() {
  if (K || TEST || Q.get('kart') === '0' || !g) return;
  if (!SV.gor) SV.gor = [];
  const ek = (q) => (q.capa ? 'capa' : CANLI && CANLIT.has(q.t) ? q.t + '_dost' : q.t), e = ENG.find((q) => ENGKART[ek(q)] && !SV.gor.includes('e_' + ek(q))); if (!e) return;
  const tk = ek(e), [ad, ic, ne] = ENGKART[tk]; SV.gor.push('e_' + tk); save();
  // v12.54: blok kartiyla ayni kart; ortada engelin oyundaki modeli doner (olmazsa simgesi)
  const g0 = g, ac = () => { if (g !== g0 || $('ysn')) return; const mz = $('merkez'), mp = $('mpop'), kz = $('mkazan');
    if ((mz && mz.classList.contains('on')) || (mp && mp.classList.contains('on')) || (kz && kz.classList.contains('on'))) { setTimeout(ac, 400); return; }
    const px = Math.round(200 * ren.getPixelRatio()), E = document.createElement('div'); E.id = 'ysn';
    E.innerHTML = (KAL3 ? '<div class="ysn-kart">' : '') + '<div class="ysn-bas">Yeni Engel!</div><div class="ysn-ad">' + ad + '</div><div class="ysn-sah"><div class="ysn-isin"></div><div class="ysn-par"></div><canvas id="yscv" width="' + px + '" height="' + px + '"></canvas><div class="ysn-em" style="display:none;position:absolute;inset:0;align-items:center;justify-content:center;font-size:110px">' + ic + '</div></div><div class="ysn-ne">' + ne + '</div><button class="ysn-dv" id="ysok">Anladım!</button>' + (KAL3 ? '</div>' : '');
    document.body.appendChild(E); requestAnimationFrame(() => E.classList.add('on'));
    let ok3 = false; try { if (e.grp) { prvGoster(e.grp, $('yscv'), ['kurek', 'cark', 'gulle', 'donerkapi'].includes(tk) ? 'don' : ['kalkan', 'capa'].includes(tk) ? 'zincir' : 'sal'); ok3 = PRV.on; } } catch (x) {} if (!ok3) { $('yscv').style.display = 'none'; E.querySelector('.ysn-em').style.display = 'flex'; }
    sfx('bonus'); buzz(25); const t0 = performance.now();
    const kapa = () => { if (E.classList.contains('cik')) return; sfx('tik'); E.classList.add('cik'); setTimeout(() => { PRV.on = false; E.remove(); }, 300); };
    E.addEventListener('pointerdown', (ev) => { if (performance.now() - t0 > 900 || ev.target.id === 'ysok') kapa(); }); };
  setTimeout(ac, 450);
}
function engTemizle() { for (const e of ENG) { if (!e.bgit) world.removeBody(e.body); if (e.body2) world.removeBody(e.body2); if (e.ekB) for (const b of e.ekB) world.removeBody(b); if (e.par) { scene.remove(e.par); e.par.material.dispose(); } if (e.key) scene.remove(e.key); scene.remove(e.grp); } ENG.length = 0; }
function engMesh(grp, geo, mat, x, y, z, rz) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (rz) m.rotation.z = rz; m.castShadow = true; grp.add(m); return m; }
function engKutu(body, hx, hy, hz, x, y, rz) { const q = new CANNON.Quaternion(); q.setFromAxisAngle(new CANNON.Vec3(0, 0, 1), rz || 0); body.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)), new CANNON.Vec3(x, y, 0), q); }
// v10.26 (Adem: 'blender-skills ile deneme, iyi olmayan bir seyi yapalim'): donen pervane (kurek) Blender modeli: tahta kol (boyu olceklenir),
// kirmizi kurek ucu, altin gobek (uretici/blender/engel_pervane.py -> model/engel/). Fizik kutulari ayni. Eski kutu gorunum: ?pervane=eski
const PERV = {};
if (Q.get('pervane') !== 'eski') for (const k of ['kol', 'uc', 'gobek']) new GLTFLoader().load('model/engel/pervane_' + k + '.glb?v=1', (gl) => {
  gl.scene.traverse((o) => { if (o.isMesh && !PERV[k] && !ENG3) { o.material.envMap = ENV; o.material.envMapIntensity = k === 'kol' ? 0.35 : 0.8; if (k !== 'kol') o.material.metalness = k === 'gobek' ? 0.25 : 0; PERV[k] = o; } });
}, undefined, () => {});
// v10.27: kayan / surgulu / inip kalkan duvar Blender modeli (engel_pervane.py -- duvar). Eski kutu gorunum: ?engel2=eski
const ENGYENI = Q.get('engel2') !== 'eski';
if (ENGYENI) new GLTFLoader().load('model/engel/duvar.glb?v=1', (gl) => { gl.scene.traverse((o) => { if (o.isMesh && !PERV.duvar && !ENG3) { o.material.envMap = ENV; o.material.envMapIntensity = 0.4; PERV.duvar = o; } }); }, undefined, () => {});
// ekranin ust kenarinin z duzlemindeki yuksekligi (sallanan engellerin asili oldugu yer ekran disinda kalsin)
function ekranUst(z) { const v = new THREE.Vector3(0, 1, 0.5).unproject(cam).sub(cam.position); return cam.position.y + v.y * (z - cam.position.z) / v.z; }
// zincir: (0, 0) asilma noktasindan (0, -L) ye halkalar; her halka bir oncekine dik
function zincir(grp, L) {
  const n = Math.max(2, Math.round(L / 0.3)), adim = L / n, pos = [];
  for (let i = 0; i < n; i++) pos.push([0, -adim * (i + 0.5), 0, i % 2 ? Math.PI / 2 : 0]);
  if (ENG3 && E3.G.halka) { const im = ptDizi(E3.G.halka.geometry, E3.G.halka.material, pos); im.castShadow = true; grp.add(im); return im; }   // v11.1
  const im = ptDizi(new THREE.TorusGeometry(0.15, 0.05, 6, 12).scale(1, 1.45, 1), ptMat('#5a606c', 0.35, 0.75, { envMap: ENV, envMapIntensity: 0.9 }), pos); im.castShadow = true; grp.add(im); return im;
}
function duvarMesh(sx) { const m = new THREE.Mesh(PERV.duvar.geometry, PERV.duvar.material); m.scale.x = sx || 1; m.castShadow = true; return m; }
// gemi capasi (asagi bakar): sap, ust halka, kavisli kollar, uclarda ucgen tirnaklar, enine cubuk
function capaMesh() {
  if (ENG3 && E3.G.capa) { const g3 = new THREE.Group(), m3 = new THREE.Mesh(E3.G.capa.geometry, E3.G.capa.material); m3.castShadow = true; g3.add(m3); return g3; }   // v11.1
  const g = new THREE.Group(), dem = (B3K.mcRenk && B3K.mcRenk('metal', '#5a6272')) || ptMat('#3e4450', 0.38, 0.8, { envMap: ENV, envMapIntensity: 1 }), alt = ENGM.altin;   // v10.34 demir matcap
  const m = (geo, mat, x, y, z, rz) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rz) o.rotation.z = rz; o.castShadow = true; g.add(o); return o; };
  m(new THREE.CylinderGeometry(0.14, 0.16, 2.0, 14), dem, 0, -1.0, 0);
  const hl = m(new THREE.TorusGeometry(0.26, 0.08, 10, 20), alt, 0, 0.18, 0);
  m(new THREE.BoxGeometry(1.25, 0.16, 0.2), alt, 0, -0.35, 0); for (const x of [-0.66, 0.66]) m(new THREE.SphereGeometry(0.14, 12, 10), alt, x, -0.35, 0);
  const kol = new THREE.TorusGeometry(0.95, 0.12, 10, 28, Math.PI * 0.82); const k = m(kol, dem, 0, -1.05, 0); k.rotation.z = Math.PI + Math.PI * 0.09;
  for (const sg of [-1, 1]) { const a = Math.PI + Math.PI * 0.09 + (sg < 0 ? 0 : Math.PI * 0.82), x = Math.cos(a) * 0.95, y = -1.05 + Math.sin(a) * 0.95;
    const tr = m(new THREE.ConeGeometry(0.26, 0.55, 4), dem, x, y + 0.12, 0); tr.rotation.z = sg * 0.5; tr.scale.z = 0.45; }
  m(new THREE.SphereGeometry(0.2, 14, 10), dem, 0, -2.0, 0);
  return g;
}
const E3 = engel3Kur({ THREE, GLTFLoader, roundBox, ENV });   // v11.1
const E4 = engel4Kur({ THREE, CANNON, S, SEK, ENV, C2: C3, roundBox, GLTFLoader, floorAt: (x, z) => floorAt(x, z), patla: (x, y, z) => { const p = new THREE.Vector3(x, y, z); burst(p, '#ff4050', 18, 9); burst(p, '#fff0d8', 10, 6); } });   // v12
E3.hazir.then(() => { for (const k of ['kol', 'uc', 'gobek', 'duvar']) if (E3.G[k]) PERV[k] = E3.G[k]; });
function pervParca(k) { const m = new THREE.Mesh(PERV[k].geometry, PERV[k].material); m.castShadow = true; return m; }
function engKur(L, Y) {
  engTemizle(); if (K || Q.has('engsiz')) return;
  const list = engelOf(L, Y), d = zorluk(L); if (!list.length) return;
  { let ek = list.filter((e) => e.ek).length; if (ek && g && !g.engEk && MIMM && MIMM.ZENGIN && LV >= 15) ek = Math.min(ek, Math.max(0, 32 - g.max));   /* v13.2: top tavani 32 (ek dahil) */ if (ek && g && !g.engEk) { g.engEk = ek; g.shots += ek; g.max += ek; hud(); } }   // v10.27: eklenen engel icin ek top
  const zE = RZ + 1.9, yc = Math.max(S * 1.7, TOPY * 0.5);
  for (const e of list) {
    const grp = new THREE.Group(), body = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, material: PM.plat }), x0 = (e.x || 0) * R, hz = (e.hiz || 1);
    body.collisionFilterGroup = 8; const E = { t: e.t, body, grp, x0, y0: yc, z0: zE, w: 0, a: 0, ters: e.ters ? -1 : 1 };
    if (e.t === 'kurek') {
      const Lk = e.x ? Math.max(2.2, R * 0.46) : Math.max(2.6, Math.min(5.2, Math.max(R * 0.8, TOPY * 0.48))), kol = !e.x && d > 0.55 ? 3 : 2;
      const yeni = PERV.kol && PERV.uc && PERV.gobek;
      for (let n = 0; n < kol; n++) { const a = n * Math.PI * 2 / kol, cx = Math.cos(a) * Lk / 2, cy = Math.sin(a) * Lk / 2;
        if (yeni) { const ag = new THREE.Group(); ag.rotation.z = a; const k1 = pervParca('kol'), u1 = pervParca('uc'); k1.scale.x = Lk - 0.55; u1.position.x = Lk - 0.62; ag.add(k1, u1); grp.add(ag); }
        else { engMesh(grp, new THREE.BoxGeometry(Lk, 0.72, 0.34), ENGM.tahta, cx, cy, 0, a); engMesh(grp, new THREE.BoxGeometry(0.5, 0.8, 0.42), ENGM.kirmizi, Math.cos(a) * (Lk - 0.25), Math.sin(a) * (Lk - 0.25), 0, a); }
        engKutu(body, Lk / 2, 0.36, 0.2, cx, cy, a); }
      if (yeni) grp.add(pervParca('gobek'));
      else { const hub = engMesh(grp, new THREE.CylinderGeometry(0.5, 0.5, 0.62, 28), ENGM.altin, 0, 0, 0); hub.rotation.x = Math.PI / 2;
        engMesh(grp, new THREE.SphereGeometry(0.26, 16, 12), ENGM.kirmizi, 0, 0, 0.32); }
      E.w = (1.15 + 0.55 * d) * hz;
    } else if (e.t === 'kalkan') {
      // v10.27 (Adem: 'uzun sallanan demirler ekran kenarindan baslasin'): asilma noktasi ekranin ust kenarinin disinda, ince cubuk yerine zincir
      const yTop = ENGYENI ? Math.max(TOPY + 1.4, ekranUst(zE) + 0.8) : TOPY + 1.4, lr = Math.max(2.5, yTop - yc); E.y0 = yTop;
      if (ENGYENI) zincir(grp, lr - 1.2); else engMesh(grp, new THREE.CylinderGeometry(0.07, 0.07, lr, 8), ENGM.altin, 0, -lr / 2, 0); engKutu(body, 0.1, lr / 2, 0.1, 0, -lr / 2);
      if (ENG3 && E3.G.kalkan) { engMesh(grp, E3.G.kalkan.geometry, E3.G.kalkan.material, 0, -lr, 0); const kl = engMesh(grp, new THREE.TorusGeometry(0.24, 0.085, 10, 18), ENGM.altin, 0, -lr + 1.52, 0); kl.rotation.y = Math.PI / 2; E3.boya(grp, new Map([[ENGM.altin, ['#ffc41c', 'kutu']]])); }   // v11.1
      else {
      const disk = engMesh(grp, new THREE.CylinderGeometry(1.35, 1.35, 0.26, 40), ENGM.kirmizi, 0, -lr, 0); disk.rotation.x = Math.PI / 2;
      const hal = engMesh(grp, new THREE.TorusGeometry(0.85, 0.12, 10, 40), ENGM.beyaz, 0, -lr, 0.14), kn = engMesh(grp, new THREE.TorusGeometry(1.35, 0.1, 10, 44), ENGM.altin, 0, -lr, 0);
      engMesh(grp, new THREE.SphereGeometry(0.3, 16, 12), ENGM.altin, 0, -lr, 0.16); engMesh(grp, new THREE.SphereGeometry(0.22, 16, 12), ENGM.altin, 0, 0, 0);
      if (ENGYENI) { const pr = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; pr.push([Math.cos(a) * 1.12, -lr + Math.sin(a) * 1.12, 0.15]); } grp.add(ptDizi(new THREE.SphereGeometry(0.07, 8, 6), ENGM.altin, pr));
        const kl = engMesh(grp, new THREE.TorusGeometry(0.22, 0.07, 8, 16), ENGM.altin, 0, -lr + 1.45, 0); kl.rotation.y = Math.PI / 2; }   // kalkanin zincire baglandigi halka
      }
      engKutu(body, 1.3, 1.3, 0.16, 0, -lr);
      E.a = Math.asin(Math.min(0.9, (R * 0.72) / lr)); E.w = (1.05 + 0.5 * d) * hz;
    } else if (e.t === 'kapi') {
      // v3.19: dev kapi (Gemini resminden kalin 3B levha): ayakta durur, aralikla yukari kalkip acilir, inince topu durdurur
      const bw = e.gen || (R * 2 + 0.9), bh = TOPY + 0.7, ge = new THREE.ExtrudeGeometry(kapiSekil(bw * 0.97, bh * 0.97), { depth: 0.42, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 10 });
      ge.translate(0, 0, -0.21); engMesh(grp, ge, [ENGM.kapi, ENGM.demir], 0, 0, 0);
      engKutu(body, bw / 2, bh / 2, 0.27, 0, 0);
      E.y0 = bh / 2 - 0.2; E.a = bh + 0.5; E.w = (0.85 + 0.4 * d) * hz;
    } else if (e.t === 'capa') {
      // v10.27 yeni engel: zincirle ekranin ustunden sarkan gemi capasi; sarkac gibi sallanir, carpan topu yavaslatir
      const yTop = Math.max(TOPY + 2, ekranUst(zE) + 0.8), lr = Math.max(3, yTop - yc + 0.9); E.y0 = yTop;
      zincir(grp, lr); engKutu(body, 0.08, lr / 2, 0.1, 0, -lr / 2);
      const cp = capaMesh(); cp.position.y = -lr - 0.2; cp.scale.setScalar(1.15); grp.add(cp);
      engKutu(body, 0.2, 1.15, 0.2, 0, -lr - 1.35); engKutu(body, 1.1, 0.35, 0.2, 0, -lr - 1.9);
      E.a = Math.asin(Math.min(0.85, (R * 0.8) / (lr + 1.5))); E.w = (0.95 + 0.45 * d) * hz; E.t = 'kalkan'; E.capa = 1;
    } else if (e.t === 'surgu' && PERV.duvar) {
      // v10.27 yeni engel: iki kanatli surgulu kapi; kanatlar ortada birlesip ayrilir (aralik acikken at)
      const sx = Math.max(0.75, Math.min(1.25, R * 0.42 / 1.35)), ww = 2.7 * sx;
      E.sol = duvarMesh(sx); E.sag = duvarMesh(sx); grp.add(E.sol, E.sag);
      const b2 = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, material: PM.plat }); b2.collisionFilterGroup = 8; E.body2 = b2;
      engKutu(body, ww / 2 + 0.1, 1.0, 0.2, 0, 0); engKutu(b2, ww / 2 + 0.1, 1.0, 0.2, 0, 0);
      E.ww = ww; E.ac = Math.min(R * 0.9, ww * 0.95); E.w = (0.9 + 0.5 * d) * hz;
    } else if (e.t === 'yukari' && PERV.duvar) {
      // v10.27 yeni engel: inip kalkan duvar (dikey asansor); yukaridayken alttan, asagidayken ustten atilir
      grp.add(duvarMesh(1.1)); engKutu(body, 1.6, 1.0, 0.2, 0, 0);
      E.y0 = yc; E.a = Math.max(1.4, TOPY * 0.32); E.w = (0.9 + 0.5 * d) * hz; E.x0 = (e.x || 0) * R;
    } else if (E4.var(e.t)) { E4.kur(E, grp, body, { R, TOPY, yc, d, hiz: hz });   // v12
    } else if (e.t === 'kapi2') { kapi2Kur(E, grp, body);
    } else if (e.t === 'giyotin') { giyotinKur(E, grp, body, d);
    } else {
      const bw = 2.7, bh = 1.9; E.t = 'kayan';
      if (PERV.duvar) grp.add(duvarMesh(1)); else { engMesh(grp, new THREE.BoxGeometry(bw, bh, 0.32), ENGM.tahta, 0, 0, 0);
      engMesh(grp, new THREE.BoxGeometry(0.22, bh + 0.1, 0.38), ENGM.kirmizi, -bw / 2, 0, 0); engMesh(grp, new THREE.BoxGeometry(0.22, bh + 0.1, 0.38), ENGM.kirmizi, bw / 2, 0, 0);
      engMesh(grp, new THREE.BoxGeometry(bw, 0.16, 0.36), ENGM.altin, 0, bh / 2, 0); engMesh(grp, new THREE.BoxGeometry(bw, 0.16, 0.36), ENGM.altin, 0, -bh / 2, 0); }
      engKutu(body, bw / 2 + 0.1, bh / 2 + 0.05, 0.2, 0, 0);
      E.a = Math.max(1.6, R * 0.72); E.w = (1.1 + 0.6 * d) * hz;
    }
    // top carpinca: hizinin cogu gider, artik kup kirmaz
    body.addEventListener('collide', (ev) => engCarp(E, ev));
    world.addBody(body); scene.add(grp); ENG.push(E); if (E.ekB) for (const b2 of E.ekB) { b2.addEventListener('collide', (ev) => engCarp(E, ev)); world.addBody(b2); } if (E.body2) { E.body2.addEventListener('collide', (ev) => engCarp(E, ev)); world.addBody(E.body2); }
  }
  engKare(0);
}
function engKare(t) {
  for (const E of ENG) {
    if (E.t === 'kapi2') { kapi2Kare(E, t); continue; } if (E.t === 'giyotin') { giyotinKare(E, t); continue; } if (E.k4) { E4.kare(E, t); continue; }
    const b = E.body; let x = E.x0, th = 0, vx = 0, wz = 0, y = E.y0, vy = 0;
    if (E.t === 'kapi') { const sn = Math.sin(E.w * t) * 1.7, k = Math.max(-1, Math.min(1, sn)); y = E.y0 + E.a * (0.5 + 0.5 * k); vy = Math.abs(sn) < 1 ? E.a * 0.85 * E.w * Math.cos(E.w * t) : 0; }
    else if (E.t === 'kurek') { th = E.ters * E.w * t; wz = E.ters * E.w; }
    else if (E.t === 'kalkan') { th = E.a * Math.sin(E.w * t); wz = E.a * E.w * Math.cos(E.w * t); }
    else if (E.t === 'yukari') { y = E.y0 + E.a * Math.sin(E.w * t); vy = E.a * E.w * Math.cos(E.w * t); }
    else if (E.t === 'surgu') {   // iki kanat: aralik 0 (kapali) ile E.ac arasinda; kapaliyken biraz bekler
      const k = Math.max(0, Math.sin(E.w * t)) ** 0.7, kv = E.ac * 0.5 * k, xs = -(E.ww / 2 + kv), xg = E.ww / 2 + kv, sv = E.ac * 0.5 * E.w * Math.cos(E.w * t) * (k > 0 ? 1 : 0);
      E.sol.position.set(xs, 0, 0); E.sag.position.set(xg, 0, 0); E.grp.position.set(E.x0, y, E.z0);
      b.position.set(E.x0 + xs, y, E.z0); b.velocity.set(-sv, 0, 0); b.aabbNeedsUpdate = true; E.body2.position.set(E.x0 + xg, y, E.z0); E.body2.velocity.set(sv, 0, 0); E.body2.aabbNeedsUpdate = true;
      continue; }
    else { x = E.x0 + E.a * Math.sin(E.w * t); vx = E.a * E.w * Math.cos(E.w * t); }
    b.position.set(x, y, E.z0); b.quaternion.setFromAxisAngle(QZ, th); b.velocity.set(vx, vy, 0); b.angularVelocity.set(0, 0, wz); b.aabbNeedsUpdate = true;
    E.grp.position.set(x, y, E.z0); E.grp.rotation.set(0, 0, th);
  }
}
const QZ = new CANNON.Vec3(0, 0, 1);
// v1.5: (Adem) teneke kola kutusu: 11. bolumden sonra yaklasik 4 bolumde 1 (bolum numarasina bagli, hep ayni), yapinin en ust katinda
// 2 kup boyunda hafif teneke. Vurulunca ya da dusunce kopuklu kola fiskirir.
function kolaVar(L) { return Q.get('kola') !== '0' && L >= 11 && rnd3(L, 7, 3, 11) < 0.27; }
const KOLAYOK = new Set(['altin', 'yildiz', 'hediye', 'celik', 'fici', 'bomba', 'recel', 'cam', 'jole', 'buz']);
function kolaKoy(list, L) {
  if (!kolaVar(L) || !MOD.kola) return;
  const ust = new Map();
  for (const c of list) { const key = c[0] + ',' + c[2] + ',' + (c[4] || 0); ust.set(key, Math.max(ust.has(key) ? ust.get(key) : -1, c[1])); }
  let n = 0;
  for (const c of list) { if (n >= 14) break; const col = c[3];
    if (typeof col !== 'string' || col.startsWith('g_') || KEEP[col] || KOLAYOK.has(col) || SEK.TUR[col]) continue;
    if (ust.get(c[0] + ',' + c[2] + ',' + (c[4] || 0)) !== c[1]) continue;
    c[3] = 'kola'; n++; }
}
function kolaFis(c) {
  if (!c || !c.mesh || (g && c.fisT && g.t - c.fisT < 0.6)) return; if (g) c.fisT = g.t;
  const p = new THREE.Vector3().copy(c.body.position), up = new THREE.Vector3(0, 1, 0).applyQuaternion(c.mesh.quaternion);
  if (up.y < -0.2) up.negate();
  const tip = p.clone().addScaledVector(up, (c.h || S) * 0.5);
  for (let i = 0; i < 26; i++) {
    const kopuk = i % 3 === 0, m = spr(kopuk ? '#fff6e8' : (i % 2 ? '#6a2e0e' : '#3a1606'), false, kopuk ? 0.95 : 0.9);
    const v = up.clone().multiplyScalar(5 + Math.random() * 6).add(new THREE.Vector3((Math.random() - 0.5) * 3.2, Math.random() * 2, (Math.random() - 0.5) * 3.2));
    const s0 = kopuk ? 0.35 + Math.random() * 0.3 : 0.22 + Math.random() * 0.18; m.position.copy(tip);
    fx(m, 0.6 + Math.random() * 0.5, (o, k, dt) => { v.y -= 14 * dt; o.position.addScaledVector(v, dt); o.scale.setScalar(s0 * (kopuk ? 1 + k * 1.6 : 1)); o.material.opacity = (kopuk ? 0.95 : 0.9) * (1 - k * k); });
  }
  if (!window.KOLAM) window.KOLAM = new THREE.MeshPhysicalMaterial({ color: '#4a1a06', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMap: ENV, envMapIntensity: 1 });
  for (let i = 0; i < 12; i++) { const v = up.clone().multiplyScalar(4 + Math.random() * 6).add(new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 2, (Math.random() - 0.5) * 4)); damla(window.KOLAM, jarKit().blobGeo, tip.clone(), v, 0.15 + Math.random() * 0.22, '#5a2208', 0.1 + Math.random() * 0.12, i < 3); }
  const pf = spr('#fffaf0', true, 0.8); pf.position.copy(tip);
  fx(pf, 0.25, (o, k) => { o.scale.setScalar(0.6 + k * 1.6); o.material.opacity = 0.8 * (1 - k); });
  if (AC) { out(); play('yersu', 0.3, 1.6 + Math.random() * 0.2); }
}
// v5.1: kapali blok gelirse (eski onbellek, elle yapilmis bolum) yerine karsiligi; iki hucreye bolunen ekleri sona eklenir (sira numaralari kaymaz)
function kapaliKur(list) { const ek = []; for (let n = 0; n < list.length; n++) { const r = kapaliHucre(list[n]); list[n] = r[0]; if (r[1]) ek.push(r[1]); } for (const c of ek) list.push(c); return list; }
function buildLevel() {
  clearLevel(); RZB = 0; DENGEVAR = false;   // v5.0: tahterevalli her fonda (PLS[0].den)
  if (PILOTQ) return PLT.kur();   // PILOT: platform + parcalar pilot.js'te (parcaKur / bolumBasla ortak)
  if (PLTA) { const Ys = levelOf(LV); if (Ys.sekil && PLTA.hazir(Ys.sekil)) { PLT = PLTA; return PLT.kur(Ys.sekil, Ys); } if (PLT) { PLT.birak(); PLT = null; } }   // v9.0: sekil bolumu ana oyunda
  if (ASLM && levelOf(LV).asili) return asiliBuild(levelOf(LV));   // v12.85
  let Y = levelOf(LV); AKUP = -1; if (!K && engelOf(LV, Y).some((e) => e.t === 'kapi2')) { Y = anahtarBolum(Y); AKUP = Y.anahtarI; }   // v3.21: anahtarli kapi bolumu: arkada kapili yapi, onde anahtar kuplu kucuk yapi
  const made = Y.make(), list = convertLevel(made, LV);
  list.forEach((c, n) => { c[4] = made[n][4] || 0; });
  if (!K) kapaliKur(list);   // v5.1
  if (!K && !DENEQ && !kapaliMi('kola')) kolaKoy(list, LV);
  if (K) return K.kur(Y, list);   // v6.19: korsan hedefi (sal, gemi, kule) kendi platformunu kurar
  let PD = Y.pl || [{ x: 0, z: 0 }];
  // v3.10: (Adem 11 Kas) asansor platform: 5. bolumden sonra her 4 bolumde bir (5, 9, 13...) platform yavasca iner ve kalkar
  if (!Y.pl && !Y.don && !Y.veri && asansorMu(LV)) PD = [{ x: 0, z: 0, asn: { a: 1.4, h: 0.85 } }];
  if (PD.length > 1 || PD[0].kay || PD[0].asn || PD[0].y) return buildMulti(Y, list, PD);
  let i0 = 1e9, i1 = -1e9, k0 = 1e9, k1 = -1e9; for (const c of list) { const o = olcu(c[3]); i0 = Math.min(i0, c[0] - o[0] + 0.5); i1 = Math.max(i1, c[0] + o[0] - 0.5); k0 = Math.min(k0, c[2] - o[2] + 0.5); k1 = Math.max(k1, c[2] + o[2] - 0.5); }
  const ci = (i0 + i1) / 2, ck = (k0 + k1) / 2;
  // platform yapiya gore: en uzak kup kosesinin hemen disi
  R = 0;
  for (const [i, , k, col] of list) { const o = olcu(col), x = (Math.abs(i - ci) + o[0]) * S, z = (Math.abs(k - ck) + o[2]) * S; R = Math.max(R, Math.hypot(x, z)); }
  R = Math.max(3.4, R + 0.3); RZ = R; TOPY = 0; for (const c of list) TOPY = Math.max(TOPY, (c[1] + olcu(c[3])[1]) * S);
  if (TEMA_YAPI[1] === 'sirk') {   // dikdortgen masa: yapinin her yanindan ~yarim kup bosluk
    let mx = 0, mz = 0; for (const [i, , k, col] of list) { const o = olcu(col); mx = Math.max(mx, (Math.abs(i - ci) + o[0]) * S); mz = Math.max(mz, (Math.abs(k - ck) + o[2]) * S); }
    // v6.12: (Adem) bolum 166'da kalan bloklar genis platformda yatip kaliyordu: kenar daraldi, kare platform sadece donen bolumde
    R = Math.max(3.6, mx + S * 0.5); RZ = Math.max(2.4, mz + S * 0.45); const kare = Y.don; if (kare) R = RZ = Math.max(R, RZ); setSirk(R, RZ, kare ? 'platform_3' : platAd(fonOf(LV)));   // v6.6: Adem'in platformlari   // v6.5: yapinin her yaninda genis kenar; donen platform kare
    DIRT.scale.set(6.4, 5, 1);
  }
  stage.scale.set(R / R0, 1, RZ / R0);
  while (platBody.shapes.length) platBody.removeShape(platBody.shapes[0]);
  platBody.quaternion.set(0, 0, 0, 1); platBody.angularVelocity.set(0, 0, 0); PANG = 0;
  if (TEMA_YAPI[1] === 'sirk') { platBody.addShape(new CANNON.Box(new CANNON.Vec3(R, 0.375, RZ)), new CANNON.Vec3(0, -0.375, 0)); platBody.addShape(new CANNON.Box(new CANNON.Vec3(0.55, (-GY - 0.75) / 2, 0.55)), new CANNON.Vec3(0, (GY - 0.75) / 2, 0)); }
  else if (KARE(TEMA_YAPI[1])) { platBody.addShape(new CANNON.Box(new CANNON.Vec3(R, PT / 2, R)), new CANNON.Vec3(0, -PT / 2, 0)); platBody.addShape(new CANNON.Box(new CANNON.Vec3(1.35, (-GY - PT) / 2, 1.35)), new CANNON.Vec3(0, (GY - PT) / 2, 0)); }
  else { platBody.addShape(new CANNON.Cylinder(R, R, PT, 32), new CANNON.Vec3(0, -PT / 2, 0)); platBody.addShape(new CANNON.Cylinder(1.05, 1.3, -GY - PT, 16), new CANNON.Vec3(0, (GY - PT) / 2, 0)); }
  POFI.z = RZ + 5.6; pedG.position.copy(POFI); PF.holder.position.copy(POFI); fit(); TC.aimYaw = TC.yaw = Math.PI + CAZ;
  PLS.push({ body: platBody, mesh: SIRK.mesh, leg: LEG, x: 0, z: 0, cx: 0, r: R, rz: RZ, kay: null, ph: 0, den: dengeMu(LV, Y) ? 1 : 0, eg: 0, cy: 0, th: 0.375, dmax: Y.veri && Y.denge ? 0.2 : 0 }); DENGEVAR = !!PLS[0].den; platBody.position.set(0, 0, 0); LEG.position.set(0, 0, 0); if (SIRK.mesh) SIRK.mesh.position.set(0, 0, 0);
  if (PLAT5) PLS[0].kos = list.map(([i, , k, col]) => { const o = olcu(col); return [(Math.abs(i - ci) + o[0]) * S, (Math.abs(k - ck) + o[2]) * S]; });   // v12.6: daire/elips platform butun kupleri icine alsin
  addCubes(Y, list, () => [ci, ck, 0, 0]); if (YER) fit();   // v9.4: cerceve kuplerin kutusuna gore (kupler artik var)
}
// v12.85 (Adem 1 Ara): ASILI / SALLANAN BOLUM (asili.js). Platform yok: bloklar ekranin ustunden sarkan halatlarin ucunda; x / y / z blok
// biriminde (y: blogun alt yuzu). Halatlarin tavani kamera kurulduktan sonra ekran ustunun hemen disina konur, boylece boylar dizilime gore degisir.
let ASLY = null;
function asiliY() {
  if (ASLY) return ASLY; const d = ASLM.ASILI_TEST[ASLQ];
  return (ASLY = { ad: d.ad, veri: 1, engel: [], asili: d.ip, top: d.top || Math.ceil(d.ip.length * 0.8) + 2, make: () => d.ip.map((q) => [0, 0, 0, q.t, 0]) });
}
function asiliBuild(Y) {
  if (PLT) { PLT.birak(); PLT = null; }
  if (!ASL) ASL = ASLM.asiliKur({ THREE, CANNON, world, scene, S, ENV: SENV, G: -world.gravity.y, mergeGeometries, balls, BR, temasFx: halatTemasFx, cekFx: halatCekFx });
  AKUP = -1; RZB = 0; DENGEVAR = false;
  const ip = Y.asili; let mx = 0, mz = 0, nz = 0; TOPY = 0;
  for (const q of ip) { mx = Math.max(mx, Math.abs(q.x) * S); mz = Math.max(mz, q.z * S); nz = Math.max(nz, -q.z * S); TOPY = Math.max(TOPY, (q.y + 1) * S); }
  R = Math.max(3.4, mx + S); RZ = Math.max(2.4, mz + S * 0.8); RZB = nz + S * 0.8;
  while (platBody.shapes.length) platBody.removeShape(platBody.shapes[0]);   // tabla fizigi yok: dusen blok zemine (GY) iner, ekrandan cikmis sayilir
  platBody.quaternion.set(0, 0, 0, 1); platBody.angularVelocity.set(0, 0, 0); PANG = 0; platBody.position.set(0, 0, 0);
  PLS.push({ body: platBody, mesh: SIRK.mesh, leg: LEG, x: 0, z: 0, cx: 0, r: R, rz: RZ, kay: null, ph: 0, den: 0, eg: 0, cy: 0, th: 0.375, dmax: 0, asili: 1 });
  POFI.z = RZ + 5.6; pedG.position.copy(POFI); PF.holder.position.copy(POFI);
  const cs = ip.map((q) => parcaKur(q.t, 0, (ghh) => [q.x * S, q.y * S + ghh / 2, q.z * S]));
  fit(); TC.aimYaw = TC.yaw = Math.PI + CAZ;
  const capaY = Math.max(TOPY + 2.5, ...ip.map((q) => ekranUst(q.z * S) + 1.6));   // ekran ustunun disi (adres cubugu oynasa da tavan gorunmez)
  cs.forEach((c, n) => ASL.as(c, ip[n], capaY, n)); ASL.bitir();
  bolumBasla(Y); asiliGizle();
}
// v12.87: top halata degince: kisa halat surtunme hisirtisi + hafif vinlama, 2-3 minik lif / toz (havuzlu sprite). Top etkilenmez.
let HTSES = 0;
function halatTemasFx(p, ux, uz, k) {
  const n = 2 + (Math.random() < 0.5 ? 1 : 0);
  for (let i = 0; i < n; i++) { const m = spr(i ? '#e2c48e' : '#b88a4e', false, 0.85), v = new THREE.Vector3(ux * (1.2 + Math.random() * 1.5) + (Math.random() - 0.5), 0.4 + Math.random() * 0.9, uz * (1.2 + Math.random()) + (Math.random() - 0.5) * 0.6), s0 = 0.07 + Math.random() * 0.06;
    m.position.copy(p); fx(m, 0.45 + Math.random() * 0.2, (o, q, dt) => { v.y -= 3.2 * dt; o.position.addScaledVector(v, dt); o.scale.setScalar(s0 * (1 - q * 0.5)); o.material.opacity = 0.85 * (1 - q); }); }
  if (AC && !SV.sessiz && performance.now() - HTSES > 60) { HTSES = performance.now(); out(); gurultu(0.11, 3200, 1100, 0.035 + 0.03 * k, 'bandpass', 2.5); const t = AC.currentTime, f = 150 + Math.random() * 40; tone('triangle', f * 1.3, f, t, 0.16, 0.018 + 0.012 * k); }
}
function halatCekFx() {   // v12.88: halat yukari cekilirken kisa yukselen 'fiiit' (60 ms'de bir)
  if (!AC || SV.sessiz || performance.now() - HTSES < 60) return; HTSES = performance.now(); out(); gurultu(0.26, 500, 2600, 0.03, 'bandpass', 1.4);
}
function asiliGizle() {   // tema / setPlat tablayi geri acmasin
  if (SIRK.mesh) SIRK.mesh.visible = false; LEG.visible = false; for (const o of [PL.top, PL.ring, PL.ring2, PL.ped, PL.pr, PL.base, PL.foot, PL.sh]) if (o) o.visible = false;
  for (const k in PLM) if (PLM[k]) PLM[k].big.visible = PLM[k].ped.visible = false; for (const k in HQ) HQ[k].visible = false;
}
// v6.13: birden fazla ya da kayan platformlu bolum
function buildMulti(Y, list, PD) {
  const pn0 = platAd(fonOf(LV)), pn = MOD[pn0] ? pn0 : 'platform_sirk';
  const info = PD.map(() => ({ i0: 1e9, i1: -1e9, k0: 1e9, k1: -1e9 }));
  for (const c of list) { const f = info[c[4]], o = olcu(c[3]); f.i0 = Math.min(f.i0, c[0] - o[0] + 0.5); f.i1 = Math.max(f.i1, c[0] + o[0] - 0.5); f.k0 = Math.min(f.k0, c[2] - o[2] + 0.5); f.k1 = Math.max(f.k1, c[2] + o[2] - 0.5); }
  PD.forEach((d, n) => {
    const f = info[n]; f.ci = (f.i0 + f.i1) / 2; f.ck = (f.k0 + f.k1) / 2;
    const mx = (f.i1 - f.i0) / 2 * S + S / 2, mz = (f.k1 - f.k0) / 2 * S + S / 2;
    f.r = Math.max(2.2, mx + S * 0.5); f.rz = Math.max(1.9, mz + S * 0.45);
    if (d.ci != null) f.ci = d.ci; if (d.r) f.r = d.r;   // v5.0: kopru: tabliye iki platformu birlestirir; platform yalniz ayagin altinda
  });
  if (Y.anahtar) PD = [{ x: 0, z: -(info[1].rz + 1.7 + info[0].rz), y: 1.0 }, { x: 0, z: 0 }];   // v3.21: kapili yapi arkada ve yukarida, anahtar yapisi onde
  // v3.19: (Adem) resim fonda ana platform (ortadaki) zemin alaninin tam ortasinda; digerleri yan yana degil, onun ARKASINDA ve biraz yukarida
  // (bot testi: arkaya dizince 4. bolum belirgin zorlasti; zorluk degismesin diye yalniz &dizi=arka ile karsilastirma icin acik)
  if (FONYENIQ && Q.get('dizi') === 'arka' && PD.length > 1) {
    let m = 0; PD.forEach((d, n) => { if (Math.abs(d.x || 0) < Math.abs(PD[m].x || 0) - 0.01) m = n; });
    const hy = PD.map(() => 0); for (const c of list) hy[c[4]] = Math.max(hy[c[4]], (c[1] + olcu(c[3])[1]) * S);   // her platformdaki yapinin yuksekligi
    let zb = -info[m].rz, yb = 0, hb = hy[m]; const yeni = PD.map((d) => ({ ...d }));
    Object.assign(yeni[m], { x: 0, z: 0, y: 0 });
    // arkadaki, ondeki yapinin yarisindan biraz yukarida durur: ust kismi her zaman gorunur, nisan alinabilir
    PD.forEach((d, n) => { if (n === m) return; const z = zb - 1.1 - info[n].rz; yb = Math.max(yb + 1.5, yb + hb * 0.55); Object.assign(yeni[n], { x: 0, z, y: yb }); zb = z - info[n].rz; hb = hy[n]; });
    PD = yeni;
  }
  // v6.7 (Adem 17 Kas: 'platformlar ic ice geciyor'): yan yana platformlar arasi bosluk kayma genligine yetmiyordu (or. 1003: x -5/0/5, yari genislik 2.33,
  // kayma 0.8 -> 0.45 ic ice). Kayarken en yakin anda bile ARALIK kadar bosluk kalacak sekilde platformlar yana acilir; yapilar platformla birlikte kayar.
  // Kopru bolumleri (d.r) dokunulmaz. Eski: ?ayir=0.
  if (Q.get('ayir') !== '0' && PD.length > 1 && !PD.some((d) => d.r)) {
    const ARALIK = 0.75, sira = PD.map((d, n) => n).sort((a, b) => (PD[a].x || 0) - (PD[b].x || 0)), kay = PD.map((d) => d.x || 0);
    for (let k = 1; k < sira.length; k++) {
      const a = sira[k - 1], b = sira[k], da = PD[a], db = PD[b];
      if (Math.abs((da.z || 0) - (db.z || 0)) >= info[a].rz + info[b].rz) continue;   // biri tamamen arkadaysa carpismaz
      const yak = (da.kay ? da.kay.a : 0) + (db.kay ? db.kay.a : 0), bos = (kay[b] - info[b].r) - (kay[a] + info[a].r) - yak;
      if (bos < ARALIK) { const e = ARALIK - bos; for (let m = k; m < sira.length; m++) kay[sira[m]] += e; }
    }
    const x0 = PD.map((d) => d.x || 0), ort = (Math.min(...kay) + Math.max(...kay)) / 2 - (Math.min(...x0) + Math.max(...x0)) / 2;
    if (kay.some((x, n) => Math.abs(x - ort - x0[n]) > 1e-3)) PD = PD.map((d, n) => ({ ...d, x: kay[n] - ort }));
  }
  TOPY = 0;
  for (const c of list) TOPY = Math.max(TOPY, (c[1] + olcu(c[3])[1]) * S + ((PD[c[4]] && PD[c[4]].y) || 0));
  R = 0; RZ = 0; RZB = 0;
  PD.forEach((d, n) => { const f = info[n]; R = Math.max(R, Math.abs(d.x || 0) + f.r + (d.kay ? d.kay.a : 0)); RZ = Math.max(RZ, Math.abs(d.z || 0) + f.rz); RZB = Math.max(RZB, -(d.z || 0) + f.rz); });
  if (FONYENI) RZ = Math.max(...PD.map((d, n) => (d.z || 0) + info[n].rz));   // on kenar: yalniz ana platform (araba, engel, atis kenari buna gore)
  setSirk(info[0].r, info[0].rz, pn);
  platShapes(platBody, info[0].r, info[0].rz); platBody.quaternion.set(0, 0, 0, 1); platBody.angularVelocity.set(0, 0, 0); PANG = 0;
  PD.forEach((d, n) => {
    const x = d.x || 0, z = d.z || 0, f = info[n]; let q;
    if (n === 0) q = { body: platBody, mesh: SIRK.mesh, leg: LEG };
    else {
      const body = new CANNON.Body({ mass: 0, material: PM.plat }); body.collisionFilterGroup = 4; platShapes(body, f.r, f.rz); world.addBody(body);
      const kt = KAIDE && KAIDE.tabla(f.r, f.rz), mesh = kt ? new THREE.Mesh(kt.geo, kt.mat) : new THREE.Mesh(fitPlatRect(pn, f.r, f.rz), MOD[pn].mat); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
      const lu = LEG.userData; LEG.userData = {}; const leg = LEG.clone(); LEG.userData = lu; leg.visible = true;   /* v13.1: userData'daki mesh/doku JSON kopyasi THREE 'Unable to serialize Texture' uyarisi veriyordu */ scene.add(leg); q = { body, mesh, leg };
    }
    const yb = d.y || 0; Object.assign(q, { x, z, cx: x, r: f.r, rz: f.rz, kay: d.kay || null, ph: d.ph || 0, asn: d.asn || null, ah: 0, cy: yb, yb }); if (q.leg) legBoy(q.leg, yb);
    q.body.position.set(x, yb, z); if (q.mesh) q.mesh.position.set(x, yb, z); q.leg.position.set(x, 0, z);
    PLS.push(q);
  });
  DIRT.scale.set(6.4, 5, 1);
  fit(); TC.aimYaw = TC.yaw = Math.PI + CAZ;
  addCubes(Y, list, (n) => [info[n].ci, info[n].ck, PD[n].x || 0, PD[n].z || 0, PD[n].y || 0]); if (YER) fit();
}
function addCubes(Y, list, ctr) {
  for (const [i, j, k, col, pn] of list) {
    const [ci, ck, ox, oz, oy] = ctr(pn);
    parcaKur(col, pn, (ghh) => [ox + (i - ci) * S, (oy || 0) + ghh / 2 + j * (S + 0.002), oz + (k - ck) * S]);
  }
  bolumBasla(Y);
}
// v5.4: tek parcanin govdesi, gorunusu ve olaylari (addCubes ve pilot.js ortak kullanir; eski bolumlerde davranis aynen ayni).
// yer(ghh) -> [x, y, z] govde merkezi. donus: istege bagli CANNON.Quaternion (pilot: serbest yon). Donen: kup kaydi (c).
function parcaKur(col, pn, yer, donus) {
  {
    col = NOMETAL[col] || col;
    const kd = col[0] === '#' ? null : KIND[col], mg = fitCube(kd ? col : 'kup'), isF = col === 'fici' && !mg;
    const pm = kd ? (kd.pm || (kd.pm = new CANNON.Material({ friction: kd.f, restitution: kd.r }))) : PM.cube;
    const body = new CANNON.Body({ mass: Math.max(KMIN, kd ? kd.mass : 1) * KAGIR, material: pm, sleepSpeedLimit: 0.25, sleepTimeLimit: 0.4, linearDamping: AGIR ? 0.09 : 0.03, angularDamping: AGIR ? 0.32 : 0.16 });   // v6.8: 3 kat agir, kolay donmez
    const sk = kd && kd.sek ? SEK.al(col) : null;   // v3.1: kodla cizilen sekil
    const isE = kd && kd.esya, gl = kd && kd.cam, kp = KEEP[col] && MOD[col] ? fitKeep(col) : null, ghh = sk ? sk.h : gl ? glassInfo(gl).hh : kp ? MOD[col].dim.h : S;
    if (KEMERDELIK && /^ksKemer/.test(col) && sk) kemerSekil(body);   // v11.3
    else body.addShape(sk ? sekShape(col) : gl ? glassShape(gl) : kp ? keepShape(col) : isF || isE ? FICISHAPE : CUBESHAPE); { const [x, y, z] = yer(ghh); body.position.set(x, y, z); }
    if (isE) body.quaternion.setFromEuler(0, (Math.random() - 0.5) * 0.5, 0);
    if (donus) body.quaternion.copy(donus);
    world.addBody(body); body.sleep();
    const mesh = sk ? new THREE.Mesh(sk.geo, sk.mat) : gl ? makeGlass(gl) : kp ? new THREE.Mesh(kp, MOD[col].mat) : isE ? makeJar() : mg ? new THREE.Mesh(mg, kd ? MOD[col].mat : kupModelMat(col)) : new THREE.Mesh(isF ? FICIGEO : CUBEGEO, kd ? kindMat(col) : kupMat(col)); mesh.castShadow = !gl; mesh.receiveShadow = col !== 'cam' && !gl; scene.add(mesh);
    if (!sk && !gl && !isE && (mg || kp)) { mesh.castShadow = false; const d = kp ? MOD[col].dim : null, sp = new THREE.Mesh(SHBOX, GOLGEM); sp.scale.set(d ? d.w * 0.94 : S * 0.96, d ? d.h : S * 0.98, d ? d.d * 0.94 : S * 0.96); sp.castShadow = true; sp.frustumCulled = false; mesh.add(sp); }   // v2.0: golge gecisinde 5-10 bin ucgen yerine 12 ucgen
    const c = { body, mesh, col, kind: kd ? col : null, gone: false, out: false, h: ghh, pi: pn || 0, sek: sk };
    if (sk && !K) { mesh.layers.set(1); mesh.castShadow = false; c.ik = col; ORNEK.tanim(col, sk); }   // v5.1: kodla cizilen bloklar instancing ile (ornek.js)
    // kirilan/patlayan: carpisma olayi adimin icinde gelir, isi adimdan sonra yapilir (FUSE)
    if (kd && (kd.kir || kd.boom)) body.addEventListener('collide', (e) => {
      if (!g || !g.armed || c.out || c.fuse != null || (c.gone && !kd.esya)) return;   // dusen kavanoz yerde de kirilir
      // v3.21: (Adem: bir atista cok sekil kiriliyordu) topun ilk vurdugu ve ilk vurulan dahil carpismayla kirilma atis basina en cok 3; kupun kupe carpmasi daha sert olmali
      const top = e.body.collisionFilterGroup === 2, ilkTop = top && balls.some((q) => q.body === e.body && !q.hit), esik = (kd.kir || 3.2) * (top ? (FIZ2 && !ilkTop ? 2.4 : 1) : FIZ2 ? 2.2 : 1.6);   // v12.1: ilk vurustan sonra top ve kupler daha zor kirar
      if (Math.abs(e.contact.getImpactVelocityAlongNormal()) > esik) {
        if (FIZ2 && top && OYUNCAK(col) && !c.vur) return;   // v12.1: oyuncak ilk vurusta kirilmaz (blast isaretler)
        // v10.0 (Adem: 'buz kati cisim, kolay kirilmasin'): buz ilk sert vurusta catlar (kirintilar), ikinci vurusta kirilir. ?buz2=0 eski
        if (SAGBUZ && MATSND[col] === 'buz') { if (!c.catlak) { c.catlak = 1; c.catlakA = g.shots; buzCatla(c, e); return; } if (c.catlakA === g.shots) return; }   // ayni atista ikinci carpma kirmaz
        if (!kd.esya) { if ((g.kirB || 0) >= (FIZ2 ? 1 : 3)) return; g.kirB = (g.kirB || 0) + 1; } c.fuse = 0; FUSE.push(c); }
    });
    cubes.push(c); CUBE_OF.set(body, c);
    // v6.14: (Adem) dusen kup yere degdigi an kirilsin, sekip sonradan patlamasin: zemine/ayaga (sabit govde) temas aninda isaretlenir
    body.addEventListener('collide', (e) => { if (c.gone && !c.landed && e.body.mass === 0 && c.body.position.y < -1.5) c.yer = true; });
    body.addEventListener('collide', (e) => { if (!KAL()) return; const vn = Math.abs(e.contact.getImpactVelocityAlongNormal()); c.vimp = Math.max(c.vimp || 0, vn); darbeSesi(c, vn); if (C3F && vn > 9 && e.body.collisionFilterGroup !== 2) C3F.vurus(c, c3Boy(c)); });
    return c;
  }
}
// ================= v8.0 (Adem 18 Kas): zorluk egrisi ve bolum turleri (egri.js) =================
// PLAN: bu bolumun turu ve etiketi (EGRI kapaliysa, 1-25'te ve korsan/pilot/dene kipinde null).
// hazine: rastgele (bolume gore sabit) 3-6 ust kup 'hedef' olur, onunde parlayan altin cerceve (v8.1: elmas isareti kaldirildi); hepsi dusunce kazanilir.
// zincir: tek atista her EG.AYAR.zincirEsik kup icin +1 top. altin: dusen her kup +1 altin (bolum sonunda). Foxi yardimi: SV.kyb.
let PLAN = null, HZCER = null; const HZM = [];
// hedef kupun onunde altin cerceve + kose parltilari (kupun ustune cizilir, her renkte okunur)
function hzCer() {
  return HZCER || (HZCER = canvasTex(128, 128, (x, w, h) => {
    const r = 18, k = 10; x.lineJoin = 'round';
    const yol = () => { x.beginPath(); x.moveTo(k + r, k); x.arcTo(w - k, k, w - k, h - k, r); x.arcTo(w - k, h - k, k, h - k, r); x.arcTo(k, h - k, k, k, r); x.arcTo(k, k, w - k, k, r); x.closePath(); };
    x.shadowColor = '#ffb000'; x.shadowBlur = 16; yol(); x.lineWidth = 16; x.strokeStyle = '#ffd23f'; x.stroke(); x.shadowBlur = 0;
    yol(); x.lineWidth = 4; x.strokeStyle = '#fff6b0'; x.stroke();
    x.fillStyle = 'rgba(255,210,63,.3)'; yol(); x.fill();
    for (const [a, b] of [[k, k], [w - k, k], [k, h - k], [w - k, h - k]]) { x.save(); x.translate(a, b); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, q = i % 2 ? 4 : 13; x.lineTo(Math.cos(t) * q, Math.sin(t) * q); } x.closePath(); x.fill(); x.restore(); }
    if (C3) {   // v12.70 (?cila3=1): pati yalniz ozel/hedef bloklarda: hedef cercevesinin ortasinda krem pati
      const e = (ex, ey, rx, ry, aa) => { x.beginPath(); x.ellipse(64 + ex * 70, 66 + ey * 70, rx * 70, ry * 70, aa || 0, 0, 6.2832); x.fill(); };
      const ciz = () => { e(0, 0.12, 0.27, 0.22); e(-0.31, -0.13, 0.095, 0.125, -0.45); e(-0.11, -0.3, 0.1, 0.13, -0.14); e(0.11, -0.3, 0.1, 0.13, 0.14); e(0.31, -0.13, 0.095, 0.125, 0.45); };
      x.save(); x.translate(2, 4); x.fillStyle = 'rgba(90,40,0,.55)'; ciz(); x.restore(); x.fillStyle = '#fff3dc'; ciz();
    }
  }));
}
function hzmSil(m) { const i = HZM.indexOf(m); if (i >= 0) HZM.splice(i, 1); scene.remove(m.hale); m.hale.material.dispose(); }
function hzmKare(dt) {
  for (const m of HZM) { m.t += dt; const p = m.c.body.position;
    m.hale.position.set(p.x, p.y, p.z); m.hale.material.opacity = 0.8 + 0.2 * Math.sin(m.t * 5); m.hale.scale.setScalar(S * (1.12 + 0.06 * Math.sin(m.t * 5))); }
}
function egriBasla(Y) {
  while (HZM.length) hzmSil(HZM[0]);
  PLAN = EGRI && !PILOTQ && !DENEQ && !Y.asili && !(DENE && DENE.L === LV) && LV > BV.el && LV <= BV.toplam ? EG.planY(LV, Y, BV.el) : null;
  g.tip = PLAN ? PLAN.tip : 'normal'; g.yagmur = 0;
  if (PLAN && PLAN.tip === 'hazine') {
    // hedef secimi: yapinin ust yarisindan, birbirinden uzak kupler (bolum numarasina gore hep ayni)
    let a = (LV * 2654435761) >>> 0; const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const ad = cubes.filter((c) => !c.gone && !c.out && !c.anahtar && c.kind !== 'hediye' && c.kind !== 'yildiz').sort((p, q) => q.body.position.y - p.body.position.y);
    const ust = ad.slice(0, Math.max(6, Math.ceil(ad.length * 0.5))); for (let i = ust.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ust[i], ust[j]] = [ust[j], ust[i]]; }
    const k = Math.min(ust.length, EG.hedefSay(cubes.length)), sec = [];
    for (const uz of [S * 1.6, S * 0.9, 0]) for (const c of ust) { if (sec.length >= k) break; if (!sec.includes(c) && sec.every((o) => o.body.position.distanceTo(c.body.position) >= uz)) sec.push(c); }
    for (const c of sec) {
      c.hedef = true;
      const hale = new THREE.Sprite(new THREE.SpriteMaterial({ map: hzCer(), transparent: true, opacity: 0.9, depthTest: false, depthWrite: false })); hale.scale.setScalar(S * 1.12); hale.renderOrder = 8;
      scene.add(hale); HZM.push({ c, hale, t: Math.random() * 6 });
    }
    if (sec.length) { g.hedef = g.hedef0 = sec.length; hzmKare(0); } else { PLAN.tip = g.tip = 'zincir'; }
  }
  // Foxi yardimi: bu bolumde ust uste kaybedene ek top
  const yrd = PLAN && SV.kyb && SV.kyb.L === LV ? EG.yardim(SV.kyb.n) : 0;
  if (yrd) { g.shots += yrd; g.max += yrd; g.yardim = yrd; }
}
// bolum bandinin altindaki hedef satiri
function egriYazi() {
  if (!PLAN) return '';
  const T = EG.TUR[PLAN.tip], ilk = PLAN.tip !== 'normal' && PLAN.tip !== 'kaptan' && PLAN.tip !== 'altin' && !(SV.egTur || []).includes(PLAN.tip);
  if (ilk) { SV.egTur = (SV.egTur || []).concat(PLAN.tip); save(); }
  let h = '';
  if (PLAN.tip !== 'normal') h += '<i class="eg eg-' + PLAN.tip + '"><em>' + (ilk ? 'YENİ BÖLÜM TÜRÜ · ' : '') + T.ic + ' ' + T.ad.toLocaleUpperCase('tr') + '</em>' + (g.hedef != null ? 'Parlayan ' + g.hedef + ' hazineyi düşür, gerisi kalabilir!' : ilk && T.yeni ? T.yeni : T.hedef) + '</i>';
  else if (PLAN.etiket) h += '<i class="eg eg-zor"><em>' + EG.ETIKET[PLAN.etiket].toLocaleUpperCase('tr') + '</em>Toplar az, iyi nişan al!</i>';
  if (g.yardim) h += '<i class="eg eg-yardim">🦊 Foxi yardım etti: <b>+' + g.yardim + ' top</b></i>';
  return h;
}
function egriKnock(c, p, at) {
  if (c.hedef && g.hedef != null) { c.hedef = false; g.hedef = Math.max(0, g.hedef - 1); const m = HZM.find((q) => q.c === c); if (m) hzmSil(m);
    floatText('🎯 ' + (g.hedef0 - g.hedef) + '/' + g.hedef0, at[0], at[1], 'gold'); burst(new THREE.Vector3().copy(p), '#ffd23f', 24, 8); sfx('bonus'); buzz(30); }
  if (PLAN.tip === 'zincir' && g.combo && g.combo.n > 0 && g.combo.n % EG.AYAR.zincirEsik === 0) { g.shots++; floatText('+1 Top ⛓️', at[0], at[1] - 30, 'blue'); sfx('bonus'); buzz(25); }
  if (PLAN.tip === 'altin') { g.yagmur++; if (g.yagmur <= EG.AYAR.altinTavan && g.yagmur % 3 === 0) floatText('+3 🪙', at[0], at[1] - 20, 'gold'); }
}
// kaptan bolumu ilk kez gecilince rastgele bir guclendirici hediye
function kaptanHediye() { const t = GGT[Math.floor(Math.random() * GGT.length)], s = ggSay(); s[t.k] = (s[t.k] || 0) + 1; return { k: t.k, ad: { roket: 'Roket', bomba: 'Bomba', yildirim: 'Yıldırım', top: '+5 Top' }[t.k] }; }
// v5.4: parcalar kurulduktan sonra bolumun baslangici (oyun durumu, fon, bolum bandi, sayaclar)
// v10.23 (Adem 20 Kas: 'oyun basinda cikan yazilar cikmasin'): bolum bandi (bolum no, dunya, ad, zor bolum/tur yazisi) gosterilmez. Eski hal: ?yazi=1
const BASYAZI = Q.get('yazi') === '1';
function bolumBasla(Y) {
  syncMeshes(); fragIsit();
  g = { don: Y.don || 0, L: LV, ad: Y.ad, total: cubes.length, left: cubes.length, shots: shotsFor(cubes.length, Y), max: shotsFor(cubes.length, Y), state: 'play', t: 0, busy: 0, quiet: 0, combo: null, armed: false, bonus: 0, gold: 0, ybot: Y.ybot || 0 };
  FUSE.length = 0;
  egriBasla(Y);   // v8.0: bolum turu, hazine hedefleri, Foxi yardimi
  if (M && !K && !PILOTQ) try { hikayeKart(LV, SV, save, muzikKis); } catch (e) {}   // v12.42
  { const d = DOST && M && !K && !PILOTQ ? dostBolum(LV, SV) : null; g.dost = null; dostKafes(false);   // v12.20 ?dost=1: one bakan, orta yukseklikteki kupe altin anahtar
    const cs = d ? cubes.filter((c) => !c.out && !c.gone && c.mesh) : [];
    if (cs.length > 2) { const zm = Math.max(...cs.map((c) => c.body.position.z)), on = cs.filter((c) => c.body.position.z > zm - S * 0.6).sort((p, q) => p.body.position.y - q.body.position.y), c = on[Math.floor(on.length * 0.55)];
      const par = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color: '#fff3a0', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })); par.scale.setScalar(S * 2.2); par.position.z = S * 0.55; c.mesh.add(par);
      const ak = new THREE.Sprite(new THREE.SpriteMaterial({ map: dostRozet(), transparent: true, depthWrite: false })); ak.scale.setScalar(S * 0.95); ak.position.z = S * 0.62; ak.renderOrder = 5; c.mesh.add(ak);
      ak.onBeforeRender = () => { const t = performance.now() / 1000, k = 1 + 0.12 * Math.sin(t * 5); ak.scale.setScalar(S * 0.95 * k); par.material.opacity = 0.55 + 0.35 * Math.sin(t * 5); };
      c.dostA = 1; g.dost = { d, acik: false }; dostKafes(true); if (KURT2) yolOnYukle(KURTV(d)); else dostOnYukle(d); } }
  if (K) K.sahne(); else { const tm = TEMA_YAPI, fo = fonOf(LV); $('bg').style.backgroundImage = 'url(fon/' + (fo.yeni ? 'yeni/' + fo.r + '.webp?v=2' : fo.f + (BOSFON.has(fo.f) && !fo.vid ? '_bos.webp?v=1' : '.webp?v=2')) + ')'; $('bg').style.backgroundSize = fo.bs || ''; $('bg').style.backgroundPosition = fo.bp || ''; $('bg').classList.toggle('koyu', Q.get('koyufon') === '1' && !!fo.yeni && LV % 5 === 0)   /* v11.5 (Adem: '1520. bolumde ekran kararmasi'): 5'in katlarinda fon karartmasi kapali, eski ?koyufon=1 */; setPlat(tm[1]); setDirt(fo); setSea(fo); if (fo.yeni) DIRT.visible = false; canliFon(fo.yeni ? { f: fo.f, vid: 1, gok: 1, r: fo.r, px: fonPx } : fo); videoFon(fo); fonIsi(fo); for (const q of PLS) if (q.yb && q.leg) legBoy(q.leg, q.yb); if (fo.yeni) temaKur(); }   // v6.11: (Adem) karli koyde platform koyun icinde duruyordu: fon buyuyup koy yukari, platformun arkasina alindi
  let ipu = ''; if (Y.ip && Y.a && !K) { if (!SV.ark) SV.ark = []; if (!SV.ark.includes(Y.a)) { SV.ark.push(Y.a); ipu = '<i>' + Y.ip + '</i>'; } }   // v5.0: yeni yapi tipinin cozum ipucu (ilk karsilasmada)
  const nm = $('nm'); const dfo = !PILOTQ && !K && FONYENI ? fonOf(LV) : null, dyeni = dfo && (LV === 1 || fonOf(LV - 1) !== dfo);   // v6.6: dunya adi; dunyanin ilk bolumunde 'YENI DUNYA'
  const eu = egriYazi(); if (eu) ipu = eu + ipu;
  nm.innerHTML = '<div class="rb1' + (PLAN && PLAN.tip !== 'normal' ? ' eg-' + PLAN.tip : '') + '"><small>' + (PILOTQ ? 'PİLOT ' : 'BÖLÜM ') /* PILOT */ + LV + (dfo ? ' · ' + (dyeni ? 'YENİ DÜNYA: ' : '') + dfo.ad.toLocaleUpperCase('tr') : '') + '</small><b>' + Y.ad + '</b></div>' + ipu; nm.classList.toggle('ipu', !!ipu); nm.classList.remove('on'); void nm.offsetWidth; if (BASYAZI) nm.classList.add('on'); $('hint').style.opacity = C3 && LV > 5 && !PILOTQ ? 0 : 1; if (C3) SONDOK = performance.now();   /* v12.70 (?cila3=1): el ipucu yalniz ilk 5 bolumde ya da 6 sn atis yapilmazsa */
  hud(true);
  if (TANI && !window.__taniT) window.__taniT = setInterval(() => { let d = document.getElementById('tani'); if (!d) { d = document.createElement('pre'); d.id = 'tani'; d.style.cssText = 'position:fixed;left:6px;right:6px;bottom:6px;z-index:99;margin:0;padding:8px;font:11px/1.35 monospace;color:#fff;background:#000c;border-radius:8px;white-space:pre-wrap;pointer-events:none'; document.body.appendChild(d); }
    const gl = ren.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
    d.textContent = 'SURUM v12.27 | bolum ' + LV + ' | K ' + !!K + ' M ' + !!M + ' PILOT ' + !!PILOTQ + '\nDOST ' + DOST + ' | bu bolum: ' + (dostBolum(LV, SV) || {}).id + ' | g.dost ' + (g.dost ? g.dost.d.id : '-') + ' | kurtarilan: ' + JSON.stringify(SV.dost || []) +
      '\nayak: P5 ' + !!P5 + ' ' + (P5 && P5.durum ? P5.durum() : '-') + ' | AYAK4 ' + AYAK4 + '\nGPU: ' + (dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '?') + ' | dpr ' + devicePixelRatio + '\n' + navigator.userAgent.slice(0, 120) + '\nHATALAR: ' + (THATA.length ? THATA.join(' || ') : 'yok'); }, 2000);
  rehberKur();
}
// v10.16 (Adem: 'ogretici bolumler'): REHBER. Ogretici bolumlerde (pilot verisinde 'ipucu') ilk oynayista vurulacak blogun
// ustunde parlayan halka + dokunan el + Foxi'nin kisa yazisi. Atisla kaybolur ('iki kez' denilen bolumde ikinci atisa kadar kalir). Kapatma: ?rehber=0
let REH = null;
function rehberKur() {
  const el = $('rehber'); if (el) el.remove(); REH = null;
  if (Q.get('rehber') === '0' || K || !PLT || !PLT.B || !PLT.B.ipucu) return;
  SV.reh = SV.reh || []; if (SV.reh.includes(LV) && !PILOTQ) return;
  const ip = PLT.B.ipucu, d = document.createElement('div'); d.id = 'rehber';
  d.innerHTML = '<div class="rh-hal"></div><div class="rh-el"><svg viewBox="0 0 64 64"><path d="M26 6c3 0 5 2 5 5v17l2-1c3-1 6 0 7 3l1 2 2-1c3-1 6 1 6 4v2c3-1 6 1 6 4v12c0 9-7 16-16 16h-4c-6 0-11-3-14-8L12 43c-2-3-1-6 2-7 2-1 5 0 6 2l2 3V11c0-3 2-5 4-5z" fill="#fff" stroke="#3a1050" stroke-width="3.5" stroke-linejoin="round"/></svg></div><div class="rh-yaz"><b>' + ip.yazi.replace(/[<>&]/g, '') + '</b></div>';
  document.body.appendChild(d); REH = { id: ip.id, el: d, n: /iki kez/.test(ip.yazi) ? 2 : 1, L: LV };
}
function rehberCiz() {
  if (!REH) return; REH.el.style.display = M && M.durdur() ? 'none' : ''; const c = cubes.find((x) => x.pid === REH.id && !x.out);
  if (!c || (c.gone && REH.n < 2)) { rehberBitir(); return; }
  const [x, y] = screenAt(c.body.position, 0); REH.el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
  REH.el.classList.toggle('alt', y > innerHeight * 0.62);
  const yz = REH.el.querySelector('.rh-yaz'); if (yz) { const w = yz.offsetWidth / 2 + 10; yz.style.left = 'calc(50% + ' + Math.round(Math.min(innerWidth - w, Math.max(w, x)) - x) + 'px)'; }   // yazi ekrandan tasmasin
}
function rehberAtis() { if (!REH) return; REH.n--; if (REH.n <= 0) rehberBitir(true); else REH.el.classList.add('tekrar'); }
function rehberBitir(kaydet) { if (!REH) return; const r = REH; REH = null; r.el.classList.add('git'); setTimeout(() => r.el.remove(), 400); if (kaydet && !PILOTQ) { SV.reh = SV.reh || []; if (!SV.reh.includes(r.L)) SV.reh.push(r.L); save(); } }
// v6.26: (Adem 8 Kas) sahil fonu canli: Adem'in sahil resminden yaptigi 10 sn'lik video (bas/son 1 sn karistirilip kesintisiz 9 sn donguye cevrildi).
// Resim altta kalir (video yuklenene kadar o gorunur); videoda dalga, bulut, kus kendisi hareket ettigi icin cizili martilar kapali.
function videoFon(fo) {
  const bg = $('bg'), v = $('bgv'); if (!v) return;
  if (!fo.vid) { bg.classList.remove('vid'); v.pause(); return; }
  if (v.dataset.f !== fo.vid) { v.dataset.f = fo.vid; v.innerHTML = (fo.mp4 ? '' : '<source src="fon/' + fo.vid + '.webm?v=1" type="video/webm; codecs=vp9">') + '<source src="fon/' + fo.vid + '.mp4?v=2" type="video/mp4">'; v.load(); }
  const zm = /auto (\d+)%/.exec(fo.bs || '');   // v1.7: kar fonu resimdeki gibi alta yasli ve buyutulmus (auto 135%)
  v.style.top = zm ? 'auto' : ''; v.style.height = zm ? zm[1] + '%' : ''; v.style.objectPosition = zm ? '50% 100%' : '';
  v.muted = true; bg.classList.add('vid'); const r = v.play(); if (r && r.catch) r.catch(() => {});
  if (!v._d) { v._d = 1; addEventListener('pointerup', () => { if (bg.classList.contains('vid') && v.paused) v.play().catch(() => {}); }, { passive: true }); }   // otomatik oynatma engellenirse ilk dokunusta
}
// v6.1: top sayisi blok sayisina gore (her sey kirildigi icin yaklasik 5 bloga 1 top, en az 6, en cok 16)
function shotsFor(n, Y) { return shotsFor0(n, Y) + (!K && !PILOTQ && dostVar(SV, 'penguen') ? 1 : 0); }   // v12.41: Penguen Pengo (Gulle Ustasi) +1 top
function shotsFor0(n, Y) {
  if (K) return Math.max(7, Math.min(18, Math.round(n / 4.5) + 2));
  if (Y && Y.top) return Y.top + (Y.anahtar ? 4 : 0);   // v5.0: kayitli bolumun top sayisi dogrulamada (bot atislari + pay) belirlendi
  // Blok Smash 2. asama: top artik ilk carpista yavasladigi icin taban biraz yukarida; bolum ilerledikce %15'e kadar azalir, her engel +1 top
  const taban = Math.max(8, Math.min(24, Math.round((n / 3.6 + 3) * (1 - 0.15 * zorluk(LV))) + engelOf(LV, Y).length));
  // v2.0: denge (bot testleri): ilk bolum kolay; cok bloklu bolumde top basina en cok 4,6 blok; saglam malzemeli bolume ek top
  let sert = 0; for (const c of cubes) if (c.kind === 'tugla' || c.kind === 'altin' || c.kind === 'tas' || c.kind === 'alevUzun' || (c.kind && SEK.TUR[c.kind] && SEK.TUR[c.kind].sert)) sert++;
  return Math.min(36, Math.max(taban, Math.ceil(n / 4.6)) + (LV === 1 ? 3 : 0) + (sert / Math.max(1, n) > 0.6 ? 3 : 0) + ((Y && Y.ek) || 0));   // v1.3: darbe yumusadi, top biraz artti
}
// v6.13: (Adem) referanstaki gibi birden fazla platform ve saga sola kayan platform.
// PLS[0] eski platform (platBody, SIRK.mesh, LEG); digerleri her bolumde yeniden kurulur.
// Kayan platform elle tasinir; ustundeki (dusmemis) kupler de ayni miktar kayar, uyuyanlar uyanmaz.
const PLS = [];
function clearPX() { temaSil(); for (let i = PLS.length - 1; i >= 1; i--) { const q = PLS[i]; world.removeBody(q.body); scene.remove(q.mesh); scene.remove(q.leg); q.mesh.geometry.dispose(); } PLS.length = 0; }
function platShapes(body, r, rz) {
  while (body.shapes.length) body.removeShape(body.shapes[0]);
  body.addShape(new CANNON.Box(new CANNON.Vec3(r, 0.375, rz)), new CANNON.Vec3(0, -0.375, 0));
  body.addShape(new CANNON.Box(new CANNON.Vec3(0.55, (-GY - 0.75) / 2, 0.55)), new CANNON.Vec3(0, (GY - 0.75) / 2, 0));
}
// v10.27 (Adem: 'yan platformdan diger platforma dusen kup, eski platformu kaydigi icin o da kayiyor'): kupun platformu (c.pi) baslangicta
// atanir; kup baska platformun ustune dusunce degismiyordu. Kayan/asansor platform yalniz gercekten ustunde duran kupu tasir; disina cikan kup
// altindaki platforma (yoksa hicbirine) gecer. Eski: ?pi=eski
const PIYENI = Q.get('pi') !== 'eski';
function ustunde(q, p) { return Math.abs(p.x - q.cx) <= q.r + 0.25 && Math.abs(p.z - (q.z || 0)) <= q.rz + 0.25 && p.y >= q.cy - 0.3; }
function piDuzelt(c) {
  const q = PLS[c.pi], p = c.body.position; if (q && ustunde(q, p)) return true;
  let en = -1, ey = -1e9; for (let m = 0; m < PLS.length; m++) { const r = PLS[m]; if (m === c.pi || r.kopru || !r.r) continue; if (ustunde(r, p) && r.cy > ey) { en = m; ey = r.cy; } }
  c.pi = en; return false;
}
function slide(dt) {
  if (PIYENI && PLS.some((q) => q.kay || q.asn)) for (const c of cubes) if (!c.gone && !c.out && c.body.sleepState !== CANNON.Body.SLEEPING) piDuzelt(c);   // uyuyan kup yerinden oynamamistir
  for (let n = 0; n < PLS.length; n++) {
    const q = PLS[n]; if (!q.kay && !q.asn) continue;
    if (q.kay) {
      q.ph += dt * q.kay.h; const nx = q.x + q.kay.a * Math.sin(q.ph), dx = nx - q.cx; q.cx = nx;
      if (dx) { q.body.position.x += dx; q.body.aabbNeedsUpdate = true; if (q.mesh) q.mesh.position.x += dx;
        for (const c of cubes) { if (c.pi !== n || c.gone || c.out) continue; c.body.position.x += dx; c.body.aabbNeedsUpdate = true; } }
    }
    if (q.asn) {   // v3.10: asansor: once asagi iner, yavasca geri kalkar (yumusak kosinus); direk boyu da birlikte kisalir/uzar
      q.ah += dt * q.asn.h; const ny = (q.yb || 0) - q.asn.a * (1 - Math.cos(q.ah)) / 2, dy = ny - q.cy; q.cy = ny;
      if (dy) { q.body.position.y += dy; q.body.aabbNeedsUpdate = true; if (q.mesh) q.mesh.position.y += dy; if (q.leg) legBoy(q.leg, ny);   // v12.93: karma yan platformun ayak kaydi yok (temaKur ayagi ciziyor)
        for (const c of cubes) { if (c.pi !== n || c.gone || c.out) continue; c.body.position.y += dy; c.body.aabbNeedsUpdate = true; } }
    }
  }
}
// v6.5: (Adem) bazi bolumlerde platform 360 derece doner. Platform kinematik govde: uyanik kupleri surtunmeyle tasir;
// uyuyan (henuz dokunulmamis) kupler platformla birlikte elle dondurulur, boylece yapi dagilmadan butun olarak doner.
if (Q.has('olc')) window.__aci = (t) => {   // olcum: platformu verilen aciya cevir (isik dalgalanmasi testi; yalniz ?olc)
  const a = t - PANG; PANG = t; QSPIN.setFromAxisAngle(QAX, a); const ca = Math.cos(a), sa = Math.sin(a); platBody.quaternion = QSPIN.mult(platBody.quaternion);
  for (const c of cubes) { if (c.gone || c.out || c.pi) continue; const b = c.body, x = b.position.x, z = b.position.z; b.position.x = x * ca + z * sa; b.position.z = -x * sa + z * ca; b.quaternion = QSPIN.mult(b.quaternion); }
  if (ITAKIP) isikTakip();
};
let PANG = 0; const QSPIN = new CANNON.Quaternion(), QAX = new CANNON.Vec3(0, 1, 0);
// v12.97 ISIK TAKIBI (Adem 2 Ara: 'saga sola donerken kuplerin rengi degisiyor'): gunes ve kenar isigi platformun donus acisini en cok +-35 derece izler.
// Sallanan (yarim donus) platformda bloklara gelen isik hic degismez; tam donen platformda degisim yavaslar. Golge de yapiyla birlikte doner. Eski: ?isiktakip=0
const ITAKIP = ISIK2 && Q.get('isiktakip') !== '0', SUN0 = sun.position.clone(), RIM0 = rim.position.clone(); let ITA = 0;
// v12.99 (Adem: 'donen platformda renk degisimi'): tam donen platformda isik yonden bagimsiz (tepeden gunes + ortam isigi): yan yuzlerin rengi donerken degismez. Eski: ?donisik=eski
const DONISIK = ISIK2 && Q.get('donisik') !== 'eski', ISI0 = [sun.intensity, HEMI.intensity, rim.intensity]; let TEPE = false;
function isikTakip() {
  const tepe = DONISIK && !!(g && (g.don || PLS.some((q) => q.donW)));
  if (tepe !== TEPE) { TEPE = tepe; ITA = 0; sun.intensity = tepe ? 0.7 : ISI0[0]; HEMI.intensity = tepe ? 2.8 : ISI0[1]; rim.intensity = tepe ? 0 : ISI0[2]; if (tepe) sun.position.set(0, 22, 0.01); else { sun.position.copy(SUN0); rim.position.copy(RIM0); } }
  if (TEPE) return;
  const t = PANG ? Math.max(-0.61, Math.min(0.61, Math.atan2(Math.sin(PANG), Math.cos(PANG)))) : 0; if (Math.abs(t - ITA) < 1e-4) return; ITA = t;
  const c = Math.cos(t), sn = Math.sin(t);
  for (const [L, P] of [[sun, SUN0], [rim, RIM0]]) L.position.set(P.x * c + P.z * sn, P.y, -P.x * sn + P.z * c);
}
function spin(dt) {
  if (ITAKIP) isikTakip();
  if (g && PLS.some((q) => q.donW)) adaDon(dt);
  let w = (g && g.don) || 0; if (!w && !(g && g.salla)) return;
  // v3.21: (Adem) bolum acilinca platform sabit durur; ilk atistan sonra yavasca hizlanarak donmeye baslar
  if (!g.armed && !g.donHemen) return; g.donT = (g.donT || 0) + dt; w *= Math.min(1, g.donT / 1.5);
  // v12.94 SALLA (Adem: 'donen platform az'): genis duvar tam donerse uclari top arabasina gelir; platform +-g.salla radyan
  // gidip gelir (yarim donus). Ayni donme kodu: bu karedeki aci farki.
  let a = w * dt; if (g.salla) { const h = g.salla * Math.sin(g.donT * 0.75) * Math.min(1, g.donT / 2); a = h - (g.sallaA || 0); g.sallaA = h; }
  // platform statik govde, elle dondurulur (uyuyan kupleri uyandirmaz); platformdaki her kup (uyuyan ya da hareketli) donen
  // cerceveyle birlikte tasinir, hizi da doner. Platformdan dusen (gone) kup artik donmez.
  PANG += a; QSPIN.setFromAxisAngle(QAX, a); const ca = Math.cos(a), sa = Math.sin(a);
  platBody.quaternion = QSPIN.mult(platBody.quaternion); platBody.aabbNeedsUpdate = true;
  const rot = (v) => { const x = v.x, z = v.z; v.x = x * ca + z * sa; v.z = -x * sa + z * ca; };
  for (const c of cubes) { if (c.gone || c.out || c.pi) continue; const b = c.body; rot(b.position); rot(b.velocity); b.quaternion = QSPIN.mult(b.quaternion); b.aabbNeedsUpdate = true; }
  // v12.1 (Adem: 'yere dusen dikey kup donen platform icinden geciyor'): platform elle donduruldugu icin dusmekte olan kupun icine girebiliyordu;
  // platform tablasinin icinde kalan dusen kup disari itilir (platform onu yana savurur gibi)
  if (FIZ2) { const rm = Math.max(R, RZ); for (const c of cubes) { if (!c.gone || c.landed || c.out) continue; const p = c.body.position; if (p.y > 0.3 || p.y < -1.3) continue; const d = Math.hypot(p.x, p.z); if (d > rm + 0.2) continue; const k = (rm + S * 0.55) / Math.max(0.01, d); p.x *= k; p.z *= k; c.body.velocity.x += p.x / Math.max(0.01, d) * 1.5; c.body.velocity.z += p.z / Math.max(0.01, d) * 1.5; c.body.aabbNeedsUpdate = true; } }
}
// v12.93: kendi merkezinde donen platform (karma: ana platform disindaki bir ada donecekse). q.donW rad/sn; ilk atistan sonra hizlanir.
// spin ile ayni yol: govde elle dondurulur, o platformdaki (c.pi) kupler cerceveyle tasinir.
function adaDon(dt) {
  if (!g.armed && !g.donHemen) return; g.donT2 = (g.donT2 || 0) + dt; const k = Math.min(1, g.donT2 / 1.5);
  PLS.forEach((q, n) => { if (!q.donW) return;
    const a = q.donW * k * dt; QSPIN.setFromAxisAngle(QAX, a); const ca = Math.cos(a), sa = Math.sin(a), ox = q.cx, oz = q.z || 0;
    q.body.quaternion = QSPIN.mult(q.body.quaternion); q.body.aabbNeedsUpdate = true;
    for (const c of cubes) { if (c.gone || c.out || c.pi !== n) continue; const b = c.body, x = b.position.x - ox, z = b.position.z - oz, vx = b.velocity.x, vz = b.velocity.z;
      b.position.x = ox + x * ca + z * sa; b.position.z = oz - x * sa + z * ca; b.velocity.x = vx * ca + vz * sa; b.velocity.z = -vx * sa + vz * ca; b.quaternion = QSPIN.mult(b.quaternion); b.aabbNeedsUpdate = true; } });
}
// ================= v3.20 (Adem) ?fon=yeni platform temalari =================
// Ust: dunyaya gore dokulu kutu (ahsap, tas, seker, buz, altin, kemik) + kenar cercevesi; ayak: kodla 3B Group.
// Ayak tipleri: piston (koy), tas ayak (col), lolipop (seker), buz sutun (buz), halat direk (gun batimi), tas+altin (volkan),
// kemik (gece), altin cift sutun (magara). Asansorde makas (koyda piston) kollar acilip kapanir, donen platformda disli doner.
// Fizik govdeleri (platShapes, platBody) DEGISMEZ; yalniz gorunum. Eski gorunum (fon=yeni yok) aynen kalir.
// Denge tahtasi: tek ayak ustunde ince tahta; ustteki yuk bir yana kayinca en cok ~3 derece egilir (kinematik, kupler birlikte doner).
const PTEM = {
  dalga: { ust: 'ahsap', kenar: '#d9a441', ayak: 'piston', mk: '#e0a63a' },
  koy: { ust: 'ahsap', kenar: '#d9a441', ayak: 'piston', mk: '#e0a63a' },
  col: { ust: 'tas', kenar: '#9a6a36', ayak: 'tas', mk: '#c8823a' },
  seker: { ust: 'seker', kenar: '#ffffff', ayak: 'lolipop', mk: '#ff6fae' },
  buz: { ust: 'buz', kenar: '#e8fbff', ayak: 'buz', mk: '#7fd4f5' },
  gunbatimi: { ust: 'ahsap', kenar: '#6e4220', ayak: 'halat', mk: '#b8763a' },
  volkan: { ust: 'acik', kenar: '#ffc93a', ayak: 'volkan', mk: '#ffc93a' },
  gece: { ust: 'kemik', kenar: '#cfc4a8', ayak: 'kemik', mk: '#d8cdb0' },
  magara: { ust: 'altin', kenar: '#fff0a0', ayak: 'altin', mk: '#ffc93a' }
};
const DENGE_MAX = 0.06;
// v11.2: pistonlu / makasli / dislili ayaklarda ve rayda gri celikler canli celik mavisi, kahverengimsi altinlar parlak altin
const P3 = PLAT3 ? plat3Kur({ THREE, pKaydir: (P, d) => pKaydir(P, d) }) : null;
const P5 = PLAT5 ? plat5Kur({ THREE, pKaydir: (P, d) => pKaydir(P, d), ENV, GLTFLoader }) : null;   // v12.6 deneme
const P3RENK = { '#55606c': '#5868c4', '#3c444e': '#4453a8', '#5a6470': '#5868c4', '#4a5866': '#5868c4', '#c8d2dc': '#b4c4f2', '#e4ebf2': '#ccd8fa', '#9aa2ac': '#8f9fe0', '#e0a63a': P3ALTIN, '#ffc93a': P3ALTIN, '#3c434c': '#4453a8' };
const PTD = {}, PTMAT = {};
function ptMat(renk, ro, me, o) {
  const k = renk + ro + me + Object.entries(o || {}).map(([a, v]) => a + (v && v.isTexture ? v.uuid : v)).join();
  if (PLAT3 && !PTMAT[k] && !(o && (o.map || o.transparent)) && renk !== '#ffffff') PTMAT[k] = P3.mat(P3RENK[renk] || renk, 'kutu');   // v11.2
  return PTMAT[k] || (PTMAT[k] = new THREE.MeshStandardMaterial(Object.assign({ color: renk, roughness: ro, metalness: me }, o || {})));
}
function ptDoku(ad) {
  if (PTD[ad]) return PTD[ad];
  const R = (a, b) => a + Math.random() * (b - a);
  const t = canvasTex(256, 256, (x, w, h) => {
    if (ad === 'ahsap' || ad === 'kemik') {
      const rk = ad === 'ahsap' ? ['#b0743a', '#9c6331', '#c3874c', '#a86d37'] : ['#f1e7cd', '#e4d7b6', '#f7f0de', '#eadfc2'];
      for (let i = 0; i < 4; i++) {
        x.fillStyle = rk[i]; x.fillRect(0, i * 64, w, 64);
        x.strokeStyle = ad === 'ahsap' ? 'rgba(70,35,10,.3)' : 'rgba(130,110,80,.25)'; x.lineWidth = 1.5;
        for (let k = 0; k < 7; k++) { const y0 = i * 64 + R(6, 58); x.beginPath(); x.moveTo(0, y0); for (let s = 32; s <= w; s += 32) x.lineTo(s, y0 + R(-3, 3)); x.stroke(); }
        x.fillStyle = ad === 'ahsap' ? 'rgba(45,22,6,.6)' : 'rgba(110,90,60,.45)'; x.fillRect(0, i * 64, w, 3);
        const ek = (i % 2) * 128 + 64; x.fillRect(ek, i * 64, 3, 64);
        x.fillStyle = ad === 'ahsap' ? '#4a3426' : '#a08c66';
        for (const sx of [ek - 9, ek + 12]) for (const sy of [i * 64 + 12, i * 64 + 52]) { x.beginPath(); x.arc(sx, sy, 3, 0, 6.283); x.fill(); }
      }
    } else if (ad === 'tas' || ad === 'acik') {
      const b = ad === 'tas' ? [216, 180, 122] : [205, 200, 192];
      x.fillStyle = ad === 'tas' ? '#8a6a40' : '#7a7670'; x.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++) for (let c = -1; c < 2; c++) {
        const ox = c * 128 + (r % 2) * 64, v = R(-14, 14);
        x.fillStyle = 'rgb(' + (b[0] + v) + ',' + (b[1] + v) + ',' + (b[2] + v) + ')'; x.fillRect(ox + 3, r * 64 + 3, 122, 58);
        x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(ox + 3, r * 64 + 3, 122, 5);
        x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(ox + 3, r * 64 + 56, 122, 5);
      }
      for (let i = 0; i < 500; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.12)'; x.fillRect(R(0, w), R(0, h), R(1, 4), R(1, 3)); }
    } else if (ad === 'seker') {
      x.fillStyle = '#ff8cc0'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#fff3f8'; for (let i = -4; i < 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 32, 0); x.lineTo(i * 64 + 32 + h, h); x.lineTo(i * 64 + h, h); x.fill(); }
      const sk = ['#ffd23f', '#6fd3ff', '#8be36b', '#b78cff', '#ff5a5a'];
      for (let i = 0; i < 60; i++) { x.save(); x.translate(R(0, w), R(0, h)); x.rotate(R(0, 3.14)); x.fillStyle = sk[i % 5]; x.fillRect(-7, -2.5, 14, 5); x.restore(); }
    } else if (ad === 'buz') {
      const gg = x.createLinearGradient(0, 0, w, h); gg.addColorStop(0, '#e6fbff'); gg.addColorStop(0.5, '#b4e6f8'); gg.addColorStop(1, '#d4f4ff'); x.fillStyle = gg; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2;
      for (let i = 0; i < 9; i++) { let px = R(0, w), py = R(0, h); x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += R(-40, 40); py += R(-40, 40); x.lineTo(px, py); } x.stroke(); }
      x.fillStyle = 'rgba(120,190,225,.25)'; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(R(0, w), R(0, h), R(8, 30), R(4, 12), R(0, 3), 0, 6.283); x.fill(); }
    } else if (ad === 'altin') {
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const ox = c * 64, oy = r * 64, gg = x.createLinearGradient(ox, oy, ox + 64, oy + 64);
        gg.addColorStop(0, '#fff2a6'); gg.addColorStop(0.45, '#f4c542'); gg.addColorStop(1, '#b07d18'); x.fillStyle = gg; x.fillRect(ox, oy, 64, 64);
        x.strokeStyle = '#8a5e10'; x.lineWidth = 3; x.strokeRect(ox + 1.5, oy + 1.5, 61, 61);
        x.fillStyle = '#fff6c8'; x.beginPath(); x.arc(ox + 32, oy + 32, 6, 0, 6.283); x.fill();
      }
    } else if (ad === 'serit') {
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff4f93';
      for (let i = -4; i < 12; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32 - 60); x.lineTo(w, i * 32 - 44); x.lineTo(0, i * 32 + 16); x.fill(); }
    } else if (ad === 'girdap') {
      x.fillStyle = '#fff6fa'; x.fillRect(0, 0, w, h); const rk = ['#ff4f93', '#ffd23f', '#6fd3ff'];
      for (let k = 0; k < 3; k++) { x.strokeStyle = rk[k]; x.lineWidth = 14; x.beginPath(); for (let a = 0; a < 18; a += 0.1) { const rr = a * 6.8, aa = a + k * 2.094; x.lineTo(w / 2 + Math.cos(aa) * rr, h / 2 + Math.sin(aa) * rr); } x.stroke(); }
    }
  }, [1, 1]);
  return (PTD[ad] = t);
}
function ptMesh(geo, mat, x, y, z, gol) { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (gol !== 0) m.castShadow = true; m.receiveShadow = true; return m; }
function ptDizi(geo, mat, pos, rot) {
  const im = new THREE.InstancedMesh(geo, mat, pos.length), o = new THREE.Object3D();
  pos.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(rot ? rot[0] : 0, p[3] || 0, rot ? rot[2] : 0); o.scale.setScalar(p[4] || 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = false; im.receiveShadow = true; return im;
}
function ptUst(tm, rx, rz, th) {
  const g = new THREE.Group(), d = ptDoku(tm.ust), geo = new THREE.BoxGeometry(2 * rx, th, 2 * rz), uv = geo.attributes.uv;
  const sc = [[rz, th / 2], [rz, th / 2], [rx, rz], [rx, rz], [rx, th / 2], [rx, th / 2]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * sc[f][0], uv.getY(i) * sc[f][1]); }
  const parla = tm.ust === 'altin', buz = tm.ust === 'buz';
  const ust = ptMat('#ffffff', parla ? 0.3 : buz ? 0.18 : 0.75, parla ? 0.45 : 0, { map: d, emissive: buz ? '#4aa8d8' : parla ? '#6a4a00' : '#000000', emissiveIntensity: buz ? 0.18 : parla ? 0.25 : 0 });
  const yan = ptMat('#c9c2b8', parla ? 0.3 : 0.8, parla ? 0.45 : 0, { map: d, emissive: buz ? '#4aa8d8' : '#000000', emissiveIntensity: buz ? 0.15 : 0 });
  g.add(ptMesh(geo, [yan, yan, ust, yan, yan, yan], 0, -th / 2, 0));
  const km = ptMat(tm.kenar, parla || tm.kenar === '#d9a441' || tm.kenar === '#ffc93a' ? 0.3 : 0.6, parla || tm.kenar === '#d9a441' || tm.kenar === '#ffc93a' ? 0.5 : 0), kb = 0.17, ky = -0.07;
  g.add(ptMesh(new THREE.BoxGeometry(2 * rx + 2 * kb, kb, kb), km, 0, ky, rz + kb / 2 - 0.02, 0), ptMesh(new THREE.BoxGeometry(2 * rx + 2 * kb, kb, kb), km, 0, ky, -rz - kb / 2 + 0.02, 0));
  g.add(ptMesh(new THREE.BoxGeometry(kb, kb, 2 * rz), km, rx + kb / 2 - 0.02, ky, 0, 0), ptMesh(new THREE.BoxGeometry(kb, kb, 2 * rz), km, -rx - kb / 2 + 0.02, ky, 0, 0));
  const kose = [[rx, rz], [-rx, rz], [rx, -rz], [-rx, -rz]];
  if (tm.ust === 'ahsap' || tm.ust === 'altin' || tm.ust === 'acik') g.add(ptDizi(new THREE.BoxGeometry(0.34, th + 0.06, 0.34), ptMat(tm.ust === 'ahsap' && tm.kenar !== '#d9a441' ? '#4a3020' : '#ffc93a', 0.3, 0.5), kose.map(([a, b]) => [a, -th / 2 + 0.02, b])));
  if (tm.ust === 'altin') g.add(ptDizi(new THREE.OctahedronGeometry(0.2), ptMat('#ff2f5a', 0.15, 0.2, { emissive: '#a0002a', emissiveIntensity: 0.4 }), kose.map(([a, b]) => [a, 0.12, b])));
  if (tm.ust === 'kemik') g.add(ptDizi(new THREE.SphereGeometry(0.22, 10, 8), ptMat('#efe6cf', 0.7, 0), kose.map(([a, b]) => [a, -0.02, b])));
  if (buz || tm.ust === 'seker') {   // on ve arka kenardan sarkan buz salkimlari / seker damlalari
    const p = []; for (const zz of [rz + 0.06, -rz - 0.06]) for (let xx = -rx + 0.25; xx < rx - 0.1; xx += buz ? 0.42 : 0.55) p.push([xx + Math.sin(xx * 7) * 0.08, -th - 0.02, zz, 0, 0.7 + 0.5 * Math.abs(Math.sin(xx * 3.7))]);
    g.add(buz ? ptDizi(new THREE.ConeGeometry(0.1, 0.5, 6).translate(0, 0.25, 0), ptMat('#dff7ff', 0.12, 0, { transparent: true, opacity: 0.85, emissive: '#5ab8e0', emissiveIntensity: 0.25 }), p, [Math.PI, 0, 0])
      : ptDizi(new THREE.SphereGeometry(0.17, 10, 8).scale(1, 1.5, 1), ptMat('#ffffff', 0.5, 0), p.map((q) => [q[0], -th * 0.55, q[2], 0, q[4]])));
  }
  return g;
}
function disliGeo(r, n, d) {
  const s = new THREE.Shape(), ri = r * 0.8;
  for (let i = 0; i < n * 4; i++) { const a = (i + 0.5) / (n * 4) * 6.283, rr = [ri, r, r, ri][i % 4]; if (i) s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const del = new THREE.Path(); del.absarc(0, 0, r * 0.28, 0, 6.283, true); s.holes.push(del);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2);
}
class PtHelis extends THREE.Curve { constructor(r, h, n) { super(); this.r = r; this.h = h; this.n = n; } getPoint(t, o = new THREE.Vector3()) { const a = t * this.n * 6.283; return o.set(Math.cos(a) * this.r, t * this.h, Math.sin(a) * this.r); } }
// ayak: zeminde (y=0) baslar, platformun alt yuzune (y=h) kadar uzanir
function ptAyak(tip, tm, h) {
  const g = new THREE.Group(), u = g.userData, pir = ptMat('#e0a63a', 0.3, 0.55, { emissive: '#4a2c00', emissiveIntensity: 0.2 }), alt = ptMat('#ffc93a', 0.28, 0.55, { emissive: '#5a3a00', emissiveIntensity: 0.25 });
  const golge = LEG.userData.shade.clone(); golge.visible = true; golge.position.y = 0.012; golge.scale.setScalar(0.62); g.add(golge);
  const sil = (r0, r1, y0, y1, mat, n, x, z) => ptMesh(new THREE.CylinderGeometry(r1, r0, Math.max(0.05, y1 - y0), n || 20), mat, x || 0, (y0 + y1) / 2, z || 0);
  if (tip === 'piston') {
    const ho = Math.min(1.5, h * 0.42), cel = YENIPLAT ? pMat('yan') : ptMat('#4a5866', 0.35, 0.6), krom = ptMat('#e4ebf2', 0.15, 0.8, { emissive: '#56606a', emissiveIntensity: 0.3 });
    g.add(sil(1.4, 1.25, 0, 0.3, pir, 28), sil(0.64, 0.64, 0.3, 0.3 + ho, cel, 24));
    for (const yy of [0.5, 0.2 + ho]) { const t = ptMesh(new THREE.TorusGeometry(0.66, 0.08, 8, 24), pir, 0, yy, 0, 0); t.rotation.x = Math.PI / 2; g.add(t); }
    const rod = ptMesh(new THREE.CylinderGeometry(0.38, 0.38, 1, 20), krom), fl = ptMesh(new THREE.CylinderGeometry(0.95, 0.6, 0.28, 24), pir);
    g.add(rod, fl);
    u.upd = (hh) => { const y0 = 0.15 + ho, y1 = hh - 0.26; rod.scale.y = Math.max(0.05, y1 - y0); rod.position.y = (y0 + y1) / 2; fl.position.y = hh - 0.14; };
  } else if (tip === 'makas') {
    const N = 3, Lb = Math.max(1.2, (h - 0.45) / N * 1.4), kol = ptMat(tm.mk, 0.35, 0.4), cel = ptMat('#55606c', 0.4, 0.55);
    const taban = ptMesh(new THREE.BoxGeometry(2.1, 0.25, 1.5), cel, 0, 0.125, 0), tepe = ptMesh(new THREE.BoxGeometry(2.0, 0.2, 1.4), cel);
    g.add(taban, tepe); const kollar = [], pim = [];
    for (let i = 0; i < N; i++) for (const zz of [-0.6, 0.6]) for (const sg of [1, -1]) { const m = ptMesh(new THREE.BoxGeometry(1, 0.14, 0.12), kol, 0, 0, zz); m.userData = { i, sg }; kollar.push(m); g.add(m); }
    for (let i = 0; i < N; i++) { const p = ptMesh(new THREE.CylinderGeometry(0.1, 0.1, 1.45, 10), cel, 0, 0, 0, 0); p.rotation.x = Math.PI / 2; p.userData.i = i; pim.push(p); g.add(p); }
    u.upd = (hh) => {
      const hs = Math.max(0.15, (hh - 0.45) / N), wd = Math.sqrt(Math.max(0.09, Lb * Lb - hs * hs)), a = Math.atan2(hs, wd), L = Math.hypot(wd, hs);
      for (const m of kollar) { m.scale.x = L; m.rotation.z = a * m.userData.sg; m.position.y = 0.25 + hs * (m.userData.i + 0.5); }
      for (const p of pim) p.position.y = 0.25 + hs * (p.userData.i + 0.5);
      tepe.position.y = hh - 0.1;
    };
  } else if (tip === 'disli') {
    const kol = ptMat('#5a6470', 0.4, 0.55);
    g.add(sil(1.5, 1.4, 0, 0.22, ptMat('#3c444e', 0.5, 0.4), 28), sil(0.5, 0.5, 0.2, h - 0.25, kol, 20), sil(0.8, 0.95, h - 0.3, h, pir, 24));
    const dg = new THREE.Group(), b = ptMesh(disliGeo(1.45, 16, 0.32), pir, 0, 0.22, 0); dg.add(b); g.add(dg);
    const kg = new THREE.Group(), k = ptMesh(disliGeo(0.62, 8, 0.28), alt, 0, 0.6, 0); kg.position.set(1.95, 0, 0); kg.add(k, sil(0.12, 0.12, 0.22, 0.95, kol, 10)); g.add(kg);
    const ug = new THREE.Group(); ug.add(ptMesh(disliGeo(0.9, 12, 0.24), alt, 0, h - 0.6, 0)); g.add(ug);
    u.don = (a) => { ug.rotation.y = a; };   // v3.21: (Adem) ayak sabit kalir; yalniz platformun hemen altindaki tabla disli platformla birlikte doner
  } else if (tip === 'denge') {
    const ah = ptDoku('ahsap'), ag = YENIPLAT ? pMat('yan') : ptMat('#ffffff', 0.75, 0, { map: ah }), d = YENIPLAT ? pMat('altin') : ptMat(tm.mk, 0.35, 0.45);
    g.add(sil(1.3, 1.15, 0, 0.3, d, 24), sil(0.42, 0.55, 0.3, h - 0.35, ag, 16));
    const sh = new THREE.Shape(); sh.moveTo(-0.75, 0); sh.lineTo(0.75, 0); sh.lineTo(0.18, 0.62); sh.lineTo(-0.18, 0.62); sh.lineTo(-0.75, 0);
    const yg = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false });
    for (const zz of [0.5, -0.66]) g.add(ptMesh(yg, d, 0, h - 0.82, zz));
    const aks = ptMesh(new THREE.CylinderGeometry(0.17, 0.17, 1.7, 14), ptMat('#e4ebf2', 0.2, 0.8)); aks.rotation.x = Math.PI / 2; aks.position.y = h - 0.18; g.add(aks);
  } else if (tip === 'tas' || tip === 'volkan') {
    const vk = tip === 'volkan', ms = ptMat('#ffffff', 0.85, 0, { map: ptDoku(vk ? 'acik' : 'tas') });
    g.add(ptMesh(new THREE.BoxGeometry(1.7, 0.45, 1.7), ms, 0, 0.225, 0));
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, f = ptMesh(new THREE.BoxGeometry(0.55, 0.5, 0.95), ms, Math.cos(a) * 0.95, 0.2, Math.sin(a) * 0.95); f.rotation.y = -a; f.rotation.z = 0; g.add(f); }
    if (vk) { g.add(sil(0.62, 0.7, 0.45, h - 0.3, ms, 8)); for (const yy of [0.75, h * 0.5, h - 0.55]) { const t = ptMesh(new THREE.TorusGeometry(0.68, 0.09, 8, 8), alt, 0, yy, 0, 0); t.rotation.x = Math.PI / 2; g.add(t); } }
    else { const n = Math.max(2, Math.round((h - 0.75) / 0.75)), hs = (h - 0.75) / n; for (let i = 0; i < n; i++) { const w = i % 2 ? 1.08 : 1.2, b = ptMesh(new THREE.BoxGeometry(w, hs * 0.95, w), ms, 0, 0.45 + hs * (i + 0.5), 0); b.rotation.y = Math.sin(i * 2.7) * 0.1; g.add(b); } }
    g.add(ptMesh(new THREE.BoxGeometry(1.6, 0.3, 1.6), vk ? alt : ms, 0, h - 0.15, 0));
  } else if (tip === 'lolipop') {
    const st = ptDoku('serit'); st.repeat.set(1, 1.5);
    g.add(ptMesh(new THREE.SphereGeometry(1.1, 20, 10, 0, 6.283, 0, Math.PI / 2).scale(1, 0.55, 1), ptMat('#ff6fae', 0.35, 0, { emissive: '#7a1040', emissiveIntensity: 0.15 })));
    g.add(sil(0.3, 0.3, 0.3, h - 0.2, ptMat('#ffffff', 0.4, 0, { map: st }), 16));
    const disk = ptMesh(new THREE.CylinderGeometry(1.0, 1.0, 0.24, 32), [ptMat('#ff8cc0', 0.4, 0), ptMat('#ffffff', 0.35, 0, { map: ptDoku('girdap') }), ptMat('#ffffff', 0.35, 0, { map: ptDoku('girdap') })], 0, h - 0.12, 0); g.add(disk);
    for (const [xx, zz, r] of [[1.35, 0.5, 0.42], [-1.3, -0.4, 0.36]]) { g.add(sil(0.06, 0.06, 0, 0.75, ptMat('#ffffff', 0.4, 0), 8, xx, zz)); const l = ptMesh(new THREE.CylinderGeometry(r, r, 0.12, 20), [ptMat('#ffd23f', 0.4, 0), ptMat('#ffffff', 0.35, 0, { map: ptDoku('girdap') }), ptMat('#ffffff', 0.35, 0, { map: ptDoku('girdap') })], xx, 0.75 + r, zz, 0); l.rotation.x = Math.PI / 2; g.add(l); }
  } else if (tip === 'buz') {
    const bz = ptMat('#cdf3ff', 0.12, 0, { transparent: true, opacity: 0.86, emissive: '#5ab8e0', emissiveIntensity: 0.22 });
    g.add(sil(0.8, 0.64, 0, h, bz, 6), sil(0.3, 0.26, 0.1, h - 0.1, ptMat('#ffffff', 0.3, 0, { emissive: '#bfefff', emissiveIntensity: 0.5 }), 6));
    g.add(ptMesh(new THREE.SphereGeometry(1, 16, 8, 0, 6.283, 0, Math.PI / 2).scale(1.5, 0.35, 1.5), ptMat('#f4fbff', 0.9, 0, { emissive: '#a8c8e8', emissiveIntensity: 0.15 }), 0, 0, 0, 0));
    g.add(ptDizi(new THREE.IcosahedronGeometry(0.4, 0), bz, [[1.1, 0.2, 0.4, 0.5, 1], [-1.0, 0.18, 0.6, 1.2, 0.8], [0.3, 0.15, -1.15, 2.1, 0.9], [-0.6, 0.12, -0.9, 0.3, 0.65]]));
    g.add(sil(0.95, 0.75, h - 0.35, h, bz, 6));
  } else if (tip === 'halat') {
    const ah = ptMat('#ffffff', 0.75, 0, { map: ptDoku('ahsap') }), koyu = ptMat('#6b4423', 0.7, 0), ip = ptMat('#d8b878', 0.9, 0), demir = ptMat('#3a3a40', 0.45, 0.5);
    const pr = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pr.push(new THREE.Vector2(0.92 + 0.2 * Math.sin(Math.PI * t), t * 1.3)); }
    g.add(ptMesh(new THREE.LatheGeometry(pr, 20), ah));
    for (const yy of [0.18, 1.12]) { const t = ptMesh(new THREE.TorusGeometry(0.98, 0.05, 6, 24), demir, 0, yy, 0, 0); t.rotation.x = Math.PI / 2; g.add(t); }
    g.add(ptMesh(new THREE.CylinderGeometry(0.92, 0.92, 0.04, 20), koyu, 0, 1.3, 0, 0));
    g.add(sil(0.46, 0.4, 1.3, h - 0.25, koyu, 16));
    const hl = (y0, hh, n) => ptMesh(new THREE.TubeGeometry(new PtHelis(0.47, hh, n), n * 16, 0.075, 6), ip, 0, y0, 0, 0);
    g.add(hl(1.45, 0.55, 4), hl(h - 1.05, 0.6, 4));
    g.add(sil(0.7, 0.55, h - 0.28, h, demir, 16));
  } else if (tip === 'kemik') {
    const km = ptMat('#efe6cf', 0.65, 0, { emissive: '#4a4030', emissiveIntensity: 0.12 }), top = new THREE.SphereGeometry(0.5, 16, 12);
    g.add(sil(0.36, 0.36, 0.5, h - 0.5, km, 16));
    for (const yy of [0.42, h - 0.42]) for (const xx of [-0.3, 0.3]) g.add(ptMesh(top, km, xx, yy, 0));
    const kk = (a, x, z) => { const b = new THREE.Group(); b.add(ptMesh(new THREE.CylinderGeometry(0.11, 0.11, 1.4, 10), km, 0, 0, 0, 0)); for (const yy of [-0.72, 0.72]) for (const zz of [-0.12, 0.12]) b.add(ptMesh(new THREE.SphereGeometry(0.16, 10, 8), km, 0, yy, zz, 0)); b.rotation.set(0, a, Math.PI / 2); b.position.set(x, 0.16, z); return b; };
    g.add(kk(0.7, 0.9, 0.7), kk(-0.7, 0.9, 0.7));
  } else {   // altin cift sutun
    g.add(ptMesh(new THREE.BoxGeometry(2.3, 0.36, 1.4), alt, 0, 0.18, 0), ptMesh(new THREE.BoxGeometry(2.6, 0.12, 1.6), pir, 0, 0.06, 0, 0));
    for (const xx of [-0.62, 0.62]) {
      g.add(sil(0.34, 0.3, 0.36, h - 0.36, alt, 16, xx), ptMesh(new THREE.BoxGeometry(0.85, 0.22, 0.85), pir, xx, h - 0.42, 0, 0), ptMesh(new THREE.BoxGeometry(0.8, 0.2, 0.8), pir, xx, 0.45, 0, 0));
      for (const yy of [h * 0.35, h * 0.65]) { const t = ptMesh(new THREE.TorusGeometry(0.33, 0.06, 6, 16), pir, xx, yy, 0, 0); t.rotation.x = Math.PI / 2; g.add(t); }
    }
    g.add(ptMesh(new THREE.BoxGeometry(2.3, 0.32, 1.4), alt, 0, h - 0.16, 0));
  }
  if (u.upd) u.upd(h);
  return g;
}
// ================= v10.23 YENI PLATFORMLAR (Adem 20 Kas: 'platformlar tekrardan yapilsin, oyuna uygun renk ve gorunum; yuvarlak, kare,
// dikdortgen vs; ayaklar zemine gercek otursun, yapmacik durmasin') =================
// Tek tarz: oyunun mor-altin kimligi. Ust yuzey krem tas karolar, yanlar parlak mor, ust kenarda altin serit, yanlarda altin percinler.
// Sekil: ada bolumlerinde verideki gercek sekil (disk, cokgen, kare); eski bolumlerde bolume gore yuvarlatilmis dikdortgen ya da sekizgen,
// donen bolumde daire. Fizik govdesi gorunusle ayni sekle cevrilir (kosesi kesilen yerde kup durmaz). Kupun durdugu alan hic daralmaz:
// kose kesigi ve yuvarlatma yalniz kuplerin disindaki kenar payinda kalir, daire kuplerin hepsini icine alir.
// Ayak: mor sutun, altin bilezikler, genis basamakli taban. Taban zemine biraz gomulu (yerin alti gizli), altinda yumusak temas golgesi;
// kumda/karda tabanin cevresinde resimle ayni renkte itilmis zemin seti, suda taban gorunmez, sutun suya girer ve kopuk halkasi olur.
// Genis platformda iki sutun. Eski platform gorunusu: ?plat=eski
const YENIPLAT = Q.get('plat') !== 'eski';
const PRENK = { mor: '#6a3fd8', morKoyu: '#3d1f8a', altin: '#ffc93a', altinKoyu: '#c88a12' };
let PKARO = null;
function platKaro() {   // krem tas karolar (yuvarlak koseli, hafif kabartma, aralari sicak bej derz)
  if (PKARO) return PKARO;
  PKARO = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#b08a5c'; x.fillRect(0, 0, w, h);
    const n = 2, s = w / n, rr = 16, g = 10;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = ((i * 7 + j * 13) % 5) * 4 - 8, x0 = i * s + g / 2, y0 = j * s + g / 2, ww = s - g;
      const gr = x.createLinearGradient(x0, y0, x0 + ww, y0 + ww); gr.addColorStop(0, 'rgb(' + (255 + v) + ',' + (246 + v) + ',' + (226 + v) + ')'); gr.addColorStop(1, 'rgb(' + (238 + v) + ',' + (222 + v) + ',' + (192 + v) + ')');
      x.fillStyle = gr; x.beginPath(); x.roundRect(x0, y0, ww, ww, rr); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; x.beginPath(); x.roundRect(x0 + 3, y0 + 3, ww - 6, ww - 6, rr - 3); x.stroke();
      x.fillStyle = 'rgba(150,110,60,.06)'; for (let k = 0; k < 40; k++) { x.beginPath(); x.arc(x0 + Math.random() * ww, y0 + Math.random() * ww, 1 + Math.random() * 3, 0, 6.283); x.fill(); }
    }
  }, [1, 1]);
  PKARO.wrapS = PKARO.wrapT = THREE.RepeatWrapping; PKARO.anisotropy = 8; return PKARO;
}
function pMat(ad) {
  if (PTMAT['p_' + ad]) return PTMAT['p_' + ad];
  if (PLAT3 && ad !== 'ust') return (PTMAT['p_' + ad] = P3.mat({ yan: P3YAN, koyu: P3KOYU, altin: P3ALTIN, altinKoyu: P3AK }[ad], 'kutu'));   // v11.2
  const o = {
    ust: () => new THREE.MeshStandardMaterial({ map: platKaro(), roughness: 0.55, metalness: 0, envMap: ENV, envMapIntensity: 0.35 }),
    yan: () => new THREE.MeshStandardMaterial({ color: PRENK.mor, roughness: 0.32, metalness: 0.05, envMap: ENV, envMapIntensity: 0.7, emissive: '#2a1060', emissiveIntensity: 0.18 }),
    koyu: () => new THREE.MeshStandardMaterial({ color: PRENK.morKoyu, roughness: 0.5, envMap: ENV, envMapIntensity: 0.4 }),
    altin: () => new THREE.MeshStandardMaterial({ color: PRENK.altin, roughness: 0.25, metalness: 0.65, envMap: ENV, envMapIntensity: 1.0, emissive: '#5a3a00', emissiveIntensity: 0.22 }),
    altinKoyu: () => new THREE.MeshStandardMaterial({ color: PRENK.altinKoyu, roughness: 0.35, metalness: 0.6, envMap: ENV, envMapIntensity: 0.8, emissive: '#3a2400', emissiveIntensity: 0.15 })
  }[ad]();
  return (PTMAT['p_' + ad] = o);
}
// dis bukey cokgeni d kadar disari (d<0 iceri) kaydir
function pKaydir(P, d) {
  const n = P.length, o = [];
  for (let i = 0; i < n; i++) {
    const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n];
    const n1 = [b[1] - a[1], -(b[0] - a[0])], n2 = [c[1] - b[1], -(c[0] - b[0])], l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1;
    const m = [n1[0] / l1 + n2[0] / l2, n1[1] / l1 + n2[1] / l2], ml = m[0] * n1[0] / l1 + m[1] * n1[1] / l1 || 1;
    o.push([b[0] + m[0] * d / ml, b[1] + m[1] * d / ml]);
  }
  return o;
}
function pCcw(P) { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a < 0 ? P : P.slice().reverse(); }   // ustten bakista (x, z) saat yonunun tersi = a<0
// platformun dis cizgisi (yerel x, z) ve sekil adi
function pSekil(q, n) {
  if (q.P && q.P.length > 2) { const ad = q.p5ad || q.kat && q.kat.sekil || 'kare'; return { ad, P: pCcw(q.P.map(([x, z]) => [x - (q.x || 0), z - (q.z || 0)])), kose: ad === 'kare' || ad === 'sekizgen' || ad === 'altigen' || ad === 'cokgen' }; }   // v12.6: kose -> kose ayak
  const r = q.r, rz = q.rz, P = [];
  if (P5 && !(g && g.don && n === 0)) { const k = P5.sekil(q, n, LV, S, PLS.length === 1); q.poly = k.P; q.gx = k.gx; return k; }   // v12.6 deneme
  if (g && g.don && n === 0) {   // donen: daire, kuplerin hepsini icine alir
    const rd = Math.max(r, rz, Math.hypot(r - S * 0.5, rz - S * 0.45) + S * 0.4);
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; P.push([Math.cos(a) * rd, Math.sin(a) * rd]); } return { ad: 'disk', P: pCcw(P), rd };
  }
  const tur = ((LV * 7 + n * 3) % 3);   // 0, 1: yuvarlatilmis dikdortgen (yari yuvarlak uclu da olabilir), 2: sekizgen
  if (tur === 2) { const e = Math.min(S * 0.9, r * 0.45, rz * 0.45); P.push([r, rz - e], [r - e, rz], [-r + e, rz], [-r, rz - e], [-r, -rz + e], [-r + e, -rz], [r - e, -rz], [r, -rz + e]); return { ad: 'sekizgen', P: pCcw(P) }; }
  const rho = Math.min(tur === 1 ? 2.4 : 1.1, rz * 0.98, r * 0.98);
  for (const [cx, cz, a0] of [[r - rho, rz - rho, 0], [-r + rho, rz - rho, 0.5], [-r + rho, -rz + rho, 1], [r - rho, -rz + rho, 1.5]]) for (let k = 0; k <= 6; k++) { const a = (a0 + k / 12) * Math.PI; P.push([cx + Math.cos(a) * rho, cz + Math.sin(a) * rho]); }
  return { ad: 'yuvarlak', P: pCcw(P) };
}
function pPrizma(P, y0, y1) {   // pilot.js prizma ile ayni: dis bukey prizma fizik sekli
  const v = [], f = [], n = P.length;
  for (const [x, z] of P) v.push(new CANNON.Vec3(x, y0, z)); for (const [x, z] of P) v.push(new CANNON.Vec3(x, y1, z));
  const alt = [], ust = []; for (let i = 0; i < n; i++) { alt.push(i); ust.push(n + i); } f.push(alt, ust);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push([i, j, n + j, n + i]); }
  const c = new CANNON.Vec3(0, (y0 + y1) / 2, 0);
  const F = f.map((qq) => { const a = v[qq[0]], b = v[qq[1]], d = v[qq[2]], nn = b.vsub(a).cross(d.vsub(a)), m = new CANNON.Vec3(); for (const i of qq) m.vadd(v[i], m); m.scale(1 / qq.length, m); return nn.dot(m.vsub(c)) < 0 ? qq.slice().reverse() : qq; });
  return new CANNON.ConvexPolyhedron({ vertices: v, faces: F });
}
// eski bolum platformunun fizik tablasini (kutu) secilen sekle cevir; ada bolumlerinde govde zaten verideki sekilde
function pFizik(q, sk) {
  if (q.P || !q.body || sk.ad === 'kutu') return;
  const b = q.body, i = b.shapes.findIndex((s) => s instanceof CANNON.Box && Math.abs(b.shapeOffsets[b.shapes.indexOf(s)].y + 0.375) < 0.01 && s.halfExtents.x > 1.5);
  if (i < 0) return; const s0 = b.shapes[i], o0 = b.shapeOffsets[i].clone(); b.removeShape(s0); b.addShape(pPrizma(sk.P, -0.375, 0.375), o0); b.aabbNeedsUpdate = true;
}
// cokgen cizgisinden yuvarlak kenarli kalin tabla: ust yuzu y=0
function pTabla(P, th) {
  const bs = 0.16, ic = pKaydir(P, -bs), sh = new THREE.Shape(); ic.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.05, th - 2 * bs), bevelEnabled: true, bevelThickness: bs, bevelSize: bs, bevelSegments: 3, curveSegments: 4 });
  geo.rotateX(-Math.PI / 2); geo.translate(0, -th + bs, 0);
  // ust yuz (normal yukari) karo, digerleri mor: yuz grubu normal yonune gore yeniden ayrilir
  const nr = geo.attributes.normal, pos = geo.attributes.position, uv = geo.attributes.uv, idx = []; const ustI = [], yanI = [];
  for (let t = 0; t < pos.count; t += 3) { const ny = (nr.getY(t) + nr.getY(t + 1) + nr.getY(t + 2)) / 3, yy = (pos.getY(t) + pos.getY(t + 1) + pos.getY(t + 2)) / 3; (ny > 0.92 && yy > -0.02 ? ustI : yanI).push(t, t + 1, t + 2); }
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 2.6, pos.getZ(i) / 2.6);   // karo: dunya olcusunde ~1.3 birim
  idx.push(...ustI, ...yanI); geo.setIndex(idx); geo.clearGroups(); geo.addGroup(0, ustI.length, 0); geo.addGroup(ustI.length, yanI.length, 1);
  return geo;
}
function ptUst2(q, sk) {
  const g = new THREE.Group(), th = q.th, P = sk.P;
  if (P5) { g.add(P5.tabla(P, th, sk.ad)); return g; }   // v12.6 deneme
  if (PLAT3) { const m = P3.tabla(P, th); m.castShadow = m.receiveShadow = true; g.add(m); return g; }   // v11.2
  g.add(ptMesh(pTabla(P, th), [pMat('ust'), pMat('yan')]));
  // ust kenarda altin serit (tablanin biraz disinda ince halka)
  const dis = pKaydir(P, 0.07), ic = pKaydir(P, -0.06), sh = new THREE.Shape(); dis.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  const de = new THREE.Path(); ic.slice().reverse().forEach(([x, z], i) => (i ? de.lineTo(x, -z) : de.moveTo(x, -z))); sh.holes.push(de);
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }); sg.rotateX(-Math.PI / 2); sg.translate(0, -0.14, 0);
  g.add(ptMesh(sg, pMat('altin'), 0, 0, 0, 0));
  // alt kenarda koyu mor kusak (tablanin altinda biraz iceride): kalinlik hissi
  const ak = pKaydir(P, -0.22), ash = new THREE.Shape(); ak.forEach(([x, z], i) => (i ? ash.lineTo(x, -z) : ash.moveTo(x, -z)));
  const ag = new THREE.ExtrudeGeometry(ash, { depth: 0.18, bevelEnabled: false }); ag.rotateX(-Math.PI / 2); ag.translate(0, -th - 0.16, 0);
  g.add(ptMesh(ag, pMat('koyu'), 0, 0, 0, 0));
  // yan yuzde esit aralikli altin percinler
  const pr = [], cev = pKaydir(P, 0.01); let top = 0; for (let i = 0; i < cev.length; i++) { const a = cev[i], b = cev[(i + 1) % cev.length]; top += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const adim = top / Math.max(6, Math.round(top / 1.6)); let kalan = adim / 2;
  for (let i = 0; i < cev.length; i++) { const a = cev[i], b = cev[(i + 1) % cev.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (kalan <= L) { const t = kalan / L; pr.push([a[0] + (b[0] - a[0]) * t, -th * 0.55, a[1] + (b[1] - a[1]) * t]); kalan += adim; } kalan -= L; }
  if (pr.length) g.add(ptDizi(new THREE.SphereGeometry(0.15, 12, 8).scale(1, 1, 1), pMat('altin'), pr.map((p) => { const l = Math.hypot(p[0], p[2]) || 1; return [p[0] + p[0] / l * 0.05, p[1], p[2] + p[2] / l * 0.05]; })));
  return g;
}
// v10.23 ayak: mor sutun(lar) + altin bilezik + basamakli genis taban; tabani zemine gomulu, temas golgesi, zemin seti / kopuk
let PGOLGE = null;
function pGolgeMat() { return PGOLGE || (PGOLGE = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: '#000000', alphaMap: canvasTex(128, 128, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, '#bbb'); gr.addColorStop(0.35, '#999'); gr.addColorStop(0.7, '#333'); gr.addColorStop(1, '#000'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }), opacity: 0.95 })); }
function pAyak(q, sk, h) {
  const G = new THREE.Group(), u = G.userData, yan = pMat('yan'), altin = pMat('altin'), koyu = pMat('koyu');
  // sutun yerleri: genis platformda iki sutun
  const xs = q.r > 5.2 && sk.ad !== 'disk' && !AYAK4 ? [-q.r * 0.48, q.r * 0.48] : [0];   // v12.3 deneme ?ayak4=1: rakipteki gibi tek, kalin orta sutun
  const sil = (r0, r1, y0, y1, mat, n) => ptMesh(new THREE.CylinderGeometry(r1, r0, Math.max(0.04, y1 - y0), n || 28), mat, 0, (y0 + y1) / 2, 0);
  u.sut = []; u.taban = []; u.set = []; u.kpk = [];   // (kopuk adi ptAt'in 'kopuk' isaretiyle karisiyordu: bolum degisince cokme)
  for (const x of xs) {
    const s = new THREE.Group(); s.position.x = x; G.add(s); if (AYAK4) { const k = Math.min(1.9, Math.max(1.35, q.r * 0.26)); s.scale.set(k, 1, k); }
    // taban: yere gomulu genis basamaklar (alt basamak GY'nin 0.12 altindan baslar)
    const tk = sk.kose ? '_K' : '_Y';
    const tb = new THREE.Group(); if (P5) tb.add(P5.parca('Taban' + tk)); else if (PLAT3) { const m = P3.taban(); m.castShadow = m.receiveShadow = true; tb.add(m); } else tb.add(sil(1.35, 1.25, -0.12, 0.16, koyu, 36), sil(1.12, 1.02, 0.16, 0.36, altin, 36), sil(0.86, 0.78, 0.36, 0.5, yan, 32)); s.add(tb); u.taban.push(tb);
    // govde: sutun (yukseklige gore uzar), iki altin bilezik, platformun altinda altin baslik
    const gv = P5 ? P5.parca('Govde' + tk) : PLAT3 ? P3.govde() : ptMesh(new THREE.CylinderGeometry(0.5, 0.56, 1, 28), yan); gv.castShadow = gv.receiveShadow = true; s.add(gv);
    const b1 = P5 ? new THREE.Group() : PLAT3 ? P3.bilezik() : ptMesh(new THREE.TorusGeometry(0.56, 0.08, 10, 28), altin, 0, 0, 0, 0), b2 = P5 ? P5.parca('Bilezik' + tk) : b1.clone(); if (P5) b1.visible = false; else if (PLAT3) b1.scale.setScalar(0.98), b2.scale.set(0.9, 1, 0.9), b1.visible = false; else b1.rotation.x = b2.rotation.x = Math.PI / 2; s.add(b1, b2);
    const bas = new THREE.Group(); if (P5) bas.add(P5.parca('Baslik' + tk)); else if (PLAT3) { const m = P3.baslik(); m.castShadow = true; bas.add(m); } else bas.add(sil(0.58, 0.82, 0, 0.22, altin, 32), sil(0.82, 0.95, 0.22, 0.34, pMat('altinKoyu'), 32)); s.add(bas);
    u.sut.push({ gv, b1, b2, bas });
    // temas golgesi ve zemin seti (kum/kar), kopuk (su)
    const go = new THREE.Mesh(SPLGEO, pGolgeMat()); go.rotation.x = -Math.PI / 2; go.scale.setScalar(2.1); go.position.y = 0.02; go.renderOrder = 2; s.add(go); u.golge = (u.golge || []).concat(go);
    const st = pSet(); s.add(st); u.set.push(st);
    const kp = suKopuk(0); kp.scale.setScalar(0.95); s.add(kp); u.kpk.push(kp);
  }
  u.upd = (hh) => { const us = P5 ? 0.42 : 0.34; for (const o of u.sut) { const y0 = 0.5, y1 = hh - us; o.gv.scale.y = Math.max(0.05, y1 - y0); o.gv.position.y = (y0 + y1) / 2; o.b1.position.y = y0 + 0.25; o.b2.position.y = y1 - 0.2; o.bas.position.y = hh - us; } };   // v12.9c: P5 baslik ustu guverte araliginin (-0.05) altinda kalsin
  u.zon = (zn, dip) => {   // ayagin bastigi zemin: su ise taban/golge/set gizli, sutun suya girer
    const su = zn === 'su', yum = zn === 'kum' || zn === 'kar';
    for (const t of u.taban) t.visible = !su; for (const go of u.golge) go.visible = !su; for (const k of u.kpk) { k.visible = su; k.position.y = dip + 0.05; k.scale.setScalar(1.45); k.material.opacity = 0.9; }
    for (const s of u.set) { s.visible = false; if (yum && Q.get('set') === '1') { s.visible = true; pSetRenk(s, zn); } }   // v10.24 (Adem: 'ayak dibinde ay seklinde isik'): set halkasinin on yarisi isik alip acik renkli hilal gibi parliyordu; kapali. Eski: ?set=1
  };
  u.upd(h); return G;
}
// tabanin cevresinde itilmis zemin seti: alcak, duzensiz halka; rengi fon resminden (ayagin bastigi nokta)
let PSETGEO = null;
function pSet() {
  if (!PSETGEO) { const gg = new THREE.TorusGeometry(1.4, 0.26, 8, 40), p = gg.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.y, v.x), k = 1 + 0.18 * Math.sin(a * 5 + 1.3) + 0.1 * Math.sin(a * 11); v.z *= k; p.setXYZ(i, v.x, v.y, v.z); }
    gg.rotateX(Math.PI / 2); gg.scale(1, 0.3, 1); gg.computeVertexNormals(); PSETGEO = gg; }
  const m = new THREE.Mesh(PSETGEO, new THREE.MeshStandardMaterial({ color: '#d8c090', roughness: 1 })); m.position.y = -0.02; m.receiveShadow = true; m.userData.kopuk = 1; return m;
}
function pSetRenk(m, zn) {
  const fo = fonOf(LV); if (zn === 'kar') { m.material.color.set('#eef4ff'); m.material.emissive.set('#9db4d8'); m.material.emissiveIntensity = 0.12; return; }
  m.material.color.set(fo.tb || '#d8c090'); if (fo && fo.r) fonRenk(fo, (c) => m.material.color.copy(c).multiplyScalar(1.02));
}
function dengeMu(L, Y) { if (Y.veri) return !!Y.denge; return FONYENIQ && !Y.pl && !Y.don && !asansorMu(L) && (Q.get('denge') === '1' || (Q.get('denge') !== '0' && L >= 7 && (L % 10 === 7 || L % 10 === 8))); }
function ptAt(o) { o.traverse((m) => { if (m.userData.kopuk === 1 && m.material) { m.material.dispose(); return; } if (m.geometry && m !== o) m.geometry.dispose(); }); }
function temaKur() {
  const tm = PTEM[fonOf(LV).f.slice(2)] || PTEM.koy;
  PLS.forEach((q, qi) => {
    if (q.cy == null) q.cy = 0; q.th = q.den ? 0.4 : 0.75; q.eg = 0;
    if (q.mesh) q.mesh.visible = false; if (q.leg) q.leg.visible = false;
    if (q.asili) return;   // v12.85: asili bolum: tabla / ayak yok
    if (YENIPLAT && q.kopru) return;   // v10.23: kopru tabliyesi kendi gorunusuyle (pilot.js)
    const tip = q.den ? 'denge' : q.asn ? (tm.ayak === 'piston' ? 'piston' : 'makas') : g.don || g.salla ? 'disli' : tm.ayak;
    // v10.23: yeni platform; ayagin bastigi zemin resimdeki haritadan (su / kum / kar / sert)
    const sk = YENIPLAT ? pSekil(q, qi) : null, yeniAyak = sk && !q.den && !q.asn, zn = sk ? zoneAt(q.x || 0, q.z || 0) : null;
    // v3.21: (Adem) suyun icindeki platformun alt tablasi gorunmez: ayak suyun yuzeyinden 1.1 asagidan baslar (yerin alti OCC ile gizli)
    q.dip = (sk ? zn === 'su' : fonOf(LV).hep) ? (tip === 'piston' && !yeniAyak ? 2.0 : 1.1) : 0;   // pistonun govdesi (alt tabla, halkalar) tamamen suyun altinda, yalniz krom mil cikar
    if (sk) pFizik(q, sk);
    q.tu = sk ? ptUst2(q, sk) : ptUst(tm, q.r, q.rz, q.th); q.ta = yeniAyak ? pAyak(q, sk, q.cy - q.th - GY + q.dip) : ptAyak(tip, tm, q.cy - q.th - GY + q.dip); q.ta.position.set(q.x || 0, GY - q.dip, q.z || 0); q.ah0 = q.cy; scene.add(q.tu, q.ta);
    q.kp = null; if (yeniAyak) q.ta.userData.zon(zn, q.dip); else if (q.dip) { q.ta.children[0].visible = false; q.kp = suKopuk(q.dip); q.ta.add(q.kp); }
    if (!sk) { const fo = fonOf(LV), tb = zeminTaban(fo, q, q.cy - q.th - GY + q.dip); if (tb) { tb.position.y = q.dip; q.ta.add(tb); } }   // v10.27 (Adem: 'platform demiri tablanin ustune cikiyor'): eski iskele kaziklarinin kirisleri ince denge tablasini asiyordu; yeni platformda yok
    if (q.kay) q.ta.add(kayRay(tm, q.kay.a, q.cy - q.th - GY + q.dip, q.r)), q.tu.add(kayAraba(q.th));
  });
  temaKare();
}
// v3.21: (Adem) kayan platformda ayak yerinde sabit: ayagin tepesinde ray, platform altindaki kizakla rayin ustunde kayar
function kayRay(tm, a, h, r) {
  const g = new THREE.Group(), cel = ptMat('#55606c', 0.35, 0.6), L = 2 * (a + Math.min(1.2, r * 0.45)) + 0.6, k = ptMat(tm.mk, 0.35, 0.45);
  g.add(ptMesh(new THREE.BoxGeometry(L, 0.18, 0.42), cel, 0, h - 0.09, 0));
  for (const zz of [-0.24, 0.24]) g.add(ptMesh(new THREE.BoxGeometry(L, 0.07, 0.07), ptMat('#c8d2dc', 0.2, 0.8), 0, h - 0.035, zz, 0));
  for (const s of [-1, 1]) g.add(ptMesh(new THREE.BoxGeometry(0.22, 0.42, 0.62), k, s * (L / 2 - 0.11), h - 0.05, 0));
  g.add(ptMesh(new THREE.BoxGeometry(1.0, 0.16, 0.7), k, 0, h - 0.26, 0));
  return g;
}
function kayAraba(th) {
  const g = new THREE.Group(), cel = ptMat('#3c444e', 0.4, 0.5);
  for (const zz of [-0.36, 0.36]) g.add(ptMesh(new THREE.BoxGeometry(1.5, 0.22, 0.12), cel, 0, -th - 0.08, zz, 0));
  return g;
}
// v10.22 (Adem: 'platform fizige aykiri: suyun ustunde, yamacta duruyor; gercek fizik ve mantik olmali'): ZEMIN TABANI.
// Yeni fonlarda ayak resmin ustune 'konmaz': suda sudan cikan yosunlu bir kaya adacigina, karada o dunyanin zemininden (kum, kar, cimen,
// kizil tas, kara kum) duz bir tumsege basar; cevrede birkac tas, ustunde temas golgesi. Yerin alti (GY) gizli oldugu icin tumsek/kaya
// zeminden cikiyor gibi gorunur. Kapatma: ?taban=0
const TABAN = Q.get('taban') !== '0', TABANG = {};
function tasGeo(r, tohum, d = 1) {
  const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position; let a = tohum * 9301 + 49297;
  const rn = () => { a = (a * 9301 + 49297) % 233280; return a / 233280; };
  const v = new THREE.Vector3(), m = new Map();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = v.x.toFixed(3) + v.y.toFixed(3) + v.z.toFixed(3); if (!m.has(k)) m.set(k, 0.82 + rn() * 0.3); v.multiplyScalar(m.get(k)); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
function renkli(geo, alt, ust, esik) {   // ust yuzler (yosun / kar) ayri renk
  const p = geo.attributes.position, n = geo.attributes.normal, c = new Float32Array(p.count * 3), A = new THREE.Color(alt), U = new THREE.Color(ust);
  for (let i = 0; i < p.count; i++) { const t = n.getY(i) > esik ? U : A, k = 0.9 + ((i * 37) % 11) / 55; c[i * 3] = t.r * k; c[i * 3 + 1] = t.g * k; c[i * 3 + 2] = t.b * k; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}
// fon resminden ayagin bastigi noktanin rengi (tumsek resimle ayni renkte olsun); ilk kullanimda yuklenir, gelince malzeme guncellenir
const FONRENK = {};
function fonRenk(fo, cb) {
  if (FONRENK[fo.r]) return cb(FONRENK[fo.r]);
  const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = 48; c.height = 86; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 48, 86);
    const d = x.getImageData(20, Math.round(fo.cy * 86) - 1, 8, 3).data; let r = 0, g = 0, b = 0, n = d.length / 4; for (let k = 0; k < d.length; k += 4) { r += d[k]; g += d[k + 1]; b += d[k + 2]; }
    FONRENK[fo.r] = new THREE.Color().setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace); cb(FONRENK[fo.r]); } catch (e) {} };
  im.src = 'fon/yeni/' + fo.r + '.webp?v=2';
}
let TABANYUM = null;   // tumsek kenarini resme karistiran yumusak alfa
function tabanYum() { return TABANYUM || (TABANYUM = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h); })); }
function zeminTaban(fo, q, hUst) {
  if (!TABAN || !fo || !fo.yeni || !FON2) return null;
  const G = new THREE.Group(), kaya = fo.zem === 'su';
  if (kaya) {
    // suda: iskele kazıklari. Platformu deniz dibine cakili kalin ahsap kaziklar tasir; her kazik suya girdigi yerde kopuk halkasi.
    const h = Math.max(0.5, hUst - (q ? q.dip : 0)), rx = Math.max(0.9, (q && q.r || 3) * 0.62), rz = Math.max(0.7, (q && q.rz || 2) * 0.55);
    const ah = TABANG.ahsap || (TABANG.ahsap = new THREE.MeshStandardMaterial({ color: '#7a4a24', roughness: 0.85 })), ip = TABANG.ip || (TABANG.ip = new THREE.MeshStandardMaterial({ color: '#c8a46a', roughness: 0.9 }));
    const kz = new THREE.CylinderGeometry(0.2, 0.24, h + 1.2, 12), bant = new THREE.TorusGeometry(0.235, 0.05, 6, 14);
    for (const [x, z] of [[-rx, -rz], [rx, -rz], [-rx, rz], [rx, rz], [0, rz], [0, -rz]]) {
      const k = new THREE.Mesh(kz, ah); k.position.set(x, (h - 1.2) / 2, z); k.castShadow = true; G.add(k);
      for (const by of [h * 0.35, h * 0.72]) { const b = new THREE.Mesh(bant, ip); b.rotation.x = Math.PI / 2; b.position.set(x, by, z); G.add(b); }
      const f = suKopuk(0); f.scale.setScalar(0.42); f.position.set(x, 0.05, z); G.add(f);
    }
    // ust uclari birbirine baglayan capraz kirisler (platformun altinda)
    for (const z of [-rz, rz]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2 * rx + 0.4, 0.22, 0.24), ah); b.position.set(0, h - 0.15, z); G.add(b); }
    for (const x of [-rx, rx]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 2 * rz + 0.4), ah); b.position.set(x, h - 0.15, 0); G.add(b); }
  } else {
    // alcak, yumusak kenarli tumsek: rengi resimden; ustu biraz acik, kenari alfa ile resme karisir; golge almaz (cukur gibi gorunmesin)
    const m = new THREE.MeshStandardMaterial({ color: fo.tb || '#d8c090', roughness: 1, transparent: true, alphaMap: tabanYum(), depthWrite: false });
    fonRenk(fo, (c) => { m.color.copy(c).multiplyScalar(1.04); m.needsUpdate = true; });
    const tm = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); tm.scale.set(2.1, 0.22, 1.7); tm.renderOrder = 1; G.add(tm);
    const tasM = TABANG.tas || (TABANG.tas = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
    const tr = fo.zem === 'kar' ? '#c8d2e0' : fo.r === 'cayir' ? '#9a948a' : new THREE.Color(fo.tb || '#c0a070').multiplyScalar(0.72).getStyle();
    for (const [x, z, r0, t] of [[1.5, 0.5, 0.2, 3], [-1.6, 0.25, 0.16, 4], [1.0, -1.1, 0.14, 6]]) { const k = new THREE.Mesh(renkli(tasGeo(r0, t, 1), tr, tr, 2), tasM); k.position.set(x, 0.04, z); k.scale.y = 0.7; G.add(k); }
  }
  return G;
}
// suyun icindeki ayagin etrafinda yavas donen kopuk halkasi (ayagin suya girdigi yer)
function suKopuk(dip) {
  const m = new THREE.Mesh(SPLGEO, new THREE.MeshBasicMaterial({ map: FOAMT, transparent: true, opacity: 0.7, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = dip + 0.06; m.scale.setScalar(1.05); m.renderOrder = 2; m.userData.kopuk = 1; return m;
}
function temaSil() { for (const q of PLS) if (q.tu) { scene.remove(q.tu, q.ta); ptAt(q.tu); ptAt(q.ta); q.tu = q.ta = null; } }
function temaKare() {
  for (const q of PLS) {
    if (!q.tu) continue;
    q.tu.position.copy(q.body.position); q.tu.quaternion.copy(q.body.quaternion);   // v3.21: ayak (q.ta) kayan platformda yerinde kalir
    const u = q.ta.userData; if (u.upd && q.cy !== q.ah0) { q.ah0 = q.cy; u.upd(q.cy - q.th - GY + (q.dip || 0)); } if (u.don) u.don(PANG);
    if (q.kp) { q.kp.rotation.z += 0.004; q.kp.material.opacity = 0.55 + 0.15 * Math.sin(performance.now() / 700); }
  }
}
const QEG = new CANNON.Quaternion(); let DENGEVAR = false;
function denge(dt) {
  for (let n = 0; n < PLS.length; n++) {
    const q = PLS[n]; if (!q.den || !g || !g.armed) continue;
    let m = 0, mx = 0; for (const c of cubes) { if (c.pi !== n || c.gone || c.out) continue; m += c.body.mass; mx += c.body.mass * (c.body.position.x - q.cx); }
    const hedef = m ? -Math.max(-1, Math.min(1, mx / m / (q.r * 0.3))) * (q.dmax || DENGE_MAX) : 0, yeni = q.eg + (hedef - q.eg) * Math.min(1, dt * 0.8), a = yeni - q.eg;
    if (Math.abs(a) < 1e-5) continue; q.eg = yeni;
    QEG.setFromAxisAngle(QZ, a); const ca = Math.cos(a), sa = Math.sin(a), px = q.cx, py = q.cy - q.th;
    const rot = (v, p) => { const x = v.x - (p ? px : 0), y = v.y - (p ? py : 0); v.x = x * ca - y * sa + (p ? px : 0); v.y = x * sa + y * ca + (p ? py : 0); };
    rot(q.body.position, 1); q.body.quaternion = QEG.mult(q.body.quaternion); q.body.aabbNeedsUpdate = true;
    for (const c of cubes) { if (c.pi !== n || c.gone || c.out) continue; const b = c.body; rot(b.position, 1); rot(b.velocity, 0); b.quaternion = QEG.mult(b.quaternion); b.aabbNeedsUpdate = true; }
  }
}
function syncMeshes() { for (const c of cubes) { if (c.landed === true) continue; c.mesh.position.copy(c.body.position); c.mesh.quaternion.copy(c.body.quaternion); } if (INIS) dropUygula(); }
function wakeAll(p) {   // v8.7: buyuk pilot yapilarda (120+ parca) her vurusta butun parcalari uyandirmak seri atista oyunu yavaslatiyordu:
  // yalniz vurulan yerin 7 birim yatay cevresi (o sutunun ustundekiler dahil) uyanir; uzaktakiler hareket eden parcaya degince kendiliginden uyanir
  if (p && ((PLT && cubes.length > 120) || (FIZ2 && cubes.length > 30))) { for (const c of cubes) if (!c.out && Math.hypot(c.body.position.x - p.x, c.body.position.z - p.z) < 7) c.body.wakeUp(); return; }
  for (const c of cubes) if (!c.out) c.body.wakeUp();
}

// ---------------- Pofi ----------------
// live_pofi.glb (Tripo modeli); govde rengi seviyeye gore boyanir. Kosma klibinin bir karesinde durur, nefes alir, atista hortumu kalkar.
const PDEF = { hue1: 0.585, sat0: 0.22, val0: 0.42, bake: 0.35, hue2: [2, 2] };
const POFICOL = ['#3d9bff', '#ff5aa8', '#2fcf73', '#a25cff', '#ff9a1f', '#22c8e8'];
function tintMat(src, d, col) {
  const m = src.clone(); m.metalness = 0; m.roughness = 0.5; m.normalScale = new THREE.Vector2(0.6, 0.6);
  const c = new THREE.Color(col); m.customProgramCacheKey = () => 'yp' + col;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uCol = { value: c };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uCol;\n' +
      'vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);float e=1.0e-10;return vec3(abs(q.z+(q.w-q.y)/(6.0*d+e)),d/(q.x+e),q.x);}')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 sc = pow(max(diffuseColor.rgb, 0.0), vec3(1.0 / 2.2)); vec3 hv = rgb2hsv(sc);
        float bodyW = smoothstep(0.33, 0.37, hv.x) * (1.0 - smoothstep(${d.hue1.toFixed(3)} - 0.02, ${d.hue1.toFixed(3)} + 0.02, hv.x)) * smoothstep(${(d.sat0 - 0.05).toFixed(3)}, ${(d.sat0 + 0.05).toFixed(3)}, hv.y) * smoothstep(${(d.val0 - 0.06).toFixed(3)}, ${(d.val0 + 0.06).toFixed(3)}, hv.z);
        float lum = dot(sc, vec3(0.3, 0.59, 0.11));
        vec3 body = uCol * mix(1.0, clamp(lum / 0.62, 0.55, 1.35), ${d.bake.toFixed(3)});
        vec3 warm = pow(vec3(lum) * vec3(1.03, 1.0, 0.93), vec3(2.2)); vec3 det = mix(diffuseColor.rgb, warm, 1.0 - smoothstep(0.18, 0.4, hv.y));
        diffuseColor.rgb = mix(det, body, bodyW);`);
  };
  return m;
}
const bonesOf = (root) => { const b = {}; root.traverse((o) => { if (o.isBone) b[o.name.replace(/^mixamorig:?/, '')] = o; }); return b; };
// Tripo iskeletinde hortum kemigi yok: basa iki kemik eklenir, hortum noktalari onlara baglanir (live3d.js ile ayni kural)
function addTrunk(model, mesh) {
  const bones = bonesOf(model), head = bones.Head; if (!head) return;
  mesh.skeleton.pose(); model.updateMatrixWorld(true);
  const sk = mesh.skeleton, hi = sk.bones.indexOf(head), T1 = new THREE.Bone(), T2 = new THREE.Bone(); T1.name = 'Trunk1'; T2.name = 'Trunk2';
  head.add(T1); T1.position.copy(head.worldToLocal(new THREE.Vector3(0.02, 0.54, 0.15))); T1.updateMatrixWorld(true);
  T1.add(T2); T2.position.copy(T1.worldToLocal(new THREE.Vector3(0.07, 0.47, 0.21))); T2.updateMatrixWorld(true);
  const i1 = sk.bones.length, i2 = i1 + 1, si = mesh.geometry.attributes.skinIndex, sw = mesh.geometry.attributes.skinWeight, pos = mesh.geometry.attributes.position, w = new THREE.Vector3();
  const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < pos.count; i++) {
    let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const ww = sw.getComponent(i, k); if (ww > bw) { bw = ww; bi = si.getComponent(i, k); } }
    if (bi !== hi) continue;
    mesh.getVertexPosition(i, w); w.applyMatrix4(mesh.matrixWorld);
    if (w.z < 0.11 || w.y > 0.57 || w.y < 0.3 || Math.abs(w.x - 0.05) > 0.14) continue;
    const t = Math.max(0, Math.min(1, ((0.57 - w.y) / 0.18) * 0.55 + ((w.z - 0.11) / 0.16) * 0.45)); if (t < 0.05) continue;
    const a = ss(0.05, 0.35, t), b = ss(0.45, 0.85, t);
    si.setXYZW(i, hi, i1, i2, 0); sw.setXYZW(i, 1 - a, a * (1 - b), a * b, 0);
  }
  si.needsUpdate = sw.needsUpdate = true;
  mesh.bind(new THREE.Skeleton(sk.bones.concat([T1, T2]), sk.boneInverses.concat([T1.matrixWorld.clone().invert(), T2.matrixWorld.clone().invert()])), mesh.bindMatrix);
}
const PF = { holder: new THREE.Group(), ok: false, yaw: Math.PI, aimYaw: Math.PI, rec: 0, mats: {}, col: null };
PF.holder.position.copy(POFI); scene.add(PF.holder);
const NOPOFI = true;   // v5.5: Adem fil istemiyor - Pofi yuklenmez ve gosterilmez
const pofiReady = new Promise((res) => {
  if (NOPOFI) { PF.holder.visible = false; pedG.visible = false; return res(); }
  new GLTFLoader().load('../live_pofi.glb', (gl) => {
    const src = gl.scene; let m0 = null; src.traverse((o) => { if (o.isSkinnedMesh) m0 = o; }); if (!m0) return res();
    addTrunk(src, m0);
    const root = skClone(src); let mesh = null; root.traverse((x) => { if (x.isSkinnedMesh) { mesh = x; x.frustumCulled = false; x.castShadow = true; } });
    const bb = new THREE.Box3().setFromObject(src), h0 = bb.max.y - bb.min.y, sc = 3.6 / h0;
    root.scale.setScalar(sc); root.position.y = -bb.min.y * sc;
    PF.body = new THREE.Group(); PF.body.add(root); PF.holder.add(PF.body);
    PF.mixer = new THREE.AnimationMixer(root); PF.act = PF.mixer.clipAction(gl.animations[0]); PF.act.play();
    PF.dur = gl.animations[0].duration; PF.root = root; PF.mesh = mesh; PF.src = m0.material; PF.b = bonesOf(root); PF.ok = true;
    setPofiCol(POFICOL[(LV - 1) % POFICOL.length]); res();
  }, undefined, () => res());
});
function setPofiCol(col) { if (!PF.ok || PF.col === col) return; if (!PF.mats[col]) PF.mats[col] = tintMat(PF.src, PDEF, col); PF.mesh.material = PF.mats[col]; PF.col = col; }
// v5.4: top arabasi (Adem'in Tripo modeli): Pofi'nin yaninda durur, hedefe doner, toplari namludan atar, atista geri teper
const TC = { by: GY, holder: new THREE.Group(), gun: null, muzzle: new THREE.Vector3(), yaw: Math.PI, aimYaw: Math.PI, rec: 0 };
// v3.2: (Adem 11 Kas) kamera tam onden: platform ve top arabasi dumduz karsida (eskiden 0.36 rad yandan)
TC.holder.position.set(-POFI.x, GY, POFI.z); scene.add(TC.holder);
function makeCannon() {
  const M = MOD.topcu; if (TC.gun) return;
  if (!window.KORSAN) { topArabasiKur(); return; }   // v4.7: Yapi'da araba kodla kurulur, eski top_arabasi.glb indirilmez
  if (!M) return;
  const g = M.geo.clone(), b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), sc = 4.2 / z.x;
  g.translate(-c.x, -b.min.y, -c.z); g.scale(sc, sc, sc); g.computeBoundingBox();
  // namlu ucu: govdenin ust kismindaki (y > %60) noktalarin iki x ucundan hangisi daha yuksekse namlu odur (ayaklar alcakta)
  const pa = g.attributes.position, ym = g.boundingBox.max.y; let x0 = 1e9, x1 = -1e9;
  for (let i = 0; i < pa.count; i++) if (pa.getY(i) > ym * 0.6) { x0 = Math.min(x0, pa.getX(i)); x1 = Math.max(x1, pa.getX(i)); }
  TC.h = g.boundingBox.max.y; TC.w = g.boundingBox.max.z - g.boundingBox.min.z; const band = (x1 - x0) * 0.08, A = new THREE.Vector3(), B = new THREE.Vector3(); let na = 0, nb = 0;
  for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y < ym * 0.45) continue; const x = pa.getX(i);
    if (x < x0 + band) { A.x += x; A.y += y; A.z += pa.getZ(i); na++; } else if (x > x1 - band) { B.x += x; B.y += y; B.z += pa.getZ(i); nb++; } }
  if (na) A.divideScalar(na); if (nb) B.divideScalar(nb);
  const plusX = !na || (nb && B.y >= A.y), mu = plusX ? B : A, rot = plusX ? -Math.PI / 2 : Math.PI / 2;   // namlu -> +z; holder yaw'i +z'yi hedefe cevirir
  const m = new THREE.Mesh(g, M.mat); m.castShadow = m.receiveShadow = true; m.rotation.y = rot;
  TC.gun = new THREE.Group(); TC.gun.add(m); TC.holder.add(TC.gun);
  // altinda krem renkli yuvarlak tas kaide (resimdeki gibi)
  TC.muzzle.copy(mu).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot); TC.info = { plusX, mu: mu.toArray().map((v) => +v.toFixed(2)) };
  // v6.1: top arabasi yuvarlak krem bir kaidenin ustunde; namlusu platform tablasi hizasinda, boylece alta da duz ve guclu atar
  TC.w0 = TC.w; const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 1, 64), new THREE.MeshStandardMaterial({ color: '#f4e8d6', roughness: 0.55 }));
  pad.receiveShadow = true; TC.holder.add(pad); TC.pad = pad;
  const gm = new THREE.MeshStandardMaterial({ color: '#e8b93a', roughness: 0.28, metalness: 0.55 });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.09, 10, 72), gm), r2 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.09, 10, 72), gm);
  r1.rotation.x = r2.rotation.x = Math.PI / 2; TC.holder.add(r1, r2); if (TOP4) r1.visible = r2.visible = false; TC.rim2 = r2;

}
function updateCannon(dt) {
  if (!TC.gun) return;
  if (TC.pro) return topArabasiKare(dt);
  TC.rec = Math.max(0, TC.rec - dt * 3.2);
  let d = TC.aimYaw - TC.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); TC.yaw += d * Math.min(1, dt * 14); TC.holder.rotation.y = TC.yaw;
  const r = TC.rec, k = r > 0.75 ? (1 - r) / 0.25 : r / 0.75; TC.gun.position.z = -k * 0.85; TC.gun.rotation.x = -k * 0.14; TC.gun.scale.set(1 + k * 0.06, 1 - k * 0.08, 1 + k * 0.06);   // v6.0: sert, hizli geri tepme
}

// ---------------- v3.2 top arabasi (Adem 11 Kas: "guzel durmuyor, piksel bozuklugu var") ----------------
// Tripo modelinin dokusu yakindan bakinca pikselleniyordu. Yapi'da top arabasi artik kodla kurulur: dokusuz, keskin, parlak
// malzemeler (dokme demir namlu, altin halkalar, ahsap kizak, parmakli tekerlekler). Hareketler: atista namlu geri teper,
// araba geri kayar ve tekerlekler doner, namlu agzi kor gibi parlar; beklerken altin halkalarda isik gezinir, namlu nefes alir.
// Eksenler eski modelle ayni: namlu +z, zemin y=0. Korsan eski modeli kullanir.
// v12.4 deneme (Adem: 'gorsel kalite ver referanslar gibi, blender dan'): Blender modeli (uretici/blender/top_arabasi5.py) yuklenince kod modelinin yerine gecer.
// Malzeme adi = rol; parlak vernikli fizik malzemesi (clearcoat + ortam yansimasi). Olculer ve dugumler top4.js ile ayni (Namlu, TekerL, TekerR).
const T5R = { govde: ['#f2452c', 0.42, 0, 0.8], namlu: ['#0f9fb4', 0.4, 0, 0.8], ahsap: ['#b9692a', 0.6, 0, 0.2], altin: ['#f3c66a', 0.3, 0.85, 0.3], krem: ['#fff0cf', 0.45, 0, 0.6], demir: ['#6a4a34', 0.5, 0.4, 0.2], ic: ['#120a06', 0.9, 0, 0], halat: ['#e9cf9b', 0.8, 0, 0] };
// v12.79 PBR top (Adem 30 Kas): ayni geometri / dugum / olcu, Blender'da tek atlasa pisirilmis Normal + AO + Roughness + Metal (uretici/blender/pbr_top_ayak.py
// -> model/top5/araba_pbr.glb). BaseColor notr detay: renk yine malzeme rengi (Gardirop calisir). Varsayilan renkte namlu govdesi koyu kirmizi-bordo
// fircalanmis metal, tekerlek / kundak koyu ceviz. Eski top: ?toppbr=0
const T5P = Q.get('toppbr') !== '0';
if (T5P) { T5R.govde[0] = '#b01e2c'; T5R.ahsap[0] = '#6e4226'; }   // gorunum.js ARABA[0] ile ayni (TOPPBR)
function t5Pbr(k, ad, r) {   // renk korumasi: BaseColor sRGB, digerleri dogrusal; yansima 0.42 (renk doygunlugu bozulmaz)
  if (k.map) k.map.colorSpace = THREE.SRGBColorSpace;
  for (const t of [k.normalMap, k.aoMap, k.roughnessMap, k.metalnessMap]) if (t) t.colorSpace = THREE.NoColorSpace;
  for (const t of [k.map, k.normalMap]) if (t) t.anisotropy = 8;
  const cila = ad === 'govde' || ad === 'namlu' || ad === 'krem';
  return new THREE.MeshPhysicalMaterial({ color: r[0], map: k.map, normalMap: k.normalMap, normalScale: k.normalScale ? k.normalScale.clone() : new THREE.Vector2(1, 1), aoMap: k.aoMap, aoMapIntensity: 1,
    roughnessMap: k.roughnessMap, metalnessMap: k.metalnessMap, roughness: 1, metalness: 1, clearcoat: cila ? 0.35 : 0, clearcoatRoughness: 0.22, envMap: ENV, envMapIntensity: 0.42 });
}
function top5Yukle(G0) {
  new GLTFLoader().load(T5P ? 'model/top5/araba_pbr.glb?v=1' : 'model/top5/araba.glb?v=1', (gl) => {
    if (!TC.gun || !G0.parent) return; const R5 = gl.scene, MM = {};
    R5.traverse((o) => { if (!o.isMesh) return; const ad = (o.material && o.material.name || '').replace(/\.\d+$/, ''), r = T5R[ad] || T5R.ahsap;
      o.material = MM[ad] || (MM[ad] = Object.assign(T5P && o.material.normalMap ? t5Pbr(o.material, ad, r) : new THREE.MeshPhysicalMaterial({ color: r[0], roughness: r[1], metalness: r[2], clearcoat: r[3], clearcoatRoughness: 0.18, envMap: ENV, envMapIntensity: 0.5 }), { userData: T5R[ad] && ad !== 'demir' && ad !== 'ic' && ad !== 'halat' ? { rol: ad } : {} }));
      o.castShadow = o.receiveShadow = true; });
    const N = R5.getObjectByName('Namlu'), tek = ['TekerL', 'TekerR'].map((k) => R5.getObjectByName(k)).filter(Boolean); if (!N) return;
    N.rotation.x = TC.nb.el; const kor = new THREE.Mesh(new THREE.CircleGeometry(0.41, 28), new THREE.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: 0 })); kor.position.z = TC.nb.uc + 0.005; N.add(kor);
    const halka = []; N.traverse((o) => { if (o.isMesh && o.material.userData.rol === 'altin' && /halka/.test(o.name)) halka.push(o); });
    G0.parent.add(R5); G0.parent.remove(G0); TC.namlu = N; TC.tek = tek; TC.kor = kor; TC.halka = halka; gorUygula();
  }, undefined, () => console.warn('top5: model yuklenemedi'));
}
function topArabasiKur() {
  if (TOP4) { const t = topModeli3(THREE, topBoya, topHalat); TC.namlu = t.N; TC.tek = t.tek; TC.halka = t.halka; TC.kor = t.kor; TC.nb = { z: t.nz, el: t.el, uc: t.uc }; topSon(t.G, t.muzzle.z); TC.muzzle.copy(t.muzzle); TC.w = TC.w0 = t.w; if (TOP5) top5Yukle(t.G); return; }   // v12.3 deneme
  if (KAIDE && Q.get('top') !== 'eski') { const t = Q.get('top') === 'eski2' ? KAIDE.topModeli() : TOP3 ? KAIDE.topModeli2(topBoya, topHalat) : KAIDE.topModeli2(); TC.namlu = t.N; TC.tek = t.tek; TC.halka = t.halka; TC.kor = t.kor; topSon(t.G, t.muzzleZ); return; }   // v4.4: yeni top
  const odunT = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#9a5a26'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { const y0 = i * h / 4; const gr = x.createLinearGradient(0, y0, 0, y0 + h / 4); gr.addColorStop(0, '#b87436'); gr.addColorStop(0.5, '#a3622a'); gr.addColorStop(1, '#8a4e1e'); x.fillStyle = gr; x.fillRect(0, y0 + 3, w, h / 4 - 6); x.fillStyle = '#4a2408'; x.fillRect(0, y0, w, 3); }
    x.globalAlpha = 0.22; x.strokeStyle = '#5a2c0c'; x.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const y = Math.random() * h; x.beginPath(); x.moveTo(0, y); for (let px = 0; px <= w; px += 32) x.lineTo(px, y + Math.sin(px * 0.02 + i) * 3); x.stroke(); }
    x.globalAlpha = 1;
  });
  odunT.anisotropy = 8;
  const odun = new THREE.MeshStandardMaterial({ map: odunT, roughness: 0.6, envMap: NENV, envMapIntensity: 0.5 });
  const koyu = new THREE.MeshStandardMaterial({ color: '#5e3212', roughness: 0.7, envMap: NENV, envMapIntensity: 0.4 });
  const demir = new THREE.MeshPhysicalMaterial({ color: '#2e3644', metalness: 0.8, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, envMap: ENV, envMapIntensity: 1.25 });
  const altin = new THREE.MeshStandardMaterial({ color: '#ffc43a', metalness: 0.92, roughness: 0.2, emissive: '#6a3c00', emissiveIntensity: 0.4, envMap: ENV, envMapIntensity: 1.4 });
  const ic = new THREE.MeshBasicMaterial({ color: '#160804' });
  const G = new THREE.Group(), add = (geo, m, x, y, z, par) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (par || G).add(o); return o; };
  // kizak: iki yan tahta, arkaya dogru yere iner (kuyruk), arasinda enine tahtalar ve altin percinler
  const yanSh = new THREE.Shape(); [[0.75, 0.62], [0.75, 1.22], [0.25, 1.32], [-0.4, 1.12], [-1.9, 0.16], [-1.9, 0.0], [-1.55, 0.0], [-0.3, 0.62]].forEach((q, i) => i ? yanSh.lineTo(q[0], q[1]) : yanSh.moveTo(q[0], q[1]));
  const yanG = new THREE.ExtrudeGeometry(yanSh, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 }); yanG.rotateY(-Math.PI / 2);
  for (const sx of [-1, 1]) { add(yanG, odun, sx > 0 ? 0.55 : -0.33, 0, 0);
    for (const [z, y] of [[0.45, 1.12], [-0.2, 1.0], [-0.9, 0.62], [-1.5, 0.3]]) add(new THREE.SphereGeometry(0.055, 12, 8), altin, sx * 0.57, y, z); }
  for (const [z, y, r] of [[0.35, 0.72, 0], [-0.7, 0.5, 0.42], [-1.5, 0.12, 0.42]]) { const o = add(new THREE.BoxGeometry(0.9, 0.12, 0.3), koyu, 0, y, z); o.rotation.x = r; }
  // dingil ve tekerlekler
  const dingil = add(new THREE.CylinderGeometry(0.09, 0.09, 2.3, 16), demir, 0, 0.78, 0.15); dingil.rotation.z = Math.PI / 2;
  TC.tek = [];
  for (const sx of [-1, 1]) {
    const W = new THREE.Group(); W.position.set(sx * 1.02, 0.78, 0.15); G.add(W); TC.tek.push(W);
    const lastik = add(new THREE.TorusGeometry(0.72, 0.075, 12, 48), demir, 0, 0, 0, W); lastik.rotation.y = Math.PI / 2;
    const jant = add(new THREE.TorusGeometry(0.63, 0.07, 10, 48), odun, 0, 0, 0, W); jant.rotation.y = Math.PI / 2; jant.scale.z = 1.6;
    for (let i = 0; i < 10; i++) { const sp = add(new THREE.BoxGeometry(0.07, 1.22, 0.07), odun, 0, 0, 0, W); sp.rotation.x = i / 10 * Math.PI; }
    const gob = add(new THREE.CylinderGeometry(0.17, 0.2, 0.26, 20), altin, sx * 0.04, 0, 0, W); gob.rotation.z = Math.PI / 2;
    add(new THREE.SphereGeometry(0.1, 14, 10), altin, sx * 0.17, 0, 0, W);
  }
  // namlu: torna profili, dokme demir; altin halkalar; arkada topuz; agzinda kor
  const N = new THREE.Group(); N.position.set(0, 1.3, 0.2); G.add(N); TC.namlu = N;
  const pr = [[0.001, -1.22], [0.3, -1.22], [0.44, -1.15], [0.5, -1.0], [0.5, -0.72], [0.45, -0.62], [0.43, 0.4], [0.37, 1.52], [0.36, 1.62], [0.45, 1.7], [0.48, 1.86], [0.42, 1.96], [0.25, 1.96], [0.23, 1.2], [0.001, 1.2]].map((q) => new THREE.Vector2(q[0], q[1]));
  const nG = new THREE.LatheGeometry(pr, 56); nG.rotateX(Math.PI / 2); add(nG, demir, 0, 0, 0, N);
  TC.halka = [];
  for (const [z, r, t] of [[-1.0, 0.505, 0.06], [-0.66, 0.465, 0.05], [0.42, 0.44, 0.045], [1.62, 0.39, 0.04], [1.8, 0.49, 0.05]]) { const h = add(new THREE.TorusGeometry(r, t, 12, 56), altin.clone(), 0, 0, z, N); TC.halka.push(h); }
  add(new THREE.SphereGeometry(0.17, 20, 14), altin, 0, 0, -1.4, N); add(new THREE.CylinderGeometry(0.08, 0.14, 0.2, 16), altin, 0, 0, -1.28, N).rotation.x = Math.PI / 2;
  const muyl = add(new THREE.CylinderGeometry(0.12, 0.12, 1.12, 16), altin, 0, 0, 0, N); muyl.rotation.z = Math.PI / 2;
  const kor = new THREE.Mesh(new THREE.CircleGeometry(0.235, 32), new THREE.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: 0 })); kor.position.z = 1.21; N.add(kor); TC.kor = kor;
  add(new THREE.CircleGeometry(0.24, 32), ic, 0, 0, 1.205, N);
  topSon(G, 0.2 + 1.98);
}
// v11.7 top arabasi boyasi; halat: halka geometrisine capraz burgulu iki ton
function topBoya(hex, tur) { const m = sekerDuz(THREE, hex, tur); m.emissive.set('#201004'); return m; }
function topHalat(g) {
  const u = g.attributes.uv, n = u.count, d = new Float32Array(n * 4), a = new THREE.Color('#fff0cc'), b = new THREE.Color('#c98f48'), tur = Math.round(g.parameters.radius * 26);
  for (let i = 0; i < n; i++) { const t = 0.5 + 0.5 * Math.sin((u.getX(i) * tur + u.getY(i) * 1.0) * Math.PI * 2), k = t * t * (3 - 2 * t); d[i * 4] = b.r + (a.r - b.r) * k; d[i * 4 + 1] = b.g + (a.g - b.g) * k; d[i * 4 + 2] = b.b + (a.b - b.b) * k; d[i * 4 + 3] = 1; }
  g.setAttribute('color', new THREE.BufferAttribute(d, 4)); const m = sekerMat(THREE, g, { sk: 'kutu' }); m.emissive.set('#201004'); return m;
}
function topSon(G, mz) {
  TC.gun = new THREE.Group(); TC.gun.add(G); TC.holder.add(TC.gun); TC.pro = true; gorUygula();
  TC.muzzle.set(0, 1.3, mz); TC.h = 1.8; TC.w = 2.3; TC.info = { pro: true };
  TC.w0 = TC.w; const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 1, 64), new THREE.MeshStandardMaterial({ color: '#f4e8d6', roughness: 0.55 }));
  pad.receiveShadow = true; TC.holder.add(pad); TC.pad = pad;
  const gm = TOP3 ? topBoya('#f3d49a', 'kutu') : new THREE.MeshStandardMaterial({ color: '#e8b93a', roughness: 0.28, metalness: 0.55 }); if (TOP3) pad.material = topBoya('#b9692a', 'kutu');
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.09, 10, 72), gm), r2 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.09, 10, 72), gm);
  r1.rotation.x = r2.rotation.x = Math.PI / 2; TC.holder.add(r1, r2); if (TOP4) r1.visible = r2.visible = false; TC.rim2 = r2; TC.ti = 0; TC.dz = 0;
}
function topArabasiKare(dt) {
  TC.rec = Math.max(0, TC.rec - dt * 2.6); TC.ti += dt;
  let d = TC.aimYaw - TC.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); TC.yaw += d * Math.min(1, dt * 14); TC.holder.rotation.y = TC.yaw;
  const r = TC.rec, k = r > 0.82 ? (1 - r) / 0.18 : (r / 0.82) ** 1.6;
  const z = -k * 0.7; TC.gun.position.z = z;
  for (const w of TC.tek) w.rotation.x += (z - TC.dz) / 0.72;
  TC.dz = z;
  const nef = Math.sin(TC.ti * 2.2) * 0.012;
  TC.namlu.position.z = (TC.nb ? TC.nb.z : 0.2) - k * 0.32; TC.namlu.rotation.x = (TC.nb ? TC.nb.el : 0) - k * 0.16 - 0.02 + nef; TC.namlu.scale.set(1 + k * 0.05, 1 + k * 0.05, 1 - k * 0.07);
  TC.gun.rotation.x = -k * 0.05;
  TC.kor.material.opacity = Math.min(1, r * 1.4); TC.kor.material.color.setRGB(1, 0.35 + r * 0.5, 0.1 + r * 0.4);
  if (TOP4 && Q.get('dalga') !== '0') namluDalga(r);
  TC.halka.forEach((h, i) => { const ph = (TC.ti * 0.9 - i * 0.22) % 3; h.material.emissiveIntensity = 0.35 + Math.max(0, 1 - Math.abs(ph - 0.5) * 3) * 0.9 + r * 0.8; });
}
// v12.4 (Adem: 'ates ederken top arabasinin popo kismi genisleme efekti, animasyon filmlerdeki gibi'): atista namlunun arkasi siser,
// siskinlik dalga gibi namlu boyunca agza ilerler ve agizda kisa bir patlama ile biter. Yalniz gorunum (namlu altindaki koseler yerinde
// genisler, atis yonu ve top ayni). Kapatmak: ?dalga=0
let DLG = null; const DV = new THREE.Vector3(), DM = new THREE.Matrix4();
function namluDalga(rec) {
  const N = TC.namlu; if (!N) return;
  if (!DLG || DLG.n !== N) {   // namlu altindaki her kosenin namlu eksenindeki yeri bir kez saklanir
    N.updateMatrixWorld(true); const Ni = new THREE.Matrix4().copy(N.matrixWorld).invert(), L = [];
    N.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.position) return; const g = o.geometry = o.geometry.clone(), p = g.attributes.position, M = new THREE.Matrix4().multiplyMatrices(Ni, o.matrixWorld), Mi = M.clone().invert(), n = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { DV.fromBufferAttribute(p, i).applyMatrix4(M); n[i * 3] = DV.x; n[i * 3 + 1] = DV.y; n[i * 3 + 2] = DV.z; }
      L.push({ p, b: p.array.slice(), n, Mi }); });
    DLG = { n: N, L, acik: false };
  }
  const t = (1 - rec) / 2.6, u = t / 0.3;   // atistan beri gecen sure; dalga 0.3 sn
  if (rec <= 0 || u >= 1) { if (DLG.acik) { for (const q of DLG.L) { q.p.array.set(q.b); q.p.needsUpdate = true; } DLG.acik = false; } return; }
  DLG.acik = true;
  const zc = -1.05 + 3.3 * (u < 0.18 ? 0 : (u - 0.18) / 0.82) ** 0.85, A = (u < 0.18 ? Math.sin(u / 0.18 * Math.PI / 2) : 1) * 0.34 * (1 - 0.55 * Math.max(0, u - 0.18)) * (u > 0.85 ? (1 - u) / 0.15 : 1);
  for (const q of DLG.L) { const a = q.p.array;
    for (let i = 0; i < q.p.count; i++) { const x = q.n[i * 3], y = q.n[i * 3 + 1], z = q.n[i * 3 + 2], d = (z - zc) / 0.5, k = 1 + A * Math.exp(-d * d);
      DV.set(x * k, y * k, z).applyMatrix4(q.Mi); a[i * 3] = DV.x; a[i * 3 + 1] = DV.y; a[i * 3 + 2] = DV.z; }
    q.p.needsUpdate = true; }
}
const TIP = new THREE.Vector3();
function trunkTip(out) {
  if (TC.gun) { TC.holder.updateMatrixWorld(true); TC.gun.updateMatrixWorld(true); return out.copy(TC.muzzle).applyMatrix4(TC.gun.matrixWorld); }
  if (PF.ok && PF.b.Trunk2) { PF.root.updateMatrixWorld(true); PF.b.Trunk2.getWorldPosition(out); return out; }
  return out.set(POFI.x, POFI.y + 2.2, POFI.z - 0.6);
}
function updatePofi(dt) {
  PF.rec = Math.max(0, PF.rec - dt * 3.2);
  let d = PF.aimYaw - PF.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); PF.yaw += d * Math.min(1, dt * 14);
  PF.holder.rotation.y = PF.yaw;
  if (!PF.ok) return;
  // durus: kosma klibinin sakin bir karesi; hafif nefes; atista ezilip uzama
  PF.act.time = PF.dur * 0.12 + Math.sin(g ? g.t * 2 : 0) * PF.dur * 0.02; PF.mixer.update(0);
  const br = Math.sin((g ? g.t : 0) * 3) * 0.015, r = PF.rec, sq = Math.sin(Math.min(1, r) * Math.PI) * 0.18;
  PF.body.scale.set(1 + sq * 0.6 - br, 1 - sq + br, 1 + sq * 0.6 - br);
  PF.body.rotation.x = -r * 0.22;
  if (PF.b.Trunk1) { PF.b.Trunk1.rotation.x -= r * 0.9; PF.b.Trunk2.rotation.x -= r * 0.6; }
}

// ---------------- Korsan Tilki (v2.1) ----------------
// Adem'in Tripo modeli (karakter/tilki.glb). Kazanilan karakter ekranin sol altinda, guclendirici dugmelerinin ustunde durur:
// beklerken nefes alir, etrafa bakar, kuyruk sallar; atista irkilir, bolum kazanilinca ziplar, toplar bitince uzulur.
// Oyun kamerasi cok genis acili oldugu icin (kenarda cisimler egilip uzuyor) tilki kendi kucuk sahnesinde, kendi kamerasiyla
// ana goruntunun ustune cizilir (tilkiCiz): her ekranda ayni yerde, ayni boyda ve bozulmadan gorunur.
const TK = { sahne: new THREE.Scene(), kam: new THREE.PerspectiveCamera(22, 1, 0.1, 20), holder: new THREE.Group(), t: null, yaw: 0.5, yawH: 0.5, yuk: null, gor: false, r: [0, 0, 1, 1] };
TK.sahne.add(TK.holder, new THREE.HemisphereLight(0xfffaf0, 0x8a8a7a, 1.7)); { const l = new THREE.DirectionalLight(0xfff0d0, 2.4); l.position.set(-4, 8, 10); TK.sahne.add(l); }
TK.kam.position.set(0, 0.78, 4.1); TK.kam.lookAt(0, 0.6, 0);
// v3.2: (Adem 11 Kas) oyun alaninda karakter olmasin; tilki yalniz ana sayfada
const OYUN_TILKI = false;
function tilkiGoster() {
  if (K || TK.yuk) return TK.yuk || Promise.resolve();
  return (TK.yuk = tilkiYukle().then((s) => {
    const t = new Tilki(s, 1); t.mesh.castShadow = false; TK.holder.add(t.root);
    const golge = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (x, w, h) => { const gg = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gg.addColorStop(0, 'rgba(0,0,0,.45)'); gg.addColorStop(0.6, 'rgba(0,0,0,.2)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false }));
    golge.rotation.x = -Math.PI / 2; golge.position.y = 0.005; TK.sahne.add(golge); TK.golge = golge;
    TK.t = t; TK.gor = true; tilkiYer();
  }).catch(() => {}));
}
// ekrandaki yeri (CSS pikseli, sol alt koseden): guclendirici dugmelerinin hemen ustu
function tilkiYer() {
  if (!TK.sab) { TK.sab = document.createElement('div'); TK.sab.style.cssText = 'position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none'; document.body.appendChild(TK.sab); }
  const W = innerWidth, H = innerHeight, sab = TK.sab.offsetHeight || 0, boy = Math.max(110, Math.min(180, H * 0.19)), h = boy * 1.42, w = boy * 1.25;
  TK.r = [Math.max(0, (W - 520) / 2) - boy * 0.12, sab + 74, w, h]; TK.kam.aspect = w / h; TK.kam.updateProjectionMatrix();
}
function updateTilki(dt) {
  if (!TK.t || !TK.gor) return;
  TK.yaw += (TK.yawH - TK.yaw) * Math.min(1, dt * 6); TK.holder.rotation.y = TK.yaw; TK.t.update(dt);
  const z = TK.t.zip; TK.golge.scale.setScalar(1 - z * 1.6); TK.golge.material.opacity = 1 - z * 2.2;
}
const TKVP = new THREE.Vector4();
function tilkiCiz() {
  if (!TK.t || !TK.gor) return;
  ren.getViewport(TKVP); const ac = ren.autoClear; ren.autoClear = false; ren.clearDepth();
  ren.setViewport(TK.r[0], TK.r[1], TK.r[2], TK.r[3]); ren.render(TK.sahne, TK.kam);
  ren.setViewport(TKVP); ren.autoClear = ac;
}
// durum: 'oyun' (platforma donuk bekler), 'kazan', 'kaybet'
function tilkiDurum(d) {
  if (!TK.t) return; TK.t.dur();
  if (d === 'kazan') { TK.yawH = 0.1; TK.t.bak(0); TK.t.oyna('sevin'); }
  else if (d === 'kaybet') { TK.yawH = 0.25; TK.t.bak(0); TK.t.oyna('uzul'); }
  else { TK.yawH = 0.5; TK.t.bak(0.2); }
}

// ---------------- toplar ----------------
const TOPOLC = Q.get('topolc') === '1' ? 1 : 1.25;   // v12.70 (Adem): atilan topun gorunusu %25 iri (namluyla orantili, tok); fizik yaricapi BR ayni. Eski ?topolc=1
const BR = 0.47;   // v6.8: (Adem) biraz kucultuldu. v6.5: 3B top mermisi net gorunsun.    // v6.2: top biraz buyudu, parlak ve isikli
const BALLGEO = new THREE.SphereGeometry(BR, 32, 20);
const TRAILGEO = new THREE.SphereGeometry(0.16, 12, 8);
// Blok Smash 1. asama (Adem 9 Kas, Royal Smash referansi): top 62 yerine 95 birim/sn; kutle 5 yerine 3.3, carpma itisi (kutle x hiz) ayni kalsin diye.
const GUC = Q.get('guc') !== '0';   // v9.4 (Adem 19 Kas: 'top atisi gucsuz, daha guclu ve seri olsun'): hiz 95->115, kutle 3.3->4.4, carpinca daha az hiz kaybi, atis araligi 0.22->0.14 sn. ?guc=0 eski
const DUZ = PILOTQ && Q.get('duz') !== '0';   // v9.0: ana oyundaki sekil bolumlerinde de eski yay (oyun fizigi ayni)   // v8.8: duz atis yalniz pilotta (ana oyun eski yay)
world.addEventListener('preStep', () => { for (const b of balls) if (b.duz && !b.hit && b.t < 1.1) b.body.force.y -= b.body.mass * world.gravity.y; });   /* iskalayan top 1.1 sn sonra duser */   // v8.7: duz atis (yercekimi carpmaya kadar dengelenir)
function shoot(target) {
  if (!g || g.state !== 'play') return false;
  if (DROP.t0 >= 0 && !DROP.bekle) return false;   // v12.76: bloklar inerken atis yok (yaklasik 1.5 sn)
  if (g.kuyruk && g.kuyruk.length) return ggAtis(target);
  if (g.shots <= 0) return false;
  const now = g.t; if (g.lastShot && now - g.lastShot < (GUC ? 0.14 : 0.22)) return false;   // v6.0: daha seri
  g.lastShot = now; g.shots--; g.armed = true; g.kirB = 0; PF.rec = 1; if (TK.t) TK.t.oyna('atis', 0.22);
  PF.aimYaw = Math.atan2(target.x - POFI.x, target.z - POFI.z);
  PF.holder.rotation.y = PF.yaw = PF.aimYaw;   // atis aninda hedefe donuk olsun ki top hortumdan ciksin
  if (TC.gun) { TC.aimYaw = Math.atan2(target.x - TC.holder.position.x, target.z - TC.holder.position.z); TC.holder.rotation.y = TC.yaw = TC.aimYaw; TC.rec = 1; }
  const st = trunkTip(TIP).clone(), st0 = st.clone(); if (PLT) PLT.cikis(st, cam.position);   // PILOT: cikis noktasi namlunun ekrandaki yerinde ama kameraya yakin (derin yapida atis hatti = bakis hatti)
  if (target.y < S * 0.5) target = target.clone().setY(S * 0.5);   // v6.1: alt siraya nisan: hedef en az alt kup ortasi, top yavas kavise girmesin
  // yay: v = (hedef - baslangic)/T - g*T/2. En kisa ucus suresi secilir ama top platformun on kenarini (z = R) en az
  // 0.9 yukaridan asmali, yoksa kenara carpip geri seker
  const dv = target.clone().sub(st), gy = world.gravity.y, sz = st.x * Math.sin(YAW) + st.z * Math.cos(YAW), tz = target.x * Math.sin(YAW) + target.z * Math.cos(YAW), edge = Math.min(1, Math.max(0, (sz - RZ) / Math.max(0.01, sz - tz)));
  let T = Math.max(0.07, dv.length() / (GUC ? 115 : 95));   // v6.10: (Adem) mermi daha da hizli (v6.9: 44)   // v6.5: biraz yavas, top gozle takip edilir   // v6.1: her yone ayni hiz (~44 birim/sn): yukari da asagi da ayni guc
  // v6.11: (Adem) alt siralara atis kavise girip yavasliyordu, karli koyde kare platformun kenarina takilip hic gitmiyordu:
  // mermi platforma carpmaz (carpisma filtresi), her hedefe duz ve ayni hizla gider
  // v8.7 (Adem 19 Kas: kulenin ustune atista top agir gidiyordu): top ilk carpmaya kadar yercekimsiz, duz ve sabit hizla gider (?duz=0 eski yay)
  const v = DUZ ? new CANNON.Vec3(dv.x / T, dv.y / T, dv.z / T) : new CANNON.Vec3(dv.x / T, dv.y / T - 0.5 * gy * T, dv.z / T);
  const col = PF.col || '#3d9bff';
  const body = new CANNON.Body({ mass: GUC ? 4.4 : 3.3, material: PM.ball, linearDamping: 0.01, allowSleep: false }); body.addShape(new CANNON.Sphere(BR)); body.collisionFilterGroup = 2; body.collisionFilterMask = ~4;
  body.position.set(st.x, st.y, st.z); body.velocity.copy(v); world.addBody(body);
  const tg = topGeo(), mesh = tg ? new THREE.Mesh(tg, topMat()) : new THREE.Mesh(BALLGEO, new THREE.MeshStandardMaterial({ color: col, roughness: 0.15, metalness: 0.1, emissive: col, emissiveIntensity: 0.45 })); mesh.scale.setScalar(TOPOLC); mesh.castShadow = true; scene.add(mesh);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color: '#ffe6ff', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(BR * 4.2); halo.visible = false; mesh.add(halo);
  const b = { body, mesh, halo, t: 0, hit: false, trail: [], col, dir: new THREE.Vector3(v.x, v.y, v.z).normalize(), sp: Math.hypot(v.x, v.y, v.z), duz: DUZ };
  body.angularVelocity.set(-v.z * 0.9, 0, v.x * 0.9);   // ucarken one dogru donsun
  // ilk kupe carpista vurus dalgasi: carpisma adimin icinde gelir, itis adimdan sonra yapilir (b.blast)
  body.addEventListener('collide', (e) => { if (b.hit) return; const c = CUBE_OF.get(e.body); if (!c) return; b.hit = true; b.hc = c; b.blast = new THREE.Vector3().copy(body.position); b.slow = true; YUM.push([b.blast.clone(), b]); impact(b, e); if (C3F) c3Vur(c, b.blast); if (R2) r2Kivilcim(b.blast); });
  balls.push(b);
  g.combo = { n: 0, t: 0, shown: 0 }; if (VR) VR.komboBitti();
  muzzleFx(st0, b.dir); sfx('shoot'); buzz(18); hud(); rehberAtis();   // v3.21: (Adem) atista sahne/platform sallanmaz
  $('hint').style.opacity = 0;
  return true;
}
let TOPG = null, TOPM = null;
// v6.2: yildizli top malzemesi daha canli (kendi isigi + yansima) ve etrafinda yumusak bir hale
// v12.2 Gardirop (Adem: 'altin yildiz harcayacak bir sey yok'): secili araba renkleri (kaide.js malzeme rolu) ve gulle rengi. Yalniz gorunum.
let GULID = null;
function gorUygula() {
  if (!GOR || typeof SV === 'undefined' || !SV) return; const { araba, gulle } = gorSec(SV);
  if (TC.gun) TC.gun.traverse((o) => { if (o.isMesh && o.material && o.material.userData && araba.r[o.material.userData.rol]) o.material.color.set(araba.r[o.material.userData.rol]); });
  if (GULID !== gulle.id) { GULID = gulle.id; TOPG = null; }
}
// gulle modelinin renkleri koselerde (mor tonlar): her kosenin parlakligi korunur, ton secilen renge cevrilir
function gulleBoya(geo, hex) {
  const g = geo.clone(), a = g.attributes.color; if (!a) return g; const T = new THREE.Color(hex), lum = (r, gg, b) => 0.2126 * r + 0.7152 * gg + 0.0722 * b;
  let ort = 0; for (let i = 0; i < a.count; i++) ort += lum(a.getX(i), a.getY(i), a.getZ(i)); ort = Math.max(1e-4, ort / a.count);
  const lt = Math.max(0.05, lum(T.r, T.g, T.b)), c = new Float32Array(a.count * a.itemSize); c.set(a.array);
  for (let i = 0; i < a.count; i++) { const k = lum(a.getX(i), a.getY(i), a.getZ(i)) / ort, m = Math.min(k, 1 / Math.max(T.r, T.g, T.b, 0.05));
    const r = T.r * m, gg = T.g * m, b = T.b * m, ek = Math.max(0, k - m) * lt;   // acik renkte fazlasi beyaza kayar (parlama)
    c[i * a.itemSize] = Math.min(1, r + ek); c[i * a.itemSize + 1] = Math.min(1, gg + ek); c[i * a.itemSize + 2] = Math.min(1, b + ek); }
  g.setAttribute('color', new THREE.BufferAttribute(c, a.itemSize)); return g;
}
function topMat() { if (ENG3 && E3.G.top) { if (E3.G.top.pbr) E3.G.top.material.color.set(GOR && SV ? gorSec(SV).gulle.c : '#8a34f0'); return (TOPM = E3.G.top.material); } return (TOPM = MOD.top.mat); }   // v12.81 PBR gulle: renk Gardirop'tan (malzeme rengi)   // v6.4: (Adem) topun kendi rengi, ek parlama yok
function topGeo() {
  if (ENG3 && E3.G.top) return TOPG || (TOPG = (GOR && GULID && GULID !== 'g0' && !E3.G.top.pbr ? gulleBoya(E3.G.top.geometry, gorSec(SV).gulle.c) : E3.G.top.geometry.clone()).scale(BR / 1.03, BR / 1.03, BR / 1.03));   // v11.1   // v12.2 gulle rengi
  if (TOPG || !MOD.top) return TOPG;
  const g = MOD.top.geo.clone(), b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3());
  g.translate(-c.x, -c.y, -c.z); g.scale(2 * BR / z.x, 2 * BR / z.y, 2 * BR / z.z); g.computeBoundingSphere(); return (TOPG = g);
}
function impact(b, e) {
  if (KAL()) { impactK(b, e); return; }
  buzz([40, 30, 25], 0);   // v6.8: (Adem) kupe carpinca titresim
  wakeAll(); g.busy = 2.5; shake = Math.min(0.5, shake + 0.3);
  const p = new THREE.Vector3().copy(b.body.position); hitFlash(p); HIS.vurus(p, b.dir, malzOf(b.hc && b.hc.kind), 1); sfx('hit'); if (KLANKKUP && b.hc && MATSND[b.hc.kind] === 'metal') klank(1, 1150);   // v4.2: malzemenin kendi kivilcimi/kiymigi
}
// v5.3: atis guclendi. Top kupe degdigi an cevresindeki kupler (yaklasik 1.6 kup yaricap) top yonunde itilir;
// itis kupun merkezinin ustunden uygulandigi icin kup sadece kaymaz, devrilir. Agir malzeme (celik, tugla) daha az etkilenir.
const BLAST = { r: S * 1.05, hiz: 0, yukari: 0 };   // v6.14: yapay itme dalgasi kapali (sadece gercek carpisma)   // v6.7: (Adem) eski guce yakin, biraz yumusak   // v6.6: (Adem) kupler cok kolay deviriliyordu   // v6.3: test: ilk atis yapinin yarisini yikiyordu; simdi vurulan kirilir, yakindakiler sarsilir
const IMP = new CANNON.Vec3(), RP = new CANNON.Vec3();
// v6.0: dogrudan vurulan kup parcalara ayrilir (Royal Smash'teki gibi). Agir malzeme (tugla, celik), kendi kirilma/patlama
// kurali olanlar (cam, fici, bomba, recel kavanozu) parcalanmaz, sadece itilir.
// v6.1: (Adem) her sey kirilsin: celik haric hepsi topla dogrudan vurulunca parcalanir; fici/bomba patlar; yere dusen her blok kirilir.
const NOSHAT = new Set(['celik', 'fici', 'bomba', 'recel']);
const KCOL = { kola: '#c8102e', sandik: '#9a6532', hediye: '#3d7bff', yildiz: '#b878ff', altin: '#ffd23f', metal: '#6b7380', ahsap: '#9a6532', kirmizi: '#d83a2e', celik: '#8a9098', tugla: '#b5533a', fici: '#b8432c', bomba: '#3a3a3a', buz: '#bfe6ff', jole: '#ff7ab0', cam: '#cfefff', recel: '#e8203a', buz2: '#bfe6ff', buzDikey: '#bfe6ff', ahsap2: '#9a6532', alevUzun: '#7a6a62', morDikey: '#8a5cd6' };
// v6.2: model bloklarinin parca rengi, modelin kendi dokusunun ortalama rengi (Adem'in orijinal renkleri)
function avgCol(mat) {
  if (!mat || !mat.map || !mat.map.image) return null; if (mat.userData.avg) return mat.userData.avg;
  try { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(mat.map.image, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data;
    let r = 0, g2 = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; r += d[i]; g2 += d[i + 1]; b += d[i + 2]; n++; }
    const col = new THREE.Color().setRGB(r / n / 255, g2 / n / 255, b / n / 255, THREE.SRGBColorSpace); const hsl = {}; col.getHSL(hsl); col.setHSL(hsl.h, Math.min(1, hsl.s * 1.25), Math.min(0.62, hsl.l * 1.12));
    return (mat.userData.avg = '#' + col.getHexString()); } catch (e) { return null; }
}
// parca rengi icin doku ortalamasi ilk kirilista hesaplaniyordu (buyuk dokuda 100-200 ms takilma): acilista, kareleri bozmadan teker teker onceden hesapla
function avgIsit() { const ks = Object.keys(MOD).filter((k) => NEWM.has(k) && MOD[k] && MOD[k].mat); ks.forEach((k, i) => setTimeout(() => { try { avgCol(MOD[k].mat); } catch (e) {} }, 700 + i * 90)); }
function bColor(c) { const k = c.kind; if (!k) return c.col; if (k.startsWith('g_')) return GLASS[k.slice(2)][0]; return (MOD[k] && NEWM.has(k) && avgCol(MOD[k].mat)) || KCOL[k] || (SEK.TUR[k] && SEK.TUR[k].renk) || '#cccccc'; }
// parcalar blogun kendi malzemesiyle (Adem'in modellerinde gercek doku parcaciklari gorunur; cam parcalari cam)
function bMat(c) { const k = c.kind; if (k && k.startsWith('g_')) return glassMat(k.slice(2)); return null; }
function bChunk(c) { const k = c.kind; return c.sek ? c.sek.parca : k && MOD[k] && NEWM.has(k) ? MOD[k].mat : null; }
// bir blogu parcala: sayilir (knock), parcalar sacilir, tek kisa ses
function breakBlock(c, dir, n) {
  if (c.out) return; const p = new THREE.Vector3().copy(c.body.position), gl = c.kind && (c.kind.startsWith('g_') || c.kind === 'cam' || c.kind === 'buz' || c.kind === 'jole');
  const q = c.mesh.quaternion.clone(), d = dir || new THREE.Vector3(0, 0.3, -1);
  if (!c.gone) knock(c, true); else { c.out = true; world.removeBody(c.body); scene.remove(c.mesh); }
  // v6.16: Blender ile parcalanmis gercek parcalar (Adem'in modeli, kendi dokusuyla); yoksa eski efekt
  if (INCE && /^kj|^kv[ULB]|Sise/.test(c.kind || '')) { malzemeFx(c, p, d); sfx('kir', c.kind); return; }   // v10.1: sivili kavanoz: govde parcasi yok, cam havada kirilip kaybolur, sivi ince damla
  if (R2 && C3F) { r2Enkaz(p, bColor(c), d, (c.h || S) / S); sfx('kir', c.kind); if (AC && !SV.sessiz) { const r = C3F.kombo(); if (r > 1.001) { out(); const t = AC.currentTime; tone('sine', 1046.5 * r, 1568 * r, t, 0.12, 0.07); } } return; }   // v12.75: kucuk stilize kup + damla, 0.5 sn
  const real = realPieces(c, p, q, d, c.landed ? 6 : 99) || fragPieces(c, p, q, d);   // v3.21: Blender parcasi yoksa sekil kendi yuzeyinden parcalara ayrilir
  shatter(p, bColor(c), d, bMat(c), real ? Math.round((n || 14) * 0.3) : Math.round((n || 14) * 0.6), real ? null : bChunk(c)); malzemeFx(c, p, d); sfx('kir', c.kind);
  kiymik(p, bColor(c), d);   // v10.44
  if (C3F && AC && !SV.sessiz) { const r = C3F.kombo(); if (r > 1.001) { out(); const t = AC.currentTime; tone('sine', 1046.5 * r, 1568 * r, t, 0.12, 0.07); tone('triangle', 2093 * r, 2093 * r, t + 0.015, 0.08, 0.025); } }   // v12.70: 0.4 sn icinde art arda kirilma: kombo basina +0.04 perde (en cok 1.35)
}
// v12.75 (?r2=1): enkaz: bloğun renginde 9-12 kucuk yuvarlak kup + 4 parlak damla (paylasimli geometri/malzeme, havuzdan), 0.5 sn'de kuculup kaybolur
const R2KUP = roundBox(1, 1, 1, 0.18, 2), R2DAM = new THREE.SphereGeometry(0.5, 10, 8), R2M = {};
function r2Mat(col) { return R2M[col] || (R2M[col] = new THREE.MeshStandardMaterial({ color: col, roughness: 0.28, metalness: 0, envMap: SENV, envMapIntensity: 0.8 })); }
function r2Enkaz(p, col, d, boy) {
  const m = r2Mat(col), n = Math.round(Math.min(14, 9 + 3 * (boy - 1)));
  for (let i = 0; i < n; i++) piece(yeniParca(R2KUP, m), p, d, S * (0.12 + Math.random() * 0.1), 6.5, 0.5);
  for (let i = 0; i < 4; i++) piece(yeniParca(R2DAM, m), p, d, S * (0.1 + Math.random() * 0.06), 7.5, 0.5);
  const t = spr('#ffffff', false, 0.5), v = new THREE.Vector3(0, 0.8, 0); t.position.copy(p); fx(t, 0.45, (o, k, dt) => { o.position.addScaledVector(v, dt); o.scale.setScalar(S * (0.8 + k * 1.4)); o.material.opacity = 0.35 * (1 - k); });   // hafif toz
}
// v12.75 (?r2=1): top bloga degdigi an temas noktasinda 0.12 sn keskin altin-beyaz yildiz kivilcim (4 kollu, donen) + beyaz cekirdek
const R2KIV = canvasTex(128, 128, (x, w, h) => { x.translate(w / 2, h / 2); const g = x.createRadialGradient(0, 0, 0, 0, 0, 60); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,236,150,.95)'); g.addColorStop(1, 'rgba(255,190,40,0)'); x.fillStyle = g;
  for (const [a, L, W] of [[0, 62, 7], [Math.PI / 2, 62, 7], [Math.PI / 4, 38, 4], [-Math.PI / 4, 38, 4]]) { x.save(); x.rotate(a); x.beginPath(); x.moveTo(-L, 0); x.quadraticCurveTo(0, -W, L, 0); x.quadraticCurveTo(0, W, -L, 0); x.fill(); x.restore(); }
  x.beginPath(); x.arc(0, 0, 14, 0, 6.283); x.fill(); });
const R2KH = [];   // havuz: 6 sprite, kendi malzemeleri
function r2Kivilcim(p) {
  let o = R2KH.find((q) => !q.visible); if (!o) { if (R2KH.length >= 6) o = R2KH[0]; else { o = new THREE.Sprite(new THREE.SpriteMaterial({ map: R2KIV, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false })); o.renderOrder = 9; o.userData.shared = true; scene.add(o); R2KH.push(o); } }
  o.visible = true; o.position.copy(p).addScaledVector(TVV.copy(cam.position).sub(p).normalize(), S * 0.4); o.material.rotation = Math.random() * 0.8 - 0.4; const r0 = o.material.rotation;
  const f = { o, life: 0.12, max: 0.12, keep: 1, upd: (q, k) => { const e = k < 0.3 ? k / 0.3 : 1 - (k - 0.3) / 0.7; q.scale.setScalar(S * (0.5 + 1.3 * Math.min(1, k / 0.3))); q.material.opacity = Math.max(0, e); q.material.rotation = r0 + k * 0.6; }, son: (q) => { q.visible = false; } };
  FX.push(f);
}
// v12.76 (Adem 30 Kas, rakip videosu: 'butun cisimler platforma sirayla tek tek insin, toplu degil, seri'): VARSAYILAN, kapatma ?inis=0.
// Bloklar alttan uste (ayni sirada soldan saga) TEK TEK, ekranin ustunden yercekimi gibi hizlanarak duser; her biri inince kisa ezilme + tikirti.
// Iki blok arasi 0.025-0.07 sn (bolum basina toplam ~1.5 sn). Yalniz gorunus: fizik govdeleri yerinde uyur. Kart/menu acikken bekler.
const INIS = Q.get('inis') === '1' || Q.get('inis') === 'eski', INISMAX = 1.5, DUS = 0.32;   // DUS: bir blogun dusus suresi (sn); INISMAX: butun kulenin inis suresi tavani (sn)
const DROP = { t0: -1, n: 0, ses: 0, bekle: 0 };
function dropBasla() { if (!INIS || K || TEST) return; const L = cubes.filter((c) => !c.out && c.mesh); if (!L.length) return;
  L.sort((a, b) => (a.body.position.y - b.body.position.y) || (a.body.position.x - b.body.position.x) || (a.body.position.z - b.body.position.z));
  // v12.82 (Adem: 'bolum 256 ~7 sn bekletiyor'): TOPLAM sure tavani 1.5 sn (son blogun dususu + cokmesi dahil). Eski alt sinir 0.025 sn cok bloklu
  // kulede sureyi uzatiyordu (280 blok x 0.025 = 7 sn); artik ara blok sayisina gore kuculur, kucuk kulede eskisi gibi en fazla 0.07 sn. Eski: ?inis=eski
  const N = L.length, ara = Q.get('inis') === 'eski' ? Math.max(0.025, Math.min(0.07, 1.4 / N)) : Math.min(0.07, (INISMAX - DUS - 0.12) / Math.max(1, N - 1)); L.forEach((c, i) => { c.dd = i * ara; c.dk = 0; c.dn = i; });
  DROP.t0 = performance.now() / 1000; DROP.bekle = 1; DROP.n = N; DROP.ses = 0; DROP.H = Math.max(9, (TOPY || 6) * 1.6 + 8); }

function dropUygula() {
  if (DROP.t0 < 0) return; const H = DROP.H;
  if (DROP.bekle) {   // yukleme karti, yeni blok/engel karti, hikaye ya da ana sayfa acikken bloklar ekran disinda bekler
    const ort = $('ykart') || $('ysn') || $('hkart') || $('modal').classList.contains('on') || (M && M.durdur());
    if (ort && performance.now() / 1000 - DROP.t0 < 120) { for (const c of cubes) if (c.dd != null && !c.out && !c.gone) c.mesh.position.y += H; return; }
    DROP.bekle = 0; DROP.t0 = performance.now() / 1000;
  }
  const t = performance.now() / 1000 - DROP.t0; let bitti = true;
  for (const c of cubes) {
    if (c.dd == null || c.out || c.gone) continue; const k = (t - c.dd) / DUS;
    if (k < 0) { c.mesh.position.y += H; bitti = false; continue; }   // sirasi gelmedi: yukarida (ekran disi)
    if (k < 1) { c.mesh.position.y += H * (1 - k * k); bitti = false; continue; }   // yercekimi gibi hizlanarak duser
    if (!c.dk) { c.dk = 1; if (AC && !SV.sessiz && performance.now() - DROP.ses > 22) { DROP.ses = performance.now(); out(); const tt = AC.currentTime, f = 620 + 380 * c.dn / Math.max(1, DROP.n - 1); tone('sine', f, f * 0.55, tt, 0.045, 0.04); } }   // tikirti (sira ilerledikce hafif tizlesir)
    const e = (t - c.dd - DUS) / 0.12; if (e < 1) { bitti = false; const q = Math.sin(Math.PI * e) * 0.07; c.mesh.position.y -= q * 0.6; }   // inince kisa cokme
  }
  if (bitti) { DROP.t0 = -1; for (const c of cubes) c.dd = null; }
}
// ---------------- v3.21: (Adem) gercekci kirilma ----------------
// Kodla cizilen sekiller ve parcali dosyasi olmayan modeller: seklin kendi geometrisi rastgele 6-9 bolgeye (Voronoi) ayrilir, her parca
// seklin gercek rengi/dokusuyla kopar, kendi agirlik merkezi etrafinda takla atar, yere/platforma carpip seker ya da kuma saplanir/suya batar.
// Her sekil turu icin 3 farkli kirilis deseni bir kez hesaplanir (onbellek).
const FRAG = new Map(), FRAGM = new Map();
function fragYap(geo, n, tohum) {
  const src = geo.index ? geo.toNonIndexed() : geo, pa = src.attributes.position, tri = Math.floor(pa.count / 3); if (!tri) return null;
  src.computeBoundingBox(); const bb = src.boundingBox, sz = bb.getSize(new THREE.Vector3()), mn = bb.min, r = mul32(tohum);
  const seeds = []; for (let i = 0; i < n; i++) seeds.push(new THREE.Vector3(mn.x + sz.x * (0.12 + 0.76 * r()), mn.y + sz.y * (0.12 + 0.76 * r()), mn.z + sz.z * (0.12 + 0.76 * r())));
  const mi = new Int16Array(tri); for (const gr of src.groups || []) for (let t = Math.floor(gr.start / 3); t < Math.min(tri, Math.floor((gr.start + gr.count) / 3)); t++) mi[t] = gr.materialIndex || 0;
  const bol = seeds.map(() => []), cc = new THREE.Vector3();
  for (let t = 0; t < tri; t++) {
    cc.set(0, 0, 0); for (let k = 0; k < 3; k++) cc.x += pa.getX(t * 3 + k), cc.y += pa.getY(t * 3 + k), cc.z += pa.getZ(t * 3 + k); cc.multiplyScalar(1 / 3);
    let b = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = seeds[i].distanceToSquared(cc); if (d < bd) { bd = d; b = i; } } bol[b].push(t);
  }
  const adlar = Object.keys(src.attributes).filter((a) => !/^skin|^_/.test(a)), out = [];
  // v6.0 (Adem 17 Kas: "kati cisimlerin ici niye bos"): parca yalniz dis kabuktan bir yamaydi; doner donmez ici bos kutu gibi gorunuyordu.
  // Her parcanin acik kenarlari (parcada tek kez kullanilan kenarlar) parcanin icindeki bir tepe noktasina baglanir: parca kapali, dolu bir yonga olur.
  // Bu kesit yuzleri ayri bir malzeme grubunda (KESIT: bloktan acik tonda, mat) cizilir. kesitK: kesit malzemesinin dizideki yeri.
  const orta = bb.getCenter(new THREE.Vector3()), kesitK = mi.reduce((a, b) => Math.max(a, b), 0) + 1, anah = (i) => Math.round(pa.getX(i) * 1e4) + ',' + Math.round(pa.getY(i) * 1e4) + ',' + Math.round(pa.getZ(i) * 1e4);
  const KA = new THREE.Vector3(), KB = new THREE.Vector3(), KN = new THREE.Vector3(), KT = new THREE.Vector3();
  for (const L of bol) {
    if (L.length < 2) continue; L.sort((a, b) => mi[a] - mi[b]);
    // acik kenarlar: ayni iki konumu birlestiren kenar parcada bir kez geciyorsa (yon dis yuzun sirasina gore)
    const say = new Map(), kenar = [], tepe = new THREE.Vector3();
    for (const t of L) for (let k = 0; k < 3; k++) { const a = t * 3 + k, b = t * 3 + (k + 1) % 3, ka = anah(a), kb = anah(b), u = ka < kb ? ka + '|' + kb : kb + '|' + ka; say.set(u, (say.get(u) || 0) + 1); kenar.push([a, b, u]); tepe.x += pa.getX(a); tepe.y += pa.getY(a); tepe.z += pa.getZ(a); }
    tepe.multiplyScalar(1 / (L.length * 3)).lerp(orta, 0.78);   // yamanin ortasindan blogun merkezine dogru: yonganin ic ucu
    const acik = kenar.filter((e) => say.get(e[2]) === 1), nk = acik.length;
    const g = new THREE.BufferGeometry(), nv = L.length * 3 + nk * 3;
    for (const a of adlar) {
      const A = src.attributes[a], is = A.itemSize, arr = new Float32Array(nv * is), get = ['getX', 'getY', 'getZ', 'getW'];
      let o = 0; for (const t of L) for (let k = 0; k < 3; k++) { const vi = t * 3 + k; for (let c = 0; c < is; c++) arr[o++] = A[get[c]](vi); }
      if (a === 'position' || a === 'normal') for (const [ea, eb] of acik) {   // kesit ucgeni (b, a, tepe): dis yuzle ayni yone bakar
        KA.fromBufferAttribute(pa, ea); KB.fromBufferAttribute(pa, eb);
        if (a === 'position') { for (const P of [KB, KA, tepe]) { arr[o++] = P.x; arr[o++] = P.y; arr[o++] = P.z; } }
        else { KN.subVectors(KA, KB).cross(KT.subVectors(tepe, KB)).normalize(); for (let k = 0; k < 3; k++) { arr[o++] = KN.x; arr[o++] = KN.y; arr[o++] = KN.z; } }
      } else if (a === 'color') for (let i = o; i < arr.length; i++) arr[i] = 1;   // kesit malzemesi kose rengi kullanmaz; yine de beyaz
      g.setAttribute(a, new THREE.BufferAttribute(arr, is));
    }
    let gs = 0; for (let i = 1; i <= L.length; i++) if (i === L.length || mi[L[i]] !== mi[L[gs]]) { g.addGroup(gs * 3, (i - gs) * 3, mi[L[gs]]); gs = i; }
    if (nk) g.addGroup(L.length * 3, nk * 3, kesitK);
    g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z); g.computeBoundingSphere();
    out.push({ geo: g, c, hs: g.boundingSphere.radius, k: kesitK });
  }
  if (src !== geo) src.dispose();
  return out;
}
function fragMat(m) {   // parcalarin ici de gorunsun: malzemenin iki yuzlu kopyasi
  if (Array.isArray(m)) return m.map(fragMat);
  if (!m) return m; let k = FRAGM.get(m); if (!k) { k = m.clone(); k.side = THREE.DoubleSide; FRAGM.set(m, k); } return k;
}
// v6.0: dolu yonga malzemesi: blogun kendi malzemeleri (ilk K) + K. sirada kesit (blogun renginden acik, mat, keskin yuzlu: taze kirilmis ic)
const KESITM = new Map(), KESITD = new Map();
function kesitMat(m, K, renk) {
  const anah = (Array.isArray(m) ? m.map((x) => x.uuid).join() : m.uuid) + '|' + K + '|' + renk; let d = KESITD.get(anah); if (d) return d;
  let km = KESITM.get(renk);
  if (!km) { const r = new THREE.Color(renk), ic = r.clone().lerp(new THREE.Color('#ffffff'), 0.2); km = new THREE.MeshStandardMaterial({ color: ic, roughness: 0.62, metalness: 0, flatShading: true, envMap: ENV, envMapIntensity: 0.3, emissive: r, emissiveIntensity: 0.3 }); KESITM.set(renk, km); }
  const L = Array.isArray(m) ? m : [m]; d = []; for (let i = 0; i < K; i++) d.push(fragMat(L[i] || L[0])); d.push(km);
  KESITD.set(anah, d); return d;
}
function fragAl(c, v0) {
  const geo = c.mesh && c.mesh.isMesh && c.mesh.geometry; if (!geo || !geo.attributes.position) return null;
  let L = FRAG.get(geo.uuid); if (L === undefined) { L = []; FRAG.set(geo.uuid, L); }
  const v = v0 == null ? Math.floor(Math.random() * 3) : v0;
  if (!L[v]) { const h = (c.h || S) / S; try { L[v] = fragYap(geo, h > 1.4 ? 9 : 7, (geo.id * 131 + v * 977) | 0) || []; } catch (e) { L[v] = []; } }
  return L[v].length ? L[v] : null;
}
// bolum kurulunca parca desenleri, kareleri bozmadan teker teker onceden hesaplanir (ilk kirilista takilma olmasin)
if (Q.has('olc')) window.__kirik = { fragAl: (c, v) => fragAl(c, v), kesitMat, bColor, fragMat };   // v6.0: yalniz ?olc: kirik parcalari incelemek icin
function fragIsit() {
  const gs = new Map(); for (const c of cubes) { const f = c.kind && MFILE[c.kind]; if (c.mesh && c.mesh.isMesh && !(f && PAR[f]) && !gs.has(c.mesh.geometry.uuid)) gs.set(c.mesh.geometry.uuid, c); }
  let i = 0; for (const c of gs.values()) for (let v = 0; v < 3; v++) setTimeout(() => { try { fragAl(c, v); } catch (e) {} }, 500 + 45 * i++);
}
function fragPieces(c, p, q, dir) {
  if (PARN > 170 || !c.mesh || !c.mesh.isMesh) return false;
  const L = fragAl(c); if (!L) return false;
  const sc = c.mesh.scale, dd = dir.clone(); dd.y = Math.max(-0.1, Math.min(0.35, dd.y)); dd.normalize();
  const mat = kesitMat(c.mesh.material, L[0].k || 1, bColor(c));
  for (const it of L) {
    const m = yeniParca(it.geo, mat); m.castShadow = true; m.receiveShadow = true; m.scale.copy(sc); m.userData.shared = true;
    const off = it.c.clone().multiply(sc).applyQuaternion(q), grp = m; grp.position.copy(p).add(off); grp.quaternion.copy(q); scene.add(grp); PARN++;
    const ol = off.length() || 1, v = off.clone().multiplyScalar((1.2 + Math.random() * 2.2) / ol).addScaledVector(dd, 1.8 + Math.random() * 2.6);
    v.y += 1.2 + Math.random() * 2.4; darHiz(v);
    const w = rndV(9), hs = Math.min(it.hs * Math.max(sc.x, sc.y, sc.z), S * 0.45) * 0.6, life = (c.landed ? HIS.kalis(malzOf(c.kind)) : PAT ? 3.2 : 2.2) + Math.random() * 0.7, st = {};   // v4.2: yere dusenin parcalari yerde birkac saniye kalir
    if (DUSUS) { fx(grp, 2.8 + Math.random() * 0.5, (o, kk, dt) => { yereDus(o, v, w, hs, st, dt); const f = kk < 0.8 ? 1 : Math.max(0.001, (1 - kk) / 0.2); o.scale.copy(sc).multiplyScalar(f); if (C3F) C3F.opak(o, f); }, () => { PARN--; if (C3F) C3F.ver(grp); }); continue; }
    if (C3F) { C3F.zSinir(v, grp.position); fx(grp, C3F.omur(), (o, kk, dt) => { v.y -= 24 * dt; o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.rotation.z += w.z * dt; const f = C3F.sol(kk); o.scale.copy(sc).multiplyScalar(Math.max(0.001, f)); C3F.opak(o, f); }, (o) => { PARN--; C3F.ver(o); }); continue; }
    fx(grp, life, (o, kk, dt) => {
      if (st.in) softPiece(o, v, w, st, hs, dt);
      else { v.y -= 24 * dt; o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.rotation.z += w.z * dt; }
      if (!st.in && softPiece(o, v, w, st, hs, dt)) { /* kuma/kara saplandi ya da suya dustu */ }
      else if (!st.in) kiyZemin(o, v, w, hs, st, dt, 0.25, 0.5);
      const f = kk > 0.8 ? Math.max(0.001, (1 - kk) / 0.2) : 1; o.scale.copy(sc).multiplyScalar(f);
      if (kk >= 0.999 && !o.userData.cnt) { o.userData.cnt = 1; PARN--; }
    });
  }
  return true;
}
// ---------------- v6.16: Blender parcalari ----------------
// model/parcali/<dosya>_parcali.glb: her parca ayri dugum (p00, p01...), merkezi kendi ortasinda, konumu modelin icindeki yeri.
// Blok kirilinca parcalar blogun durdugu aci ve olcekle yerine konur, sonra disari ve top yonune sacilir.
const PARFILE = new Set(['kup', 'kup_metal', 'kup_ahsap', 'kup_kirmizi', 'kup_tas', 'kup_altin', 'kup_ahsap_metal', 'varil', 'buz_silindir', 'piramit_tas', 'bal_kabagi',
  'buz_kup_2', 'buz_dikey_kup', 'alev_tas_uzun_kup', 'mor_dikey_kup']);   // sandik.glb ve ahsap_kup_2.glb ic ice yuzeyli, duzgun kesilmedi: eski efekt
const PAR = {};
let PARN = 0;   // sahnedeki gercek parca sayisi (telefon yorulmasin)
function loadPieces(keys) {   // v4.7: yalniz verilen model anahtarlarinin parcalari (bos ise hepsi)
  const fs = keys ? new Set(keys.map((k) => MFILE[k]).filter((f) => PARFILE.has(f))) : PARFILE;
  for (const f of fs) {
    if (PAR[f] !== undefined) continue; PAR[f] = null;
    new GLTFLoader().load('model/parcali/' + f + '_parcali.glb?v=' + (f === 'kup_metal' ? 2 : 1), (gl) => {
      const L = [];
      for (const ch of gl.scene.children) {
        const nd = ch.clone(); const c = ch.position.clone(); nd.position.set(0, 0, 0);
        let hs = 0; nd.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.geometry.computeBoundingSphere(); hs = Math.max(hs, o.geometry.boundingSphere.radius);
          if (o.material && o.material.name !== 'ic_yuzey' && !o.material.envMap) { o.material.envMap = NENV; o.material.envMapIntensity = 1; } });
        L.push({ nd, c, hs });
      }
      PAR[f] = L;
      if (KAL()) isitmaParca(L);
    }, undefined, () => {});
  }
}
function realPieces(c, p, q, dir, max) {
  const k = c.kind, f = k && MFILE[k], L = f && PAR[f], M = k && MOD[k];
  if (!L || !M || !M.fc || PARN > 180) return false;
  const fs = KEEP[k] && M.fsK ? M.fsK : M.fsC; if (!fs) return false;
  const list = L.length > max ? L.slice().sort(() => Math.random() - 0.5).slice(0, max) : L;
  const sm = (fs.x + fs.y + fs.z) / 3;
  for (const it of list) {
    const grp = new THREE.Group(), nd = C3F ? C3F.grupAl(it) : it.nd.clone(); nd.scale.copy(fs); grp.add(nd);
    const off = it.c.clone().sub(M.fc).multiply(fs).applyQuaternion(q);
    grp.position.copy(p).add(off); grp.quaternion.copy(q); grp.userData.shared = true; scene.add(grp); PARN++;
    const ol = off.length() || 1, v = off.clone().multiplyScalar((3.5 + Math.random() * 3) / ol).addScaledVector(dir, 2.5 + Math.random() * 3);
    v.y += 3 + Math.random() * 3.5; darHiz(v);
    const w = rndV(11), hs = Math.min(it.hs * sm, S * 0.45) * 0.55, life = 2.1 + Math.random() * 0.6;
    if (DUSUS) { const sd = {}; fx(grp, 2.8 + Math.random() * 0.5, (o, kk, dt) => { yereDus(o, v, w, hs, sd, dt); const f = kk < 0.8 ? 1 : Math.max(0.001, (1 - kk) / 0.2); nd.scale.copy(fs).multiplyScalar(f); if (C3F) C3F.opak(nd, f); }, () => { PARN--; if (C3F) C3F.grupVer(nd); }); continue; }
    if (C3F) { C3F.zSinir(v, grp.position); fx(grp, C3F.omur(), (o, kk, dt) => { v.y -= 26 * dt; o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.rotation.z += w.z * dt; const f = C3F.sol(kk); nd.scale.copy(fs).multiplyScalar(Math.max(0.001, f)); C3F.opak(nd, f); }, () => { PARN--; C3F.grupVer(nd); }); continue; }
    const st = {};
    fx(grp, life, (o, kk, dt) => {
      if (st.in) softPiece(o, v, w, st, hs, dt);
      else { v.y -= 26 * dt; o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.rotation.z += w.z * dt; }
      if (!st.in && softPiece(o, v, w, st, hs, dt)) { /* kuma/kara saplandi ya da suya dustu */ }
      else if (!st.in) kiyZemin(o, v, w, hs, st, dt, 0.28, 0.55);
      const sc = kk > 0.78 ? Math.max(0.001, (1 - kk) / 0.22) : 1; nd.scale.copy(fs).multiplyScalar(sc);
      if (kk >= 0.999 && !o.userData.cnt) { o.userData.cnt = 1; PARN--; }
    });
  }
  return true;
}
const KIRILGAN = new Set(['ahsap', 'sandik', 'kirmizi', 'hediye', 'buz', 'cam', 'kabak', 'jole', 'buz2', 'ahsap2', 'buzDikey', 'morDikey']);
function blast(b) {
  const c0 = b.hc;
  if (c0 && !c0.gone && !c0.out) {
    // v6.14: (Adem) kupler atistan kirilana kadar fizik kuralina uysun: vurulan kup aninda parcalanmaz, top onu gercekten iter;
    // sadece yere dusunce kirilir. Fici/bomba vurulunca patlar.
    // v6.15: (Adem) vurulunca mantiga uygun olan kirilir: tahta sandik, kirmizi tahta kasa, buz, cam, kabak, jole, hediye kutusu.
    // Metal, celik, tas, tugla, altin ve tas piramit kirilmaz, sadece itilir (yere dusunce kirilir).
    if (KIND[c0.kind] && KIND[c0.kind].boom && c0.fuse == null) { c0.fuse = 0; FUSE.push(c0); }
    else if (SAGBUZ && !c0.tkir && MATSND[c0.kind] === 'buz' && (!c0.catlak || c0.catlakA === g.shots)) { if (!c0.catlak) { c0.catlak = 1; c0.catlakA = g.shots; buzCatla(c0); } }   // v10.0: buz ilk vurusta catlar, kirilmaz
    else if (FIZ2 && !c0.tkir && OYUNCAK(c0.kind) && !c0.vur) { c0.vur = 1; sfx('kir', c0.kind); const pv = new THREE.Vector3().copy(c0.body.position); HIS.vurus(pv, b.dir, malzOf(c0.kind), 0.5); kiymik(pv, bColor(c0), b.dir); catlakIz(c0, b.blast); }   // v12.1 (Adem: 'kirilma biraz zor olmali, fizik devreye girsin'): oyuncak kup/cubuk ilk vurusta itilir, ikinci vurusta kirilir
    else if (KIRILGAN.has(c0.kind) || c0.tkir) breakBlock(c0, b.dir, 14);   // v13.2 tkir: resim bolumunun agir tasi (pilot.js)
    else sfx(c0.kind === 'celik' || c0.kind === 'metal' || c0.kind === 'altin' ? 'metal' : 'kir', c0.kind);
    if (!KAL()) buzz(28);
    if (c0.kind === 'kola') kolaFis(c0);
  }
  const p = b.blast, d = b.dir.clone(); d.y = Math.max(-0.2, Math.min(0.25, d.y)); d.normalize();
  for (const c of cubes) {
    if (c.gone || c.out) continue;
    const q = c.body.position, dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, dist = Math.hypot(dx, dy, dz);
    if (dist > BLAST.r) continue;
    const k = 1 - dist / BLAST.r, m = c.body.mass, sp = BLAST.hiz * (0.35 + 0.65 * k) / Math.max(1, m * 0.55);
    // top yonu + biraz merkezden disari + hafif yukari
    const rx = dist > 0.01 ? dx / dist : 0, rz = dist > 0.01 ? dz / dist : 0;
    IMP.set((d.x * 0.8 + rx * 0.3) * sp * m, (d.y * 0.5 + 0.12) * sp * m + BLAST.yukari * k * m, (d.z * 0.8 + rz * 0.3) * sp * m);
    RP.set(0, S * 0.27, 0);   // merkezin ustu: devirme torku
    c.body.wakeUp(); c.body.applyImpulse(IMP, RP);
  }
}
// Blok Smash 2. asama: (Adem: bir atis cok kup deviriyordu) top ilk kupe carpinca hizinin cogunu kaybeder, yapinin icinden surup gitmez
const TOPKAYIP = Q.get('fiz') === 'eski' ? 0.45 : 0.32;   // v12.1: top ilk carpismada daha cok yavaslar (yapinin icinden surup arkadakileri de kirmasin)
// v1.3: (Adem: alttaki kupu vurunca ustteki ziplıyor, bolumler pat pat geciyor) top cok hizli (95) oldugu icin carptigi kup ve
// komsulari 40-50 birim/sn hizla firliyordu. Her fizik adimindan sonra: carpisma noktasinin 3 birim cevresindeki kuplerin hizi sinirlanir,
// top hafifler; patlama disinda hicbir kup yukari firlamaz.
const YUM = [], VMAX = AGIR ? 7 : 13, VUP = AGIR ? 0.7 : 1.6, VUPG = 3.5, WMAX = AGIR ? 2.8 : 4; let BOOMT = -9;
world.addEventListener('postStep', () => {
  if (K || !g) return;
  const patlama = g.t - BOOMT < 0.9;
  while (YUM.length) { const [p, b] = YUM.pop();
    if (b && !b.hafif) { b.hafif = 1; b.body.velocity.scale(GUC ? (AGIR ? 0.3 : 0.6) : FIZ2 && b.hc && /^ks(Tas|Kemer|Yildiz|Sutun|MorSutun)|^oyA$/.test(b.hc.kind || '') ? 0.45 : TOPKAYIP, b.body.velocity); b.body.mass = GUC ? 2.8 : 2; b.body.updateMassProperties(); }
    if (patlama) continue;
    for (const c of cubes) { if (c.out) continue; const q = c.body.position; if ((q.x - p.x) ** 2 + (q.y - p.y) ** 2 + (q.z - p.z) ** 2 > 9) continue;
      const v = c.body.velocity; if (v.y > VUP) v.y = VUP; const h = Math.hypot(v.x, v.z); if (h > VMAX) { v.x *= VMAX / h; v.z *= VMAX / h; }
      const w = c.body.angularVelocity, wl = w.length(); if (wl > WMAX) w.scale(WMAX / wl, w); } }
  if (!patlama) for (const c of cubes) { if (c.out || c.gone) continue; const v = c.body.velocity; if (v.y > VUPG) v.y = VUPG; }
});
const AZIZ = Q.get('iz') !== 'eski';
function updateBalls(dt) {
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i]; b.t += dt; if (b.blast) { blast(b); b.blast = null; } if (b.slow) { b.slow = false; } if (b.yavas) { b.yavas = 0; b.body.velocity.scale(0.3, b.body.velocity); }   // ilk carpista enerjisini kaybeder, yapinin icinden gecip gitmez
    // v6.6: (hata) bu satir v6.3'ten beri yorumun icindeydi: top fizikte ucuyor ama gorunusu namlu onunde sabit kaliyordu
    if (b.hit) b.halo.material.opacity = Math.max(0, b.halo.material.opacity - dt * 2); b.mesh.position.copy(b.body.position); b.mesh.quaternion.copy(b.body.quaternion);
    // iz: arkasinda kuculen parlak toplar
    // v6.0: beyaz parlak iz - top hizliyken arkasinda ince bir isik cizgisi (araya ara noktalar eklenir ki kopuk gorunmesin)
    if (b.t < 1.2 && !(AZIZ && b.hit)) { const pos = b.mesh.position, lp = b.lp || pos.clone(), n = Math.min(AZIZ ? 2 : 6, Math.ceil(lp.distanceTo(pos) / (AZIZ ? 0.9 : 0.25)));   // v10.0 (Adem: 'topta cok efekt var, top belli olsun'): seyrek ve ince iz, carpinca iz biter. ?iz=eski
      for (let j = 1; j <= n; j++) { const vr = VRA(), sp = vr ? spr(j % 2 ? '#ffb347' : '#fff1c4', true, 0.6) : spr('#e8e4dc', false, 0.35); sp.position.lerpVectors(lp, pos, j / n); sp.scale.setScalar(BR * (AZIZ ? 0.7 : 1.3)); if (AZIZ) sp.material.opacity = 0.2; b.trail.push({ m: sp, life: AZIZ ? 0.12 : vr ? 0.26 : 0.2, vr, az: AZIZ }); }   // v7.0: ates izi
      b.lp = pos.clone(); }
    for (let j = b.trail.length - 1; j >= 0; j--) { const p = b.trail[j]; p.life -= dt; const k = Math.max(0, p.life / (p.az ? 0.12 : p.vr ? 0.26 : 0.2)); p.m.scale.setScalar(p.az ? BR * 0.7 * k : p.vr ? BR * (0.5 + 1.1 * k) : BR * 1.3 * (1.6 - 0.6 * k)); p.m.material.opacity = (p.az ? (p.vr ? 0.3 : 0.2) : p.vr ? 0.6 : 0.35) * k; if (p.life <= 0) { sprBirak(p.m); b.trail.splice(j, 1); } }
    if (!b.pc && b.body.position.y > BR + 0.05) { b.pc = 1; b.body.collisionFilterMask = -1; }   // v6.12: (hata) top platformun icinden dusuyordu: platform hizasini asinca platforma carpar
    if (!b.sunk && b.body.position.y < GY + BR * 1.1) { b.sunk = 1; const bx = b.body.position.x, bz = b.body.position.z; b.zn = zoneAt(bx, bz); if (b.zn === 'bos') { b.vy = b.body.velocity.y; } else if (b.zn === 'su') { splash(bx, bz, 0.9, true); if (K) sfx('su', 0); else sfx('yer', 'su'); } else if (b.zn === 'cim') { groundFx(bx, bz, 0.6); sfx('yer', 'kum'); } else { softBurst(b.zn, bx, bz, 0.6, b.body.velocity); sfx('yer', b.zn); } world.removeBody(b.body); }   // v6.17
    if (b.sunk && b.zn === 'bos') { b.sunk += dt * 0.5; b.vy -= 24 * dt; b.mesh.position.y += b.vy * dt; }
    else if (b.sunk) { b.sunk += dt; b.mesh.position.y = GY + BR - Math.min(1, b.sunk / (b.zn === 'su' ? 0.9 : 0.5)) * BR * (b.zn === 'kum' ? 1.1 : b.zn === 'kar' ? 1.5 : 2.4); }
    else if (b.t > 1.2 && b.body.velocity.length() < 1.2) b.rest = (b.rest || 0) + dt;
    if (b.rest > 0.6) b.mesh.scale.setScalar(TOPOLC * Math.max(0.001, 1 - (b.rest - 0.6) / 0.4));
    if (b.body.position.y < -16 || b.t > 7 || b.sunk > 0.6 || b.rest > 1) { for (const p of b.trail) sprBirak(p.m); world.removeBody(b.body); scene.remove(b.mesh); b.halo.material.dispose(); if (b.mesh.material !== TOPM) b.mesh.material.dispose(); balls.splice(i, 1); }
  }
}

// ---------------- v6.0 efektler: namlu parlamasi, duman, vurus parlamasi, kup parcalari, toz, konfeti ----------------
const SOFT = canvasTex(64, 64, (x, w, h) => { const gg = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(0.35, 'rgba(255,255,255,.75)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, h); });
const FX = [];
// v4.0 Faz 1A: parcaciklar havuzdan (tek cizim cagrisi); havuz doluysa ya da ?fx=0 ise eski Sprite yolu
const PRC = Q.get('fx') === '0' ? null : parcacikKur(scene, SOFT, { normal: 1500 });   // v11.11: havuz 700'de doluyor, kalan tozlar tek tek Sprite oluyordu (700+ cizim cagrisi); artik dolunca fazlasi cizilmez
// v11.11: kavanoz boyasi, TNT ates topu, namlu alevi (fx/patlama.js). v11.14 Adem onayi: varsayilan, eski ?efk=0
const PAT = Q.get('efk') !== '0' && !K ? patlamaKur({ THREE, scene, S, floorAt: (x, z) => floorAt(x, z), canvasTex }) : null, PATV = new THREE.Vector3();
const patOn = (p, d) => PATV.copy(p).addScaledVector(TVV.copy(cam.position).sub(p).normalize(), d == null ? S * 0.6 : d).clone();   // kameraya dogru biraz one: komsu bloklarin icinde kalmasin
function spr(col, add, op) { const v = PRC && PRC.al(col, add, op); if (v) return v; if (PRC) return PRC.bos(add); const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color: col, transparent: true, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false })); scene.add(m); return m; }
if (Q.has('olc')) window.__sahne = scene; if (Q.has('olc')) window.__olc = () => ({ ucgen: ren.info.render.triangles, doku: ren.info.memory.textures, dpr: ren.getPixelRatio(), cagri: ren.info.render.calls, parca: PRC ? PRC.say() : -1, fx: FX.length, program: ren.info.programs.length, geo: ren.info.memory.geometries });   // v4.0: olcum (yalniz ?olc)
if (Q.has('olc')) window.__fxDene = () => { const p = new THREE.Vector3(0, 3, 2); burst(p, '#ff3030', 30, 2); const a = spr('#ffd040', true, 1); a.position.set(0, 6, 2); a.scale.setScalar(3); fx(a, 5, () => {}); splash(-3, 3, 1.4, true); };
const HIS = hisKur({ THREE, spr: (c, a, o) => spr(c, a, o), fx: (o, l, u) => fx(o, l, u) });
const VR = Q.get('vurus') === '0' ? null : vurusKur({ THREE, scene, fx: (o, l, u) => fx(o, l, u), sesAl: () => (AC && !SV.sessiz ? { AC, out } : null) });   // v7.0
if (VR) document.body.classList.add('vurus');
const VRA = () => VR && !K;   // korsan modunda kapali
let SLOW = 0, ZOOM = 0;   // v7.0: son blok agir cekimi (gercek saniye) ve yakinlasma
function sprBirak(o) { if (o.isPar) PRC.birak(o); else { scene.remove(o); if (o.material) o.material.dispose(); } }
function fx(o, life, upd, son) { FX.push({ o, life, max: life, upd, son }); }
// v12.70 (?cila3=1): kirik parcalar havuzdan (cila3.js); anahtar kapaliyken her parca yeni Mesh (eski hal)
const C3F = C3 ? cila3Kur({ THREE, scene, cam, S }) : null;
// v12.75 deneme ?r2=1 (Adem: Smash Kingdom / Royal Match sunum kalitesi): temas kivilcimi, kucuk kup/damla enkaz (0.5 sn), bolum acilisinda dalga halinde inis.
// Isik, ton esleme, yansima, golge, namlu alevi ve donen platform zaten vardi; buz fresnel'i blok8.js'te ayni anahtarla.
const R2 = Q.get('r2') === '1';
// v12.98 (Adem: 'kirilma efekti kupun disina tasiyor'): parcalar yatayda %30, dikeyde %50 hizla sacilir, toz kucuk. Eski: ?yayil=eski
const DAR = Q.get('yayil') !== 'eski';
// v13.7 (Adem 7 Ara: 'kirilan parcaciklar hareket etmemeli, oldugu yere dusecek sonra yok olacak'): parca yana neredeyse hic sacilmaz, kucuk bir
// sicramayla oldugu yerin altina duser; yere / platforma degince durur (kaymaz, sekmez, platformdan one kaymaz), sonra soner. Eski: ?yerinde=0
const YERINDE = Q.get('yerinde') !== '0';
const darHiz = (v) => { if (YERINDE) { v.x *= 0.1; v.z = Math.max(v.z * 0.1, 0.9); v.y = Math.min(v.y * 0.3, 1.6); } else if (DAR) { v.x *= 0.3; v.z *= 0.3; v.y *= 0.5; } return v; };
// v13.0 (Adem: 'kirilan cisimler yere topraga dussun, platform uzerinde hemen yok olmasin'): parca platforma degerse one kayip kenardan zemine duser,
// zeminde kalir, sonra kaybolur. Eski: ?dusus=eski
const DUSUS = Q.get('dusus') !== 'eski';
function yereDus(o, v, w, hs, st, dt) {
  if (st.in) { softPiece(o, v, w, st, hs, dt); return; }
  if (st.yer) { const f0 = floorAt(o.position.x, o.position.z) + hs; if (o.position.y > f0 + 0.02) { st.yer = 0; v.set(0, 0, 0); } else { o.position.y = f0; return; } }   // v13.7: yerde duruyor (platform inerse birlikte iner)
  v.y -= 24 * dt; o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.rotation.z += w.z * dt;
  if (softPiece(o, v, w, st, hs, dt)) return;
  const fl = floorAt(o.position.x, o.position.z);
  if (o.position.y < fl + hs && o.position.y > fl - 1.2 && YERINDE) { o.position.y = fl + hs; v.set(0, 0, 0); w.set(0, 0, 0); st.yer = 1; return; }
  if (o.position.y < fl + hs && o.position.y > fl - 1.2) { o.position.y = fl + hs; v.y = v.y < -3 ? -v.y * 0.25 : 0;
    if (fl > GY + 0.3) v.z = Math.max(v.z, 2.4); else { v.x *= 0.6; v.z *= 0.6; w.multiplyScalar(0.6); } }
}
const yeniParca = (geo, mat) => (C3F ? C3F.al(geo, mat) : new THREE.Mesh(geo, mat));
function c3Boy(c) { const t = (c && SEK.TUR[c.kind]) || {}; return [S * (t.w || 1), S * (t.h || 1), S * (t.d || 1)]; }
const c3Agir = (k) => !!k && (/^ks(Tas|Sutun|MorSutun|Kemer)/.test(k) || MATSND[k] === 'tas' || MATSND[k] === 'metal');
// v12.70: topun vurdugu blok: parlama + olcek darbesi; agir tas/metal blokta asamali catlak (yalniz gorunus, kirilma kurali ayni)
function c3Vur(c, p) { if (!c || c.out) return; C3F.vurus(c, c3Boy(c)); if (c3Agir(c.kind) && !OYUNCAK(c.kind)) C3F.catlak(c, p, catlakIz); }
// v10.44 (Adem 21 Kas): el ipucu ilk atista yumusakca kaybolur (oynak.css gecis); yeni bolumde ya da 4 sn hic dokunulmazsa geri gelir
let SONDOK = performance.now();
addEventListener('pointerdown', () => { SONDOK = performance.now(); try { const h = $('hint'); if (h && g && g.state === 'play' && h.style.opacity === '1' && g.shots < g.max) h.style.opacity = 0; } catch (e) {} }, true);
// v12.82 (Adem: 'el 5. bolumden sonra yalniz 6 sn atis yapilmazsa ciksin'): sayac yalniz oyuncu gercekten oynayabilirken isler (bloklar inmis, kart / menu / yukleme
// karti kapali); onceden yukleme suresi sayaca eklendigi icin el bolum basinda 2-3 sn'de cikiyordu.
const elBekle = () => DROP.t0 >= 0 || $('ykart') || $('ysn') || $('hkart') || $('modal').classList.contains('on') || (M && M.durdur());
if (Q.has('olc')) window.__el = () => ({ bekle: !!elBekle(), sondok: SONDOK });   // test: el ipucu sayaci
setInterval(() => { try { const h = $('hint'); if (!h || !g || g.state !== 'play' || h.style.opacity === '1') return; if (elBekle()) { SONDOK = performance.now(); return; } if (performance.now() - SONDOK > (C3 ? 6000 : 4000) && g.shots > 0) h.style.opacity = 1; } catch (e) {} }, 400);
// ---------------- v10.44 (Adem 21 Kas): OYUN HISSI 2 ----------------
// Mikro kamera sarsintisi (dunya birimi, blok = 1.55): top carpinca 0.08-0.15 / 120 ms (hiza orantili), bomba ve buyuk cokuste 0.35 / 250 ms.
// Sok dalgasi: carpma merkezinde hizla buyuyup kaybolan yari saydam beyaz halka. Kiymik: kirilan blokta 3-4 donerek savrulan minik kup.
// Eski hal: ?his2=0
const HIS2 = Q.get('his2') !== '0';
const SONVUR = new THREE.Vector3();
const MSK = { a: 0, d: 1, t: 1 }, MSV = new THREE.Vector3();
function mikroSars(a, ms) { if (!HIS2) return; const d = ms / 1000, kalan = MSK.t < MSK.d ? MSK.a * (1 - MSK.t / MSK.d) : 0; if (a >= kalan) { MSK.a = a; MSK.d = d; MSK.t = 0; } }
function mikroUygula(dt) {
  if (MSK.t >= MSK.d) return; MSK.t += dt; const k = Math.max(0, 1 - MSK.t / MSK.d), a = MSK.a * k * k, t = MSK.t * 62.8;
  MSV.set(Math.sin(t * 1.0) * a, Math.sin(t * 1.37 + 1.1) * a * 0.8, 0).applyQuaternion(cam.quaternion); cam.position.add(MSV);
}
const SOKG = new THREE.RingGeometry(0.82, 1, 48);
function sokDalgasi(p, r) {
  if (!HIS2) return; const R = r || 3.2 * S;
  const m = new THREE.Mesh(SOKG, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }));
  m.position.copy(p); m.quaternion.copy(cam.quaternion); m.scale.setScalar(0.3 * S); m.renderOrder = 5; scene.add(m);
  fx(m, 0.34, (o, k) => { const e = 1 - (1 - k) * (1 - k) * (1 - k); o.scale.setScalar(0.3 * S + (R - 0.3 * S) * e); o.material.opacity = 0.6 * (1 - k); });
}
// v12.70 (?cila3=1): patlama merkezinden yatay acilan kisa sok dalgasi (zemine/platforma paralel, 0.3 sn)
function c3Sok(p, R) {
  const m = new THREE.Mesh(SOKG, new THREE.MeshBasicMaterial({ color: '#fff4d6', transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
  m.position.copy(p); m.rotation.x = -Math.PI / 2; m.scale.setScalar(0.25 * S); m.renderOrder = 5; scene.add(m);
  fx(m, 0.3, (o, k) => { const e = 1 - (1 - k) ** 3; o.scale.setScalar(0.25 * S + (R - 0.25 * S) * e); o.material.opacity = 0.7 * (1 - k) * (1 - k); });
}
const KIYG = new THREE.BoxGeometry(1, 1, 1);
function kiymik(p, col, d) {
  if (!HIS2) return; const n = 3 + (Math.random() < 0.5 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(KIYG, new THREE.MeshStandardMaterial({ color: col || '#d8a060', roughness: 0.3, metalness: 0.05, transparent: true, opacity: 1 }));
    const s0 = S * (0.1 + Math.random() * 0.07); m.scale.setScalar(s0); m.position.copy(p); m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); scene.add(m);
    const v = new THREE.Vector3((d ? -d.x : 0) * 2 + (Math.random() - 0.5) * 9, 5 + Math.random() * 5, (d ? -d.z : 0) * 2 + (Math.random() - 0.5) * 9); darHiz(v);
    const w = new THREE.Vector3((Math.random() - 0.5) * 22, (Math.random() - 0.5) * 22, (Math.random() - 0.5) * 22);
    if (DUSUS) { const sd = {}; fx(m, 2.4, (o, k, dt) => { yereDus(o, v, w, s0 * 0.5, sd, dt); const f = k < 0.8 ? 1 : Math.max(0.001, (1 - k) / 0.2); o.material.opacity = f; o.scale.setScalar(s0 * f); }); continue; }
    if (C3F) { C3F.zSinir(v, p); fx(m, C3F.omur(), (o, k, dt) => { v.y -= 24 * dt; o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.rotation.z += w.z * dt; const f = C3F.sol(k); o.material.opacity = f; o.scale.setScalar(s0 * Math.max(0.001, f)); }); continue; }
    fx(m, 0.9, (o, k, dt) => { v.y -= 24 * dt; o.position.addScaledVector(v, dt); if (o.position.y < GY + s0 * 0.5) { o.position.y = GY + s0 * 0.5; v.y = Math.abs(v.y) * 0.35; v.x *= 0.7; v.z *= 0.7; w.multiplyScalar(0.6); }
      o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.rotation.z += w.z * dt; if (k > 0.65) { const f = (k - 0.65) / 0.35; o.material.opacity = 1 - f; o.scale.setScalar(s0 * (1 - 0.5 * f)); } });
  }
}
function updateFX(dt) {
  if (PAT) PAT.kare(dt);
  for (let i = FX.length - 1; i >= 0; i--) {
    const f = FX[i]; f.life -= dt; const k = 1 - Math.max(0, f.life) / f.max; f.upd(f.o, k, dt);
    if (f.life <= 0) { if (f.son) f.son(f.o); if (!f.keep) { if (f.o.isPar) PRC.birak(f.o); else { scene.remove(f.o); if (f.o.material && !f.o.userData.shared) f.o.material.dispose(); } } FX.splice(i, 1); }
  }
}
const flashLight = new THREE.PointLight('#ffd6f0', 0, 16, 1.5); scene.add(flashLight);
function muzzleFx(p, dir) {
  if (PAT) { const p1 = p.clone(), d1 = dir.clone(); PAT.alev(TC.namlu && TC.gun ? (o, y) => { TC.namlu.updateWorldMatrix(true, false); y.setFromMatrixColumn(TC.namlu.matrixWorld, 2).normalize(); o.set(0, 0, TC.nb ? TC.nb.uc : 1.42).applyMatrix4(TC.namlu.matrixWorld); } : (o, y) => { o.copy(p1); y.copy(d1); }); flashLight.color.set('#ffc060'); flashLight.position.copy(p); flashLight.intensity = 24; return; }   // v11.11
  // pembe-beyaz parlama: hizla buyur ve soner; namlu onune isik; arkasindan yukari suzulen beyaz duman
  const a = spr('#ffd0ec', true, 1); a.position.copy(p).addScaledVector(dir, 0.4);
  fx(a, 0.22, (o, k) => { o.scale.setScalar(0.6 + k * 1.4); o.material.opacity = 0.8 * (1 - k) ** 1.5; });   // v6.12: kucuk parlama, topu saklamaz
  const c = spr('#ffffff', true, 1); c.position.copy(p);
  fx(c, 0.1, (o, k) => { o.scale.setScalar(0.4 + k * 0.8); o.material.opacity = 0.8 * (1 - k); });
  flashLight.position.copy(p); flashLight.intensity = 60;
  for (let i = 0; i < (AZIZ ? 3 : 7); i++) {
    const m = spr('#f4f0f6', false, 0.35), v = dir.clone().multiplyScalar(-0.5 - Math.random() * 1).add(new THREE.Vector3((Math.random() - 0.5) * 1.6, 0.6 + Math.random() * 1.2, (Math.random() - 0.5) * 1.6));
    m.position.copy(p); const s0 = 0.5 + Math.random() * 0.4;
    fx(m, 0.6 + Math.random() * 0.4, (o, k, dt) => { o.position.addScaledVector(v, dt); v.multiplyScalar(1 - dt * 3); o.scale.setScalar(s0 * 0.6 + k * 1.1); o.material.opacity = 0.35 * (1 - k); });   // v6.12: ince duman, namlunun arkasina/yukari suzulur
  }
}
function hitFlash(p) {
  if (SADE) { const a = spr('#ffffff', true, 0.55); a.position.copy(p); fx(a, 0.1, (o, k) => { o.scale.setScalar(0.9 + k * 1.2); o.material.opacity = 0.55 * (1 - k); }); return; }   // v10.5: kucuk, kisa beyaz parlama (sari halka yok)
  const a = spr('#ffffff', true, 1); a.position.copy(p);
  fx(a, 0.16, (o, k) => { o.scale.setScalar(1.5 + k * 3); o.material.opacity = 1 - k; });
  const r = spr('#ffe48a', true, 0.8); r.position.copy(p);
  fx(r, 0.3, (o, k) => { o.scale.setScalar(2 + k * 4.5); o.material.opacity = 0.8 * (1 - k) ** 2; });
}
// v6.2 kirilma: beyaz halka parlamasi + blogun gercek dokulu 4 iri parcasi + renkli kucuk kirintilar + parilti yildizlari.
// Parcalar top yonunde ve disari sacilir, doner, platforma/zemine seker, kuculup kaybolur.
const SHGEO = [new THREE.BoxGeometry(1, 1, 1), new THREE.TetrahedronGeometry(0.8), new THREE.BoxGeometry(1, 0.45, 0.8), new THREE.OctahedronGeometry(0.7)];
const CHGEO = roundBox(1, 1, 1, 0.08, 2), SHMAT = {};
const STAR = canvasTex(64, 64, (x, w, h) => { x.translate(w / 2, h / 2); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 : 30, a = i * Math.PI / 4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); });
// v12.1 (Adem: 'kirilan kiymiklar platformla ic ice geciyor'): parca yukaridan gelirse yuzeye konar ve seker; platformun yanindan
// (alttan) girerse yuzeye siçramaz, yandan geri seker. Hareketli platformda zemin o anki yuzeydir (floorAt / pilot zemin). Eski: ?fiz=eski
function kiyZemin(o, v, w, hs, st, dt, ky, kx) {
  const fl = floorAt(o.position.x, o.position.z) + hs;
  if (FIZ2 && st.oy != null && o.position.y < fl && st.oy < st.ofl - 0.12 && fl - st.ofl > 0.3) {   // yandan girdi: geri it
    o.position.x -= v.x * dt * 1.5; o.position.z -= v.z * dt * 1.5; v.x *= -0.35; v.z *= -0.35; w.multiplyScalar(0.7);
  } else if (o.position.y < fl && o.position.y > fl - 1.2) { o.position.y = fl; if (v.y < 0) { v.y *= -ky; v.x *= kx; v.z *= kx; w.multiplyScalar(kx); if (Math.abs(v.y) < 0.6) { v.y = 0; w.multiplyScalar(0.6); } } }
  else if (FIZ2 && st.dur && fl > GY + 0.3 && o.position.y > fl + 0.02 && Math.abs(v.y) < 0.8) { o.position.y = fl; }   // inen asansorde parca havada kalmasin
  st.dur = Math.abs(v.y) < 0.7 && Math.abs(o.position.y - fl) < 0.05; st.oy = o.position.y; st.ofl = floorAt(o.position.x, o.position.z) + hs;
}
// v12.1: ilk vurusta catlayan oyuncak kup: kucuk koyu catlak izi (kupun on yuzune yapisik ince cizgiler), ikinci vurusta kirilir
let CATG = null, CATA = null;
// v12.70 (?cila3=1): agir tas/metal blok catlagi: koyu yarik + acik kenar (koyu tasta da okunur), dallanan
function catAgir() {
  if (CATA) return CATA;
  const t = canvasTex(128, 128, (x) => { x.lineCap = 'round'; x.lineJoin = 'round'; const yol = [[[64, 64], [40, 36], [22, 30], [10, 14]], [[64, 64], [92, 44], [104, 22]], [[92, 44], [118, 50]], [[64, 64], [72, 96], [58, 118]], [[72, 96], [96, 110]], [[64, 64], [30, 76], [12, 70]]];
    for (const [st, lw, dx] of [['rgba(255,245,225,.75)', 8, 2], ['rgba(20,12,8,.95)', 5, 0]]) { x.strokeStyle = st; x.lineWidth = lw; for (const L of yol) { x.beginPath(); L.forEach(([a, b], i) => (i ? x.lineTo(a + dx, b + dx) : x.moveTo(a + dx, b + dx))); x.stroke(); } } });
  return (CATA = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false }));
}
function catlakIz(c, p, bk) {
  if (!c || !c.mesh) return;
  if (!CATG) { const t = canvasTex(128, 128, (x, w, h) => { x.strokeStyle = 'rgba(30,18,10,.85)'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(64, 64); x.lineTo(30, 30); x.lineTo(18, 44); x.moveTo(64, 64); x.lineTo(100, 40); x.lineTo(112, 54); x.moveTo(64, 64); x.lineTo(70, 108); x.lineTo(54, 120); x.moveTo(64, 64); x.lineTo(24, 86); x.stroke(); }); CATG = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); }
  // v12.9c (Adem: 'top degdigi yeri degil baska kosesini catlatir'): iz, topun degdigi noktaya en yakin yuzde ve o noktada; eski: ?cat2=0
  const t = SEK.TUR[c.kind] || {}, hx = S * (t.w || 1) / 2, hy = S * (t.h || 1) / 2, hz = S * (t.d || 1) / 2, sc = c.mesh.scale, tut = new THREE.Group(); tut.scale.set(1 / (sc.x || 1), 1 / (sc.y || 1), 1 / (sc.z || 1));
  // v12.99 (Adem: 'kirilma efekti kupten disari tasiyor'): iz en kucuk yuz olcusunun %88'ini gecmez
  // v13.7 (Adem 7 Ara: 'sutunda kirilma efekti tasiyor'): yuvarlak blokta (sutun, fici, kavanoz) duz iz kutu yuzune yapisinca yuvarlak siluetin disina tasiyordu:
  // izin boyu capin %55'i, yuzeye teget, topun degdigi yone dondurulur. Eski: ?catsil=0
  const SIL = t.sekil === 'sil' && Q.get('catsil') !== '0';
  const iz = Math.min(S * 0.8 * (bk || 1), 1.76 * Math.min(hx, hy, hz), SIL ? 1.1 * Math.min(hx, hz, hy) : 1e9), yr = iz / 2;
  const yap = () => new THREE.Mesh(new THREE.PlaneGeometry(iz, iz), bk ? catAgir() : CATG);
  if (p && Q.get('cat2') !== '0') {
    c.mesh.updateMatrixWorld(true); const q = c.mesh.worldToLocal(p.clone()).multiply(sc), m = yap(), e = S * 0.005;
    const ax = Math.abs(q.x) / hx, ay = Math.abs(q.y) / hy, az = Math.abs(q.z) / hz, cl = (v, h) => Math.max(-h + yr, Math.min(h - yr, v)) || 0, sg = (v) => (v < 0 ? -1 : 1);
    if (SIL && !(ay > ax && ay > az)) { const a = Math.atan2(q.x, q.z), rr = Math.min(hx, hz) + e; m.position.set(Math.sin(a) * rr, cl(q.y, hy), Math.cos(a) * rr); m.rotation.y = a; }
    else if (az >= ax && az >= ay) { m.position.set(cl(q.x, hx), cl(q.y, hy), sg(q.z) * (hz + e)); if (q.z < 0) m.rotation.y = Math.PI; }
    else if (ax >= ay) { m.position.set(sg(q.x) * (hx + e), cl(q.y, hy), cl(q.z, hz)); m.rotation.y = sg(q.x) * Math.PI / 2; }
    else { m.position.set(cl(q.x, hx), sg(q.y) * (hy + e), cl(q.z, hz)); m.rotation.x = -sg(q.y) * Math.PI / 2; }
    tut.add(m);
  } else {
    const m = yap(); m.position.set((Math.random() - 0.5) * 2 * Math.max(0, hx - yr), 0, hz + S * 0.005); tut.add(m);
    const b = yap(); b.position.set(m.position.x, 0, -hz - S * 0.005); b.rotation.y = Math.PI; tut.add(b);
  }
  c.mesh.add(tut); c.catIz = tut;   // kupun gorunusune bagli: onunla tasinir, onunla silinir
}
function piece(m, p, dir, sz, spd, life) {
  m.scale.setScalar(sz); m.castShadow = true; m.userData.shared = true;
  m.position.set(p.x + (Math.random() - 0.5) * S * 0.6, p.y + (Math.random() - 0.5) * S * 0.6, p.z + (Math.random() - 0.5) * S * 0.6);
  m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
  const out = m.position.clone().sub(p).normalize(), v = out.multiplyScalar(spd * (0.6 + Math.random() * 0.8)).addScaledVector(dir, spd * (0.4 + Math.random() * 0.6)); v.y += 2.5 + Math.random() * 4; darHiz(v);
  const w = new THREE.Vector3((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16);
  scene.add(m);
  if (DUSUS) { const st = {}; fx(m, 2.6, (o, k, dt) => { yereDus(o, v, w, sz * 0.45, st, dt); const f = k < 0.8 ? 1 : Math.max(0.001, (1 - k) / 0.2); o.scale.setScalar(sz * f); if (C3F) C3F.opak(o, f); }, C3F ? (o) => C3F.ver(o) : undefined); return; }
  if (C3F) {   // v12.70: 0.6-0.9 sn, carpismasiz, kameraya dogru sinirli, kuculup saydamlasarak; bitince havuza
    C3F.zSinir(v, m.position);
    fx(m, R2 ? 0.5 : C3F.omur(), (o, k, dt) => { v.y -= 24 * dt; o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.rotation.z += w.z * dt; const f = C3F.sol(k); o.scale.setScalar(sz * Math.max(0.001, f)); C3F.opak(o, f); }, (o) => C3F.ver(o));
    return;
  }
  const st = {};
  fx(m, life, (o, k, dt) => {
    if (st.in) { softPiece(o, v, w, st, sz * 0.45, dt); o.scale.setScalar(sz * (k > 0.7 ? Math.max(0, (1 - k) / 0.3) : 1)); return; }
    v.y -= 24 * dt; o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.rotation.z += w.z * dt;
    if (softPiece(o, v, w, st, sz * 0.45, dt)) return;
    kiyZemin(o, v, w, sz * 0.45, st, dt, 0.32, 0.55);
    o.scale.setScalar(sz * (k > 0.7 ? Math.max(0, (1 - k) / 0.3) : 1));
  });
}
function shatter(p, col, dir, mat0, cnt, chunkMat) {
  const mat = mat0 || SHMAT[col] || (SHMAT[col] = new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, metalness: 0.05, emissive: col, emissiveIntensity: 0.18 }));
  const N = cnt || 14;
  // v3.21: (Adem: gercekci kirilma) beyaz halka parlamasi ve yildiz parıltilari kaldirildi; yalniz kirintilar ve ince toz
  // iri dokulu parcalar (blogun kendisi gibi gorunur)
  if (chunkMat) for (let i = 0; i < 4; i++) piece(yeniParca(CHGEO, chunkMat), p, dir, S * (0.32 + Math.random() * 0.12), 6, 1.6 + Math.random() * 0.4);
  // renkli kirintilar
  for (let i = 0; i < N; i++) piece(yeniParca(SHGEO[i % 4], mat), p, dir, S * (0.1 + Math.random() * 0.14), 8, 1.1 + Math.random() * 0.5);
  for (let i = 0; i < 0; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR, color: i % 2 ? '#ffffff' : col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(m);
    const v = new THREE.Vector3((Math.random() - 0.5) * 6, 2 + Math.random() * 4, (Math.random() - 0.5) * 6).addScaledVector(dir, 2); m.position.copy(p); const s0 = 0.35 + Math.random() * 0.3;
    fx(m, 0.45 + Math.random() * 0.25, (o, k, dt) => { v.y -= 10 * dt; o.position.addScaledVector(v, dt); o.material.rotation += dt * 6; o.scale.setScalar(s0 * (k < 0.3 ? k / 0.3 : 1 - (k - 0.3) / 0.7 * 0.8)); o.material.opacity = 1 - k * k; });
  }
  // toz bulutu
  for (let i = 0; i < 3; i++) {
    const m = spr(col, false, 0.32), v = new THREE.Vector3((Math.random() - 0.5) * 2.2, 0.4 + Math.random() * 1, (Math.random() - 0.5) * 2.2); m.position.copy(p); const s0 = (0.5 + Math.random() * 0.4) * (DAR ? 0.55 : 1); darHiz(v);
    fx(m, 0.7, (o, k, dt) => { o.position.addScaledVector(v, dt); v.multiplyScalar(1 - dt * 2); o.scale.setScalar(s0 * (1 + k * 1.8)); o.material.opacity = 0.32 * (1 - k); });
  }
}
// v5.1: (Adem) her malzeme kendine gore parcalanir: tahta kiymik, tas moloz + kalin toz, cam kirik + parilti, buz kristal + kiragi,
// mucevher parlak kivilcim, patili kup altin parilti. Hepsi paylasilan geometri, malzeme bir kez kurulur (telefon yorulmasin).
const MFX = (() => {
  const kiymik = new THREE.BoxGeometry(0.16, 0.12, 1), moloz = new THREE.DodecahedronGeometry(0.6, 0), kirik = new THREE.CylinderGeometry(0.6, 0.6, 0.06, 3), kristal = new THREE.OctahedronGeometry(0.55); kristal.scale(0.7, 1.5, 0.7); const kup = new THREE.BoxGeometry(1, 1, 1);
  const M = {}, mat = (k, o) => M[k] || (M[k] = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.5, envMap: ENV, envMapIntensity: 0.6 }, o)));
  return { kiymik, moloz, kirik, kristal, kup, mat };
})();
const SIVIM = {};
const SAGBUZ = Q.get('buz2') !== '0', INCE = Q.get('sivi') !== 'eski';
// v10.0: buz catlamasi: blok yerinde kalir, yuzeyinden kucuk buz kirintilari ve kiragi tozu sacilir, kirilma sesi
function buzCatla(c, e) {
  const p = new THREE.Vector3().copy(c.body.position); if (e && e.contact) { const r = e.contact.bi === c.body ? e.contact.ri : e.contact.rj; p.x += r.x; p.y += r.y; p.z += r.z; }
  const m0 = MFX.mat('bk', { color: '#bfeaff', roughness: 0.15, emissive: '#2a7ad8', emissiveIntensity: 0.2, flatShading: true });
  for (let i = 0; i < 5; i++) piece(yeniParca(MFX.kup, m0), p, new THREE.Vector3(0, 0, 1), S * (0.07 + Math.random() * 0.06), 4, 0.6 + Math.random() * 0.3);
  for (let i = 0; i < 2; i++) { const m = spr('#f2fbff', false, 0.5), v = new THREE.Vector3((Math.random() - 0.5) * 1.5, 0.3 + Math.random() * 0.6, 0.6 + Math.random()); m.position.copy(p); const s0 = 0.4 + Math.random() * 0.3;
    fx(m, 0.55, (o, k, dt) => { o.position.addScaledVector(v, dt); o.scale.setScalar(s0 * (1 + k * 1.5)); o.material.opacity = 0.5 * (1 - k); }); }
  try { sfx('kir', 'buz'); } catch (er) {}
}
// v13.3 (Adem 6 Ara): yeni kavanoz / uzun sise (blok8 KAV3) kirilinca 7 parlak cam kirigi + sivi renginde kisa sicrama damlaciklari.
// Havuzdan (en cok 64 parca, paylasimli geometri / malzeme), 0.6 sn icinde biter. Eski efekt: ?kav3=0
const KAV3FX = Q.get('kav3') !== '0', K3H = [], K3G = { kirik: null, damla: new THREE.SphereGeometry(0.5, 8, 6) }, K3M = {};
function k3Al(geo, mat) {
  let o = K3H.find((q) => !q.visible && q.geometry === geo); if (!o && K3H.length < 64) { o = new THREE.Mesh(geo, mat); o.frustumCulled = false; scene.add(o); K3H.push(o); }
  if (!o) o = K3H.find((q) => q.geometry === geo); if (!o) return null; o.material = mat; o.visible = true; return o;
}
function kav3Fx(p, col, dir, boy) {
  if (!K3G.kirik) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.6, 0, -0.45, -0.4, 0.06, 0.5, -0.3, -0.06, 0, 0.6, 0, 0.5, -0.3, -0.06, -0.45, -0.4, 0.06], 3)); g.computeVertexNormals(); K3G.kirik = g; }
  const cm = K3M.cam || (K3M.cam = new THREE.MeshStandardMaterial({ color: '#f2fbff', transparent: true, opacity: 0.85, roughness: 0.03, metalness: 0.25, envMap: SENV, envMapIntensity: 2.4, emissive: '#cdeeff', emissiveIntensity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  const sm = K3M[col] || (K3M[col] = new THREE.MeshStandardMaterial({ color: col, roughness: 0.06, metalness: 0, envMap: SENV, envMapIntensity: 0.9, emissive: col, emissiveIntensity: 0.45 }));
  const yay = (o, sz, v, w, omur) => { o.position.copy(p).add(new THREE.Vector3((Math.random() - 0.5) * S * 0.5, (Math.random() - 0.1) * S * 0.5 * boy, (Math.random() - 0.5) * S * 0.5)); o.scale.setScalar(sz); o.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    FX.push({ o, life: omur, max: omur, keep: 1, upd: (q, k, dt) => { v.y -= 22 * dt; q.position.addScaledVector(v, dt); if (w) { q.rotation.x += w * dt; q.rotation.z += w * 0.7 * dt; } q.scale.setScalar(sz * Math.max(0.001, k < 0.7 ? 1 : (1 - k) / 0.3)); }, son: (q) => { q.visible = false; } }); };   // keep: havuzda kalir
  for (let i = 0; i < 7; i++) { const o = k3Al(K3G.kirik, cm); if (!o) break; const a = Math.random() * 6.283, h = 2 + Math.random() * 3;
    yay(o, S * (0.3 + Math.random() * 0.18), new THREE.Vector3(Math.cos(a) * h, 3 + Math.random() * 4, Math.sin(a) * h * 0.7).addScaledVector(dir, 1.5), 10 + Math.random() * 8, 0.45 + Math.random() * 0.15); }
  const nd = Math.round(14 * Math.min(1.6, boy));
  for (let i = 0; i < nd; i++) { const o = k3Al(K3G.damla, sm); if (!o) break; const a = Math.random() * 6.283, h = 1 + Math.random() * 3.2;
    yay(o, S * (0.1 + Math.random() * 0.1), new THREE.Vector3(Math.cos(a) * h, 2.5 + Math.random() * 4.5, Math.sin(a) * h * 0.7).addScaledVector(dir, 0.8), 0, 0.35 + Math.random() * 0.25); }
}
function malzemeFx(c, p, dir) {
  if (PARN > 150 || !c.kind) return; const T = SEK.TUR[c.kind]; if (!T) return;
  const ses = T.ses, renk = T.renk, par = (n, col, add, s0, ust) => { if (SADE) return; for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR, color: col, transparent: true, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false })); scene.add(m); m.position.copy(p);
    const v = new THREE.Vector3((Math.random() - 0.5) * 7, (ust || 2) + Math.random() * 4, (Math.random() - 0.5) * 7).addScaledVector(dir, 1.5), sc = s0 * (0.6 + Math.random() * 0.6);
    fx(m, 0.5 + Math.random() * 0.35, (o, k, dt) => { v.y -= 9 * dt; o.position.addScaledVector(v, dt); o.material.rotation += dt * 5; o.scale.setScalar(sc * (k < 0.25 ? k / 0.25 : 1 - (k - 0.25) / 0.75 * 0.7)); o.material.opacity = 1 - k * k; }); } };
  if (c.pati) { par(6, '#ffd65a', true, 0.45); par(3, '#ffffff', true, 0.3); return; }
  if (/^(ks|pl)(Yakut|Elmas)$/.test(c.kind)) { par(9, renk, true, 0.55, 3); par(4, '#ffffff', true, 0.35, 3); for (let i = 0; i < 5; i++) piece(yeniParca(MFX.kristal, MFX.mat('m' + renk, { color: renk, emissive: renk, emissiveIntensity: 0.4, roughness: 0.08, metalness: 0.2, flatShading: true })), p, dir, S * (0.1 + Math.random() * 0.08), 8, 1.2); return; }
  if (ses === 'tahta') { for (let i = 0; i < 7; i++) piece(yeniParca(MFX.kiymik, MFX.mat('t' + renk, { color: renk, roughness: 0.75 })), p, dir, S * (0.22 + Math.random() * 0.18), 7, 1.3 + Math.random() * 0.4); return; }
  if (ses === 'tas') { for (let i = 0; i < 6; i++) piece(yeniParca(MFX.moloz, MFX.mat('s' + renk, { color: renk, roughness: 0.95, flatShading: true })), p, dir, S * (0.1 + Math.random() * 0.12), 6, 1.4 + Math.random() * 0.5);
    for (let i = 0; i < 4; i++) { const m = spr('#d8d4e4', false, 0.5), v = new THREE.Vector3((Math.random() - 0.5) * 2.6, 0.6 + Math.random() * 1.2, (Math.random() - 0.5) * 2.6); m.position.copy(p); const s0 = 0.8 + Math.random() * 0.5;
      fx(m, 1.0, (o, k, dt) => { o.position.addScaledVector(v, dt); v.multiplyScalar(1 - dt * 2); o.scale.setScalar(s0 * (1 + k * 2.2)); o.material.opacity = 0.45 * (1 - k); }); } return; }
  // v6.8 (Adem 17 Kas, referans video: 'sise kirilinca icindeki sivi etrafa dagiliyor'): sise kirilinca sivisi parlak damlalar halinde
  // her yone sacilir (hizina gore uzar), platforma/yere degince leke birakir; cam kiriklari renksiz, saydam. Eski: ?sivi=0.
  if (KAV3FX && ses === 'cam' && /^kj[A-Z]|^kv[UL][A-Z]/.test(c.kind)) { kav3Fx(p, (T.renk2 || renk), dir, /^kvL/.test(c.kind) ? 1.6 : /^kvU/.test(c.kind) ? 1.3 : 1); return; }   // v13.3
  if (ses === 'cam' && /Sise|^kj|^kv[ULB]/.test(c.kind) && Q.get('sivi') !== '0') {   // v10.0: yeni kavanozlar da sivisini sacar
    if (PAT) {   // v11.11: yogun boya patlamasi + az cam kirigi
      const bk = /^kvB/.test(c.kind) ? 2.4 : /^kvL/.test(c.kind) ? 1.7 : /^kvU/.test(c.kind) ? 1.35 : 1; PAT.boya(patOn(p, S), dir, (SEK.TUR[c.kind] && SEK.TUR[c.kind].renk2) || renk, bk, (c.h || S) / S);
      const camM = MFX.mat('cs2', { color: '#e8f8ff', transparent: true, opacity: 0.82, roughness: 0.02, metalness: 0.3, envMap: SENV, envMapIntensity: 2.6, emissive: '#bfe8ff', emissiveIntensity: 0.55, side: THREE.DoubleSide, depthWrite: false });
      for (let i = 0; i < (PARN > 90 ? 6 : 12); i++) piece(yeniParca(MFX.kirik, camM), patOn(p, S * 0.3), dir, S * (0.2 + Math.random() * 0.2), 8, 0.6 + Math.random() * 0.35);
      return;
    }
    const col = renk, mat = SIVIM[col] || (SIVIM[col] = new THREE.MeshStandardMaterial({ color: col, roughness: 0.08, metalness: 0, envMap: ENV, envMapIntensity: 1.1, emissive: col, emissiveIntensity: 0.4 })), geo = jarKit().blobGeo;
    if (INCE) {   // v10.1 (Adem: 'referanstaki gibi az dagilsin, ince damlacik, havada yok olsun'): dar bulut, kucuk damlalar, 0.5-0.8 sn omur
      const bk = /^kvB/.test(c.kind) ? 2.2 : /^kvL/.test(c.kind) ? 1.4 : 1, n = Math.round((PARN > 90 ? 34 : 62) * bk);   // buyuk kavanoz daha cok sivi
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, h = 0.8 + Math.random() * 3.0, v = new THREE.Vector3(Math.cos(a) * h, 2.4 + Math.random() * 4.4, Math.sin(a) * h * 0.6).addScaledVector(dir, 0.4 + Math.random() * 0.6);
        const d = damla(mat, geo, p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.5, Math.random() * 0.5, (Math.random() - 0.5) * 0.5)), v, 0.55 + Math.random() * 0.5, col, 0.12, false); d.gk = 0.55; d.ince = 1; d.life = 0.6 + Math.random() * 0.4;
      }
      // v10.4 (Adem: 'saydam cam parcalari da sacilsin'): renksiz saydam cam kiriklari + kavanoz renginde hafif renkli birkac kirik, isikta parlar
      const camM = MFX.mat('cs2', { color: '#e8f8ff', transparent: true, opacity: 0.82, roughness: 0.02, metalness: 0.3, envMap: SENV, envMapIntensity: 2.6, emissive: '#bfe8ff', emissiveIntensity: 0.55, side: THREE.DoubleSide, depthWrite: false });
      const camR = MFX.mat('cr' + col, { color: col, transparent: true, opacity: 0.4, roughness: 0.02, metalness: 0.2, envMap: SENV, envMapIntensity: 2, side: THREE.DoubleSide, depthWrite: false });
      const nc = Math.round((PARN > 90 ? 12 : 22) * Math.min(1.6, bk));
      for (let i = 0; i < nc; i++) piece(yeniParca(MFX.kirik, i % 4 === 3 ? camR : camM), p, dir, S * (0.2 + Math.random() * 0.18), 6.5, 0.6 + Math.random() * 0.35);
      par(3, '#ffffff', true, 0.3); return;
    }
    const n = PARN > 90 ? 18 : 34;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, h = 1.5 + Math.random() * 4.5, v = new THREE.Vector3(Math.cos(a) * h, 4 + Math.random() * 7, Math.sin(a) * h * 0.6).addScaledVector(dir, 0.8 + Math.random() * 1.2);
      damla(mat, geo, p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.4, Math.random() * 0.5, (Math.random() - 0.5) * 0.4)), v, 0.7 + Math.random() * 0.8, col, i < 8 ? 0.22 + Math.random() * 0.14 : 0.1 + Math.random() * 0.1, false).gk = 0.5;   // sivi havada daha uzun kalir
    }
    for (let i = 0; i < 7; i++) piece(yeniParca(MFX.kirik, MFX.mat('cs', { color: '#eef8ff', transparent: true, opacity: 0.5, roughness: 0.02, metalness: 0.1, envMapIntensity: 1.6, side: THREE.DoubleSide })), p, dir, S * (0.1 + Math.random() * 0.12), 9, SAGBUZ ? 0.4 + Math.random() * 0.25 : 0.9 + Math.random() * 0.4);   // v10.0: cam havada kirilip kaybolur (referans)
    par(5, '#ffffff', true, 0.35); par(4, col, true, 0.4); return;
  }
  if (ses === 'cam') { for (let i = 0; i < 8; i++) piece(yeniParca(MFX.kirik, MFX.mat('c' + renk, { color: renk, transparent: true, opacity: 0.75, roughness: 0.05, metalness: 0.1, envMapIntensity: 1.4, side: THREE.DoubleSide })), p, dir, S * (0.1 + Math.random() * 0.12), 9, 1.0 + Math.random() * 0.4); par(6, '#ffffff', true, 0.35); return; }
  if (ses === 'buz' && SAGBUZ) {   // v10.0: kati cisim: iri kup bloklar (agir, sekip duser) + birkac kucuk kirinti, az kiragi
    const mb = MFX.mat('bb', { color: '#7fd0ff', roughness: 0.12, emissive: '#1a6ad8', emissiveIntensity: 0.22, flatShading: true }), mk = MFX.mat('bk', { color: '#bfeaff', roughness: 0.15, emissive: '#2a7ad8', emissiveIntensity: 0.2, flatShading: true });
    for (let i = 0; i < 6; i++) piece(yeniParca(MFX.kup, mb), p, dir, S * (0.26 + Math.random() * 0.14), 5, 1.5 + Math.random() * 0.5);
    for (let i = 0; i < 6; i++) piece(yeniParca(MFX.kup, mk), p, dir, S * (0.08 + Math.random() * 0.07), 7, 1.0 + Math.random() * 0.4);
    par(2, '#e8fbff', false, 0.35); return; }
  if (ses === 'buz') { for (let i = 0; i < 7; i++) piece(yeniParca(MFX.kristal, MFX.mat('b', { color: '#a8e4ff', transparent: true, opacity: 0.85, roughness: 0.05, emissive: '#1a6ad8', emissiveIntensity: 0.25, flatShading: true })), p, dir, S * (0.1 + Math.random() * 0.1), 8, 1.2 + Math.random() * 0.4); par(6, '#e8fbff', true, 0.4); }
}
// v6.5: (Adem) dusen blok zeminde sekmez: fona gore kara gomulur (kar tozu), kuma oturur (kum sicramasi) ya da cimene/topraga
// saplanir (toprak ve cimen parcalari). Fizikten cikar, yavasca batar, sonra zemine girip kaybolur.
// v6.6: konumdaki zemin efekti turu; koyda iskele (cim bolgesi) tahta kiymigi, ?zfx=0 eski davranis
function fxZemin(x, z) { if (Q.get('zfx') === '0' || x === undefined) return zemin(); const zn = zoneAt(x, z); if (zn === 'cim') { const f = (fonOf(LV) || {}).f || ''; return f === 'koy' ? 'tahta' : zemin() === 'su' ? 'kum' : zemin(); } return ZFX[zn] ? zn : zemin(); }
function zemin() { if (K) return 'su'; const fo = fonOf(LV) || {}; if (fo.yeni) return fo.hep ? 'su' : fo.zem || 'kum'; const f = fo.f || ''; return f.startsWith('kar') ? 'kar' : f.startsWith('sahil') || f === 'koy' ? 'su' : 'cim'; }
const ZFX = { kar: { toz: '#ffffff', toz2: 3, par: ['#ffffff', '#eef6ff', '#dfeeff'], bat: 0.62, n: 22, up: 6.5 }, kum: { toz: '#f1d9a6', toz2: 2.4, par: ['#f3dcae', '#e6c88e', '#d8b678'], bat: 0.4, n: 18, up: 5.5 }, su: { toz: '#e8f8ff', toz2: 1.6, par: ['#ffffff', '#c9f1ff', '#8fdcff', '#5cc8f0'], bat: 1.35, n: 24, up: 8.5, halka: 1, kolon: 1 }, tahta: { toz: '#c89a62', toz2: 1.8, par: ['#a0703c', '#c8904e', '#7a5028', '#e0b070'], bat: 0.2, n: 16, up: 5 }, cim: { toz: '#b89468', toz2: 2, par: ['#6b4a2c', '#8a6238', '#4fae3c', '#3d8f2e'], bat: 0.28, n: 16, up: 5 } };
// v6.13: (Adem) efekt gorunmuyordu (parcaciklar kucuktu) ve dusen her cisim kirilsin: blok zemine degince parcalanir,
// parcalar zemine batar; zemine gore buyuk su sicramasi + halkalar, kar bulutu ya da kum puskurmesi.
function land(c) {
  const p = new THREE.Vector3().copy(c.body.position), h = c.h || S, zn0 = zoneAt(p.x, p.z);
  if (zn0 === 'bos' && c.mesh) { bosaDus(c); return; }   // v10.23: ucurum: yere degmez, asagi duser
  if (zn0 !== 'cim' && c.mesh) { softLand(c, zn0); return; }   // v6.17: (Adem) kuma/kara dusen gomulur, suya dusen batar
  c.landed = 2;
  groundFx(p.x, p.z, 1);
  const sL = KAL() ? Math.min(1.3, 0.35 + (c.vimp || 0) / 18) : 0, mL = MAT_P[matSnd(c.kind)] || MAT_P.tahta;
  if (sL) { withS(sL * mL.v, mL.r * (1.06 - 0.14 * Math.min(1, sL)), () => breakBlock(c, new THREE.Vector3(0, 1, 0), 10)); darbeHaptik(c.kind, sL * mL.w); shake = Math.max(shake, 0.04 + 0.12 * sL * sL); }
  else { breakBlock(c, new THREE.Vector3(0, 1, 0), 10); buzz(22, 90); shake = Math.max(shake, 0.07); }
}

// ---------------- v6.17: gercekci zemin: deniz, kum, kar ----------------
// (Adem 5 Kas 2026) kuma dusen kuma gomulur, suya dusen suya batar, kara dusen kara saplanir.
// Sahil bolumlerinde platformun arkasi gercek (dalgali) deniz, onu ve yanlari kum. Tahta, buz, fici yuzer; tas, metal, altin batar.
const SEA = { mesh: null, z0: -8, t: 0, on: false };
const SEAMAT = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { t: { value: 0 }, z0: { value: -8 }, sunDir: { value: new THREE.Vector3(-0.35, 0.75, -0.55).normalize() } },
  vertexShader: `varying vec3 vW; uniform float t;
    void main() { vec4 w = modelMatrix * vec4(position, 1.0);
      w.y += 0.07 * sin(w.x * 0.8 + t * 1.7) + 0.05 * sin(w.z * 1.1 - t * 1.3);
      vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW; uniform float t; uniform float z0; uniform vec3 sunDir;
    void main() {
      float d = z0 - vW.z + 0.18 * sin(vW.x * 0.45 + 1.3) + 0.12 * sin(vW.x * 1.3 - t * 0.8);
      if (d < 0.0) { float wet = smoothstep(-1.6, 0.0, d); gl_FragColor = vec4(0.62, 0.50, 0.34, wet * 0.45); return; }
      float nx = 0.056 * cos(vW.x * 0.8 + t * 1.7) + 0.03 * cos(vW.x * 3.1 + vW.z * 2.3 + t * 2.4) + 0.015 * sin(vW.x * 7.0 - t * 3.1);
      float nz = 0.055 * cos(vW.z * 1.1 - t * 1.3) + 0.03 * sin(vW.x * 2.7 - vW.z * 3.3 + t * 2.1) + 0.015 * cos(vW.z * 6.0 + t * 2.7);
      vec3 n = normalize(vec3(-nx * 5.0, 1.0, -nz * 5.0)), v = normalize(cameraPosition - vW);
      float fr = pow(1.0 - max(dot(n, v), 0.0), 3.0);
      vec3 col = mix(vec3(0.36, 0.88, 0.86), vec3(0.04, 0.42, 0.68), smoothstep(0.0, 9.0, d));
      col = mix(col, vec3(0.78, 0.93, 1.0), fr * 0.55);
      col += vec3(1.0, 0.97, 0.9) * pow(max(dot(n, normalize(sunDir + v)), 0.0), 140.0) * 1.8;
      float lap = 0.45 + 0.4 * sin(t * 1.1);
      float foam = (1.0 - smoothstep(lap, lap + 0.55, d)) * (0.65 + 0.35 * sin(vW.x * 5.0 + t * 2.6));
      col = mix(col, vec3(1.0), clamp(foam, 0.0, 1.0) * 0.9);
      float a = mix(0.84, 0.95, smoothstep(0.0, 6.0, d)) * (1.0 - smoothstep(45.0, 75.0, d));
      gl_FragColor = vec4(col, max(a, foam * 0.9)); }`
});
// v6.18: (Adem) kuma dusen bloklar suya batiyor gibi gorunuyordu: fondaki resimde platformun altina denk gelen yer cizili deniz.
// Sahilde platformun alti ve onu gercek 3B kum zemin (Adem'in sahil resminin on plan kumundan doku), arkasi deniz.
const SAND = { mesh: null };
function setSand(on) {
  if (!SAND.mesh && on) {
    const t = new THREE.TextureLoader().load('doku/kum_zemin.webp?v=1'); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(9, 7); t.anisotropy = 8;
    SAND.mesh = new THREE.Mesh(new THREE.PlaneGeometry(240, 120), new THREE.MeshStandardMaterial({ map: t, roughness: 1, color: new THREE.Color(1.08, 1.04, 0.98) }));
    SAND.mesh.rotation.x = -Math.PI / 2; SAND.mesh.receiveShadow = true; scene.add(SAND.mesh);
  }
  if (SAND.mesh) { SAND.mesh.visible = on; SAND.mesh.position.set(0, GY + 0.004, SEA.z0 + 60 - 0.3); }
}
// v6.6 (Adem 17 Kas): pilotta begenilen ayak tabani (kaide + halka + baslik, altinda yumusak temas golgesi) normal oyunda da.
// Sahil videosunda ayak islak kumda durur: taban + golge. Koyda ayak denizde: taban suya biraz gomulu + etrafinda kopuk halkasi.
// Eski gorunum (tabansiz direk suya/kuma iner): adrese ?ayak=0.
const AYAKYENI = Q.get('ayak') !== '0';
let AYGM = null, AYKM = null;
function ayakTaban(L, tur) {
  // klonlanan ayaklarda userData kopya olur: parcalar adiyla bulunur
  let ag = L.children.find((o) => o.name === 'ayG'), ak = L.children.find((o) => o.name === 'ayK');
  if (!ag && tur) {
    if (!AYGM) AYGM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(128, 128, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(70,46,20,.62)'); gr.addColorStop(0.42, 'rgba(70,46,20,.38)'); gr.addColorStop(0.75, 'rgba(70,46,20,.12)'); gr.addColorStop(1, 'rgba(70,46,20,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }) });
    if (!AYKM) AYKM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.85, map: canvasTex(128, 128, (x, w, h) => { const cx = w / 2; for (let i = 0; i < 90; i++) { const a = Math.random() * 6.283, r = w * (0.24 + Math.random() * 0.2); x.fillStyle = 'rgba(255,255,255,' + (0.35 + Math.random() * 0.5) + ')'; x.beginPath(); x.arc(cx + Math.cos(a) * r, cx + Math.sin(a) * r, 2 + Math.random() * 5, 0, 6.283); x.fill(); } }) });
    const g = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.8), AYGM); g.rotation.x = -Math.PI / 2; g.position.z = 0.2; g.renderOrder = 2;
    const k = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), AYKM); k.rotation.x = -Math.PI / 2; k.renderOrder = 3;
    g.name = 'ayG'; k.name = 'ayK'; L.add(g, k); ag = g; ak = k;
  }
  if (!ag) return;
  ag.visible = tur === 'kum'; ak.visible = tur === 'su';
  ag.position.y = GY + 0.03; ak.position.y = GY + 0.06;
}
function setSea(fo) {
  SEA.on = fo.f.startsWith('sahil');
  if (!SEA.mesh) { SEA.mesh = new THREE.Mesh(new THREE.PlaneGeometry(220, 84, 110, 42), SEAMAT); SEA.mesh.rotation.x = -Math.PI / 2; SEA.mesh.renderOrder = 1; scene.add(SEA.mesh); }
  SEA.mesh.visible = SEA.on && !fo.vid; SEA.z0 = -(RZ + 0.9); SEAMAT.uniforms.z0.value = SEA.z0;
  SEA.mesh.position.set(0, GY + 0.04, SEA.z0 - 40);
  setOcc(fo);
  setSand(SEA.on && !fo.vid);
  // v6.29: (Adem) fon videoysa 3B deniz cizilmez (videonun ustunde keskin kiyi cizgisi ve kumda kayan koyu leke yapiyordu); ayak kara/kuma hafif gomulur
  const kk = fo.f.startsWith('kar'), gom = OCC.mesh.visible, mu = LEG.userData.mm;
  mu.color.set(kk ? '#eef4ff' : '#d6b475'); mu.emissive.set(kk ? '#9db4d8' : '#8a6a3a');
  // v4.0: (Adem 13 Kas) sahil videosunda platform ayaklari kiyidaki islak kumda/dalgada: kuru kum yigini ve kaide yok (cok platformlu
  // bolumde de), direk dogrudan suya/islak kuma girer. Eskiden yalniz tek platformda boyleydi, ikinci ayakta kuru kum tepecigi kaliyordu.
  const koy = fo.f === 'koy', suda = koy || (fo.f.startsWith('sahil') && !!fo.vid) || (fo.f.startsWith('sahil') && !PLS.some((q) => q.leg && q.leg !== LEG));
  const coklu = PLS.some((q) => q.leg && q.leg !== LEG) || PLS.some((q) => Math.abs(q.x || 0) > 0.5);
  HAVUZ.visible = false;
  for (const L of [LEG].concat(PLS.filter((q) => q.leg && q.leg !== LEG).map((q) => q.leg))) {
    setLeg(suda ? (AYAKYENI ? (koy ? 0.3 : 0) : 1.2) : gom ? 0.3 : 0, L);
    for (const n of [2, 3, 4]) L.children[n].visible = !suda || AYAKYENI;   // v3.4: suda alt kaide yok, yalniz dikey direk suyun icine iner
    if (suda) for (const n of [5, 6]) if (L.children[n]) L.children[n].visible = false;
    ayakTaban(L, AYAKYENI && suda ? (koy ? 'su' : 'kum') : '');   // v6.6 (Adem 17 Kas): pilottaki ayak tabani normal oyunda da
    // v4.0: (Adem: cimende ortada kel yer) toprak lekesi her ayagin kendi dibinde; cok platformda ortada bos leke kalmaz
    const lk = L.children.find((o) => o.userData.leke); if (lk) lk.visible = !gom && !koy && coklu;
  }
  DIRT.visible = !gom && !koy && !coklu;   // v6.26: video fonda on plandaki kum ve kiyiya vuran dalgalar videonun kendisi (3B kum ortmesin)
}
// v6.27: (Adem) karda ve kumda kup gercekten icinde gorunsun: yerin altini gizleyen gorunmez derinlik duzlemi (kup yarisi gomulur)
// ve kupun etrafinda kar/kum seti. Denizde bu duzlem yok: batan kup suyun altinda gorunur.
const OCC = { mesh: null }, RIMB = new THREE.SphereGeometry(1, 10, 7), RIMM = {};
function setOcc(fo) {
  const kar = fo.f.startsWith('kar'), sahil = fo.f.startsWith('sahil');
  if (!OCC.mesh) { OCC.mesh = new THREE.Mesh(new THREE.PlaneGeometry(240, 120), new THREE.MeshBasicMaterial({ colorWrite: false })); OCC.mesh.rotation.x = -Math.PI / 2; OCC.mesh.renderOrder = -10; scene.add(OCC.mesh); }
  OCC.mesh.visible = kar || sahil || fo.f === 'koy' || !!fo.yeni;   // v3.21: resim fonlarda da yerin/suyun alti gizli (batan kup, gomulen ayak)
  if (fo.yeni) { OCC.mesh.position.set(0, GY - 0.004, 0); return; }
  if (kar || fo.vid) OCC.mesh.position.set(0, GY - 0.004, 0);   // v6.29: video sahilde batan kup suyun yuzeyinde kaybolur
  else if (sahil) OCC.mesh.position.set(0, GY - 0.004, SEA.z0 + 60 - 0.3);
}
function rimOf(zn, c, x, z) {   // gomulen kupun etrafinda duzensiz kar/kum yigini (duz levha gibi durmasin)
  const zr = zn === 'kum' && zRenk(), rk = zn + (zr ? zr[0] : '');   // v3.21: seker/volkan/gece/magara zemini kendi renginde
  const mat = RIMM[rk] || (RIMM[rk] = new THREE.MeshStandardMaterial({ color: zr ? zr[0] : zn === 'kar' ? '#eef4ff' : '#e4c995', roughness: 1, emissive: zr ? zr[1] : zn === 'kar' ? '#9db4d8' : '#a98a55', emissiveIntensity: 0.1 }));
  const grp = new THREE.Group(), h = c.h || S, n = 9;
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + (Math.random() - 0.5) * 0.55, rr = h * (0.5 + Math.random() * 0.14), sz = h * (0.17 + Math.random() * 0.15);
    const bl = new THREE.Mesh(RIMB, mat); bl.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); bl.scale.set(sz * 1.2, sz * (0.5 + Math.random() * 0.25), sz * 1.2); bl.receiveShadow = true; grp.add(bl);
  }
  grp.position.set(x, GY, z); grp.rotation.y = Math.random() * 6.283; grp.scale.setScalar(0.01); scene.add(grp);
  fx(grp, 0.3, (o, k) => o.scale.setScalar(Math.max(0.01, 1 - (1 - k) ** 3))); FX[FX.length - 1].keep = true;
  return grp;
}
function updSea(dt) { SEA.t += dt; SEAMAT.uniforms.t.value = SEA.t; }
function seaY(x, z) { return GY + 0.04 + 0.07 * Math.sin(x * 0.8 + SEA.t * 1.7) + 0.05 * Math.sin(z * 1.1 - SEA.t * 1.3); }
const ZV = new THREE.Vector3();
// zemindeki (x, z) noktasinin fon resmindeki yukseklik orani (0 ust, 1 alt); fon 9:16, ekrana 'cover' ve ortali oturur
// v6.6 (Adem 17 Kas): sahil videosunda (sahil4) suyun bittigi kopuk cizgisi resim yuksekliginin ~%67'si (olculdu); eski 0.6 sig suyu kum sayiyordu
const SAHIL_KIYI = Q.get('zfx') === '0' ? 0.6 : 0.67;
function fonFy(x, z) { const H = innerHeight, ih = Math.max(H, innerWidth * 16 / 9); ZV.set(x, GY, z).project(cam); return ((1 - ZV.y) / 2 * H - (H - ih) / 2) / ih; }
function zoneAt(x, z) {
  if (K) return K.zone(x, z);
  const fo = fonOf(LV) || {}, f = fo.f || '';
  if (fo.yeni && fo.zp) { const [sx, sy] = zemPx(x, z); return ekranZon(fo, sx, sy); }   // v10.23: zemin haritasi
  if (fo.yeni) return fo.hep || (fo.sy && z < ZW) ? 'su' : fo.zem || 'kum';   // v3.21: (Adem) resim fonlarda da suya dusen batar, kuma/kara dusen gomulur
  if (f.startsWith('kar')) return 'kar';
  // v5.5 (Adem 16 Kas): zemin turu resimde gorunen yere gore: koyda alttaki tahta iskeleye dusen batmaz (kara gibi kirilir), denize dusen batar;
  // sahilde resimdeki kiyi cizgisinin ustu deniz (batar), alti kum (saplanir). Eski hesap resimle uyusmuyordu (iskelede batiyor, denizde kuma saplaniyordu).
  if (f === 'koy') return fonFy(x, z) > 0.8 ? 'cim' : 'su';
  if (f.startsWith('sahil')) return fo.vid || !SEA.mesh ? (fonFy(x, z) < SAHIL_KIYI + 0.012 * Math.sin(x * 0.5 + 1.1) ? 'su' : 'kum') : (z < SEA.z0 - 0.18 * Math.sin(x * 0.45 + 1.3) ? 'su' : 'kum');
  return 'cim';
}
// yuzenler (tahta, buz, fici, kabak) ve batanlar (tas, metal, altin, cam, jole)
const FLOAT = new Set(['ahsap', 'ahsap2', 'sandik', 'hediye', 'kirmizi', 'ahsapmetal', 'kabak', 'fici', 'bomba', 'buz', 'buz2', 'buzDikey', 'yildiz']);
const QE = new THREE.Euler();
function flatQuat(q, tall) {
  QE.setFromQuaternion(q, 'YXZ'); const sn = (a) => Math.round(a / (Math.PI / 2)) * (Math.PI / 2);
  QE.x = sn(QE.x); QE.z = sn(QE.z); if (tall && Math.abs(Math.cos(QE.x)) > 0.5 && Math.abs(Math.cos(QE.z)) > 0.5) QE.x = Math.PI / 2;   // sutun yatarak yuzer
  return new THREE.Quaternion().setFromEuler(QE);
}
function softLand(c, zn) {
  const b = c.body, p = new THREE.Vector3().copy(b.position), v = new THREE.Vector3().copy(b.velocity), h = c.h || S;
  world.removeBody(b); c.landed = true; c.lt = 0; c.zn = zn; c.v = v; c.w = new THREE.Vector3().copy(b.angularVelocity).multiplyScalar(0.6);
  c.mesh.position.copy(p); c.mesh.quaternion.copy(b.quaternion); c.y0 = p.y; c.flt = zn === 'su' && FLOAT.has(c.kind) && !K;   // v6.22: korsanda her sey hemen batar c.bub = 0;
  const sp = Math.min(1.7, 0.55 + Math.abs(v.y) / 14), sz = Math.max(0.65, h / S);
  if (zn === 'su') { splash(p.x, p.z, sp * sz, true); c.y0 = seaY(p.x, p.z); }
  else { softBurst(zn, p.x, p.z, sp * sz, v); c.cr = crater(zn, p.x, p.z, S * 0.75 * sz); c.rim = rimOf(zn, c, p.x, p.z); }
  c.bat = (zn === 'kar' ? h * (0.3 + 0.12 * Math.random()) : zn === 'kum' ? h * (0.16 + 0.08 * Math.random()) : 0) * Math.min(1.25, 0.6 + Math.abs(v.y) / 30);   // v6.18: hizla dusen daha derine saplanir
  sfx('yer', zn); buzz(18, 90); shake = Math.max(shake, 0.05);
}
// v10.23 (Adem 20 Kas: 'ucurumdan dusen kup gercekten ucurumdan dussun, havada kalip yok oluyor'): zemin haritasinda 'bos' olan yere gelen kup
// fizikten cikar ve yercekimiyle dusmeye devam eder. Yerin altini gizleyen duzlemden once cizilir (gorunur kalir); resimdeki ucurum kenarinda
// (asagi dogru ilk sert zemin cizgisi) ekran cizgisiyle kesilir: kenarin arkasina dusuyormus gibi kaybolur.
const BOSD = new THREE.Vector3(), BOSA = new THREE.Vector3(), BOSB = new THREE.Vector3();
function bosKenar(x, z) {   // kupun zemindeki noktasindan asagi dogru ekranda ucurum kenari (piksel y)
  const fo = fonOf(LV) || {}; if (!fo.zp) return innerHeight; const [sx, sy0] = zemPx(x, z);
  for (let y = sy0; y < innerHeight; y += 3) if (ekranZon(fo, sx, y) !== 'bos') return y; return innerHeight;
}
function bosaDus(c) {
  const b = c.body, p = new THREE.Vector3().copy(b.position);
  world.removeBody(b); c.landed = true; c.lt = 0; c.zn = 'bos'; c.v = new THREE.Vector3().copy(b.velocity); c.v.y = Math.min(c.v.y, -1.5);
  c.w = new THREE.Vector3().copy(b.angularVelocity); c.mesh.position.copy(p); c.mesh.quaternion.copy(b.quaternion);
  // ekranda kenar cizgisinden gecen, kameradan cikan duzlem: kenarin ustu gorunur, alti kesilir
  const ky = 1 - 2 * bosKenar(p.x, p.z) / innerHeight, c0 = cam.userData.base || cam.position;
  BOSA.set(-1, ky, 0.5).unproject(cam); BOSB.set(1, ky, 0.5).unproject(cam);
  const pl = new THREE.Plane().setFromCoplanarPoints(c0.clone(), BOSA, BOSB); BOSD.set(0, Math.min(1, ky + 0.2), 0.5).unproject(cam); if (pl.distanceToPoint(BOSD) < 0) pl.negate();
  ren.localClippingEnabled = true;
  c.mesh.traverse((o) => { if (!o.isMesh) return; o.renderOrder = -20; o.material = Array.isArray(o.material) ? o.material.map((m) => { const k = m.clone(); k.clippingPlanes = [pl]; return k; }) : Object.assign(o.material.clone(), { clippingPlanes: [pl] }); o.userData.bosMat = 1; });
}
function landTick(c, dt) {
  c.lt += dt; const m = c.mesh, h = c.h || S;
  if (c.zn === 'bos') {
    c.v.y -= 24 * dt; m.position.addScaledVector(c.v, dt); m.rotateX(c.w.x * dt * 0.5); m.rotateZ(c.w.z * dt * 0.5);
    if (c.lt > 2.2 || m.position.y < GY - 40) { c.out = true; scene.remove(m); m.traverse((o) => { if (o.userData.bosMat) (Array.isArray(o.material) ? o.material : [o.material]).forEach((k) => k.dispose()); }); }
    return;
  }
  if (c.zn === 'su') {
    const sy = seaY(m.position.x, m.position.z);
    if (c.flt && c.lt < 3.4) {   // yuzer: bir dalar, geri cikar, dalgayla iner kalkar, yavasca duz yatar
      const tgt = sy - h * 0.16; c.v.y += ((tgt - m.position.y) * 26 - c.v.y * 4.2) * dt;
      c.v.x *= 1 - dt * 1.6; c.v.z = c.v.z * (1 - dt * 1.6) - dt * 0.35;
      m.quaternion.slerp(c.qf || (c.qf = flatQuat(m.quaternion, KEEP[c.kind] === 'tall')), dt * 1.4);
      c.ph = (c.ph || Math.random() * 6) + dt; m.rotateZ(Math.sin(c.ph * 2.1) * dt * 0.06);
      if (c.lt > 0.6 && Math.random() < dt * 2) ripple(m.position.x, m.position.z, 0.7);
    } else {   // batar: suyun icinde yavaslar, takla atarak dibe iner, kabarcik birakir
      c.v.x *= 1 - dt * 2.6; c.v.z *= 1 - dt * 2.6; c.v.y += (-(c.flt ? 0.7 : K ? 3.6 : 2.0) - c.v.y) * dt * (K ? 6 : 3.5);
      m.rotateX(c.w.x * dt * 0.25); m.rotateZ(c.w.z * dt * 0.25); c.w.multiplyScalar(1 - dt * 0.8);
      c.bub += dt; if (c.bub > 0.09 && m.position.y > GY - 6) { c.bub = 0; bubble(m.position.x + (Math.random() - 0.5) * h * 0.6, m.position.y + h * 0.3, m.position.z + (Math.random() - 0.5) * h * 0.6); }
    }
    m.position.addScaledVector(c.v, dt);
    if (m.position.y < GY - h * 3.4 || c.lt > 8) { c.out = true; scene.remove(m); }
    return;
  }
  // kar / kum: carpinca icine saplanir (egik kalir), bir sure durur, sonra yavasca gomulur
  const k = Math.min(1, c.lt / (c.zn === 'kar' ? 0.26 : 0.16)), e = 1 - (1 - k) ** 3;
  if (k < 1) { m.position.x += c.v.x * dt * (1 - k) * 0.35; m.position.z += c.v.z * dt * (1 - k) * 0.35; m.rotateX(c.w.x * dt * 0.15); m.rotateZ(c.w.z * dt * 0.15); }
  m.position.y = c.y0 - c.bat * e;
  if (c.lt > 6.5) {   // v6.18: asagi inmez; yerinde kucukup kaybolur (oyun alani dolmasin)
    if (!c.pf) { c.pf = 1; softBurst(c.zn, m.position.x, m.position.z, 0.35, null); }
    const q = Math.min(1, (c.lt - 6.5) / 0.35); m.scale.setScalar(Math.max(0.001, 1 - q)); if (c.cr) c.cr.material.opacity = 0.9 * (1 - q); if (c.rim) { c.rim.scale.multiplyScalar(Math.max(0.001, 1 - q * 0.08)); c.rim.position.y -= q * 0.02; }
    if (q >= 1) { c.out = true; scene.remove(m); m.scale.setScalar(1); if (c.cr) { scene.remove(c.cr); c.cr.material.dispose(); } if (c.rim) { scene.remove(c.rim); c.rim = null; } } }
}
// su sicramasi: tac seklinde damlalar, ortada yukselen su kolonu, kopuk ve halkalar
function splash(x, z, s, big) {
  const y = seaY(x, z) + 0.05, n = Math.round((big ? 30 : 9) * Math.min(1.5, s));
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + Math.random() * 0.25, r = (big ? 0.55 : 0.2) * s, m = spr(i % 3 ? '#ffffff' : '#c6f1ff', false, 0.95);
    const sp = (big ? 2 : 1.2) * (0.7 + Math.random() * 0.8) * s, w = new THREE.Vector3(Math.cos(a) * sp, (big ? 6.5 : 3.5) * (0.7 + Math.random() * 0.6) * Math.sqrt(s), Math.sin(a) * sp);
    m.position.set(x + Math.cos(a) * r, y, z + Math.sin(a) * r); const s0 = (big ? 0.3 : 0.15) * (0.7 + Math.random() * 0.6);
    fx(m, 0.85 + Math.random() * 0.25, (o, k, dt) => { w.y -= 22 * dt; o.position.addScaledVector(w, dt); if (o.position.y < y - 0.05) { o.position.y = y - 0.05; w.set(0, 0, 0); } o.scale.set(s0, s0 * (1 + Math.min(1.6, Math.abs(w.y) * 0.1)), 1); o.material.opacity = 0.95 * (1 - k * k); });
  }
  if (big) for (let i = 0; i < 10; i++) {   // kolon
    const m = spr(i % 2 ? '#ffffff' : '#d8f6ff', false, 0.9), w = new THREE.Vector3((Math.random() - 0.5) * 0.9, (5.5 + Math.random() * 4.5) * Math.sqrt(s), (Math.random() - 0.5) * 0.9);
    m.position.set(x, y, z); const s0 = (0.45 + Math.random() * 0.35) * Math.min(1.4, s);
    fx(m, 0.8, (o, k, dt) => { w.y -= 20 * dt; o.position.addScaledVector(w, dt); if (o.position.y < y) { o.position.y = y; w.set(0, 0, 0); } o.scale.set(s0 * (1 + k * 0.6), s0 * (1.6 - k * 0.6), 1); o.material.opacity = 0.9 * (1 - k); });
  }
  foam(x, z, (big ? 1.3 : 0.55) * s);
  ripple(x, z, (big ? 2.3 : 1) * s); if (big) setTimeout(() => ripple(x, z, 1.6 * s), 220);
}
const FOAMT = canvasTex(128, 128, (x, w, h) => { for (let i = 0; i < 70; i++) { const a = Math.random() * 6.283, r = Math.random() * w * 0.38; x.fillStyle = 'rgba(255,255,255,' + (0.35 + Math.random() * 0.5) + ')'; x.beginPath(); x.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 2 + Math.random() * 7, 0, 6.283); x.fill(); } });
function foam(x, z, s) {
  const m = new THREE.Mesh(SPLGEO, new THREE.MeshBasicMaterial({ map: FOAMT, transparent: true, opacity: 0.9, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, GY + 0.12, z); m.renderOrder = 2; scene.add(m);
  fx(m, 1.6, (o, k) => { o.scale.setScalar(s * (0.6 + k * 0.9)); o.position.y = seaY(o.position.x, o.position.z) + 0.07; o.material.opacity = 0.9 * (1 - k); });
}
function bubble(x, y, z) {
  const m = spr('#eaffff', false, 0.7); m.position.set(x, y, z); const s0 = 0.08 + Math.random() * 0.1, vy = 1.8 + Math.random() * 1.2;
  fx(m, 1.4, (o, k, dt) => { o.position.y += vy * dt; o.position.x += Math.sin(k * 18) * dt * 0.3; o.scale.setScalar(s0 * (1 + k)); const top = seaY(o.position.x, o.position.z); if (o.position.y >= top) { o.position.y = top; o.material.opacity *= 0.8; } else o.material.opacity = 0.7; });
}
// kar ve kum: carpan blogun cevresine toz bulutu ve topaklar savrulur
const SOFTC = { kar: { puf: ['#ffffff', '#f2f8ff', '#e4efff'], top: ['#ffffff', '#eef5ff'], n: 22, up: 5.5, puff: 1.25 }, kum: { puf: ['#f1d9a6', '#e8cc94', '#f6e4bc'], top: ['#e2c288', '#d4b070', '#f0d6a2'], n: 26, up: 4.2, puff: 0.9 } };
function zRenk() { const fo = !K && fonOf(LV); return fo && fo.yeni && fo.zr ? fo.zr : null; }
function softBurst(zn, x, z, s, v) {
  const zr = zn === 'kum' && zRenk(), C2 = zr ? Object.assign({}, SOFTC.kum, { puf: zr, top: zr }) : SOFTC[zn], hx = v ? v.x * 0.15 : 0, hz = v ? v.z * 0.15 : 0;
  for (let i = 0; i < C2.n; i++) {   // topaklar / kum taneleri
    const m = spr(C2.top[i % C2.top.length], false, 1), a = Math.random() * 6.283, r = (1.2 + Math.random() * 2.6) * s;
    const w = new THREE.Vector3(Math.cos(a) * r + hx, C2.up * (0.6 + Math.random() * 0.7) * Math.sqrt(s), Math.sin(a) * r + hz);
    m.position.set(x + Math.cos(a) * 0.5, GY + 0.15, z + Math.sin(a) * 0.5); const s0 = (zn === 'kar' ? 0.2 : 0.11) * (0.6 + Math.random() * 0.8);
    fx(m, 0.9 + Math.random() * 0.4, (o, k, dt) => { w.y -= 22 * dt; o.position.addScaledVector(w, dt); if (o.position.y < GY + 0.06) { o.position.y = GY + 0.06; w.set(0, 0, 0); } o.scale.setScalar(s0); o.material.opacity = k > 0.7 ? (1 - k) / 0.3 : 1; });
  }
  for (let i = 0; i < 9; i++) {   // toz bulutu: alcakta yayilir, yavasca dagilir
    const m = spr(C2.puf[i % C2.puf.length], false, 0.8), a = Math.random() * 6.283, w = new THREE.Vector3(Math.cos(a) * (1.4 + Math.random() * 1.6) * s, 0.5 + Math.random() * 1.4, Math.sin(a) * (1.4 + Math.random() * 1.6) * s);
    m.position.set(x, GY + 0.35, z); const s0 = (0.9 + Math.random() * 0.6) * C2.puff * Math.min(1.5, s);
    fx(m, 1.1 + Math.random() * 0.5, (o, k, dt) => { o.position.addScaledVector(w, dt); w.multiplyScalar(1 - dt * 2.2); o.scale.setScalar(s0 * (1 + k * 1.8)); o.material.opacity = 0.8 * (1 - k) ** 1.4; });
  }
}
// gomulen blogun cevresinde kalan cukur (kar: golgeli beyaz cukur, kum: koyu ic, acik kenar)
const CRT = {};
function crater(zn, x, z, r) {
  if (zn === 'kum' && zRenk()) return null;   // v3.21: renkli zeminde bej cukur lekesi olmaz, yalniz kendi renginde set
  const t = CRT[zn] || (CRT[zn] = canvasTex(128, 128, (c, w, h) => {
    const gg = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    if (zn === 'kar') { gg.addColorStop(0, 'rgba(150,175,210,.75)'); gg.addColorStop(0.55, 'rgba(190,210,235,.55)'); gg.addColorStop(0.72, 'rgba(255,255,255,1)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); }
    else { gg.addColorStop(0, 'rgba(150,112,64,.7)'); gg.addColorStop(0.55, 'rgba(196,158,104,.5)'); gg.addColorStop(0.74, 'rgba(246,226,184,.95)'); gg.addColorStop(1, 'rgba(246,226,184,0)'); }
    c.fillStyle = gg; c.fillRect(0, 0, w, h); }));
  const m = new THREE.Mesh(SPLGEO, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.9, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.random() * 6; m.position.set(x, GY + 0.03, z); m.scale.setScalar(r * 0.2); scene.add(m);
  fx(m, 0.25, (o, k) => o.scale.setScalar(r * (0.2 + 0.8 * (1 - (1 - k) ** 2)))); FX[FX.length - 1].keep = true;
  return m;
}
// parcalar ve kirintilar: suya duserse kucuk sicrama + batar, kara/kuma duserse saplanir (sekmez)
function softPiece(o, v, w, st, hs, dt) {
  if (!st.in) {
    if (o.position.y - hs > GY + 0.06 || floorAt(o.position.x, o.position.z) !== GY) return false;
    const zn = zoneAt(o.position.x, o.position.z); if (zn === 'cim') return false;
    st.in = zn; if (zn === 'bos') return true;   // v10.23: ucuruma dusen parca dusmeye devam eder
    if (zn === 'su') { if (PIECEFX++ < 40) splash(o.position.x, o.position.z, 0.3 + hs, false); v.multiplyScalar(0.3); }
    else { if (PIECEFX++ < 40) softBurst(zn, o.position.x, o.position.z, 0.25 + hs * 0.6, null); v.set(0, 0, 0); w.set(0, 0, 0); st.y = GY + hs * 0.15; o.position.y = st.y; }
  }
  if (st.in === 'bos') { v.y -= 22 * dt; o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.z += w.z * dt; return true; }
  if (st.in === 'su') { v.x *= 1 - dt * 3; v.z *= 1 - dt * 3; v.y += (-1.3 - v.y) * dt * 4; o.position.addScaledVector(v, dt); w.multiplyScalar(1 - dt * 2); o.rotation.x += w.x * dt; o.rotation.z += w.z * dt; }
  return true;
}
let PIECEFX = 0; setInterval(() => { PIECEFX = 0; }, 400);
// zemin efekti (s: buyukluk carpani; blok 1, top 0.6)
function groundFx(x, z0, s) {
  const zn = fxZemin(x, z0), z = ZFX[zn];   // v6.6 (Adem 17 Kas): efekt dustugu yerin zeminine gore (eskiden butun fon icin tek tur: sahilde kuma/iskeleye dusene su sicriyordu)
  for (let i = 0; i < z.n; i++) {
    const m = spr(z.par[i % z.par.length], false, 0.95), a = Math.random() * 6.283, r = (1.5 + Math.random() * 2.5) * s;
    const w = new THREE.Vector3(Math.cos(a) * r, z.up * (0.7 + Math.random() * 0.7) * (0.6 + 0.4 * s), Math.sin(a) * r);
    m.position.set(x + Math.cos(a) * 0.5, GY + 0.2, z0 + Math.sin(a) * 0.5); const s0 = (0.45 + Math.random() * 0.4) * s;
    fx(m, 0.7 + Math.random() * 0.4, (o, k, dt) => { w.y -= 20 * dt; o.position.addScaledVector(w, dt); if (o.position.y < GY + 0.05) { o.position.y = GY + 0.05; w.set(0, 0, 0); } o.scale.setScalar(s0 * (1 - k * 0.4)); o.material.opacity = 0.95 * (1 - k * k); });
  }
  if (z.kolon) for (let i = 0; i < 7; i++) {
    // su: yukari firlayan beyaz su kolonu
    const m = spr(i % 2 ? '#ffffff' : '#bfefff', false, 0.9), w = new THREE.Vector3((Math.random() - 0.5) * 1.2, (6 + Math.random() * 4) * s, (Math.random() - 0.5) * 1.2);
    m.position.set(x, GY + 0.2, z0); const s0 = (0.7 + Math.random() * 0.5) * s;
    fx(m, 0.75, (o, k, dt) => { w.y -= 22 * dt; o.position.addScaledVector(w, dt); o.scale.setScalar(s0 * (1 + k)); o.material.opacity = 0.9 * (1 - k); });
  }
  const t0 = TOZ; TOZ = z.toz; dust(x, GY, z0, z.toz2 * s); TOZ = t0;
  if (z.halka) { ripple(x, z0, 2.2 * s); setTimeout(() => ripple(x, z0, 1.6 * s), 180); }
  // Blok Smash (Adem 9 Kas): cimen sert zemin, ayri dusme sesi yok; blogun kendi kirilma sesi (breakBlock) calar
}
// suya dusen seyin cevresinde genisleyen beyaz halka
const RIPGEO = new THREE.RingGeometry(0.82, 1, 48);
function ripple(x, z, s) { for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(RIPGEO, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, GY + 0.03, z); scene.add(m);
  const d = i * 0.18; fx(m, 0.9 + d, (o, k) => { const q = Math.max(0, k - d / (0.9 + d)); o.scale.setScalar(s * (0.5 + q * 1.4)); o.material.opacity = 0.8 * (1 - q); }); } }
// top yere/suya dustugunde de ayni zemin efekti (kucuk)
function landFx(x, z, s) { const zn = fxZemin(x, z), zz = ZFX[zn]; const t0 = TOZ; TOZ = zz.toz; dust(x, GY, z, s); TOZ = t0; if (zz.halka) ripple(x, z, s * 1.4);
  for (let i = 0; i < 6; i++) { const m = spr(zz.par[i % zz.par.length], false, 0.95), a = Math.random() * 6.283, w = new THREE.Vector3(Math.cos(a) * 1.5, zz.up * 0.7, Math.sin(a) * 1.5); m.position.set(x, GY + 0.15, z);
    fx(m, 0.6, (o, k, dt) => { w.y -= 18 * dt; o.position.addScaledVector(w, dt); o.scale.setScalar(0.2 * (1 - k * 0.5)); o.material.opacity = 0.95 * (1 - k); }); } }
function dust(x, y, z, s) {
  for (let i = 0; i < 7; i++) {
    const m = spr(TOZ, false, 0.75), a = Math.random() * 6.283, v = new THREE.Vector3(Math.cos(a) * (1 + Math.random() * 2), 0.6 + Math.random() * 1.2, Math.sin(a) * (1 + Math.random() * 2));
    m.position.set(x, y + 0.3, z); const s0 = (0.6 + Math.random() * 0.5) * s;
    fx(m, 0.7 + Math.random() * 0.4, (o, k, dt) => { o.position.addScaledVector(v, dt); v.multiplyScalar(1 - dt * 2.5); o.scale.setScalar(s0 * (1 + k * 2)); o.material.opacity = 0.75 * (1 - k); });
  }
}
const CONGEO = new THREE.PlaneGeometry(0.28, 0.16), CONCOL = ['#ff4256', '#ffd23f', '#3d7bff', '#2fcf73', '#ff6fcf', '#a25cff', '#22c8e8', '#ff9a1f'];
function confetti() {
  for (let i = 0; i < 170; i++) {
    const m = new THREE.Mesh(CONGEO, new THREE.MeshBasicMaterial({ color: CONCOL[i % CONCOL.length], side: THREE.DoubleSide, transparent: true }));
    m.position.set((Math.random() - 0.5) * R * 3, TOPY + 3 + Math.random() * 6, (Math.random() - 0.5) * 6); scene.add(m);
    const v = new THREE.Vector3((Math.random() - 0.5) * 6, 4 + Math.random() * 6, (Math.random() - 0.5) * 3), w = new THREE.Vector3(Math.random() * 9, Math.random() * 9, Math.random() * 9), ph = Math.random() * 6;
    fx(m, 3.2 + Math.random() * 0.8, (o, k, dt) => { v.y = Math.max(-2.2, v.y - 9 * dt); v.x *= 1 - dt * 0.8; o.position.addScaledVector(v, dt); o.position.x += Math.sin(ph + k * 20) * dt * 0.8; o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.material.opacity = k > 0.85 ? (1 - k) / 0.15 : 1; });
  }
}
let lastBuzz = 0;
// v6.23: (Adem 8 Kas) titresim: 18-25 ms cogu telefonun motorunda hissedilmiyordu, en az 35 ms. Ses kapaliyken titresim de yok.
function buzz(ms, gap) { if (SV.sessiz || SV.titresimsiz) return; const t = performance.now(); if (gap && t - lastBuzz < gap) return; lastBuzz = t; try { if (navigator.vibrate) navigator.vibrate(Array.isArray(ms) ? ms.map((v, i) => i % 2 ? v : Math.max(35, v)) : Math.max(35, ms)); } catch (e) {} }
// iPhone'da Safari titresim (navigator.vibrate) vermez; iOS 18+ sadece dokunus aninda 'switch' kutusuna tiklaninca kisa bir dokunsal tik verir.
// Bu yuzden iPhone'da her atis dokunusunda tik hissedilir (carpma/dusme titresimi iOS'ta web'den mumkun degil).
const IOSHAP = !navigator.vibrate && /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document ? (() => {
  const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); l.appendChild(i);
  l.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0;pointer-events:none'; document.body.appendChild(l); return l; })() : null;
function dokunTitre() { if (IOSHAP && !SV.sessiz && !SV.titresimsiz) try { IOSHAP.click(); } catch (e) {} }

// ---------------- parcaciklar ----------------
const PGEO = new THREE.BoxGeometry(0.22, 0.22, 0.22), parts = [];
function burst(p, col, n, sp) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(PGEO, new THREE.MeshBasicMaterial({ color: Math.random() < 0.4 ? '#ffffff' : col, transparent: true }));
    m.position.copy(p); scene.add(m);
    const a = Math.random() * 6.283, u = Math.random() * 2 - 1, s = sp * (0.5 + Math.random() * 0.7), q = Math.sqrt(1 - u * u);
    parts.push({ m, v: new THREE.Vector3(Math.cos(a) * q * s, Math.abs(u) * s + 2, Math.sin(a) * q * s), life: 0.6 + Math.random() * 0.4, r: new THREE.Vector3(Math.random() * 9, Math.random() * 9, 0) });
  }
}
function updateParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt; p.v.y -= 20 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.r.x * dt; p.m.rotation.y += p.r.y * dt;
    p.m.material.opacity = Math.min(1, p.life * 2.5); p.m.scale.setScalar(Math.max(0.1, Math.min(1, p.life * 2)));
    if (p.life <= 0) { scene.remove(p.m); p.m.material.dispose(); parts.splice(i, 1); }
  }
}

// ---------------- kup dusmesi, ovgu, kazanma/kaybetme ----------------
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
let lastFl = 0;
function screenAt(p, dy) { V.copy(p); V.y += dy || 0; V.project(cam); return [(V.x + 1) / 2 * innerWidth, (1 - V.y) / 2 * innerHeight]; }
// kup gitti (dustu, kirildi ya da patladi): sayilir, ozel kuplerin odulu verilir; remove ise sahneden hemen kalkar
let PB = { n: 0, x: 0, y: 0, t: 0 };
const SADE = Q.get('sade') !== '0';   // v10.3 (Adem: kirilinca yildiz, kombo ve rakam cikmasin). ?sade=0 eski
function puanBirik(at) {
  if (SADE) return; PB.n++; PB.x += at[0]; PB.y += at[1];
  if (!PB.t) PB.t = setTimeout(() => { const n = PB.n; if (n) floatText('+' + n, Math.max(40, Math.min(innerWidth - 40, PB.x / n)), PB.y / n, 'mini'); PB = { n: 0, x: 0, y: 0, t: 0 }; }, 160);
}
function knock(c, remove) {
  c.gone = true; if (c.anahtar) anahtarUc(c); if (c.dostA && g.dost && !g.dost.acik) { g.dost.acik = true; dostUc(screenAt(c.body.position, 0), sfx); } g.left--; gorevArt('blok', 1); if (M) ist().blok = (ist().blok || 0) + 1; if (g.combo) { g.combo.n++; g.combo.t = 0; if (!g.combo.at) g.combo.at = screenAt(c.body.position, 0.3); }
  const p = c.body.position, at = screenAt(p, 0.3);
  if (c.kind === 'hediye') { g.shots += 2; floatText('+2 Top', at[0], at[1], 'blue'); burst(new THREE.Vector3().copy(p), '#ffd23f', 16, 6); sfx('bonus'); }
  else if (c.kind === 'altin' || c.kind === 'kkA' || c.kind === 'oyA') { g.gold++; floatText('Hazine!', at[0], at[1], 'gold'); burst(new THREE.Vector3().copy(p), '#ffd23f', 20, 7); sfx('bonus'); }
  else if (c.kind === 'yildiz') { g.bonus++; floatText('+1 ★', at[0], at[1], 'gold'); burst(new THREE.Vector3().copy(p), '#c58bff', 20, 7); sfx('bonus'); }
  else if (!c.hedef) puanBirik(at);
  if (PLAN) egriKnock(c, p, at);
  if (VRA() && !SADE) { VR.yildizlar(p, 5); if (g.combo) { const n = g.combo.n; VR.kombo(n); if ([5, 10, 15, 20, 30, 40, 60].includes(n) && AC && !SV.sessiz) chime([880 * Math.pow(1.122, Math.min(6, n / 5 - 1))], 0, 0.11); } }   // v7.0: yildiz + kombo sayaci; esiklerde yukselen zil   // v4.2: dusen her blok kucuk "+n" (ayni anda dusenler tek yazida toplanir)

  if (c.kind === 'kola') kolaFis(c);
  sfx('pop', g.combo ? g.combo.n : 1); hud();
  if (remove) { c.out = true; world.removeBody(c.body); scene.remove(c.mesh); }
}
// carpisma ile tetiklenen camlar ve ficilar: kisa bir fitilden sonra kirilir/patlar (zincirleme patlama icin)
const FUSE = [], boomLight = new THREE.PointLight('#ffa040', 0, 14, 1.6); scene.add(boomLight);
function updateFuse(dt) {
  boomLight.intensity = Math.max(0, boomLight.intensity - dt * 160);
  for (let i = FUSE.length - 1; i >= 0; i--) {
    const c = FUSE[i]; c.fuse -= dt; if (c.fuse > 0) continue; FUSE.splice(i, 1);
    const kd = KIND[c.kind], p = new THREE.Vector3().copy(c.body.position);
    if (c.out || (c.gone && !kd.esya)) continue;
    if (kd.esya) { breakJar(c); if (!c.gone) knock(c, true); else { c.out = true; world.removeBody(c.body); scene.remove(c.mesh); } continue; }
    if (kd.kir || c.tkir) { breakBlock(c, null, 12); wakeAll(); g.busy = Math.max(g.busy, 1); }
    else { knock(c, true); explode(p, kd); }
  }
}
function explode(p, kd) {
  BOOMT = g ? g.t : 0;
  const RR = kd.boom * S;
  mikroSars(0.35, C3F ? 150 : 250); sokDalgasi(p, RR * 1.3);   // v10.44
  if (C3F) { shake = Math.max(shake, 0.21); c3Sok(p, RR * 1.6); } else   // v12.70: 0.15 sn yumusak sonumlu sarsinti + zeminde sok dalgasi
  shake = Math.min(0.9, shake + (kd.boom > 4 ? 0.8 : 0.55)); boomLight.position.copy(p); boomLight.intensity = kd.boom > 4 ? 90 : 60;
  if (PAT) PAT.ates(patOn(p), Math.min(RR, S * 2.8)); else { burst(p, '#ffb020', 30, 12); burst(p, '#ff4020', 20, 9); burst(p, '#5a4a40', 10, 6); } sfx('boom');
  if (KAL()) { hitstop(0.1); FP = Math.min(6, FP + 4); buzz([60, 36, 72, 36, 52], 0); }
  praise(kd.boom > 4 ? 'KABOOM!' : 'BOOM!', '', true);
  wakeAll(); g.busy = Math.max(g.busy, 2.5);
  for (const o of cubes) {
    if (o.gone || o.out) continue;
    V2.copy(o.body.position).sub(p); const L = V2.length(); if (L > RR) continue;
    const k = 1 - L / RR; V2.normalize(); V2.y += 0.55; V2.normalize();
    const m = o.body.mass, dv = kd.guc * (0.35 + 0.65 * k) / Math.max(1, m * 0.6);
    o.body.applyImpulse(new CANNON.Vec3(V2.x * dv * m, V2.y * dv * m, V2.z * dv * m));
    o.body.angularVelocity.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    if (o.asili && L < RR * 0.8) o.asili.kop = true;   // v12.85: TNT yakinindaki asili blok kancadan kurtulur (uzaktaki sarsilip sallanir)
    const ok = o.kind && KIND[o.kind]; if (ok && (ok.boom || ok.kir || o.tkir) && o.fuse == null && L < RR * 0.6) { o.fuse = ok.boom ? 0.14 + Math.random() * 0.08 : 0.02; FUSE.push(o); }
  }
}
function updateCubes(dt) {
  let moving = false; if (HZM.length) hzmKare(dt);
  for (const c of cubes) {
    if (c.out) continue;
    const p = c.body.position;
    if (!c.gone && (K ? K.dustu(c) : p.y < GONE_Y + ((PLS[c.pi] && PLS[c.pi].cy) || 0))) knock(c, false);   // v6.22: korsanda kup kendi platformunun disina cikinca (ya da altina inince) dusmus sayilir   // v6.20: korsanda kup, durdugu kursunun altina inince dusmus sayilir
    if (c.landed === true) { landTick(c, dt); continue; }
    if (c.gone && !c.landed && c.kind !== 'recel' && (c.yer || p.y < GY + (c.h || S) * 0.55)) { land(c); continue; }
    if (c.gone && !c.landed && c.kind === 'recel' && p.y < GY + (c.h || S) * 0.62) { c.landed = 2; dust(p.x, GY, p.z, 1); }
    // v10.23 (Adem: 'dusen kup havada kalip yok oluyor'): dusen kup havadayken kuculup silinmez; yalniz bir yerde takili kalirsa (yavas) ya da cok uzun surerse
    if (c.gone) { c.gt = (c.gt || 0) + dt; if (c.gt > 1.4 && (c.kt || (c.kt = c.gt > 6 || c.body.velocity.lengthSquared() < 2.5))) { const k = Math.max(0, 1 - (c.gt - 1.4) / 0.4); c.mesh.scale.setScalar(k); if (k <= 0) { c.out = true; world.removeBody(c.body); scene.remove(c.mesh); continue; } } }
    if (SPL.length && !c.gone && !c.sticky && p.y > 0 && p.y < S * 0.75) for (const s of SPL) if (s.y > -0.5 && (p.x - s.x) ** 2 + (p.z - s.z) ** 2 < (s.r + S * 0.3) ** 2) { c.sticky = true; c.body.linearDamping = 0.9; c.body.angularDamping = 0.95; break; }   // recel lekesine basan yapisir
    if (!c.sallan && c.body.sleepState !== CANNON.Body.SLEEPING && c.body.velocity.lengthSquared() > 0.6) moving = true;   // v12.85: asili blogun salinimi 'hareket' sayilmaz (yoksa toplar bitince kaybetme hic gelmez)
  }
  // bir sey hareket ettikce hepsi uyanik kalir: alttaki kup gidince ustteki uyurken havada kalmasin
  if (moving) { g.busy = Math.max(g.busy, 0.6); wakeAll(); }
  g.busy = Math.max(0, g.busy - dt);
  if (g.combo) { g.combo.t += dt; const n = g.combo.n;
    const lv = n >= 24 ? 3 : n >= 12 ? 2 : n >= 5 ? 1 : 0;
    if (n > (g.combo.fl || 0) && g.combo.t > 0.35) { const at = g.combo.at || [innerWidth / 2, innerHeight * 0.45]; g.combo.fl = n; }
    if (lv > g.combo.shown && lv >= 2) { mikroSars(0.35, 250); sokDalgasi(SONVUR, 4 * S); }   // v10.44: buyuk kume devrildi
    if (lv > g.combo.shown) { g.combo.shown = lv; shake = Math.max(shake, 0.12 + 0.1 * lv); if (!SADE) praise(['', 'Süper!', 'Harika!', 'Efsane!'][lv], n + ' blok', lv === 3); }
    if (g.combo.t > 3) { g.combo = null; if (VR) VR.komboBitti(); } }
  if (g.state === 'play') {
    if (g.left <= 0 || (g.hedef != null && g.hedef <= 0)) { g.state = 'win'; if (VRA() && !VR.azHareket) { SLOW = 1.1; ZOOM = 1.1; }   // v7.0: son blok: kisa agir cekim + hafif yakinlasma
      confetti(); sfx('win'); praise('Harika!', 'Yapı yıkıldı', true); const g0 = g; setTimeout(() => { if (g === g0 && g.state === 'win') win(); }, 1600); }
    else if (g.shots <= 0 && !balls.length && g.busy <= 0 && !GGA.length && !(g.kuyruk && g.kuyruk.length)) { g.quiet += dt; if (g.quiet > 1.2) { g.state = 'lose'; lose(); } }
    else g.quiet = 0;
  }
}

// ---------------- ses (kucuk sentez) ----------------
let AC = null;
// v6.0: daha dolgun sentez sesler. Hepsi bir kompresor uzerinden cikar (ust uste binince patlamasin), her cagri hafif farkli perdede.
let MASTER = null, NOISE = null, lastThud = 0;
function out() {
  if (MASTER) return MASTER;
  const cp = AC.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 6; cp.attack.value = 0.003; cp.release.value = 0.15;
  const gv = AC.createGain(); gv.gain.value = K ? 0.8 : 0.6; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = K ? 14000 : 6500; lp.Q.value = 0.5; gv.connect(lp); lp.connect(cp); cp.connect(AC.destination);   // korsan: kayitlar tam frekansla (kesik ve boguk degil); v6.5: (Adem) Yapi'da tiz, tirmalayan kisim kesildi
  // v6.25: (Adem 8 Kas: ses yine yok) v6.22'de bu satirin ortasina yazilan aciklama baglantilari yoruma cevirmisti: ana ses hoparlore hic baglanmiyordu.
  NOISE = AC.createBuffer(1, AC.sampleRate * 1, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return (MASTER = gv);
}
function tone(type, f0, f1, t0, dur, vol, dst) {
  const o = AC.createOscillator(), v = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  v.gain.setValueAtTime(0.0001, t0); v.gain.exponentialRampToValueAtTime(vol, t0 + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(v); v.connect(dst || out()); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(ft, fq, q, t0, dur, vol, sweep) {
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), v = AC.createGain(); s.buffer = NOISE || (out(), NOISE);
  f.type = ft; f.frequency.setValueAtTime(fq, t0); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t0 + dur); f.Q.value = q;
  v.gain.setValueAtTime(0.0001, t0); v.gain.exponentialRampToValueAtTime(vol, t0 + 0.004); v.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(v); v.connect(out()); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
}
// v6.3: sesler artik onceden uretilmis kayitlar (ses/*.mp3): katmanli, yankili; her olay icin 2-3 cesit, her calista perde hafif degisir.
// Malzemeye gore kirilma: tahta, tas, metal, cam. Ayni ses cok sik calmaz, ayni anda en fazla 6 ses.
const SFILES = { atis: 3, vurus: 3, tahta: 3, tas: 3, metal: 3, cam: 3, buz: 3, yerkum: 3, yerkar: 3, yersu: 3, dusme: 3, patlama: 2, pop: 0, bonus: 0, kazan: 0, kaybet: 0, tik: 0, para: 0, sandik: 0, kilitgir: 0, kilitac: 0, kafesac: 0 };   // v12.25: kilit/kafes (Kenney CC0 gercek kayit, ses/KAYNAKLAR.md)   // v3.0: para ve sandik (korsan/ses, gercek kayit)
const RAW = {}, BUF = {};
// v6.29: (Adem: metal sesleri duruyor) yapi/ses/vurus, tahta, tas uretilmis kayitlardi: vurus 0.6 sn cinlayan 'dong', tahta/tas 1 sn boyunca
// sonmeyen, tek perdede cinlayan yanki (metal gibi). Yerine korsanin gercek kisa kayitlari (CC0, korsan/ses/KAYNAKLAR.md).
const GERCEK = new Set(['vurus', 'para', 'sandik']);
// Blok Smash (Adem 9 Kas): tas, cam, tahta, buz kirilma sesleri Adem'in sectigi kayitlar, iki modda da ortak ses/ klasorunden (kaynak: ses/KAYNAKLAR.md)
const SECILEN = new Set(['tahta', 'tas', 'cam', 'buz', 'atis', 'yerkum', 'yerkar', 'yersu', 'kilitgir', 'kilitac', 'kafesac']);
// v3.3: (Adem 11 Kas) Yapi'da altin sesi = ses/para.mp3 (aday Altin 6), tus sesi = ses/tik.mp3 (aday Tus 14); Korsan eski seslerinde
const sesYolu = (k) => SECILEN.has(k) || (!K && (k === 'para' || k === 'tik')) ? ['../ses/', 'b9'] : !K && GERCEK.has(k) ? ['../korsan/ses/', 2] : [SDIR, SV2];
// v6.22: (Adem 6 Kas) korsan modunda sesler korsan/ses/ klasorunden: gercek top, su, tahta, zincir, altin kayitlari (kaynaklar: korsan/ses/KAYNAKLAR.md)
if (K) Object.assign(SFILES, { su: 4, kabarcik: 0, zincir: 0, para: 0, sandik: 0, dalga: 0, yelken: 0, pop: undefined });
const SDIR = K ? '../korsan/ses/' : 'ses/', SV2 = K ? 2 : 1;
// v12.14 deneme ?ses3=1 (Adem 24 Kas): CellCog ile uretilen sesler (ses/cc/, kaynak ses/KAYNAKLAR.md); cesitlilik perde oynamasiyla. Kazan/kaybet zil yerine kayit.
const SES3 = Q.get('ses3') === '1' && !K, CCS = { atis: 'atis', vurus: 'vurus', tahta: 'tahta', tas: 'tas', cam: 'cam', buz: 'cam', patlama: 'patlama' };
if (SES3) for (const k of ['kazan', 'kaybet']) RAW[k + '3'] = fetch('../ses/cc/' + k + '.mp3?v=1').then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
for (const k in SFILES) { if (SFILES[k] === undefined) continue; const n = SFILES[k] || 1; for (let i = 0; i < n; i++) { const f = SFILES[k] ? k + i : k; const [yol, sv] = sesYolu(k); RAW[f] = fetch(SES3 && CCS[k] ? '../ses/cc/' + CCS[k] + '.mp3?v=1' : yol + f + '.mp3?v=' + sv).then((r) => r.arrayBuffer()).catch(() => null); } }
function decodeAll() { for (const f in RAW) RAW[f].then((ab) => { if (ab && !BUF[f]) AC.decodeAudioData(ab.slice(0), (b) => { BUF[f] = b; }, () => {}); }); }
const MATSND = { kola: 'metal', ahsap: 'tahta', sandik: 'tahta', ahsapmetal: 'tahta', kirmizi: 'tahta', hediye: 'tahta', kabak: 'tahta', recel: 'cam', tas: 'tas', tugla: 'tas', piramitTas: 'tas', metal: 'metal', celik: 'metal', altin: 'metal', fici: 'metal', yildiz: 'metal', cam: 'cam', buz: 'buz', jole: 'cam', buz2: 'buz', buzDikey: 'buz', ahsap2: 'tahta', alevUzun: 'tas', morDikey: 'tahta' };
for (const k in SEK.TUR) { const t = SEK.TUR[k]; if (t.kir) KIRILGAN.add(k); if (t.yuzer) FLOAT.add(k); MATSND[k] = t.ses; }   // v3.1
function malzOf(kind) { return !kind ? 'tahta' : kind.startsWith('g_') ? 'cam' : kind === 'jole' ? 'jole' : MATSND[kind] || 'tahta'; }   // v4.2: gorsel malzeme (metal ayri)
function matSnd(kind) { if (!kind) return 'tahta'; if (kind.startsWith('g_')) return 'cam'; const mt = MATSND[kind] || 'tahta'; return mt === 'metal' ? 'tas' : mt; }
const LAST = {}, GAP = { tik: 0.2, atis: 0.06, vurus: 0.06, tahta: 0.05, tas: 0.05, metal: 0.07, cam: 0.06, buz: 0.06, yer: 0.07, patlama: 0.12, pop: 0.09, dusme: 0.07 };
let voices = [];
// v4.0 Faz 1B: her kayitli ses sinirlayicidan gecer (ses/ klasoru, fx/ses.js); ?ses=eski ile eski hal
const SSN = Q.get('ses') === 'eski' ? null : sesSinirKur(), ONEMLI = new Set(['kazan', 'kaybet', 'atis']);
// v12.31: tek seferlik kayit (murettebat videosunun sesi): oyunun AudioContext'i ve ses zinciriyle (ses kapaliysa out() sessiz)
const KAYIT = {};
function kayitCal(url, vol) { if (!AC) return; const p = KAYIT[url] || (KAYIT[url] = fetch(url).then((r) => r.arrayBuffer()).then((ab) => new Promise((ok, no) => AC.decodeAudioData(ab, ok, no))).catch(() => null));
  p.then((b) => { if (!b) return; const src = AC.createBufferSource(), g0 = AC.createGain(); src.buffer = b; g0.gain.value = (vol || 0.9) * VS; src.connect(g0); g0.connect(out()); src.start(); }); }
// v12.70 (?cila3=1): tekrar eden seslerde rastgele perde/seviye; cagiranin kendi rastgelesi yerine sabit merkez (RRS)
const C3SV = new Set(['atis', 'vurus', 'tahta', 'tas', 'metal', 'cam', 'buz', 'dusme', 'patlama', 'yerkum', 'yerkar', 'yersu']);
const RRS = (a, w) => (C3 ? a + w / 2 : a + Math.random() * w);
function play(k, vol, rate) {
  const n = SFILES[k], f = n ? k + Math.floor(Math.random() * n) : k, b = BUF[f]; if (!b) return;
  const iz = SSN ? SSN.izin(k, AC.currentTime, ONEMLI.has(k)) : { kis: 1 }; if (!iz) return;
  const src = AC.createBufferSource(), g0 = AC.createGain(); src.buffer = b; src.playbackRate.value = (rate || (0.95 + Math.random() * 0.1)) * RS; g0.gain.value = vol * VS * iz.kis;
  if (C3F && C3SV.has(k)) { const r = C3F.sesRast(); src.playbackRate.value = (rate || 1) * RS * r.r; g0.gain.value *= r.v; }   // v12.70: her tetiklemede perde 0.93-1.07, seviye 0.92-1.0
  src.connect(g0); g0.connect(out()); src.start(); if (SSN) SSN.kaydet(k, src, g0);
}
// v6.6: (Adem) kayitli kazanma sesi kotuydu: yerine yumusak zil/arp sesi (sinus + hafif oktav, yavas giris, uzun sonum).
function chime(notes, gap, vol, chord) {
  const o0 = out(), t0 = AC.currentTime + 0.02;
  notes.forEach((f, i) => {
    const t = t0 + i * gap, d = chord && i === notes.length - 1 ? 1.6 : 0.9;
    for (const [m, a, ty] of [[1, 1, 'sine'], [2, 0.18, 'sine'], [1.002, 0.35, 'triangle']]) {
      const o = AC.createOscillator(), v = AC.createGain(); o.type = ty; o.frequency.value = f * m;
      v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(vol * a, t + 0.025); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(v); v.connect(o0); o.start(t); o.stop(t + d + 0.05);
    }
  });
  if (chord) [523.25, 659.25, 783.99].forEach((f) => { const t = t0 + notes.length * gap; const o = AC.createOscillator(), v = AC.createGain(); o.type = 'sine'; o.frequency.value = f;
    v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(vol * 0.35, t + 0.08); v.gain.exponentialRampToValueAtTime(0.0001, t + 2); o.connect(v); v.connect(o0); o.start(t); o.stop(t + 2.1); });
}
let SPLB = null;
function splb() { if (SPLB) return; const n = Math.floor(AC.sampleRate * 0.7); SPLB = AC.createBuffer(1, n, AC.sampleRate); const d = SPLB.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; l = l * 0.6 + r * 0.4; d[i] = l * Math.pow(1 - i / n, 2.4) * (i < 300 ? i / 300 : 1); } }
function splashSnd(v) {   // v6.17: su sicrama sesi (kayit yok; gurultu kopuk + alcak plop)
  const o = out(), now = AC.currentTime;
  splb();
  const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g0 = AC.createGain(); src.buffer = SPLB; src.playbackRate.value = 0.85 + Math.random() * 0.3;
  f.type = 'lowpass'; f.frequency.setValueAtTime(3200, now); f.frequency.exponentialRampToValueAtTime(500, now + 0.6); g0.gain.value = v;
  src.connect(f); f.connect(g0); g0.connect(o); src.start(now);
  const os = AC.createOscillator(), og = AC.createGain(); os.frequency.setValueAtTime(170, now); os.frequency.exponentialRampToValueAtTime(55, now + 0.16); og.gain.setValueAtTime(v * 0.7, now); og.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  os.connect(og); og.connect(o); os.start(now); os.stop(now + 0.22);
}
// v6.24: (Adem 8 Kas: patla ses efektleri yok) korsanda kup dusup sayilinca hic ses yoktu ('pop' kaydi korsanda yok).
// Simdi tok, tatli bir patlama: kisa tahta catirtisi + yukari kayan 'plop' + parlak tik. Arka arkaya dusenlerde (kombo) perde yukselir.
function popSnd(n) {
  const o = out(), t = AC.currentTime, up = Math.pow(1.06, Math.min(n - 1, 12));
  play('tahta', 0.28, 1.15 + Math.random() * 0.15);
  const os = AC.createOscillator(), og = AC.createGain(); os.type = 'sine';
  os.frequency.setValueAtTime(330 * up, t); os.frequency.exponentialRampToValueAtTime(880 * up, t + 0.05); os.frequency.exponentialRampToValueAtTime(620 * up, t + 0.14);
  og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.42, t + 0.006); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  os.connect(og); og.connect(o); os.start(t); os.stop(t + 0.18);
  splb();
  const ns = AC.createBufferSource(), hp = AC.createBiquadFilter(), ng = AC.createGain(); ns.buffer = SPLB; hp.type = 'highpass'; hp.frequency.value = 2600;
  ng.gain.setValueAtTime(0.35, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.035); ns.connect(hp); hp.connect(ng); ng.connect(o); ns.start(t, 0.02, 0.05);
  const tk = AC.createOscillator(), tg = AC.createGain(); tk.type = 'triangle'; tk.frequency.value = 1760 * up;
  tg.gain.setValueAtTime(0.0001, t + 0.03); tg.gain.exponentialRampToValueAtTime(0.12, t + 0.036); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  tk.connect(tg); tg.connect(o); tk.start(t + 0.03); tk.stop(t + 0.13);
}
// korsan modunun ses eslemesi: her olaya dogru kayit, malzemeye gore kirilma, gercek su sicramasi ve kazanma/kaybetme muzigi
function sfxK(k, n) {
  const key = k === 'kir' ? matSnd(n) : k === 'shatter' ? 'tahta' : k;
  if (k === 'shoot') play('atis', 0.95, 0.96 + Math.random() * 0.08);
  else if (k === 'hit') play('vurus', 0.55);
  else if (k === 'kir' || k === 'shatter') play(key, 0.5, 0.92 + Math.random() * 0.12);
  else if (k === 'cam') play('cam', 0.4);
  else if (k === 'metal') play('tas', 0.45);
  else if (k === 'boom') play('patlama', 0.95, 0.95);
  else if (k === 'yer') sfxK(n === 'su' ? 'su' : 'thud', n === 'su' ? 1 : 0);
  else if (k === 'thud' || k === 'slap') play('dusme', 0.45, 0.9 + Math.random() * 0.15);
  else if (k === 'su') { play('su', n ? 0.6 : 0.35, 0.9 + Math.random() * 0.2); if (n) setTimeout(() => AC && play('kabarcik', 0.18, 0.9 + Math.random() * 0.2), 260); }
  else if (k === 'bonus') play('bonus', 0.55, 1);
  else if (k === 'win') play('kazan', 0.7, 1);
  else if (k === 'lose') play('kaybet', 0.6, 1);
  else if (k === 'tik') play('tik', 0.5, 1);
  else if (k === 'pop') popSnd(n || 1);
  else if (k in SFILES) play(k, n || 0.6, 1);   // zincir, para, sandik
}
// surekli calan ortam sesleri (dalga, yelken): ses seviyesi dongu() ile ayarlanir
const LOOPS = {};
function dongu(k, vol, t) {
  if (!AC || !BUF[k]) return; out();
  let L = LOOPS[k];
  if (!L) { const src = AC.createBufferSource(), g0 = AC.createGain(); src.buffer = BUF[k]; src.loop = true; g0.gain.value = 0; src.connect(g0); g0.connect(out()); src.start(); L = LOOPS[k] = { src, g0 }; }
  L.g0.gain.setTargetAtTime(vol, AC.currentTime, t || 0.5);
}
function sfx(k, n) {
  if (!AC) return; out(); const now = AC.currentTime;
  if (K) { const key = k === 'kir' ? matSnd(n) : k; if (GAP[key] && LAST[key] && now - LAST[key] < GAP[key]) return; LAST[key] = now;
    voices = voices.filter((v) => v > now); if (voices.length >= 6 && k !== 'shoot' && k !== 'win' && k !== 'lose') return; voices.push(now + 0.15); sfxK(k, n); return; }
  const key = k === 'kir' ? matSnd(n) : k === 'shatter' ? 'tahta' : k;
  if (GAP[key] && LAST[key] && now - LAST[key] < GAP[key]) return; LAST[key] = now;
  if (k === 'tik') { kabarcik(); return; }   // v4.8: tus sesi artik kabarcik (Adem'in secimi); GAP 0.2 sn ayni dokunusta iki kez calmasin
  voices = voices.filter((v) => v > now); if (voices.length >= 4 && k !== 'shoot' && k !== 'win' && k !== 'lose') return; voices.push(now + 0.15);
  if (k === 'shoot') play('atis', 0.7, RRS(0.97, 0.06));
  else if (k === 'yer') play('yer' + (n === 'su' || n === 'kar' ? n : 'kum'), 0.6, RRS(0.95, 0.1));
  else if (k === 'hit') play('vurus', 0.45, 0.9);
  else if (k === 'kir' || k === 'shatter') play(C3 && MATSND[n] === 'metal' ? 'metal' : key === 'metal' ? 'tas' : key, 0.55, RRS(0.88, 0.1));
  else if (k === 'cam') play('cam', 0.4);
  else if (k === 'metal') play('tas', 0.3, 0.8);
  else if (k === 'boom') play('patlama', 0.7, 0.9);
  else if (k === 'thud') play('dusme', 0.3, RRS(0.75, 0.1));
  else if (k === 'su') splashSnd(n ? 0.55 : 0.3);
  else if (k === 'slap') play('dusme', 0.5, 0.8);
  else if (k === 'bonus') chime([1318.5, 1760], 0.07, 0.16);
  else if (k === 'win') { if (SES3 && BUF.kazan3) play('kazan3', 0.7, 1); else chime([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.11, 0.2, true); }
  else if (k === 'lose') { if (SES3 && BUF.kaybet3) play('kaybet3', 0.6, 1); else chime([392, 329.63, 261.63], 0.2, 0.14); }
  else if (k === 'tik') play('tik', 0.55, 1);
  else if (k === 'para') play('para', 0.5, 0.97 + Math.random() * 0.06);
  else if (k === 'kilitgir' || k === 'kilitac' || k === 'kafesac') play(k, k === 'kafesac' ? 0.6 : 0.85, 1);   // v12.25 ?dost=1 kafes acilisi
  // v6.5: her blokta calan 'pop' sayac sesi kaldirildi (yigilinca kulak tirmaliyordu)
}

// ---------------- arayuz ----------------
const prev = {};
function setNum(id, v, anim) { const e = $(id); if (prev[id] !== v) { e.textContent = v; if (anim && prev[id] != null) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } prev[id] = v; } }
function hud(reset) {
  if (!g) return;
  $('lv').textContent = PILOTQ ? 'Pilot' /* PILOT */ : K ? 'Korsan' : 'Yapı'; setNum('lvn', LV, false);
  const hz = g.hedef != null; if (reset) { const tn = $('kc').previousSibling; if (tn && tn.nodeType === 3) tn.nodeValue = hz ? ' · Hazine ' : ' · Küp '; }
  setNum('kc', hz ? g.hedef : g.left, !reset); setNum('tc', g.shots, !reset);
  $('pb').style.width = Math.round(100 * (hz ? 1 - g.hedef / g.hedef0 : 1 - g.left / g.total)) + '%';
  if (C3F && !K && !PILOTQ) C3F.yildizCubuk(g.shots, g.max, g.bonus, yilEsik());   // v12.70: 1-2-3 yildiz esikleri (win() ile ayni oranlar)
}
function praise(t, s, big) { return;   // v6.14: (Adem) Harika/Super/Efsane/BOOM yazilari istenmiyor
 const p = $('praise'); p.innerHTML = ''; void p.offsetWidth; p.innerHTML = '<div class="p' + (big ? ' big' : '') + '"><b>' + t + '</b>' + (s ? '<i>' + s + '</i>' : '') + '</div>'; }
function floatText(t, x, y, cls) { const e = document.createElement('div'); e.className = 'fl' + (cls ? ' ' + cls : ''); e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 1050); }
function modal(h) { $('card').innerHTML = h; $('modal').classList.add('on'); }
function closeModal() { $('modal').classList.remove('on'); }
function yildizHtml(st) { return [0, 1, 2].map((i) => '<span' + (i < st ? '' : ' class="off"') + '>★</span>').join(''); }
function win() {
  if (PILOTQ) return PLT.kazan();   // PILOT: kayit yok, ilerleme yok
  if (K) return K.kart();   // v6.19: korsan kazanma karti (yildiz, altin sayaci, sandik, harita)
  // v2.0: ilerleme kazanildigi an yazilir (kartta uygulama kapansa da bolum gecilmis sayilir); yildizlar bolum bolum saklanir
  const sonB = LV >= TOPLAM();   // v5.0: son bolum: final sahnesi
  const maxOnce = SV.max; SV.max = Math.max(SV.max, Math.min(LV + 1, TOPLAM())); SV.L = Math.min(LV + 1, TOPLAM());
  const yeniK = TEST ? null : KARAKTERLER.find((k) => !acikMi(k.id, maxOnce) && acikMi(k.id, SV.max));   // v2.1: bu bolumle yeni karakter kazanildi mi
  tilkiDurum('kazan');
  const r = g.shots / g.max, YE = yilEsik(), st = Math.min(3, (r >= YE[0] ? 3 : r >= YE[1] ? 2 : 1) + g.bonus);   // v13.1: bolume gore esik
  if (!SV.yil) SV.yil = {}; const ilk = !SV.yil[LV]; SV.yil[LV] = Math.max(SV.yil[LV] || 0, st);
  gorevArt('kazan', 1); if (st >= 3) gorevArt('y3', 1); gorevArt('top', g.shots);
  // her kalan top 5 altin (en cok 60); bolum odulu 10 + yildiz basina 10; tekrar oynanan bolumde yari odul
  const zorB = !ilk ? 0 : PLAN && !PLAN.el ? EG.odul(PLAN) : zorMu(LV) ? ZOR_ODUL : 0;
  const yag = PLAN && PLAN.tip === 'altin' ? Math.min(EG.AYAR.altinTavan, g.yagmur || 0) : 0;   // v8.0: altin yagmuru
  const hed = PLAN && PLAN.tip === 'kaptan' && ilk ? kaptanHediye() : null;   // v8.0: kaptan bolumu: hediye guclendirici
  if (SV.kyb) { delete SV.kyb; }   // v8.0: Foxi yardimi sayaci sifirlanir
  const bonus = Math.min(60, g.shots * 5), kaz = Math.round((10 + st * 10 + bonus + yag) * (ilk ? 1 : 0.5) * (dostVar(SV, 'kirpi') ? 1.1 : 1)) + zorB + (st >= 3 && dostVar(SV, 'kurbaga') ? 10 : 0),   /* v12.41 Kirpi +%10, Kurbaga 3 yildizda +10 */ once = SV.altin || 0; SV.altin = once + kaz;
  if (M) {   // v3.0: istatistik (ilk denemede kazanma, seri), hazine sandigi ilerlemesi ve yeni kazanma sahnesi
    const I = ist(); I.kazan++; if (SV.dus !== LV) { I.ilk++; I.seri++; I.enSeri = Math.max(I.enSeri, I.seri); } else I.seri = 1; SV.dus = 0;
    if (ilk) SV.sn = (SV.sn || 0) + 1;
    gorevKaydet(true); if (sonB) { SV.final = 1; save(); finalGoster(); return; } const kz = () => M.kazan({ L: LV, st, kaz, once, kalan: g.shots, bonus, zorB, yeniK, ilk, yag, hed, tip: PLAN && PLAN.tip, etiket: PLAN && PLAN.etiket });
    if (g.dost && g.dost.acik) { const ds = SV.dost || (SV.dost = []); if (!ds.includes(g.dost.d.id)) ds.push(g.dost.d.id); save(); const dd = g.dost.d; g.dost = null; kurtarSonra(dd, ds.length, kz); } else { dostKafes(false); kz(); } return;
  }
  gorevKaydet(true);
  modal('<div class="rib">Tebrikler!</div><div class="stars">' + yildizHtml(st) + '</div><h2>Bölüm ' + LV + ' tamam</h2>' +
    '<div class="stat"><div>KALAN TOP<b>' + g.shots + '</b></div><div>TOP BONUSU<b>+' + bonus + '</b></div></div>' +
    '<div class="kz"><i class="coin"></i><b id="kz">+0</b></div><p class="kasa">Altın: <b id="ks">' + once + '</b></p>' +
    (yeniK ? '<div class="ykar"><img src="../' + yeniK.av + '?v=1" alt=""><div><small>Yeni karakter kazandın!</small><b>' + yeniK.ad + '</b></div></div>' : '') +
    (gorevHazir() ? '<p class="gvuy">🎯 Görev ödülün hazır!</p>' : '') +
    '<button class="btn" id="nx">Sonraki Bölüm</button><button class="btn o kck" id="hrt">Harita</button>');
  for (let i = 0; i < st; i++) setTimeout(() => sfx('bonus'), 120 + i * 250);
  let n = 0; const adim = Math.max(1, Math.round(kaz / 24));
  setTimeout(function say() { n = Math.min(kaz, n + adim); const a = $('kz'), b = $('ks'); if (!a) return; a.textContent = '+' + n; b.textContent = once + n;
    if (n < kaz) { if (n % (adim * 4) < adim) sfx('tik'); setTimeout(say, 45); } else a.parentNode.classList.add('pop'); }, 900);
  $('nx').onclick = () => { sfx('tik'); start(LV + 1); };
  $('hrt').onclick = () => { sfx('tik'); start(LV + 1); haritaAc(); };
}
const DEVAM_FIYAT0 = 100; const DEVAM_FIYAT = { valueOf: () => (dostVar(SV, 'kedi') ? 80 : DEVAM_FIYAT0), toString() { return String(this.valueOf()); } };   // v12.41 Kedi Mirmir: devam %20 ucuz
function finalGoster() {
  const yil = SV.yil || {}; let eksik = 0, ilk = 0, top = 0;
  for (let L = 1; L <= TOPLAM(); L++) { const s = yil[L] || 0; top += s; if (s < 3) { eksik++; if (!ilk) ilk = L; } }
  muzikKis && muzikKis(true);
  finalSahne({ toplam: TOPLAM(), eksik, ilkEksik: ilk || TOPLAM(), yildiz: top, ses: (k) => sfx(k), titret: (n) => buzz(n),
    harita: (L) => { if (M) M.ac({ sekme: 'harita', odak: L }); }, anaSayfa: () => { if (M) M.ac({}); } });
}
// v12.53 (Adem 25 Kas: 'yeni oyuncu gozuyle bakayim'): Ayarlar > Oyunu sifirla. Ses/muzik/titresim ayarlari kalir, gerisi silinir, oyun bastan acilir.
function oyunSifirla() { window.__bsSifir = true; try { localStorage.setItem(SKEY, JSON.stringify({ sessiz: SV.sessiz, muziksiz: SV.muziksiz, titresimsiz: SV.titresimsiz })); } catch (e) {} location.href = location.pathname; }
window.BSFINAL = finalGoster;
// v12.55 deneme: bolum bolum blok aileleri (tanitim bolumu tablosu icin). Konsoldan: BSBASLA(L), BSAILEL()
window.BSBASLA = (L) => start(L); window.BSAILEL = () => { const m = {}; for (const c of cubes) { const a = aileOf(c.col); if (a && !m[a]) m[a] = c.col; } const t = {}; for (const c of cubes) t[c.col] = (t[c.col] || 0) + 1; return { L: LV, n: cubes.length, a: m, t }; };   // deneme: konsoldan final sahnesi
function lose() {
  if (PILOTQ) return PLT.kaybet();   // PILOT
  sfx('lose'); gorevKaydet(true); tilkiDurum('kaybet');
  // v2.0: bolum basina bir kez bedava devam; sonrakiler altinla
  const bedava = !g.devam, yeter = (SV.altin || 0) >= DEVAM_FIYAT;
  if (PLAN && !g.devam) { if (!SV.kyb || SV.kyb.L !== LV) SV.kyb = { L: LV, n: 0 }; SV.kyb.n++; save(); }   // v8.0: Foxi yardimi icin kayip sayaci (devam edilen deneme bir kez sayilir)
  if (M) { M.kaybet({ canli: !!g.canli, L: LV, kaldi: g.hedef != null ? g.hedef : g.left, hazine: g.hedef != null, bedava, fiyat: +DEVAM_FIYAT, yardim: PLAN ? EG.yardim(((SV.kyb && SV.kyb.L === LV && SV.kyb.n) || 0) + 1) : 0 }); return; }
  modal('<div class="rib r">Toplar bitti!</div><h2>' + g.left + ' blok kaldı</h2><p>' + (g.left <= 5 ? 'Çok az kalmıştı, tekrar dene!' : 'Alt sıraları hedefle, kule devrilsin!') + '</p>' +
    (bedava || yeter ? '<button class="btn o" id="rv">+3 Top ile Devam' + (bedava ? '' : ' <i class="coin"></i> ' + DEVAM_FIYAT) + '</button>' : '') +
    '<button class="btn" id="rt">Tekrar Dene</button><button class="btn o kck" id="hrt">Harita</button>');
  $('rt').onclick = () => { sfx('tik'); start(LV); };
  $('hrt').onclick = () => { sfx('tik'); start(LV); haritaAc(); };
  if ($('rv')) $('rv').onclick = () => { if (!bedava) { if ((SV.altin || 0) < DEVAM_FIYAT) return; SV.altin -= DEVAM_FIYAT; save(); } sfx('tik'); g.devam = (g.devam || 0) + 1; g.shots += 3; g.canli = 0; g.state = 'play'; g.quiet = 0; closeModal(); hud(); ggHud(); tilkiDurum('oyun'); };
}
// ================= v2.0: gunluk gorevler =================
// Her gun 3 gorev (gune gore sabit secim). Ilerleme oyun icinde bellekte artar, bolum sonunda kaydedilir; odul gorev ekranindan alinir.
const GHAV = [{ k: 'blok', h: 120, o: 60, ad: '120 blok yık' }, { k: 'kazan', h: 3, o: 80, ad: '3 bölüm kazan' }, { k: 'y3', h: 2, o: 100, ad: '2 bölümü 3 yıldızla bitir' },
  { k: 'guc', h: 2, o: 50, ad: '2 güçlendirici kullan' }, { k: 'top', h: 12, o: 70, ad: 'Toplam 12 top artır' }, { k: 'blok', h: 250, o: 120, ad: '250 blok yık' }, { k: 'kazan', h: 5, o: 140, ad: '5 bölüm kazan' }];
let GVKIRLI = false;
function gorevler() {
  const d = new Date(), gun = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  if (!SV.gv || SV.gv.gun !== gun || !Array.isArray(SV.gv.l)) {
    const r = mul32(d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()), l = [], var_ = new Set();
    for (let n = 0; n < 40 && l.length < 3; n++) { const i = Math.floor(r() * GHAV.length); if (var_.has(GHAV[i].k)) continue; var_.add(GHAV[i].k); l.push({ i, n: 0, a: 0 }); }
    SV.gv = { gun, l }; GVKIRLI = true;
  }
  return SV.gv.l.filter((q) => GHAV[q.i]);
}
function gorevArt(k, n) { if (K || TEST || !n) return; for (const q of gorevler()) { const G = GHAV[q.i]; if (G.k !== k || q.n >= G.h) continue; q.n = Math.min(G.h, q.n + n); GVKIRLI = true; } }
function gorevKaydet(zorla) { if (GVKIRLI || zorla) { GVKIRLI = false; save(); } }
function gorevHazir() { if (K || TEST) return 0; return gorevler().filter((q) => !q.a && q.n >= GHAV[q.i].h).length; }
// ================= v3.0: merkez (ana sayfa) baglantisi =================
// Eski bolum haritasi, gorev ve ayar ekranlari (v2.0) kalkti; hepsi yapi/merkez.js icinde, yeni gorunumle.
const FONAD = { cayir4: ['Çiçekli Çayır', 'c'], koy: ['Korsan Koyu', 's'],kar3: ['Karlı Köy', 'k'], sahil3: ['Palmiye Sahili', 's'] };
function haritaAc() {}   // yalniz eski kartlardaki (korsan/test) 'Harita' dugmesi icin; korsanin kendi haritasi korsan.js'te
function ayarDegis(k) {
  if (k === 'ses') { SV.sessiz = !SV.sessiz; save(); if (SV.sessiz) { if (AC) AC.suspend(); if (MZ) MZ.el.pause(); if (SR) SR.el.pause(); } else { sesAc(); muzikBasla(); } }
  else if (k === 'muzik') { SV.muziksiz = !SV.muziksiz; save(); if (SV.muziksiz) muzikDur(); else muzikBasla(); }
  else if (k === 'titresim') { SV.titresimsiz = !SV.titresimsiz; save(); buzz(40); }
  else if (k === 'fps') { SV.fps = !SV.fps; save(); fpsGoster(); }   // v4.7: gelistirici FPS sayaci
}
// bolum kartinda 'Oyna': bolum kurulur (zaten taze kuruluysa yalniz kamera donusu ve bolum adi tekrarlanir),
// secilen guclendiriciler odenir ve sirayla uygulanir
function oyna(L, sec) {
  { const ks = gerekliModel(L); if (!ks.every((k) => MHAZIR.has(k) || !MFILE[k])) { modelYukle(ks).then(() => oyna(L, sec)); return; } }   // v4.7: modeller inmeden bolum kurulmaz
  if (L !== LV || !g || g.state !== 'play' || g.armed) start(L);
  else { CAMI = 0; STARTT = performance.now(); dropBasla(); const nm = $('nm'); nm.classList.remove('on'); void nm.offsetWidth; if (BASYAZI) nm.classList.add('on'); $('hint').style.opacity = C3 && LV > 5 && !PILOTQ ? 0 : 1; if (C3) SONDOK = performance.now();   /* v12.70 (?cila3=1): el ipucu yalniz ilk 5 bolumde ya da 6 sn atis yapilmazsa */ if (TK.t && TK.gor) TK.t.oyna('selam', 1.4); }
  muzikBasla(); ggKur();
  let gec = 0;
  for (const t of GGT) { if (!sec || !sec.has(t.k) || !ggOde(t.k)) continue;
    if (t.k === 'yildirim') { const gg0 = g; setTimeout(() => { if (g === gg0 && g.state === 'play') ggYildirim(); }, 1500); }
    else { const k = t.k; setTimeout(() => { if (g && g.state === 'play') { ggCal(ggT(k).el, 'bas'); ggUygula(k); ggHud(); sfx('bonus'); } }, 700 + gec * 200); gec++; } }
  ggHud();
}
// toplar bitince '+3 top ile devam': bolum basina bir kez bedava, sonrakiler altinla
function devamEt() {
  if (!g || g.state !== 'lose') return false;
  if (g.devam) { if ((SV.altin || 0) < DEVAM_FIYAT) return false; SV.altin -= DEVAM_FIYAT; save(); }
  g.devam = (g.devam || 0) + 1; g.shots += 3; g.canli = 0; g.state = 'play'; g.quiet = 0; hud(); ggHud(); tilkiDurum('oyun'); return true;
}
// bolumden vazgecme (tekrar dene, ana sayfa): seri biter, bu bolum artik 'ilk denemede' sayilmaz
function pesEt() { if (g && (g.armed || g.state === 'lose')) { SV.dus = LV; ist().seri = 0; save(); } }
function merkezBagla() {
  M = merkezKur({ SV, save, sifirla: oyunSifirla, gorUygula, sfx, buzz, GGT, ggSay, ggHud, gorevler, GHAV, gorevHazir, muzikBasla, muzikKis, sarki, sarkiDur, oyna, devam: devamEt, pes: pesEt, ayar: ayarDegis, hazirla: (L) => { bolumYukle(L).then(() => { const ks = gerekliModel(L); modelYukle(ks).then(() => loadPieces(ks)); }); }, toplam: TOPLAM, SURUM, ZOR_ODUL,
    ses: (k, v, r) => { if (AC && !SV.sessiz) { out(); play(k, v, r || 1); } }, zor: zorMu, LV: () => LV,
    plan: (L) => (EGRI && L > BV.el ? EG.planY(L, bvY(L), BV.el) : null), EG,   // v8.0: harita ve bolum karti icin bolum turu
    sesAg: () => (AC && !SV.sessiz ? (out(), { AC, out: MASTER }) : null),   // v4.8: kazanma sahnesinin kodla uretilen sesleri icin
    bolge: (L) => { const fo = fonOf(L); return FONAD[fo.f] || (fo.yeni ? [fo.ad, fo.f === 'y_buz' ? 'k' : 's'] : ['', 'c']); }, bolumAdi: (L) => { if (mimMi(L) && !SKS[L]) return mimY(L).ad; if (SKS[L]) return SKS[L][1]; if (L > BV.el && L <= BV.toplam && BV.ad[L - BV.el - 1]) return BV.ad[L - BV.el - 1]; try { return levelOf(L).ad || ''; } catch (e) { return ''; } } });
}
// ================= v3.13: muzik =================
// (Adem 11 Kas) kodla calinan eski notalar yerine Adem'in Gemini ile urettigi muzikler (ses/muzik/):
//  bolum.mp3      'Saltwater Jig' - korsan jig, 108 vurus/dk. Son 2 sn basla harmanlandi: 155 sn dikissiz dongu. Ana sayfa ve bolumde calar.
//  foxi_sarki.mp3 'Foxi's Golden Haul' - vokalli 28 sn sarki. Bolum kazaninca tamami, ana sayfada Foxi'ye dokununca ilk 8 sn calar;
//                 calarken bolum muzigi kisilir, bitince geri acilir.
// Uzun dosyalar <audio> ile akar (Web Audio tamponuna cozulse telefonda ~60 MB bellek yer); ses seviyesi Web Audio kazanciyla ayarlanir
// (iPhone <audio>.volume'u yok sayar). Ses ya da muzik kapaliysa calmaz.
const MZV = 0.32, SRV = 0.85;   // bolum muzigi ve Foxi sarkisi seviyesi (efektlerin altinda kalsin)
let MZ = null, SR = null;
function mzKaynak(yol) {
  const el = new Audio(yol); el.preload = 'auto'; el.setAttribute('playsinline', '');
  const g = AC.createGain(); g.gain.value = 0; AC.createMediaElementSource(el).connect(g); g.connect(AC.destination);
  return { el, g };
}
let FXK = false;   // v3.14: Foxi'nin sarki videosu oynarken bolum muzigi tamamen susar
function mzHedef() { return FXK ? 0 : SR && SR.calar ? MZV * 0.18 : MZV; }   // Foxi sarkisi calarken bolum muzigi kisik
// v12.48 (Adem 25 Kas): tam ekran kurtarma videolari, her uye farkli yerde (fener, selale, batik gemi, sal, buz magarasi, tapinak, bataklik, Rako'nun ambari);
// Foxi anahtarla kafesi acar. Gemi denize indiyse ardindan yolculuk parcasi, sonda tek yazi. Eski kafes ekrani: ?kurt2=0
const KURT2 = !/[?&]kurt2=0/.test(location.search), KURTV = (d) => '../karakter/dost/kurtar/' + d.id + '.mp4?v=1';
function kurtarSonra(d, n, kz) {
  if (!KURT2 || !YOLCULUK) { dostEkran(d, n, () => yolSonra(d, kz), sfx, kayitCal); return; }
  dostKafes(false); const s = dostSonraki(SV), den = ((SV.insa || {}).gemi || 0) >= 10;
  yolculukOynat([KURTV(d)].concat(den ? [DOSTLAR.indexOf(d) + 1] : []), d.ad + ' kurtuldu!', d.gorev + ' · Tayfa ' + n + '/' + DOSTLAR.length + '. ' + YARDIM[d.id] + '.' + (s ? ' Sıradaki kurtarma: Bölüm ' + s.L : ' Bütün tayfa gemide!'), kz, muzikKis);
}
window.BSKURTAR = (id) => kurtarSonra(DOSTLAR.find((x) => x.id === id) || DOSTLAR[0], 1, () => {});   // deneme: konsoldan kurtarma videosu
// v12.44: kurtarma ekranindan sonra yolculuk parcasi (yeni uye gemiye katilir, gemi siradaki adaya acilir)
function yolSonra(d, kz) { if (((SV.insa || {}).gemi || 0) < 10) { kz(); return; }   // v12.45: gemi henuz denize inmediyse parca yok (denize inince hepsi sirayla oynar)
  const s = dostSonraki(SV); yolculukOynat([DOSTLAR.indexOf(d) + 1], d.ad + ' gemide!', s ? 'Tayfa büyüyor! Sıradaki kurtarma: Bölüm ' + s.L : 'Bütün tayfa gemide! Haydi, Rako\'nun kulelerine!', kz, muzikKis); }
function muzikKis(b) { FXK = !!b; if (MZ && AC) MZ.g.gain.setTargetAtTime(mzHedef(), AC.currentTime, b ? 0.15 : 0.8); }
function muzikBasla() {
  if (K || TEST || !AC || SV.sessiz || SV.muziksiz || $('load')) return;   // v3.14: acilis videosu (sarki) bitene kadar muzik yok
  if (!MZ) { try { MZ = mzKaynak('../ses/muzik/bolum.mp3?v=1'); MZ.el.loop = true; } catch (x) { MZ = null; return; } }
  clearTimeout(MZ.dur); if (MZ.el.paused) MZ.el.play().catch(() => {});
  MZ.g.gain.setTargetAtTime(mzHedef(), AC.currentTime, 0.6);
}
function muzikDur() { if (!MZ) return; MZ.g.gain.setTargetAtTime(0, AC.currentTime, 0.2); clearTimeout(MZ.dur); MZ.dur = setTimeout(() => MZ.el.pause(), 900); sarkiDur(); }
// Foxi sarkisi. ad: 'kazan' (tamami) | 'tilki' (ilk 8 sn, yumusak kapanis). Tekrar cagrilirsa bastan baslar.
function sarki(ad) {
  if (K || TEST || !AC || SV.sessiz || SV.muziksiz) return;
  if (!SR) { try { SR = mzKaynak('../ses/muzik/foxi_sarki.mp3?v=1'); SR.el.addEventListener('ended', sarkiDur); } catch (x) { SR = null; return; } }
  clearTimeout(SR.kes); clearTimeout(SR.dur); SR.calar = true;
  const t = AC.currentTime; SR.g.gain.cancelScheduledValues(t); SR.g.gain.setValueAtTime(SRV, t);
  try { SR.el.currentTime = 0; } catch (x) {} SR.el.play().catch(() => {});
  if (MZ) MZ.g.gain.setTargetAtTime(mzHedef(), t, 0.25);
  if (ad === 'tilki') SR.kes = setTimeout(sarkiDur, 8000);
}
function sarkiDur() {
  if (!SR || !SR.calar) return; SR.calar = false; clearTimeout(SR.kes);
  SR.g.gain.setTargetAtTime(0, AC.currentTime, 0.35); clearTimeout(SR.dur); SR.dur = setTimeout(() => { if (!SR.calar) SR.el.pause(); }, 1600);
  if (MZ && !MZ.el.paused) MZ.g.gain.setTargetAtTime(mzHedef(), AC.currentTime, 0.8);
}
addEventListener('pointerup', () => muzikBasla(), { capture: true, passive: true }); addEventListener('bsacildi', () => muzikBasla());   // v3.13: capture (ana sayfa dokunuslari yukari iletilmiyor); eski satir tanimsiz HRT'ye takilip hata veriyordu, muzik ana sayfada hic baslamiyordu
// ---------------- Blok Smash 3. asama (v1.4): guclendiriciler ----------------
// roket: sonraki atis roket olur, ilk kupe varinca ikiye ayrilip o sirayi saga sola siler
// bomba: sonraki atis bomba olur, ilk degdigi yerde patlar, cevresini kirar
// yildirim: top harcamaz, gokten 4 simsek iner; +5 top: aninda 5 top
// Her biri SV.gg sayacindan harcanir, sayac bitince altinla (SV.altin) alinir. Baslangicta 2'ser hediye.
const GGT = [{ k: 'roket', ic: '<img class="i3" src="ikon/3b/roket.webp?v=1" alt="" draggable="false">', fiyat: 50 }, { k: 'bomba', ic: '<img class="i3" src="ikon/3b/bomba.webp?v=1" alt="" draggable="false">', fiyat: 75 }, { k: 'yildirim', ic: '<img class="i3" src="ikon/3b/yildirim.webp?v=1" alt="" draggable="false">', fiyat: 100 }, { k: 'top', ic: '<img class="i3" src="ikon/3b/top5.webp?v=1" alt="" draggable="false">', fiyat: 150 }];   // v3.17: 3B ikonlar
const GGA = [];
let GGD = null, GGF = null;
function ggSay() { if (!SV.gg) { SV.gg = { roket: 2, bomba: 2, yildirim: 2, top: 2 }; save(); } return SV.gg; }
function ggT(k) { return GGT.find((x) => x.k === k); }
function ggKur() {
  if (K || GGD) return;
  GGD = document.createElement('div'); GGD.id = 'gg';
  const sol = document.createElement('div'), sag = document.createElement('div'); sol.className = 'ggs'; sag.className = 'ggs';
  GGT.forEach((t, i) => {
    const b = document.createElement('button'); b.className = 'gb gb-' + t.k; b.setAttribute('aria-label', t.k);
    b.innerHTML = '<span class="hl"></span><i>' + t.ic + '</i><span class="n"></span><span class="p"><em class="coin"></em>' + t.fiyat + '</span>';
    b.addEventListener('pointerdown', (e) => e.stopPropagation());
    b.onclick = (e) => { e.stopPropagation(); ggBas(t.k); };
    (i < 2 ? sol : sag).appendChild(b); t.el = b;
  });
  GGD.appendChild(sol); GGD.appendChild(sag); document.body.appendChild(GGD);
  GGF = document.createElement('div'); GGF.id = 'flas'; document.body.appendChild(GGF);
  ggHud();
}
function ggHud() {
  if (!GGD) return; const s = ggSay(), a = SV.altin || 0, q = (g && g.kuyruk) || [];
  for (const t of GGT) { const b = t.el, n = s[t.k] || 0; b.querySelector('.n').textContent = n;
    b.classList.toggle('var', n > 0); b.classList.toggle('yok', n <= 0 && a < t.fiyat); b.classList.toggle('sec', q.includes(t.k)); }
}
function ggCal(el, c) { if (!el) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
function ggOde(k) { const s = ggSay(); if (s[k] > 0) { s[k]--; save(); return true; } const f = ggT(k).fiyat; if ((SV.altin || 0) >= f) { SV.altin -= f; save(); return true; } return false; }
function ggBas(k) {
  if (!g || g.state !== 'play' || $('modal').classList.contains('on')) return;
  const b = ggT(k).el; g.kuyruk = g.kuyruk || [];
  if ((k === 'roket' || k === 'bomba') && g.kuyruk.includes(k)) { g.kuyruk.splice(g.kuyruk.indexOf(k), 1); ggSay()[k]++; save(); sfx('tik'); ggHud(); return; }
  if (!ggOde(k)) { ggCal(b, 'salla'); buzz([40, 40, 40], 0); sfx('tik'); return; }
  ggCal(b, 'bas'); buzz(35); sfx('bonus'); dokunTitre(); gorevArt('guc', 1);
  ggUygula(k); ggHud();
}
function ggUygula(k) {
  if (k === 'roket' || k === 'bomba') { g.kuyruk = g.kuyruk || []; g.kuyruk.push(k); $('hint').style.opacity = 1; }
  else if (k === 'top') ggTop();
  else if (k === 'yildirim') ggYildirim();
}
function ggIade() {
  if (g && g.kuyruk && g.kuyruk.length) { const s = ggSay(); for (const k of g.kuyruk) s[k]++; g.kuyruk = []; save(); }
  for (const e of GGA) ggSil(e); GGA.length = 0;
}
function ggFlas(col, op) { if (!GGF) return; GGF.style.background = col; try { GGF.animate([{ opacity: op }, { opacity: 0 }], { duration: 380, easing: 'ease-out' }); } catch (x) {} }
function ggSil(e) { if (e.grp) { scene.remove(e.grp); e.grp.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); e.grp = null; } }
function yik(c, d) {
  if (!c || c.gone || c.out) return false;
  const kd = c.kind && KIND[c.kind];
  if (kd && (kd.boom || kd.esya)) { if (c.fuse == null) { c.fuse = 0.03; FUSE.push(c); } return true; }
  breakBlock(c, d || null, 10); return true;
}
function ggTop() {
  g.shots += 5; const r = $('tc').getBoundingClientRect();
  floatText('+5', r.left + r.width / 2, r.bottom + 8, 'blue'); hud(); sfx('bonus'); setTimeout(() => sfx('bonus'), 160);
  ggCal($('tc').parentNode, 'ggpar');
}
// atis: shoot() yuklu guclendirici varsa buraya gelir (top harcamaz)
function ggAtis(target) {
  const now = g.t; if (g.lastShot && now - g.lastShot < 0.35) return false; g.lastShot = now; g.kirB = 0;
  const k = g.kuyruk.shift();
  if (TC.gun) { TC.aimYaw = Math.atan2(target.x - TC.holder.position.x, target.z - TC.holder.position.z); TC.holder.rotation.y = TC.yaw = TC.aimYaw; TC.rec = 1; }
  const st = trunkTip(TIP).clone(); if (target.y < S * 0.5) target = target.clone().setY(S * 0.5);
  const dir = target.clone().sub(st).normalize();
  if (k === 'roket') ggRoket(st, target, dir); else ggBomba(st, target);
  muzzleFx(st, dir); sfx('shoot'); buzz(45); $('hint').style.opacity = 0; HOLD = null; ggHud();
  return true;
}
function rokMesh(sc) {
  const grp = new THREE.Group(), ic = new THREE.Group(); ic.rotation.x = Math.PI / 2; grp.add(ic);
  const kir = new THREE.MeshStandardMaterial({ color: '#e8283c', roughness: 0.35, metalness: 0.3, emissive: '#5a0010', emissiveIntensity: 0.5 });
  const bey = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, metalness: 0.25 });
  const sar = new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: 0.25, metalness: 0.6, emissive: '#6a4200', emissiveIntensity: 0.5 });
  const add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; ic.add(o); return o; };
  add(new THREE.CylinderGeometry(0.22, 0.24, 1.0, 18), bey, 0);
  add(new THREE.CylinderGeometry(0.235, 0.235, 0.22, 18), kir, 0.18);
  add(new THREE.ConeGeometry(0.22, 0.5, 18), kir, 0.75);
  add(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 14), sar, -0.56);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, f = add(new THREE.BoxGeometry(0.3, 0.4, 0.05), sar, -0.36); f.position.x = Math.cos(a) * 0.3; f.position.z = Math.sin(a) * 0.3; f.rotation.y = -a; }
  const al = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color: '#ffa030', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); al.position.y = -0.85; al.scale.setScalar(0.8); ic.add(al);
  const al2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color: '#fff2b0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); al2.position.y = -0.7; al2.scale.setScalar(0.45); ic.add(al2);
  grp.userData.al = [al, al2]; grp.scale.setScalar(sc); scene.add(grp); return grp;
}
function rokIz(p, dir) {
  const f = spr('#ff9a30', true, 0.9); f.position.copy(p).addScaledVector(dir, -0.6);
  fx(f, 0.18, (o, k) => { o.scale.setScalar(0.7 - k * 0.4); o.material.opacity = 0.9 * (1 - k); });
  const m = spr('#eeeae6', false, 0.45), v = new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.5 + Math.random() * 0.6, (Math.random() - 0.5) * 0.8);
  m.position.copy(p).addScaledVector(dir, -0.75);
  fx(m, 0.7, (o, k, dt) => { o.position.addScaledVector(v, dt); o.scale.setScalar(0.35 + k * 1.1); o.material.opacity = 0.45 * (1 - k); });
}
function ggRoket(st, target, dir) {
  const grp = rokMesh(1); grp.position.copy(st); grp.lookAt(st.clone().add(dir));
  GGA.push({ tur: 'roket', grp, p: st.clone(), dir, kalan: st.distanceTo(target) + 1.5, iz: 0 });
  g.busy = Math.max(g.busy, 2);
}
function ggAyril(e) {
  const p0 = e.p.clone(), dh = new THREE.Vector3(e.dir.x, 0, e.dir.z); if (dh.lengthSq() < 1e-4) dh.set(0, 0, -1); dh.normalize();
  const yan = new THREE.Vector3(dh.z, 0, -dh.x);
  for (const sg of [1, -1]) { const y = yan.clone().multiplyScalar(sg), grp = rokMesh(0.75); grp.position.copy(p0); grp.lookAt(p0.clone().add(y)); GGA.push({ tur: 'yan', grp, p0, yon: y, dh, yol: 0, iz: 0 }); }
  hitFlash(p0); burst(p0, '#ffb020', 26, 10); burst(p0, '#ff4020', 14, 8);
  mikroSars(0.35, C3F ? 150 : 250); sokDalgasi(p0, 4.5 * S);   // v10.44
  boomLight.position.copy(p0); boomLight.intensity = 70; sfx('boom'); if (C3F) { shake = Math.max(shake, 0.21); c3Sok(p0, 5.5 * S); } else shake = Math.min(0.7, shake + 0.4); buzz([60, 30, 50], 0); ggFlas('#fff1c8', 0.35);
  wakeAll(); g.busy = Math.max(g.busy, 2.5);
}
function ggBomba(st, target) {
  const dv = target.clone().sub(st), gy = world.gravity.y, T = Math.max(0.1, dv.length() / 60);
  const v = new CANNON.Vec3(dv.x / T, dv.y / T - 0.5 * gy * T, dv.z / T);
  const body = new CANNON.Body({ mass: GUC ? 4.4 : 3.3, material: PM.ball, linearDamping: 0.01, allowSleep: false }); body.addShape(new CANNON.Sphere(BR)); body.collisionFilterGroup = 2; body.collisionFilterMask = ~4;
  body.position.set(st.x, st.y, st.z); body.velocity.copy(v); world.addBody(body); body.angularVelocity.set(-v.z * 0.3, 0, v.x * 0.3);
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(BR * 1.25, 24, 16), new THREE.MeshStandardMaterial({ color: '#2b2545', roughness: 0.28, metalness: 0.55, emissive: '#3a1478', emissiveIntensity: 0.35 })); mesh.castShadow = true; scene.add(mesh);
  const kap = new THREE.Mesh(new THREE.CylinderGeometry(BR * 0.4, BR * 0.45, BR * 0.4, 14), new THREE.MeshStandardMaterial({ color: '#ffd23f', metalness: 0.6, roughness: 0.3 })); kap.position.y = BR * 1.25; mesh.add(kap);
  const kv = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color: '#ffcf40', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); kv.position.y = BR * 1.7; kv.scale.setScalar(BR * 2.2); mesh.add(kv);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color: '#c8a0ff', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(BR * 5); mesh.add(halo);
  const b = { body, mesh, halo, t: 0, hit: false, trail: [], col: '#2b2545', dir: new THREE.Vector3(v.x, v.y, v.z).normalize(), sp: Math.hypot(v.x, v.y, v.z), bomba: true };
  body.addEventListener('collide', () => { if (!b.boom) b.boom = new THREE.Vector3().copy(body.position); });
  balls.push(b); GGA.push({ tur: 'bomba', b, kv });
}
function ggPatla(p) {
  for (const c of cubes) { if (c.gone || c.out) continue; const q = c.body.position; if ((q.x - p.x) ** 2 + (q.y - p.y) ** 2 + (q.z - p.z) ** 2 < (S * 2.2) ** 2) yik(c, null); }
  explode(p, { boom: 4.2, guc: 17 });
  hitstop(0.07); buzz([90, 40, 70, 40, 50], 0); ggFlas('#ffe2a8', 0.55);
  const grp = new THREE.Group(); grp.position.copy(p); scene.add(grp);
  const h1 = new THREE.Mesh(new THREE.RingGeometry(0.7, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); h1.lookAt(cam.position.clone().sub(p)); grp.add(h1);
  const h2 = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); h2.rotation.x = -Math.PI / 2; grp.add(h2);
  const top = spr('#fff4d0', true, 1); top.position.copy(p);
  fx(top, 0.3, (o, k) => { o.scale.setScalar(3 + k * 8); o.material.opacity = 1 - k; });
  GGA.push({ tur: 'halka', grp, h1, h2, t: 0 });
}
function ggYildirim() {
  const al = cubes.filter((c) => !c.gone && !c.out); if (!al.length) return;
  const sec = []; for (let i = 0; i < 4 && al.length; i++) sec.push(al.splice(Math.floor(Math.random() * al.length), 1)[0]);
  sec.forEach((c, i) => GGA.push({ tur: 'simsek', c, t: -0.2 - i * 0.24 }));
  ggFlas('#bcdcff', 0.3); g.busy = Math.max(g.busy, 3);
}
const BUP = new THREE.Vector3(0, 1, 0);
function simsekMesh(a, b) {
  const grp = new THREE.Group(), n = 9, pts = [];
  for (let i = 0; i <= n; i++) { const k = i / n, p = a.clone().lerp(b, k); if (i > 0 && i < n) { p.x += (Math.random() - 0.5) * 1.3; p.z += (Math.random() - 0.5) * 0.6; } pts.push(p); }
  const mc = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const mg = new THREE.MeshBasicMaterial({ color: '#6cc8ff', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[i + 1], d = q.clone().sub(p), L = d.length(); d.normalize();
    for (const [m, w] of [[mc, 0.09], [mg, 0.32]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, L + w, w), m); o.position.copy(p).lerp(q, 0.5); o.quaternion.setFromUnitVectors(BUP, d); grp.add(o); } }
  const pa = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color: '#a8dcff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); pa.position.copy(b); pa.scale.setScalar(4); grp.add(pa);
  grp.userData.m = [mc, mg, pa.material]; scene.add(grp); return grp;
}
function ggCarp(e) {
  let c = e.c;
  if (!c || c.gone || c.out) { const al = cubes.filter((x) => !x.gone && !x.out); if (!al.length) return false; c = al[Math.floor(Math.random() * al.length)]; }
  const p = new THREE.Vector3().copy(c.body.position);
  e.grp = simsekMesh(new THREE.Vector3(p.x + (Math.random() - 0.5) * 3, p.y + 16, p.z - 2), p);
  for (const o of cubes) { if (o.gone || o.out) continue; const q = o.body.position; if ((q.x - p.x) ** 2 + (q.y - p.y) ** 2 + (q.z - p.z) ** 2 < (S * 1.1) ** 2) yik(o, new THREE.Vector3(0, -1, 0)); }
  burst(p, '#bfe8ff', 18, 9); burst(p, '#ffffff', 10, 6); hitFlash(p);
  flashLight.position.copy(p); flashLight.intensity = 90; ggFlas('#e8f4ff', 0.6);
  if (AC) { out(); play('patlama', 0.5, 1.7 + Math.random() * 0.2); play('cam', 0.3, 0.7); }
  shake = Math.min(0.7, shake + 0.35); buzz([50, 25, 40], 0); wakeAll();
  return true;
}
function ggKare(dt) {
  for (let i = GGA.length - 1; i >= 0; i--) {
    const e = GGA[i]; let bitti = false;
    if (e.tur === 'roket') {
      const st = 60 * dt; e.p.addScaledVector(e.dir, st); e.kalan -= st; e.grp.position.copy(e.p);
      e.grp.rotateZ(dt * 9); for (const a of e.grp.userData.al) a.scale.setScalar((a === e.grp.userData.al[0] ? 0.8 : 0.45) * (0.8 + Math.random() * 0.5));
      e.iz += dt; if (e.iz > 0.012) { e.iz = 0; rokIz(e.p, e.dir); }
      let vur = e.kalan <= 0 || e.p.y < GY + 0.2;
      if (!vur) for (const c of cubes) { if (c.gone || c.out) continue; const q = c.body.position; if ((q.x - e.p.x) ** 2 + (q.y - e.p.y) ** 2 + (q.z - e.p.z) ** 2 < (S * 0.8) ** 2) { e.p.y = q.y; vur = true; break; } }
      if (vur) { ggAyril(e); bitti = true; }
    } else if (e.tur === 'yan') {
      e.yol += 30 * dt; e.grp.position.copy(e.p0).addScaledVector(e.yon, e.yol); e.grp.rotateZ(dt * 9);
      for (const a of e.grp.userData.al) a.scale.setScalar((a === e.grp.userData.al[0] ? 0.8 : 0.45) * (0.8 + Math.random() * 0.5));
      e.iz += dt; if (e.iz > 0.02) { e.iz = 0; rokIz(e.grp.position, e.yon); }
      for (const c of cubes) { if (c.gone || c.out) continue; const q = c.body.position, rx = q.x - e.p0.x, ry = q.y - e.p0.y, rz = q.z - e.p0.z;
        const a = rx * e.yon.x + rz * e.yon.z; if (a < -S * 0.6 || a > e.yol) continue; if (Math.abs(ry) > S * 0.55) continue; if (Math.abs(rx * e.dh.x + rz * e.dh.z) > S * 1.7) continue;
        yik(c, e.yon); }
      if (e.yol > 15) { burst(e.grp.position.clone(), '#ffb020', 10, 5); bitti = true; }
    } else if (e.tur === 'bomba') {
      const b = e.b; e.kv.scale.setScalar(BR * (1.6 + Math.random() * 1.4)); e.kv.material.color.setHSL(0.1 + Math.random() * 0.05, 1, 0.6);
      if (b.boom || b.sunk || b.t > 3) { const p = b.boom || b.mesh.position.clone(); b.mesh.visible = false; b.t = 99; ggPatla(p); bitti = true; }
    } else if (e.tur === 'halka') {
      e.t += dt; const k = Math.min(1, e.t / 0.5);
      e.h1.scale.setScalar(1 + k * 6); e.h1.material.opacity = (1 - k) ** 1.5; e.h2.scale.setScalar(1 + k * 8); e.h2.material.opacity = 0.8 * (1 - k) ** 2;
      if (k >= 1) bitti = true;
    } else if (e.tur === 'simsek') {
      e.t += dt;
      if (e.t >= 0 && !e.vurdu) { e.vurdu = true; if (!ggCarp(e)) bitti = true; }
      if (e.grp) { const op = Math.max(0, 1 - e.t / 0.4) * (0.6 + Math.random() * 0.4); for (const m of e.grp.userData.m) m.opacity = op; if (e.t > 0.4) bitti = true; }
    }
    if (bitti) { ggSil(e); GGA.splice(i, 1); }
  }
}
// ---------------- v3.16: Yeni sekil karti ----------------
// Bolumde ilk kez gorulen sekil ailesi icin, oyuna baslamadan once kart: donen 3B sekil, adi ve ne yaptigi.
// Onizleme ana cizici ile ekranin kosesine cizilip 2B tuvale kopyalanir (ayni malzeme ve isik ortami), sonra ana sahne ustune cizilir.
const PRV = { on: false };
// v12.54 (Adem: 'Kayan Platform kartinda sandik var, tutarsiz'): platform mekaniklerinde donen blok yerine platformun hareketi cizilir
const MEKSVG = { m_kay: 'kay', m_asansor: 'asa', m_daire: 'dai', m_don: 'don', m_iki: 'iki', m_uc: 'uc' };
function mekSvg(a) {
  if (!document.getElementById('mksvcss')) { const s = document.createElement('style'); s.id = 'mksvcss';
    s.textContent = '.mksv{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;animation:ysnGel .6s cubic-bezier(.2,1.5,.4,1) .3s both}.mksv svg{width:92%;height:92%;overflow:visible}.mksv .mp{transform-box:fill-box;transform-origin:50% 100%}' +
      '.mk-kay .mp{animation:mkKay 2.6s ease-in-out infinite}@keyframes mkKay{0%,100%{transform:translateX(-36px)}50%{transform:translateX(36px)}}' +
      '.mk-asa .mp{animation:mkAsa 2.6s ease-in-out infinite}@keyframes mkAsa{0%,100%{transform:translateY(22px)}50%{transform:translateY(-26px)}}' +
      '.mk-dai .mp{animation:mkDai 3.2s linear infinite}@keyframes mkDai{0%,100%{transform:translate(-32px,0)}25%{transform:translate(0,-24px)}50%{transform:translate(32px,0)}75%{transform:translate(0,18px)}}' +
      '.mk-don .mp{transform-origin:50% 50%;animation:mkDon 2.8s ease-in-out infinite}@keyframes mkDon{0%,100%{transform:scaleX(1)}50%{transform:scaleX(-1)}}' +
      '.mk-iki .ms,.mk-uc .ms{animation:mkSal 2.4s ease-in-out infinite}@keyframes mkSal{50%{transform:translateY(-6px)}}';
    document.head.appendChild(s); }
  const t = MEKSVG[a], blk = (x, y, w, h, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + c + '" stroke="#5a3a12" stroke-width="2"/>';
  const plat = (cx, k, cl) => '<g transform="translate(' + (cx - 0) + ' ' + 180 * (1 - k) + ') scale(' + k + ')"><g class="' + (cl || 'mp') + '">' +   // v12.99: CSS animasyonu transform niteligini eziyordu, platform kartin soluna tasiyordu
    blk(-14, 128, 28, 52, '#1c8796') + '<rect x="-62" y="112" width="124" height="18" rx="9" fill="#2fc4cf" stroke="#0b5f6b" stroke-width="3"/>' +
    blk(-44, 80, 28, 32, '#f0a33b') + blk(-14, 80, 28, 32, '#e8574a') + blk(16, 80, 28, 32, '#4c9fe6') + blk(-30, 50, 28, 30, '#86cf4a') + blk(0, 50, 28, 30, '#f4d14a') + '</g></g>';
  const ok = (d) => '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>';
  let ic = '';
  if (t === 'iki') ic = plat(72, 1) + plat(164, 0.55, 'ms');
  else if (t === 'uc') ic = plat(36, 0.55, 'ms') + plat(100, 0.9) + plat(164, 0.55, 'ms');
  else ic = plat(100, 1) + (t === 'kay' ? ok('M38 194h124M50 184l-12 10 12 10M150 184l12 10-12 10') : t === 'asa' ? ok('M176 70v100M166 82l10-12 10 12M166 158l10 12 10-12') : t === 'don' ? ok('M60 30a52 22 0 1 0 80 0M140 30l-2-14M140 30l-14 2') : ok('M40 194a60 26 0 1 0 120 0'));
  return '<svg class="mk-' + t + '" viewBox="0 0 200 210" aria-hidden="true">' + ic + '</svg>';
}
function blokMesh(col) {
  const kd = KIND[col], sk = kd && kd.sek ? SEK.al(col) : null, gl = kd && kd.cam, isE = kd && kd.esya, kp = KEEP[col] && MOD[col] ? fitKeep(col) : null, mg = sk || gl || kp || isE ? null : fitCube(kd ? col : 'kup'), isF = col === 'fici' && !mg;
  return sk ? new THREE.Mesh(sk.geo, sk.mat) : gl ? makeGlass(gl) : kp ? new THREE.Mesh(kp, MOD[col].mat) : isE ? makeJar() : mg ? new THREE.Mesh(mg, kd ? MOD[col].mat : kupModelMat(col)) : new THREE.Mesh(isF ? FICIGEO : CUBEGEO, kd ? kindMat(col) : kupMat(col));
}
function prvKur() {
  if (PRV.sc) return;
  PRV.sc = new THREE.Scene(); PRV.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); PRV.cam.position.set(0, 1.1, 5.2); PRV.cam.lookAt(0, 0, 0);
  PRV.sc.add(new THREE.HemisphereLight('#ffffff', '#8a6a9a', 1.6)); const d = new THREE.DirectionalLight('#fff4e0', 2.6); d.position.set(3, 5, 4); PRV.sc.add(d);
  const r2 = new THREE.DirectionalLight('#9fd4ff', 1.2); r2.position.set(-4, 2, -3); PRV.sc.add(r2);
  PRV.grp = new THREE.Group(); PRV.sc.add(PRV.grp);
}
function prvGoster(col, cv, mod) {
  prvKur(); while (PRV.grp.children.length) PRV.grp.remove(PRV.grp.children[0]);
  let m; try { if (col && col.isObject3D) { m = col.clone(true); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); m.updateMatrixWorld(true); } else m = blokMesh(col); } catch (e) { return; }   // v12.54: engel modeli de
  PRV.sc.environment = scene.environment || null;
  const obj = !!(col && col.isObject3D), b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), k = (obj ? 2.3 : 1.6) / Math.max(z.x, mod === 'zincir' ? z.x : z.y, z.z, 0.01);
  if (mod === 'zincir') c.y = b.min.y + z.x * 0.55;   // v12.54: zincirli engel (kalkan, capa): zincir kadrajin disinda, sarkan parca ortada
  m.position.copy(c).multiplyScalar(-k); m.scale.multiplyScalar(k); PRV.grp.add(m); PRV.grp.rotation.set(obj ? 0.08 : 0.12, obj ? 0 : 0.6, 0); PRV.obj = obj ? (mod || 'sal') : '';   // v12.54: engel onden gorunur
  PRV.cv = cv; PRV.cx = cv.getContext('2d'); PRV.t = 0; PRV.on = true;
}
function prvKare(dt) {
  if (!PRV.on || !PRV.cv || !PRV.cv.isConnected) { PRV.on = false; return; }
  PRV.t += dt; if (PRV.obj === 'don') PRV.grp.rotation.z -= dt * 1.1; else if (PRV.obj) PRV.grp.rotation.z = 0.28 * Math.sin(PRV.t * 1.6); else PRV.grp.rotation.y += dt * 1.3; PRV.grp.position.y = Math.sin(PRV.t * 2.2) * 0.08;
  const pr = ren.getPixelRatio(), w = PRV.cv.width, wc = w / pr;
  ren.setScissorTest(true); ren.setScissor(0, 0, wc, wc); ren.setViewport(0, 0, wc, wc);
  const sh = ren.shadowMap.enabled; ren.shadowMap.enabled = false; ren.render(PRV.sc, PRV.cam); ren.shadowMap.enabled = sh;
  PRV.cx.clearRect(0, 0, w, w); PRV.cx.drawImage(glc, 0, glc.height - w, w, w, 0, 0, w, w);
  ren.setScissorTest(false); ren.setViewport(0, 0, innerWidth, innerHeight);
}
function yeniSekil() {
  if (K || TEST || Q.get('kart') === '0' || !g) return;
  if (!SV.gor) SV.gor = [];
  const yeni = []; for (const c of cubes) { const a = aileOf(c.col); if (a && !SV.gor.includes(a) && !yeni.some((y) => y[0] === a)) yeni.push([a, c.col]); }
  { const Yd = levelOf(LV); for (const y of (Yd && Yd.yeni) || []) { const [tp, ad] = y.split(':'); if (tp === 'mek' && AILE['m_' + ad] && !SV.gor.includes('m_' + ad)) yeni.unshift(['m_' + ad, mucDeg(MEKBLOK[ad] || 'ksSandik')]); }
    const sh = !(TANITQ && TANIT[LV]) && SKS[LV] && (SKS[LV][3] === 'hizli' ? 'kay' : SKS[LV][3]); if (sh && sh !== 'sabit' && AILE['m_' + sh] && !SV.gor.includes('m_' + sh)) yeni.unshift(['m_' + sh, MEKBLOK[sh] || 'ksSandik']); }   // v12.1: platform hareketinin ilk geldigi bolumde tanitim karti   // v5.0: yeni mekanik karti
  if (!yeni.length) return yeniEngel();
  yeni.length = Math.min(yeni.length, 3);   // v4.5: bir bolumde en cok 3 yeni blok karti; kalanlar sonraki bolumlerde
  const goster = (n) => {
    const [a, col] = yeni[n], [ad, ne] = AILE[a]; SV.gor.push(a); save();
    const pr = Math.min(2, ren.getPixelRatio()), px = Math.round(200 * ren.getPixelRatio());
    // v4.5: (Adem 13 Kas) "Yeni Blok!" karti: sahne kararir, baslik iner, blok isinlarin ortasinda doner, aciklama ve Devam Et
    const E = document.createElement('div'); E.id = 'ysn';
    E.innerHTML = (KAL3 ? '<div class="ysn-kart">' : '') + '<div class="ysn-bas">' + (a.startsWith('m_') ? 'Yeni Mekanik!' : 'Yeni Blok!') + '</div><div class="ysn-ad">' + ad + '</div><div class="ysn-sah"><div class="ysn-isin"></div><div class="ysn-par"></div>' +
      [[12, 18, 0], [80, 10, 0.5], [88, 64, 1], [8, 72, 0.3], [62, 86, 0.8]].map(([l, t, d]) => '<i class="ysn-ys" style="left:' + l + '%;top:' + t + '%;animation-delay:' + d + 's"></i>').join('') +
      '<canvas id="yscv" width="' + px + '" height="' + px + '"></canvas></div><div class="ysn-ne">' + ne + '</div><button class="ysn-dv" id="ysok">Devam Et</button>' + (KAL3 ? '</div>' : '');
    document.body.appendChild(E); requestAnimationFrame(() => E.classList.add('on'));
    if (MEKSVG[a]) { const cv = $('yscv'), d = document.createElement('div'); d.className = 'mksv'; d.innerHTML = mekSvg(a); cv.replaceWith(d); } else prvGoster(col, $('yscv')); sfx('bonus'); buzz(25); setTimeout(() => { if (E.isConnected) sfx('bonus'); }, 320);
    const kapa = () => { if (E.classList.contains('cik')) return; sfx('tik'); E.classList.add('cik'); setTimeout(() => { PRV.on = false; E.remove(); if (n + 1 < yeni.length) setTimeout(() => goster(n + 1), 180); else yeniEngel(); }, 300); };
    E.addEventListener('pointerdown', (ev) => { if (performance.now() - t0 > 900 || ev.target.id === 'ysok') kapa(); }); const t0 = performance.now();
  };
  // v5.0: (ilk acilista) "Yeni Blok!" karti ana sayfanin ustunde cikiyordu: ana sayfa / bolum karti kapanana kadar bekler.
  // Bu arada baska bolum baslarsa (g degisirse) bu bekleme iptal olur, kart yeni bolumle gelir.
  const g0 = g, bekle = () => { if (g !== g0) return; const mz = $('merkez'), mp = $('mpop'), kz = $('mkazan');
    if ((mz && mz.classList.contains('on')) || (mp && mp.classList.contains('on')) || (kz && kz.classList.contains('on'))) {   // v8.1: kazanma sahnesi de beklenir
      setTimeout(bekle, 400); return; } goster(0); };
  setTimeout(bekle, 450);
}
function ggOnce() {
  if (K || TEST || Q.get('gg') === '0') { ggHud(); return; }
  ggKur(); const s = ggSay(), sec = new Set();
  const maliyet = () => { let m = 0; for (const k of sec) if (!(s[k] > 0)) m += ggT(k).fiyat; return m; };
  modal('<div class="rib">Bölüm ' + LV + '</div><h2>' + (g.ad || '') + '</h2><p>Güçlendirici seç</p><div class="ggk">' +
    GGT.map((t) => '<button class="gt gt-' + t.k + '" data-k="' + t.k + '"><span class="hl"></span><i>' + t.ic + '</i>' + (s[t.k] > 0 ? '<span class="n">' + s[t.k] + '</span>' : '<span class="p"><em class="coin"></em>' + t.fiyat + '</span>') + '<span class="ok">✓</span></button>').join('') +
    '</div><p class="kasa"><em class="coin"></em> <b id="ggal">' + (SV.altin || 0) + '</b></p><button class="btn" id="ggo">Oyna</button>');
  for (const el of document.querySelectorAll('.gt')) el.onclick = () => {
    const k = el.dataset.k;
    if (sec.has(k)) { sec.delete(k); el.classList.remove('on'); sfx('tik'); }
    else { sec.add(k); if (maliyet() > (SV.altin || 0)) { sec.delete(k); ggCal(el, 'salla'); buzz([40, 40, 40], 0); sfx('tik'); return; } el.classList.add('on'); ggCal(el, 'bas'); sfx('bonus'); buzz(30); }
    $('ggal').textContent = (SV.altin || 0) - maliyet();
  };
  $('ggo').onclick = () => {
    sfx('tik'); closeModal();
    const nm = $('nm'); nm.classList.remove('on'); void nm.offsetWidth; if (BASYAZI) nm.classList.add('on');
    let gec = 0;
    for (const t of GGT) { if (!sec.has(t.k) || !ggOde(t.k)) continue;
      if (t.k === 'yildirim') { const gg0 = g; setTimeout(() => { if (g === gg0 && g.state === 'play') ggYildirim(); }, 900); }
      else { const k = t.k; setTimeout(() => { if (g && g.state === 'play') { ggCal(ggT(k).el, 'bas'); ggUygula(k); ggHud(); sfx('bonus'); } }, 250 + gec * 200); gec++; } }
    ggHud();
  };
  ggHud();
}
if ($('re')) $('re').onclick = () => start(LV);
$('home').onclick = () => { if (K) location.href = '../'; else if (M) { if (g && g.state === 'play') { sfx('tik'); M.duraklat(); } } else start(LV); };

// dokunma: once kuplere, yoksa yapinin onundeki dikey duzleme nisan alinir
const ray = new THREE.Raycaster(); ray.layers.enableAll(); const NDC = new THREE.Vector2(), AIMPL = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.0);
function aimAt(cx, cy) {
  NDC.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(NDC, cam);
  const hits = ray.intersectObjects(cubes.filter((c) => !c.gone).map((c) => c.mesh), true);
  if (hits.length) return hits[0].point.clone().addScaledVector(ray.ray.direction, 0.3);
  const p = new THREE.Vector3(); return ray.ray.intersectPlane(AIMPL, p) ? p : null;
}
// v6.23: (Adem 8 Kas: ses ve titresim cikmiyor) telefonlarda tarayici sesi ancak parmak kalkinca (pointerup/touchend/click) acar;
// eskiden ses sadece pointerdown'da aciliyordu, iPhone'da hic acilmiyordu. Simdi her dokunusta (kart dugmeleri dahil) acilir,
// iPhone'da sessiz anahtar acikken de calar (audioSession 'playback'); sesi kapatmak icin ust kosedeki hoparlor dugmesi.
function sesAc() {
  if (SV.sessiz) return;
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (x) {}
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); decodeAll(); } catch (x) { return; } }
  if (AC.state !== 'running') { const r = AC.resume(); if (r && r.catch) r.catch(() => {}); }
  if (!AC._kilit) { AC._kilit = 1; try { const b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0); } catch (x) {} }   // eski iOS: sessiz bir ornek calinca kilit acilir
}
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, sesAc, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { const v = $('bgv'); if (v && $('bg').classList.contains('vid')) { if (document.hidden) v.pause(); else v.play().catch(() => {}); }   // v6.29: ekran kapaliyken fon videosu durur
  if (!AC) return; if (document.hidden) { AC.suspend(); if (MZ) MZ.el.pause(); if (SR) SR.el.pause(); } else if (!SV.sessiz) { AC.resume().catch(() => {}); if (MZ && !SV.muziksiz) muzikBasla(); } });   // v3.13: arka planda muzik dosyalari da durur
function sesDugme() { const b = $('ses'); if (b) b.textContent = SV.sessiz ? '🔇' : '🔊'; }
if ($('ses')) { sesDugme(); $('ses').onclick = () => { SV.sessiz = !SV.sessiz; save(); sesDugme(); if (SV.sessiz) { if (AC) AC.suspend(); } else { sesAc(); buzz(30); } }; }
// Blok Smash 1. asama: parmak ekranda kaldikca seri atis (shoot kendi 0.22 sn araligini korur); parmak kayarsa nisan da kayar.
let HOLD = null;
function holdTick() { if (!HOLD) return; if (g && g.state === 'play') { const p = aimAt(HOLD.x, HOLD.y); if (p) shoot(p); } requestAnimationFrame(holdTick); }
glc.addEventListener('pointerdown', (e) => {
  sesAc(); dokunTitre();
  const p = aimAt(e.clientX, e.clientY); if (p) shoot(p);
  const ilk = !HOLD; HOLD = { x: e.clientX, y: e.clientY, id: e.pointerId }; if (ilk) requestAnimationFrame(holdTick);
});
glc.addEventListener('pointermove', (e) => { if (HOLD && HOLD.id === e.pointerId) { HOLD.x = e.clientX; HOLD.y = e.clientY; } });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) glc.addEventListener(ev, (e) => { if (HOLD && HOLD.id === e.pointerId) HOLD = null; });

// ---------------- kamera ----------------
// platformun tamami ve altta Pofi ekrana sigar; dar (telefon) ekranda geriye cekilir
// v12.17 deneme (Adem 24 Kas: 'kamera test edelim'; Kingdom gibi biraz daha yukaridan): ?kam4=1 her bolumde egim KAM4 derece (?kpit= ile degisir). Eski: anahtarsiz (9 / pilotta en cok 13)
const KAM4 = Q.get('kam4') === '1' || Q.has('kpit'), KPIT = +(Q.get('kpit') || 18) * Math.PI / 180;
let CPITCH = KAM4 ? KPIT : 9 * Math.PI / 180, CAZ = 0; const CTG = new THREE.Vector3(); let CAMI = 0;   // PILOT: CPITCH/CAZ let (yalniz pilot kurulumunda degisir)   // v2.0: kamera acisi; CAMI: bolum basinda kisa donus
const YER = Q.get('yer') !== '0';   // v9.4 (Adem 19 Kas): referans oyundaki yerlesim olculdu (390x844 oraninda): tabla ust yuzu ekranin %64'u, yapi tepesi en fazla ~%15, namlu agzi ~%81, araba ekran genisliginin ~%46'si. ?yer=0 eski yerlesim
// v11.4 (Adem 22 Kas: 'kamera yaklastirma'; rakipte yapi ekranin %80-90'i): yapi ekran genisliginin ~%80'ini doldurur; bir blok ekranin en cok
// %11.5'i (390 pikselde 45) olur ki kucuk yapi dev gorunmesin (v10.23 sikayeti). Varsayilan (Adem 23 Kas), eski ?kam2=0. ?kam2b= yarim genislik tabani (kucuk = yakin)
// v12.2 (Adem 23 Kas: 'ilk bolumlerde kamera cok yakin'; Kingdom/Pirate Smash ekranlari): kamera yapiyi degil platformu cercevelr, bir blok en cok
// ekranin %8.8'i (~34 px). Kucuk yapi genis platformun ortasinda kucuk durur. Eski (v11.4) hal: ?kam3=0
const KAM3 = Q.get('kam3') !== '0' && Q.get('kam2') !== '0' && Q.get('kam') !== '0';
// v12.94 (Adem 2 Ara: 'rakiple birebir ayni olcu'): rakip ekranlarinda bir blok ekran eninin %10.9'u (390 pikselde ~42), yapi enin %98'ine kadar, tepesi ustten %12'ye kadar. Eski (v12.2) hal: ?kam5=0
const KAM5 = KAM3 && Q.get('kam5') !== '0';
// v12.98 (Adem: 'kupler referanstaki gibi buyuk'): kamera platform kenarlarini degil kupleri cerceveler. Eski: ?buyuk=0
const BUYUK = Q.get('buyuk') !== '0';
const KAM2 = Q.get('kam2') !== '0' && Q.get('kam') !== '0', KAM2B = +(Q.get('kam2b') || S / (KAM5 ? 0.109 : KAM3 ? 0.088 : 0.115) / 2), KAM2Y = KAM5 ? 0.98 : KAM3 ? 0.88 : 0.94;
const YER_TABLA = 1 - 2 * 0.64, YER_TEPE = 1 - 2 * (KAM5 ? 0.12 : 0.15), YER_NAMLU = 1 - 2 * (TOP4 ? +(Q.get('t4y') || 0.83) : 0.86);   // namlu agzi %86: arabanin ust ucu (arkadan bakista kubbe) ~%81'e gelir
const CGAP = 8;   // v6.27: (Adem) platform ile top arabasi arasi her bolumde esit (kupler arabanin uzerine devriliyordu)
const YAW = 0;   // v6.2: (Adem) platform kameraya duz baksin; derinligi yukaridan bakis acisi verir
function fit() {
  if (K && K.hazir()) return K.fit();
  // v6.2: 1) kamera: 13 derece yukaridan, tam karsidan. Yapinin tepesi ile platformun alt kenari ekranin ortasina (biraz yukari) oturur,
  //          yapi ekrana sigana kadar geri cekilir. 2) top arabasi: kameradan yapiya olan yolun ~%30'unda, ekran genisliginin ~%40'i kadar,
  //          namlu ucu ekranin alttan ~%24'unde. Platformla arasinda her zaman bosluk kalir.
  const W = innerWidth, H = innerHeight; ren.setSize(W, H, false); cam.aspect = W / H;
  const HF = 52;
  cam.fov = Math.max(42, Math.min(92, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(HF * Math.PI / 360) / cam.aspect)))); cam.updateProjectionMatrix();
  const pitch = CPITCH,   // v2.0: kamera yukaridan ve yandan bakar: bloklarin ustu ve yani gorunur (gercek 3B)
    dir = new THREE.Vector3(Math.sin(CAZ) * Math.cos(pitch), Math.sin(pitch), Math.cos(CAZ) * Math.cos(pitch)), thx = Math.tan(cam.fov * Math.PI / 360) * cam.aspect;
  const V = new THREE.Vector3(), tg = new THREE.Vector3();
  const yD = levelOf(LV), reach = yD && yD.don ? Math.hypot(R, RZ) : RZ;   // donen platformda kose disari tasar
  const PC = PLT && PLT.cerceve();   // PILOT: yapinin ve adalarin butun koseleri
  const tops = PC || [[-R, TOPY + 0.2, -(FONYENI ? Math.max(RZ, RZB) : RZ)], [R, TOPY + 0.2, -(FONYENI ? Math.max(RZ, RZB) : RZ)], [-R, TOPY + 0.2, RZ], [R, TOPY + 0.2, RZ]], bots = PC || [[-R, -0.8, RZ], [R, -0.8, RZ]];
  // v9.4 YER: ana oyunda cerceve platformun yaricapina (R, engeller dahil genis olabilir) degil, kuplerin gercek kutusuna gore; yapi yatayda ortalanir
  let CX = 0, YB = null;
  if (YER && !PC && cubes.length) { const bb = new THREE.Box3(); for (const c of cubes) if (!c.out && !c.gone) bb.expandByPoint(V.set(c.body.position.x, c.body.position.y, c.body.position.z)); bb.expandByScalar(S * 0.6);
    if (KAM2 && !bb.isEmpty()) {   // hareket payi: kayan platform yana, asansor yukari, donen platform kosegen kadar
      let kx = 0, ky = 0; for (const q of PLS) { if (q.kay) kx = Math.max(kx, q.kay.a || 0); if (q.asn) ky = Math.max(ky, q.asn.a || q.asn || 0); }
      if (yD && yD.don) { const mx = (bb.min.x + bb.max.x) / 2, r = Math.hypot(bb.max.x - mx, Math.max(Math.abs(bb.min.z), Math.abs(bb.max.z))); bb.min.x = mx - r; bb.max.x = mx + r; bb.max.z = Math.max(bb.max.z, r); bb.min.z = Math.min(bb.min.z, -r); }
      bb.min.x -= kx; bb.max.x += kx; if (ky > 0 && ky < 20) bb.max.y += ky;
      if (KAM3 && !BUYUK && PLS[0]) { const p0 = PLS[0]; bb.min.x = Math.min(bb.min.x, (p0.x || 0) - (p0.gx || p0.r)); bb.max.x = Math.max(bb.max.x, (p0.x || 0) + (p0.gx || p0.r)); }   // v12.2: platformun tamami gorunur
    }
    if (!bb.isEmpty()) { YB = bb; CX = (bb.min.x + bb.max.x) / 2; const mz = Math.max(RZ, bb.max.z);
      tops.length = 0; for (const x of [bb.min.x, bb.max.x]) for (const z of [bb.min.z, mz]) tops.push([x, bb.max.y, z]); bots.length = 0; bots.push([bb.min.x, -0.8, mz], [bb.max.x, -0.8, mz]); } }
  const yOf = (p) => V.set(p[0], p[1], p[2]).project(cam).y;
  const place = (d, ty) => { tg.set(PC ? PLT.hedef[0] : CX, ty, PC ? PLT.hedef[1] : 0);   /* PILOT: yapi ekranda yatayda ortalanir */ CTG.copy(tg); cam.position.copy(tg).addScaledVector(dir, d); cam.lookAt(tg); cam.updateMatrixWorld(true); };
  const foY = fonOf(LV), ayak = foY && foY.yeni ? 1 - 2 * fonPx(0.5, foY.cy)[1] / H : null;
  // v10.23 (Adem 20 Kas: 'bazi bolumlerde platform cok yakin, ideal mesafe 1196'): kamera hicbir bolumde 1196'daki uzakliktan yakina gelmez
  // (yakin kamera kucuk yapiyi dev gosteriyordu). Ekrandaki olcek her bolumde ayni; yalniz yapi sigmazsa geri cekilir. Eski hal: ?kam=0
  let d = YER ? Math.max(6, reach + 3, Q.get('kam') === '0' || (PC && !KAM3) ? 0 : KAM2 ? Math.max(KAM2B / thx, (reach + CGAP + 3.2) / Math.cos(pitch)) : 10.6 / thx) : PC ? 8 /* PILOT: yapi sigana kadar geri cekilir; araba yuksekte, platforma degmez */ : Math.max(8, (reach + CGAP + 3.5) / Math.cos(pitch));   // kamera, arabaya yer kalacak kadar geride baslar
  for (; d < 120; d += 0.25) {
    let lo = -10, hi = TOPY + 10;
    // v3.19: resim fonda platform ayagi (0, GY, 0) resimdeki bos yuvarlak zeminin ortasina oturur (ekranda sabit nokta); kamera yapi sigana kadar geri cekilir
    if (YER) { const PY = PC ? PLT.ustY : 0, PZ = PC ? RZ : (YB ? Math.max(RZ, YB.max.z) : RZ), PX = PC ? PLT.hedef[0] : CX;   // v9.4: tabla on kenari ekranda sabit yukseklikte (referans), kamera yapi sigana kadar geri cekilir
      for (let it = 0; it < 28; it++) { const ty = (lo + hi) / 2; place(d, ty); if (yOf([PX, PY, PZ]) > YER_TABLA) lo = ty; else hi = ty; } }
    else if (PC) { const hd = -0.7 + (TC.ustF != null ? TC.ustF : 0.24) + 0.012;   /* v8.7 (Adem 19 Kas): top arabasinin yeri sabit; kamera yukari/asagi kayar, platform yuzeyi arabanin hemen ustunde */
      for (let it = 0; it < 28; it++) { const ty = (lo + hi) / 2; place(d, ty); if (yOf([PLT.hedef[0], PLT.ustY, RZ]) > hd) lo = ty; else hi = ty; } }
    else if (ayak != null) { for (let it = 0; it < 28; it++) { const ty = (lo + hi) / 2; place(d, ty); if (yOf([0, GY, 0]) > ayak) lo = ty; else hi = ty; } }
    else for (let it = 0; it < 28; it++) { const ty = (lo + hi) / 2; place(d, ty); const top = Math.max(...tops.map(yOf)), bot = Math.min(...bots.map(yOf)); if ((top + bot) / 2 > 0.13) lo = ty; else hi = ty; }
    place(d, (lo + hi) / 2);
    const top = Math.max(...tops.map(yOf)), bot = Math.min(...bots.map(yOf)), side = Math.max(...tops.concat(bots).map((p) => Math.abs(V.set(p[0], p[1], p[2]).project(cam).x)));
    if (YER) { if (top < YER_TEPE && side < (PC ? (KAM5 ? 0.98 : KAM2 ? 0.9 : Math.min(0.9, PLT.genis)) : KAM2 ? KAM2Y : 0.9)) break; }
    else if (top < 0.74 && (PC || ayak != null || bot > -0.46) && side < (PC ? PLT.genis : 0.92)) break;   /* PILOT: yapi ekran genisliginin ~%70'i */   // v6.5: yapi ekrani daha cok doldurur
  }
  // top arabasi
  if (TC.gun) {
    const dH = Math.hypot(cam.position.x, cam.position.z), dc = Math.max(2.8, Math.min(dH - (reach + CGAP), (dH - reach) / 3.6));   // v6.29: (Adem) gozle gorulen aralik her bolumde ayni: kameranin platforma uzakligi arabaya uzakliginin 3.6 kati
    const kW = (YER ? (TOP4 ? +(Q.get('t4w') || 0.3) : 0.36) : 0.4) * 2 * thx / TC.w0; let k = kW * dc; TC.holder.scale.setScalar(k); TC.k = k;
    for (let tur = 0; tur < (KAM4 ? 3 : 1); tur++) {   // v12.17 KAM4: yuksek egimde araba asagida kalir, gercek derinlik yatay uzakliktan buyuk; boy derinlige gore yeniden olculur (ekranda ayni genislik)
    if (tur) { cam.getWorldDirection(V); const dz = TC.holder.position.clone().sub(cam.position).dot(V); k = kW * dz; TC.holder.scale.setScalar(k); TC.k = k; }
    let lo = GY - 30, hi = cam.position.y; const tipY = YER ? YER_NAMLU : PC ? -0.7   /* v8.7 PILOT: top arabasi her bolumde ekranda ayni yerde; platform ona gore (kamera) hizalanir */
      : Math.max(-0.8, Math.min(-0.6, V.set(0, GY + 0.3, 2).project(cam).y - 0.16));   // v6.29: (Adem) namlu ucu ekranda platform ayaginin altinda kalir, ayagin ustune binmez
    const UST = new THREE.Box3(), ustY = () => { UST.setFromObject(TC.gun); let m = -9; for (const x of [UST.min.x, UST.max.x]) for (const z of [UST.min.z, UST.max.z]) m = Math.max(m, V.set(x, UST.max.y, z).project(cam).y); return m; };
    for (let it = 0; it < 30; it++) { const by = (lo + hi) / 2; TC.holder.position.set(cam.position.x - Math.sin(CAZ) * dc, by, cam.position.z - Math.cos(CAZ) * dc); TC.holder.rotation.y = Math.PI + CAZ; TC.holder.updateMatrixWorld(true);
      const yy = trunkTip(V).project(cam).y; if (yy > tipY) hi = by; else lo = by; }
    TC.by = (lo + hi) / 2; TC.holder.position.y = TC.by; TC.holder.updateMatrixWorld(true);
    if (PC) TC.ustF = ustY() - tipY;   // v8.7: arabanin ekrandaki ust ucu, namlu ucunun ne kadar ustunde (kamera hizalamasi icin)
    }
    const ph = Math.max(0.2, (TC.by - GY) / TC.k); TC.pad.scale.y = ph; TC.pad.position.y = -ph / 2; TC.rim2.position.y = -ph + 0.12;
  }
  { const foH = fonOf(LV); if (FONYENI && foH && foH.yeni && !K) { const p0 = PLS[0]; V.set(p0 ? p0.x : 0, GY, p0 ? p0.z : 0).project(cam); fonHizala(foH, (V.x + 1) / 2 * innerWidth, (1 - V.y) / 2 * innerHeight); } }
  ZW = -1e9;   // v3.21: resimdeki su cizgisinin zemindeki yeri (kameradan resimdeki o noktaya isin, zemin duzlemiyle kesisim)
  if (foY && foY.yeni && foY.sy) { V.set(0, 1 - 2 * fonPx(0.5, foY.sy)[1] / H, 0.5).unproject(cam).sub(cam.position).normalize(); if (V.y < -1e-4) ZW = cam.position.z + V.z * (GY - cam.position.y) / V.y; }
  cam.userData.base = cam.position.clone(); tilkiYer(); if (FONYENI) fonIsi(fonOf(LV));
  if (Q.has('olc')) { window.__zon = (x, z) => zoneAt(x, z); window.__px = (x, z) => zemPx(x, z); window.__fon = () => ({ B: BGT, zp: (fonOf(LV) || {}).zp }); window.__tur = () => cubes.map((c) => [c.col, +c.body.position.x.toFixed(1), +c.body.position.y.toFixed(1)]); window.__cs = () => cubes.map((c) => [c.gone ? 1 : 0, c.out ? 1 : 0, c.landed || 0, +c.body.position.x.toFixed(1), +c.body.position.y.toFixed(1), +c.body.position.z.toFixed(1)]); window.__it = (vz, vx) => { for (const c of cubes) { c.body.wakeUp(); c.body.velocity.set(vx || (Math.random() - 0.5) * 3, 5, vz); } }; }
  if (Q.has('olc')) window.__kam = { YB: YB && [YB.min.toArray(), YB.max.toArray()], S, cam: cam.position.toArray(), tg: CTG.toArray(), fov: cam.fov, R, RZ };
}
addEventListener('resize', fit); fit();

// ================= v6.27 KALITE (Adem 8 Kas: ticari kalite; once yalniz 1. bolumde) =================
// Darbe siddeti (s) ses, titresim, kamera ve kisa donmayi birlikte belirler. ?kalite=0 eski hal, ?kalite=1 her bolumde.
const KAL = () => !K && Q.get('kalite') !== '0';   // v2.0: vurus hissi her bolumde
let VS = 1, RS = 1, TS = 1, HS = 0, FP = 0;   // ses carpani, perde carpani, zaman olcegi, donma suresi, gorus acisi vurusu
const MAT_P = { tahta: { v: 1, r: 1, w: 1 }, tas: { v: 1.15, r: 0.88, w: 1.2 }, metal: { v: 0.95, r: 1.06, w: 1.15 }, cam: { v: 0.9, r: 1.14, w: 0.8 }, buz: { v: 0.9, r: 1.1, w: 0.85 } };
const MAT_H = { tahta: (s) => [Math.round(30 + 24 * s)], tas: (s) => [Math.round(40 + 36 * s)], metal: (s) => [34, 26, Math.round(30 + 20 * s)], cam: (s) => [30, 20, 30, 20, Math.round(26 + 12 * s)], buz: (s) => [28, 18, Math.round(28 + 14 * s)] };
function withS(s, rs, fn) { const a = VS, b = RS; VS = s; RS = rs; try { fn(); } finally { VS = a; RS = b; } }
let HST = -9;
function hitstop(sec) { const n = performance.now() / 1000; if (PLT && n - HST < 0.6) return;   /* v8.8: sinir yalniz pilotta */ HST = n; HS = Math.max(HS, sec); TS = 0.12; }   // v8.7 (Adem: ust uste atista oyun yavasliyordu): vurus donmasi en fazla 0.6 sn'de bir
function darbeHaptik(kind, s) { if (s < 0.35) return; buzz((MAT_H[matSnd(kind)] || MAT_H.tahta)(Math.min(1.4, s)), 70); }
// bir kupun baska bir seye carpma sesi: yalniz yeterince sert ve sik degil; kirilacak cam/kavanoz kendi kirilma sesini cikarir
function darbeSesi(c, vn) {
  if (!g || !g.armed || c.out || vn < 4) return; const now = performance.now(); if (c.sndT && now - c.sndT < 140) return;
  const m = matSnd(c.kind); if (m === 'cam' || m === 'buz') return; c.sndT = now;
  if (KLANKKUP && MATSND[c.kind] === 'metal') { klank(Math.min(1, vn / 18), 1150); return; }   // v6.8: metal kup (altin patili) gercek metal sesi
  const s = Math.min(1, vn / 18) * 0.7, mp = MAT_P[m] || MAT_P.tahta;
  withS(s * mp.v, mp.r * (1.08 - 0.14 * s), () => sfx('kir', c.kind));
}
const SHV = new THREE.Vector3();
// yumusak kamera sarsintisi: siddet karesiyle artar (hafif darbede neredeyse yok, agirda belirgin), rastgele sicrama yok
function shakeK() { const T = Math.min(1, shake / 0.6), a = 0.32 * T * T, t = performance.now() / 1000; return SHV.set((Math.sin(t * 31) + 0.5 * Math.sin(t * 47 + 1.3)) / 1.5 * a, (Math.sin(t * 37 + 2.1) + 0.5 * Math.sin(t * 53)) / 1.5 * a, 0); }
function fovK(dt) { if (FP > 0.01) FP *= Math.exp(-dt / 0.18); else FP = 0; }   // v3.21: gorus acisi vurusu artik kamerada degil, butun ekranda (ekranSars)
// v3.21: (Adem: platform sallaniyor) sarsinti kamerayi oynatinca 3B platform sabit resim fonun ustunde kayiyordu. Artik fon, sahne ve
// on efekt katmani birlikte, ayni miktarda sarsilir: platform zeminine gore hic kipirdamaz, yalniz butun ekran kisaca titrer.
let EKS = 0;
function ekranSars() {
  const T = Math.min(1, shake / 0.6), a = 10 * T * T, t = performance.now() / 1000, f = (FP > 0.01 ? FP * 0.0035 : 0) + (ZOOM > 0 ? 0.07 * Math.sin(Math.PI * Math.min(1, (1.1 - ZOOM) / 1.1)) ** 0.6 : 0);   /* v7.0: son blokta hafif yakinlasma ve geri donus */
  if (a < 0.08 && f < 0.0005) { if (EKS) { EKS = 0; for (const id of ['bg', 'canli', 'gl', 'onfx']) { const e = $(id); if (e) e.style.transform = ''; } } return; }
  const x = (Math.sin(t * 31) + 0.5 * Math.sin(t * 47 + 1.3)) / 1.5 * a, y = (Math.sin(t * 37 + 2.1) + 0.5 * Math.sin(t * 53)) / 1.5 * a, sc = 1 + a * 0.0025 + f;   /* v4.9: (Adem 14 Kas: atista ekran titriyor) kucuk sarsintida bile ekran birden %2,5 buyuyordu; buyutme artik sarsintiyla orantili */
  const tr = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + sc.toFixed(4) + ')'; EKS = 1;
  for (const id of ['bg', 'canli', 'gl', 'onfx']) { const e = $(id); if (e) e.style.transform = tr; }
}
// top kupe carpinca: malzemeye gore agirlik, ses, titresim, kisa donma, gorus acisi vurusu
function impactK(b, e) {
  const c = b.hc, vn = e && e.contact ? Math.abs(e.contact.getImpactVelocityAlongNormal()) : 45, mp = MAT_P[matSnd(c ? c.kind : null)] || MAT_P.tahta, s = Math.min(1.4, vn / 70) * mp.w;
  wakeAll(b.body.position); g.busy = 2.5;
  const p = new THREE.Vector3().copy(b.body.position); hitFlash(p); HIS.vurus(p, b.dir, malzOf(c && c.kind), s);
  mikroSars(0.08 + 0.07 * Math.min(1, vn / 70), 120); SONVUR.copy(p);   // v10.44: hiza orantili tok mikro sarsinti
  withS(Math.min(1.3, 0.75 + 0.3 * s), 1.04 - 0.1 * Math.min(1, s), () => sfx('hit')); if (KLANKKUP && c && MATSND[c.kind] === 'metal') klank(Math.min(1.2, 0.6 + 0.4 * s), 1150);
  if (VRA()) { if (SADE) VR.bum(s); else VR.vurus(p, s); hitstop(Math.min(0.085, 0.05 + 0.03 * s)); }   // v7.0: her vurusta kisa donma + sok halkasi + bum (ekran sarsintisi eklenmez)
  buzz([Math.round(40 + 16 * s), 26, 34], 0); if (s > 0.7) { shake = Math.max(shake, 0.12 * s * s); hitstop(0.05 * Math.min(1, s)); }   /* v4.9: (Adem 14 Kas: atista ekran titriyor) siradan vuruslarda ekran sarsintisi, yakinlasma ve donma yok; yalniz cok sert vurusta hafif */
}
// kirilan kavanoz parcalarinin malzemeleri ilk kirilista derleniyordu (200 ms takilma): yuklenince bir kez gorunmez yerde derle
function isitmaParca(L) {
  const hold = L.map((x) => x.nd);
  for (const nd of hold) { nd.position.set(0, -80, 0); scene.add(nd); }
  try { scene.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'envMap']) if (m[k] && m[k].isTexture && !m[k].isCubeTexture) ren.initTexture(m[k]); }); ren.compile(scene, cam); } catch (e) {}
  for (const nd of hold) { scene.remove(nd); nd.position.set(0, 0, 0); }
}
// ilk darbede 200 ms takilma vardi (yeni golgelendirici ve doku yuklemesi): efekt malzemelerini kamera gormeden onceden hazirla
function isitma() {
  if (isitma.k) return; isitma.k = 1;
  const p = new THREE.Vector3(0, -80, 0);
  try { hitFlash(p); burst(p, '#fff3a0', 4, 2); shatter(p, '#cccccc', new THREE.Vector3(0, 1, 0), null, 4, null); splat(0, -80, 0, 1); } catch (e) {}
  scene.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap']) if (m[k] && m[k].isTexture) ren.initTexture(m[k]); });
  if (PRC) PRC.kare();   // v4.0: parcacik golgelendiricisi de ilk darbeden once derlensin
  try { ren.compile(scene, cam); } catch (e) {}
  const sp = SPL.pop(); if (sp) scene.remove(sp.m);
}
// ---------------- dongu ----------------
let last = 0, shake = 0, STARTT = 0;
// v4.7: gelistirici FPS sayaci (Ayarlar > Gelistirici > FPS sayaci); kapaliyken hicbir is yapmaz
const FPS = { el: null, n: 0, t: 0 };
function fpsGoster() {
  if (SV.fps && !Q.has('fps')) SV.fps = false;   // v10.41 (Adem: 'FPS 60 kaldir'): sayac oyuncuya hic gorunmez; gelistirici icin adres ?fps=1
  if (Q.has('fps')) SV.fps = true;
  if (SV.fps && !FPS.el) { FPS.el = document.createElement('div'); FPS.el.style.cssText = 'position:fixed;left:6px;top:calc(env(safe-area-inset-top,0px) + 6px);z-index:99999;padding:2px 7px;border-radius:6px;background:rgba(0,0,0,.6);color:#7cff7c;font:700 12px/1.3 monospace;pointer-events:none'; FPS.el.textContent = 'FPS ..'; FPS.n = 0; FPS.t = 0; document.body.appendChild(FPS.el); }
  else if (!SV.fps && FPS.el) { FPS.el.remove(); FPS.el = null; }
}
function fpsSay(ts) { if (!FPS.el) return; FPS.n++; if (!FPS.t) FPS.t = ts; const d = ts - FPS.t; if (d >= 500) { FPS.el.textContent = 'FPS ' + Math.round(FPS.n * 1000 / d); FPS.n = 0; FPS.t = ts; } }
fpsGoster();
function frame(ts) {
  fpsSay(ts);
  // v3.0: ana sayfa acikken ya da oyun duraklatilmisken sahne islemez ve cizilmez (telefon isinmasin); bolum kurulduktan sonraki ilk 2,5 sn haric (malzemeler derlensin)
  { const v = $('bgv'), dur = !!(M && M.durdur()); if (v && dur && !v.paused) v.pause(); else if (v && !dur && v.paused && $('bg').classList.contains('vid')) v.play().catch(() => {}); }   // v3.18: ana sayfa/duraklatma acikken fon videosu durur
  { const gi = $('bgisi'); if (gi) gi.classList.toggle('dur', !!(M && M.durdur())); }   // v3.19: menu acikken fon parlamasi durur
  if (M && M.durdur() && !$('ysn') && performance.now() - STARTT > 2500) { last = 0; if (!TEST) requestAnimationFrame(frame); return; }   // v8.1: 'Yeni Blok' karti acikken onizleme cizilsin
  const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016); last = ts;
  if (HS > 0) { HS -= dt; if (HS <= 0) TS = 1; }
  if (SLOW > 0) { SLOW = Math.max(0, SLOW - dt); if (HS <= 0) TS = SLOW > 0.35 ? 0.28 : 0.28 + 0.72 * (1 - SLOW / 0.35); }   // v7.0
  if (ZOOM > 0) ZOOM = Math.max(0, ZOOM - dt);
  if (K) K.kare(dt);   // v6.19: seyir, sallanan hedef, batma
  if (g && ENG.length) engKare(g.t);
  if (g) { g.t += dt; spin(dt); slide(dt); if (FONYENI) temaKare(); if (FONYENI || DENGEVAR) denge(dt); world.step(1 / 120, dt * TS, 8); if (SIRK.mesh) SIRK.mesh.quaternion.set(platBody.quaternion.x, platBody.quaternion.y, platBody.quaternion.z, platBody.quaternion.w); updateFuse(dt); updateDebris(dt); syncMeshes(); updateBalls(dt); ggKare(dt); updateCubes(dt); if (ASL) ASL.kare(dt); if (PLT) PLT.kare(dt); /* PILOT */ if (KM.bomba) KM.bomba.emissiveIntensity = 0.45 + 0.4 * Math.sin(g.t * 8); }
  if (!HIZLI) { updatePofi(dt); updateCannon(dt); updateTilki(dt); } updateParts(dt); updateFX(dt); if (C3F) { C3F.kare(dt); C3F.temasGolge(PLS, GY, !!(K || PLT || PILOTQ || (PLS[0] && PLS[0].asili)));   /* v12.85: asili bolumde tabla golgesi yok */ } if (!HIZLI) { updSea(dt); CDT += dt; if (++CN % 2 === 0 || !sahneBos()) { canliKare(CDT); CDT = 0; } }   /* v5.0: dogrulayicida yalniz fizik */   /* v6.29: fondaki kus/koyun katmani boştayken saniyede 30 kez */ if (flashLight.intensity > 0) flashLight.intensity = Math.max(0, flashLight.intensity - dt * 400);
  if (shake > 0) shake = Math.max(0, shake - dt * 1.4); if (cam.userData.base && !CAMI) { cam.position.copy(cam.userData.base); mikroUygula(dt); } ekranSars();
  rehberCiz();
  if (CAMI > 0 && cam.userData.base) { CAMI = Math.max(0, CAMI - dt); const k = CAMI / 1.6, a = 0.75 * k * k * (3 - 2 * k), b = cam.userData.base, dx = b.x - CTG.x, dz = b.z - CTG.z, c = Math.cos(a), sn = Math.sin(a); cam.position.set(CTG.x + dx * c + dz * sn, b.y + 2.2 * k * k, CTG.z - dx * sn + dz * c); cam.lookAt(CTG); if (CAMI === 0) { cam.position.copy(b); cam.lookAt(CTG); } }
  fovK(dt);
  // v6.29: (Adem: telefon cok isiniyor) hicbir sey kipirdamiyorsa golge haritasi yeniden cizilmez ve sahne saniyede 20 kez cizilir
  if (PRV.on) prvKare(dt);
  if (sahneBos()) { BOS++; if (BOS > 12) { ren.shadowMap.autoUpdate = false; if (BOS % 3) { if (!TEST) requestAnimationFrame(frame); return; } } }
  else { BOS = 0; ren.shadowMap.autoUpdate = true; prOlc(dt); }
  if (HIZLI) return;   // v5.0: dogrulayici (YP.run(sn, true)): fizik var, cizim yok
  if (scene.children.length !== HGN) { HGN = scene.children.length; halatGolge(); }   // v12.68: yeni eklenen platform / araba halatlari golge cizmesin
  if (PRC) PRC.kare(); ORNEK.guncelle(cubes); ren.render(scene, cam); tilkiCiz();
  if (!TEST) requestAnimationFrame(frame);
}
let BOS = 0, CN = 0, CDT = 0, HIZLI = false, HGN = -1;
// v5.3: cozunurluk 1.25 -> 1.75 oldu. Telefon bunu kaldiramiyorsa (hareketli sahnede ortalama 45 FPS alti) kendiliginden bir kademe duser: 1.75 -> 1.5 -> 1.25
const PRO = { n: 0, t: 0 };
function prOlc(dt) {
  if (TEST || !CILA) return; PRO.n++; PRO.t += dt; if (PRO.n < 150) return;
  const ort = PRO.t / PRO.n, pr = ren.getPixelRatio(); PRO.n = 0; PRO.t = 0;
  if (ort > 1 / 45 && pr > 1.3) { const y = pr > 1.9 ? 1.75 : pr > 1.6 ? 1.5 : 1.25; ren.setPixelRatio(y); ren.setSize(innerWidth, innerHeight, false); try { localStorage.setItem('bs_dpr', String(y)); } catch (e) {} }   // v12.68: 1.75 ara kademe, secilen deger saklanir (sonraki acilista takilmasin)
}
function sahneBos() {
  if (ENG.length || GGA.length || PRV.on) return false;
  if (CAMI > 0 || K || TEST || !g || g.don || g.salla || balls.length || FX.length || parts.length || DEB.length || shake > 0 || HS > 0 || (PAT && PAT.n) || SLOW > 0 || ZOOM > 0 || FP > 0.01 || flashLight.intensity > 0 || TC.rec > 0 || Math.abs(TC.aimYaw - TC.yaw) > 1e-3 || PF.holder.visible || (TK.t && TK.gor)) return false;
  for (const q of PLS) if (q.kay || q.asn) return false;
  for (const c of cubes) if (!c.out && (c.landed || c.fuse != null || (c.body.world && c.body.mass > 0 && c.body.sleepState === 0))) return false;
  return true;
}
// v4.7: bolumun kullandigi modeller (bolum dizilisi tohumdan, her seferinde ayni cikar). Korsan ve ?test modunda eskisi gibi hepsi.
function gerekliModel(L) {
  if (K || TEST) return Object.keys(MFILE);
  const s = new Set(['top', 'kup']);
  if (!KAIDE) { s.add('platform_sirk'); s.add('platform_3'); s.add(platAd(fonOf(L))); }   // kaide kapaliysa (?kaide=0) eski platform modelleri
  try {
    const list = convertLevel(levelOf(L).make(), L); if (!K) kapaliKur(list);
    for (const c of list) { const col = NOMETAL[c[3]] || c[3]; if (MFILE[col]) s.add(col); }
    if (kolaVar(L) && !kapaliMi('kola')) s.add('kola');
  } catch (e) { return Object.keys(MFILE); }
  return [...s];
}
let STARTN = 0;
function start(L) {
  L = Math.max(1, Math.min(K ? 1e9 : TOPLAM(), Math.floor(+L) || 1)); const n = ++STARTN;   // v5.0: oyun TOPLAM bolum
  if (!K && !PILOTQ && !TEST && L !== LV && !$('load') && ykGoster(SV.dost)) { requestAnimationFrame(() => setTimeout(() => { if (n === STARTN) start(L); }, 40)); return; }   // v12.57: baska bolume geciste hikaye karti; kurulum kart ekrana cizildikten sonra (agir kurulum ekrani kilitler)
  if (SKS[L] && PLTA && !PLTA.hazir(SKS[L][0])) { bolumYukle(L).then(() => { if (n === STARTN) start(L); }); return; }   // v9.0: sekil bolumunun verisi once iner
  if (!K && !SKS[L] && !mimMi(L) && L > BV.el && !BV.p.has(bvNo(L)) && Q.get('uret') !== 'eski') { bolumYukle(L).then(() => { if (n === STARTN) start(L); }); return; }   // bolum parcasi once iner
  const ks = gerekliModel(L);
  const bitti = () => { if (n !== STARTN) return; start0(L); ykKapat(); loadPieces(ks);
    setTimeout(() => { if (n === STARTN && L < TOPLAM()) bolumYukle(L + 1).then(() => { const s2 = gerekliModel(L + 1); modelYukle(s2).then(() => loadPieces(s2)); }); }, 2500); };   // sonraki bolum arkada hazirlanir, gecis beklemesiz olur
  if (ks.every((k) => MHAZIR.has(k) || !MFILE[k])) bitti(); else modelYukle(ks).then(bitti);
}
// v12.68 (performans): platform ve top arabasindaki burgulu halatlar (~45 bin ucgen) golge haritasina cizilmez; ekranda birkac piksel, golgeleri gorunmuyordu. Eski: ?halatg=1
function halatGolge() { if (Q.get('halatg') === '1') return; scene.traverse((o) => { if (o.isMesh && o.castShadow && /halat/i.test((o.name || '') + ' ' + ((o.parent && o.parent.name) || ''))) o.castShadow = false; }); }
function start0(L) {
  ggIade();
  LV = Math.max(1, Math.floor(+L) || 1); SV.L = LV; gorevKaydet(); save(); CAMI = 0; closeModal();   /* v3.21: (Adem) bolum acilinca kamera donmez, platform sabit gelir */ $('praise').innerHTML = '';
  setPofiCol(POFICOL[(LV - 1) % POFICOL.length]); buildLevel();
  $('hint').style.opacity = C3 && LV > 5 && !PILOTQ ? 0 : 1; SONDOK = performance.now();   // v12.82: her bolum basinda (yalniz kart yolunda degil): ilk 5 bolumde el hemen, sonra yalniz 6 sn atissizlikta
  if (OYUN_TILKI && !K && !TEST_TILKISIZ && seciliKarakter(SV.max) === 'tilki') tilkiGoster().then(() => { TK.gor = !!TK.t; tilkiDurum('oyun'); if (TK.t) TK.t.oyna('selam', 1.4); }); else TK.gor = false;
  engKur(LV, levelOf(LV));
  STARTT = performance.now(); dropBasla();   // v12.75 (?r2=1)
  if (PILOTQ) ggHud(); /* PILOT: guclendirici karti yok */ else if (M) { ggKur(); ggHud(); yeniSekil(); } else ggOnce();   // v3.0: guclendirici secimi bolum kartinda (merkez.js), bolum kurulmadan once
  if (KAL()) isitma();
}
if (!K) window.BSTUS = () => sfx('tik');   // v3.3: her dugmeye dokununca tus sesi (yapi/index.html)
// v4.8: (Adem 14 Kas, test-his secimi 5-3-5) dugmeye parmak degdigi an: kabarcik sesi + guclu titresim (65 ms); efekt yapi/index.html'de
if (!K) window.BSSES = () => { sesAc(); if (AC && !SV.sessiz) sfx('tik'); buzz(65, 70); };
function kabarcik() {
  const t = AC.currentTime, r = 1 + (Math.random() - 0.5) * 0.06;
  tone('sine', 320 * r, 1100, t, 0.11, 0.6); tone('sine', 600 * r, 1500, t + 0.03, 0.07, 0.25);
}
window.YP = { get ASL() { return ASL; }, catlakIz, c3Vur, zoneAt, fonFy, THREE, KIND, SEK, MOD, GLASS, get PATI() { return PATI; }, ORNEK, get M() { return M; }, SV, TK, tilkiDurum, gg: { bas: ggBas, uygula: ggUygula, GGA, say: ggSay }, K, ren, TC, cam, scene, cubes, balls, breakBlock, get g() { return g; }, get R() { return R; }, get RZ() { return RZ; }, get PLS() { return PLS; }, get ENG() { return ENG; }, GY: () => GY, start, shoot: (x, y, z) => shoot(new THREE.Vector3(x, y, z)), aimAt, run(sec, hz) { HIZLI = !!hz; let t = last || 0; for (let i = 0; i < Math.round(sec * 60); i++) { t += 1000 / 60; frame(t); } HIZLI = false; }, lv: (L) => levelOf(L), engelOf, BV, dene(L, v) { DENE = { L, Y: Object.assign({ veri: 1, engel: v.engel || [], make: () => v.c.map((x) => [x[0], x[1], x[2], x[3], x[4] || 0]) }, v) }; BV.Y.delete(L); UCACHE.delete(L); start0(L); }, get GONE() { return cubes.filter((c) => c.gone).length; }, kir(i) { breakBlock(cubes[i]); }, snap() { return glc.toDataURL('image/png'); } };
if (K) K.bagla({ THREE, CANNON, GLTFLoader, scene, world, cam, ren, sun, rim, MOD, PM, platBody, GB, cubes, balls, S, TC, KEEP, NENV, SV, save, $, Q, TEST,
  get g() { return g; }, get LV() { return LV; }, get GY() { return GY; }, set GY(v) { GY = v; GB.position.y = v; }, get shake() { return shake; }, set shake(v) { shake = v; },
  set TOPY(v) { TOPY = v; }, set R(v) { R = v; }, set RZ(v) { RZ = v; }, LEG, DIRT, KIND, splashSnd: (v) => AC && (K ? play('su', v + 0.2) : splashSnd(v)), dongu, play: (k, v, r) => AC && play(k, v, r),
  clearLevel, addCubes, hud, setPlat, sfx, play, chime, splash, ripple, bubble, foam, seaY, burst, confetti, modal, closeModal, start, buzz, spr, fx, trunkTip, wakeAll, FOAMT, SOFT, canvasTex, floatText, screenAt,
  get AC() { return AC; } });
// v3.0: acilis ekranindaki yukleme cubugu (index.html'deki BSYUK)
// PILOT v5.7 (17 Kas 2026): (Adem: top cisimlerin icinden geciyor) top 95 birim/sn ile bir fizik adiminda 0.8 birim ilerler (yaricapi 0.47).
// Bir adimda merkezi parcanin icine girebiliyordu; ozellikle silindir govdelerde (sutun, kavanoz, fici) carpisma yanlis yonden cozulup top icinden geciyordu.
// Her adimin sonunda topun onune isin atilir: sonraki adimda bir parcaya girecekse top o parcanin yuzeyine alinir; carpisma sonraki adimda, dogru yuzden cozulur.
const CCD = { a: new CANNON.Vec3(), b: new CANNON.Vec3(), r: new CANNON.RaycastResult(), o: { collisionFilterMask: 1, skipBackfaces: true } };
// v10.45 (Adem: '1465. bolumde top beyaz sutunun icinden geciyor'): koruma yalniz pilotta aciktaydi; ana oyunda 30 atisin 19'u geciyordu.
// Merkezi disbukey govdenin (silindir) icine dusen top cannon'da carpisma uretmez. Ana oyunda yalniz silindir govdelere; kutularda his ayni. ?ccd=0 eski
const CCDANA = Q.get('ccd') !== '0' && !K;
// v11.8 (fici): arkasi dolu silindire carpan topun hizini cozucu ayni adimda tam kesemiyor, adim sonunda merkezi silindirin icinde kaliyor ve temas
// kayboluyordu. Adim sonunda top kirilmamis bir silindirin icindeyse girdigi yuze geri konur, kalan hiz momentumu koruyarak parcaya aktarilir. ?sikis=0 eski
const SIKIS = Q.get('sikis') !== '0' && !K, SKV = new CANNON.Vec3(), SKO = new CANNON.Vec3(), SKQ = new CANNON.Quaternion();
function silindirdenCikar(b) {
  const bd = b.body, p = bd.position, on = b.onp;
  if (on) for (const c of cubes) {
    const s = c.sek, o = c.body; if (!s || !s.sil || c.out || c.fuse != null || !o.world) continue;
    const dx = p.x - o.position.x, dy = p.y - o.position.y, dz = p.z - o.position.z, R1 = s.r + s.h; if (dx * dx + dy * dy + dz * dz > R1 * R1) continue;
    o.quaternion.inverse(SKQ); SKV.set(dx, dy, dz); SKQ.vmult(SKV, SKV); const ry = s.h / 2, rr = Math.hypot(SKV.x, SKV.z);
    if (rr > s.r * 0.86 || Math.abs(SKV.y) > ry * 0.94) continue;
    SKO.set(on.x - o.position.x, on.y - o.position.y, on.z - o.position.z); SKQ.vmult(SKO, SKO); const ro = Math.hypot(SKO.x, SKO.z);
    if (ro < s.r && Math.abs(SKO.y) < ry) { SKO.copy(SKV); }   // zaten iceride: en yakin yandan
    let nx = 0, ny = 0, nz = 0;
    if (Math.abs(SKO.y) >= ry && ro < s.r) { ny = Math.sign(SKO.y); SKV.y = ny * (ry + BR * 0.8); }
    else { const q = Math.hypot(SKO.x, SKO.z) || 1; nx = SKO.x / q; nz = SKO.z / q; SKV.x = nx * (s.r + BR * 0.8); SKV.z = nz * (s.r + BR * 0.8); }
    o.quaternion.vmult(SKV, SKV); p.set(o.position.x + SKV.x, o.position.y + SKV.y, o.position.z + SKV.z);
    SKO.set(nx, ny, nz); o.quaternion.vmult(SKO, SKO);
    const v = bd.velocity, w = o.velocity, vr = (v.x - w.x) * SKO.x + (v.y - w.y) * SKO.y + (v.z - w.z) * SKO.z;
    if (vr < 0) { const j = -vr / (bd.invMass + o.invMass); o.wakeUp(); v.x += j * bd.invMass * SKO.x; v.y += j * bd.invMass * SKO.y; v.z += j * bd.invMass * SKO.z; w.x -= j * o.invMass * SKO.x; w.y -= j * o.invMass * SKO.y; w.z -= j * o.invMass * SKO.z; }
    bd.aabbNeedsUpdate = true; break;
  }
  if (on) on.copy(p); else b.onp = p.clone();
}
world.addEventListener('postStep', () => {
  if (SIKIS) for (const b of balls) if (b.body.world && !b.sunk) silindirdenCikar(b);
  if (!PLT && !CCDANA) return;
  for (const b of balls) {
    const bd = b.body; if (b.hit || !bd.world) continue; const v = bd.velocity, sp = v.length(); if (sp < 30) continue;
    const k = (sp * world.dt + BR) / sp; CCD.a.copy(bd.position); CCD.b.set(bd.position.x + v.x * k, bd.position.y + v.y * k, bd.position.z + v.z * k); CCD.r.reset();
    world.raycastClosest(CCD.a, CCD.b, CCD.o, CCD.r);
    if (CCD.r.hasHit && CCD.r.distance > BR && (PLT || !(CCD.r.shape instanceof CANNON.Box))) { const d = (CCD.r.distance - BR + 0.03) / sp; bd.position.x += v.x * d; bd.position.y += v.y * d; bd.position.z += v.z * d; }
  }
});
// PILOT: pilot.js'in kullandigi motor parcalari (yalniz ?pilot=N kipinde cagrilir)
function pilotBag() {
  return { resimKir: () => !!(MIMM && MIMM.ZENGIN && LV >= 15 && Q.get('resimkir') !== '0'), p5Kat: P5 ? (k, n) => P5.katSekil(k, n) : null, THREE, CANNON, scene, world, PM, platBody, GB, SIRK, LEG, legBoy, PLS, cubes, balls, S, KAIDE, SEK, KIND, SEKSH, MATSND, KIRILGAN, FLOAT, ORNEK, ren, cam, TC, Q, $, canvasTex, ENV,
    get PANG() { return PANG; },
    parcaKur, bolumBasla, fit, breakBlock, wakeAll, start, modal, closeModal, sfx, buzz, kamera(p, a) { CPITCH = KAM4 ? KPIT : p; CAZ = a; }, get CAZ() { return CAZ; },
    HAVUZ, setLeg, zoneAt, GRI, CILA_T, fonAd: () => (fonOf(LV) || {}).f || '', fonZem: () => (fonOf(LV) || {}).zem || '', get ZW() { return ZW; }, get g() { return g; }, get LV() { return LV; }, get GY() { return GY; }, set R(v) { R = v; }, set RZ(v) { RZ = v; }, set RZB(v) { RZB = v; }, set TOPY(v) { TOPY = v; } };
}
if (PILOTQ) PLT = PLTM.pilotKur(pilotBag());   // PILOT
else if (PLTM) PLTA = PLTM.pilotKur(pilotBag(), true);   // v9.0: ana kip
const L0 = PILOTQ ? PLT.L /* PILOT */ : Math.min(K ? 1e9 : TOPLAM(), Math.floor(+(Q.get('sv') || SV.L || 1)) || 1), modelReady = bolumYukle(L0).then(() => modelYukle(gerekliModel(L0)));   // v5.0: once bolum parcasi   // v4.7: acilista yalniz kayitli bolumun modelleri
{ let n = 0; const P5 = [faceReady, pofiReady, texReady, modelReady]; for (const p of P5) p.then(() => { n++; if (window.BSYUK) window.BSYUK(0.15 + 0.75 * n / P5.length); }); }
Promise.all([faceReady, pofiReady, texReady, modelReady, patiReady, b3Ready, E3.hazir, K ? K.yukle() : 0, PILOTQ ? PLT.yukle() : 0 /* PILOT */]).then(() => {
  makeCannon(); fit();
  if (!K && !TEST && !PILOTQ) merkezBagla();   // PILOT: ana sayfa yok
  for (const k in KMAT) delete KMAT[k];
  start(L0);
  if (M && !Q.has('sv')) M.ac({ ilk: true });
  if (K || TEST) loadPieces();   // v6.16 (v4.7: oyunda parcalar bolume gore, start icinde)
  avgIsit();
  if (window.BSYUK) window.BSYUK(1); if (window.BSACILIS) window.BSACILIS(); else { const l = $('load'); setTimeout(() => { l.style.opacity = 0; setTimeout(() => l.remove(), 550); }, 350); }   // v3.14: acilis videosu kendi kapanir
  if (!TEST) requestAnimationFrame(frame); else frame(16);
});
