// Blok Smash v3.0 (10 Kas 2026) - MERKEZ: oyunun kabugu.
// Adem'in referans videosundaki akis (acilis -> ana sayfa -> bolum karti -> oyun -> kazanma sahnesi -> ana sayfa), Blok Smash'in kendi
// kimligiyle: Korsan Tilki, gun batimi denizi, lacivert + altin panolar, hazine haritasi.
// Icerik: ana sayfa (3B tilki, ust bar, yan dugmeler, alt menu), magaza, hazine haritasi, bolum karti, gunluk gorevler, gunluk odul,
// hazine sandigi, profil + istatistik, ayarlar / duraklatma, kazanma ve kaybetme sahneleri.
// oyun.js bu dosyayi merkezKur(A) ile baglar; A oyunun kayit, ses ve bolum islevlerini verir. Korsan modunda ve testte kurulmaz.
import * as THREE from '../three.module.min.js';
import { KARAKTERLER, AVATARLAR, profilOku, profilYaz, acikMi, seciliKarakter } from '../karakter/profil.js?v=2';
import { kazanSahne, yazi, sevincSec } from './kazan2.js?v=15';
import { DOST, DOSTLAR, TAKVIM, YARDIM, dostVar, dostSonraki } from './dost.js?v=23';   // v12.41 murettebat sayfasi, yardimlar
import { YOLCULUK, yolculukOynat } from './yolculuk.js?v=3';   // v12.44 Tayfa sayfasinda 'Yolculugu izle'
import { logoSVG } from './logo2.js?v=4';
import { GOR, ARABA, GULLE, gorSec, arabaSvg, gulleSvg, OCAK, KOSTUM, kostumSec, kostumResim } from './gorunum.js?v=2';   // v12.2 Gardirop (eski ?gor=0)   // v10.13: Blender ile gercek 3B logo resmi (ikon/logo3d.webp, uretici/blender/logo3d.py); eski: ?logo=eski
const LOGO2 = !/[?&]logo=eski/.test(location.search);   // v4.8: (Adem 14 Kas) yeni kazanma sahnesi: Dev yildizlar + havai fisek gecesi

import { ADA, adaKur } from './ada.js?v=1';
import { insaKur } from './insa.js?v=5';   // v7.2: (Adem 18 Kas) ayri Insa sayfasi (gemi 10 asama)   // v7.0: (Adem 18 Kas) Hazine Adasi insasi (ana menu)
const $ = (id) => document.getElementById(id);
const ESKI_MENU = !/[?&]ada=1/.test(location.search);   // v7.1: (Adem 18 Kas) ada ana sayfadan kaldirildi (ayri sayfa olacak); deneme: ?ada=1
const ALT3B = /[?&]altnav=eski/.test(location.search) ? '' : '_3b';   // v10.43 (Adem 21 Kas): alt menu ikonlari konturu temizlenmis 3B surum (ikon/*_3b.webp); eski: ?altnav=eski
const ANAPLAJ = !/[?&]anafon=eski/.test(location.search);   // v10.39 (Adem 21 Kas): ana sayfa fonu Adem'in Seedream plaj resmi (fon/yeni/plaj.webp); eski video: ?anafon=eski
const ANAVID = !ANAPLAJ && !/[?&]anavid=0/.test(location.search);   // v10.29: ana sayfa videosu
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const I3 = (n, c, st) => '<img class="i3 ' + (c || '') + '" src="ikon/3b/' + n + '.webp?v=1" alt="" draggable="false"' + (st ? ' style="' + st + '"' : '') + '>';   // v3.17: Gemini 3B ikonlar
const svg = (ic, vb = 48) => '<svg viewBox="0 0 ' + vb + ' ' + vb + '" aria-hidden="true">' + ic + '</svg>';
const YILDIZ_YOL = 'M24 3l6.5 13.2 14.5 2.1-10.5 10.2 2.5 14.5L24 36.2 11 43l2.5-14.5L3 18.3l14.5-2.1z';
// simgeler: emoji yerine kendi cizimlerimiz (her telefonda ayni gorunur)
const IK = {
  yildiz: svg('<path d="' + YILDIZ_YOL + '" fill="#ffc81e" stroke="#7a3a00" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 9.5l4.2 8.6 9.4 1.4" fill="none" stroke="#fff6b8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>'),
  yildizBos: svg('<path d="' + YILDIZ_YOL + '" fill="#39407e" stroke="#12173f" stroke-width="2.5" stroke-linejoin="round"/>'),
  disli: svg('<path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>', 24),
  kilit: svg('<path d="M15 21v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="9" y="20" width="30" height="23" rx="5" fill="#ffc81e" stroke="#7a3a00" stroke-width="2.5"/><circle cx="24" cy="30" r="3.4" fill="#7a3a00"/><path d="M24 31v6" stroke="#7a3a00" stroke-width="3.4" stroke-linecap="round"/>'),
  // dumen: ana sayfa
  ev: '<img class="ik3" src="ikon/ev' + ALT3B + '.webp?v=1" alt="" draggable="false">',
  // altin kesesi: magaza
  magaza: '<img class="ik3" src="ikon/magaza' + ALT3B + '.webp?v=1" alt="" draggable="false">',
  harita: '<img class="ik3" src="ikon/harita' + ALT3B + '.webp?v=1" alt="" draggable="false">',
  insa: '<img class="ik3" src="ikon/insa' + ALT3B + '.webp?v=1" alt="" draggable="false">',
  gorev: svg('<circle cx="22" cy="26" r="19" fill="#e8413c" stroke="#6a0a1c" stroke-width="2.5"/><circle cx="22" cy="26" r="13.5" fill="#fff"/><circle cx="22" cy="26" r="8.5" fill="#e8413c"/><circle cx="22" cy="26" r="3.5" fill="#fff"/><path d="M22 26L41 7" stroke="#4a2406" stroke-width="3.2" stroke-linecap="round"/><path d="M36 4l1 7 7 1-5 5-6-1-2-7z" fill="#ffc81e" stroke="#7a3a00" stroke-width="2" stroke-linejoin="round"/>'),
  hediye: svg('<rect x="7" y="21" width="34" height="22" rx="3" fill="#e8413c" stroke="#6a0a1c" stroke-width="2.5"/><rect x="4" y="13" width="40" height="10" rx="3" fill="#ff6a5a" stroke="#6a0a1c" stroke-width="2.5"/><rect x="20" y="13" width="8" height="30" fill="#ffd23f" stroke="#8a5a00" stroke-width="2"/><path d="M24 13c-9-11-17-3-9 0zM24 13c9-11 17-3 9 0z" fill="#ffd23f" stroke="#8a5a00" stroke-width="2.2" stroke-linejoin="round"/>'),
  sandik: svg('<path d="M6 23c0-10 6-14 18-14s18 4 18 14z" fill="#c07a30" stroke="#4a2406" stroke-width="2.5" stroke-linejoin="round"/><rect x="6" y="22" width="36" height="20" rx="3" fill="#9a5a20" stroke="#4a2406" stroke-width="2.5"/><path d="M14.5 10v32M33.5 10v32" stroke="#ffc81e" stroke-width="4.5"/><rect x="6" y="20.5" width="36" height="5" fill="#ffc81e" stroke="#7a4a00" stroke-width="1.6"/><rect x="19.5" y="19" width="9" height="11" rx="2.5" fill="#ffe36b" stroke="#7a4a00" stroke-width="2"/><circle cx="24" cy="24.5" r="1.8" fill="#7a4a00"/>'),
  capa: svg('<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#0c1c58" stroke-width="9"><circle cx="24" cy="9.5" r="4"/><path d="M24 14v27M15 21h18M8 29c1 8 8 12 16 12s15-4 16-12"/></g><g stroke="#fff" stroke-width="4.5"><circle cx="24" cy="9.5" r="4"/><path d="M24 14v27M15 21h18M8 29c1 8 8 12 16 12s15-4 16-12"/></g></g>'),
  alev: svg('<path d="M25 3c1 9 12 13 12 26a13 13 0 0 1-26 0c0-6 3-10 6-13 0 4 2 6 4 6 0-7-1-13 4-19z" fill="#ff7a1c" stroke="#7a1400" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 24c1 4 6 6 6 11a6 6 0 0 1-12 0c0-4 4-6 6-11z" fill="#ffe36b"/>'),
  blok: svg('<path d="M24 4l18 9v21l-18 10L6 34V13z" fill="#3d7bff" stroke="#0c2a78" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 4l18 9-18 10L6 13z" fill="#8fc0ff" stroke="#0c2a78" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 23v21" stroke="#0c2a78" stroke-width="2.5"/>'),
  cekic: svg('<path d="M27 21L9 39" stroke="#5a2a08" stroke-width="8" stroke-linecap="round"/><path d="M27 21L9 39" stroke="#c8843a" stroke-width="4" stroke-linecap="round"/><rect x="18" y="5" width="24" height="14" rx="3" transform="rotate(45 30 12)" fill="#b8c4d8" stroke="#2a3450" stroke-width="2.5"/><path d="M24 8l9 9" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>'),
  bayrak: svg('<path d="M11 5v39" stroke="#5a2a08" stroke-width="5" stroke-linecap="round"/><path d="M13 7c8-4 14 4 27 0v18c-13 4-19-4-27 0z" fill="#e8413c" stroke="#6a0a1c" stroke-width="2.5" stroke-linejoin="round"/><circle cx="26" cy="15" r="4.2" fill="#fff"/><path d="M22.5 20.5l7 0" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="11" cy="5" r="3.4" fill="#ffc81e" stroke="#7a3a00" stroke-width="1.8"/>'),
  top: svg('<circle cx="24" cy="26" r="17" fill="#3a3f5c" stroke="#12142a" stroke-width="2.5"/><path d="M13 21a12 12 0 0 1 10-8" fill="none" stroke="#aab0d8" stroke-width="4" stroke-linecap="round"/><path d="M29 10l5-6" stroke="#c8843a" stroke-width="3.5" stroke-linecap="round"/><path d="M36 1l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#ffd23f"/>')
};
// altin yigini (kazanma sahnesi): alttan uste dizilen paralar
const YIGIN = (() => {
  let h = ''; const sat = [[95, [22, 54, 86, 118, 148]], [80, [38, 70, 102, 134]], [65, [54, 86, 118]], [50, [70, 102]], [35, [86]]];
  for (const [y, xs] of sat) for (const x of xs) h += '<ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="19" ry="8.5" fill="#b87400" stroke="#6a3a00" stroke-width="2"/><ellipse cx="' + x + '" cy="' + y + '" rx="19" ry="8.5" fill="#ffd23f" stroke="#6a3a00" stroke-width="2"/><ellipse cx="' + (x - 3) + '" cy="' + (y - 1) + '" rx="10" ry="3.6" fill="#fff3a0" opacity=".75"/>';
  return '<svg viewBox="0 0 170 120" aria-hidden="true">' + h + '<path d="M30 30l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM140 44l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z" fill="#fff"/></svg>';
})();

// magaza urunleri (altinla; gercek para yok)
const URUN = [
  { ad: 'Korsan Paketi', ac: 'Her güçlendiriciden 2 tane', f: 520, ic: { roket: 2, bomba: 2, yildirim: 2, top: 2 }, one: 'En iyi fiyat' },
  { ad: 'Roket x3', ac: 'Bir sırayı sağa sola siler', f: 120, ic: { roket: 3 } },
  { ad: 'Bomba x3', ac: 'Değdiği yerde patlar', f: 180, ic: { bomba: 3 } },
  { ad: 'Yıldırım x3', ac: 'Gökten 4 şimşek iner', f: 240, ic: { yildirim: 3 } },
  { ad: '+5 Top x3', ac: 'Anında 5 top verir', f: 360, ic: { top: 3 } }
];
// gunluk odul: 7 gunluk dongu (a: altin, g: guclendirici, n: adet)
const GUNLUK = [{ a: 50 }, { a: 75 }, { g: 'roket', n: 1 }, { a: 120 }, { g: 'bomba', n: 1 }, { a: 200 }, { a: 300, g: 'yildirim', n: 1 }];
const SANDIK_HEDEF0 = 5;   // bu kadar yeni bolum gecilince hazine sandigi acilir (v12.41: Papagan Pako kurtarildiysa 4)
const SOZ = ['Ahoy Kaptan!', 'Kuleyi yıkalım!', 'Toplar hazır!', 'Hazine bizi bekliyor!', 'Alt sıraya nişan al!', 'Yelkenler fora!'];

let KZA = false;
import { EMEK } from './emek.js?v=1';
const BILGI = !/[?&]bilgi=0/.test(location.search);   // Ayarlar > Emegi Gecenler / Gizlilik

export function merkezKur(A) {
  const SV = A.SV;
  const SANDIK_HEDEF = { valueOf: () => (dostVar(SV, 'papagan') ? 4 : SANDIK_HEDEF0), toString() { return String(this.valueOf()); } };   // v12.41
  let acik = false, durak = false, sekmeAd = 'ana', T3 = null, t3yuk = null, popKapat = null;
  const sira = [];   // ana sayfa acilinca sirayla gosterilecek kartlar (yeni karakter, sandik, gunluk odul)
  const maxL = () => Math.max(1, SV.max || 1);
  const bugun = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const ist = () => SV.ist || (SV.ist = { ilk: 0, seri: 0, enSeri: 0, kazan: 0, blok: 0 });
  const yilTop = () => { let n = 0; for (const k in (SV.yil || {})) n += SV.yil[k] || 0; return n; };
  const tik = () => A.sfx('tik');
  const ggIc = (k) => A.GGT.find((t) => t.k === k).ic;
  const ggAd = { roket: 'Roket', bomba: 'Bomba', yildirim: 'Yıldırım', top: '+5 Top' };

  // ---------------- iskelet ----------------
  const M = document.createElement('div'); M.id = 'merkez';
  let pus = ''; for (let i = 0; i < 14; i++) pus += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;--dx:' + ((Math.random() - 0.5) * 80).toFixed(0) + 'px;animation-duration:' + (7 + Math.random() * 8).toFixed(1) + 's;animation-delay:' + (-Math.random() * 14).toFixed(1) + 's"></i>';
  M.innerHTML = '<div class="m-bg' + (ANAPLAJ ? ' m-plaj' : '') + '">' + (ANAVID ? '<video class="m-vid" muted loop playsinline webkit-playsinline preload="auto" disablepictureinpicture><source src="fon/ana_ada2.webm?v=1" type="video/webm; codecs=vp9"><source src="fon/ana_ada2.mp4?v=1" type="video/mp4"></video>' : '') + '</div><div class="m-pus">' + pus + '</div>' +
    '<header class="m-ust"><button class="m-prof" id="m-prof" aria-label="Profil"><span class="m-av" id="m-av"></span><span class="m-pt"><b id="m-ad"></b><small id="m-lv"></small></span></button>' +
    '<div class="m-hap" id="m-ahap"><i class="coin"></i><b id="m-altin">0</b><button class="m-arti" id="m-arti" aria-label="Mağaza">+</button></div>' +
    '<div class="m-hap">' + I3('yildiz') + '<b id="m-yil">0</b></div><button class="m-yuv" id="m-ayar" aria-label="Ayarlar">' + I3('disli') + '</button></header>' +
    '<main class="m-sayfalar" id="m-sayfalar">' +
    '<section class="m-sayfa" id="s-magaza"><div class="m-ic"><h2 class="m-sb">Mağaza</h2><div class="m-kay" id="d-liste"></div></div></section>' +
    '<section class="m-sayfa" id="s-ana"><div class="m-ic">' + (LOGO2 ? '<h1 class="m-logo m-logo2"><img class="logo3 logo4" src="ikon/logo_foxi.webp?v=1" alt="Foxi Smash"></h1>' : '<h1 class="m-logo"><b>FOXI</b><span>SMASH</span></h1>') +
    (ESKI_MENU ? '' : '<button class="ada-bar" id="ada-bar" aria-label="Foxi\'nin Adası"><span class="ab-ik">' + IK.bayrak + '</span><span class="ab-t"><b>Foxi\'nin Adası</b><span class="ab-cub"><i id="ada-cub"></i></span></span><em id="ada-say">0/8</em></button>') +
    '<div class="m-sahne" id="m-sahne"><div class="m-isin"></div><canvas id="m-kc" aria-label="Korsan Tilki"></canvas><div class="m-kil">' + IK.kilit + '<b id="m-kilyaz"></b></div><div class="m-balon" id="m-balon"></div>' +
    '<div class="m-yan sol"><button class="m-yb" id="m-gorev"><span class="m-yk">' + I3('gorev') + '<em class="m-rz" id="m-gorevn"></em></span><small>Görevler</small></button>' +
    '<button class="m-yb" id="m-gunluk"><span class="m-yk">' + I3('hediye') + '<em class="m-rz" id="m-gunlukn">!</em></span><small>Günlük</small></button></div>' +
    '<div class="m-yan sag"><button class="m-yb" id="m-sandik"><span class="m-yk">' + I3('sandik') + '<em class="m-rz" id="m-sandikn">!</em><span class="m-mc"><i id="m-sandikc"></i></span></span><small>Hazine</small></button>' +
    (DOST ? '<button class="m-yb" id="m-tayfa"><span class="m-yk"><img class="m-tayfa-ik" src="../karakter/dost/papagan.webp?v=1" alt=""><em class="m-rz" id="m-tayfan"></em></span><small>Tayfa</small></button>' : '<button class="m-yb" id="m-korsan"><span class="m-yk">' + I3('capa') + '</span><small>Korsan</small></button>') + '</div></div>' +
    '<div class="m-oynak" id="m-oynak"><button class="m-sdost" id="m-sdost"></button><div class="m-seri" id="m-seri"></div><span class="m-zor">Zor bölüm!</span><button class="m-btn m-oyna" id="m-oyna"><b></b><small></small></button></div></div></section>' +
    '<section class="m-sayfa" id="s-insa"><div class="m-ic" id="in-ic"></div></section>' +
    '<section class="m-sayfa" id="s-harita"><div class="m-ic"><h2 class="m-sb">Hazine Haritası</h2><div class="m-kay" id="h-kay"><div class="h-yol" id="h-yol"></div></div></div></section>' +
    '</main><nav class="m-alt"><button data-s="magaza">' + IK.magaza + '<span>Mağaza</span></button><button data-s="ana" class="on">' + IK.ev + '<span>Ana Sayfa</span></button><button data-s="insa">' + IK.insa + '<span>İnşa</span></button><button data-s="harita">' + IK.harita + '<span>Harita</span></button></nav>';
  const P = document.createElement('div'); P.id = 'mpop';
  const KZ = document.createElement('div'); KZ.id = 'mkazan';
  // v3.14: (Adem 11 Kas) Foxi'nin karsilama sarkisi (Gemini videosu, sesli): 'Welcome to Foxy Smash, let's go...'
  // Ana sayfada Foxi'ye dokununca tam ekran oynar; bitince ya da 'Gec' ile kapanir. (v3.15: acilis ekrani da bu video, index.html)
  const FV = document.createElement('div'); FV.id = 'mfoxi';
  FV.innerHTML = '<video playsinline webkit-playsinline preload="none" poster="../karakter/foxi_sarki.jpg?v=1"></video><button class="fv-ses"><svg class="t-ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>Sesi aç</button><button class="fv-gec" aria-label="Geç">Geç<svg class="t-ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>';
  document.body.append(M, KZ, P, FV);
  // kartlar ve merkez oyun alanina dokunus gecirmesin
  for (const e of [M, P, KZ, FV]) for (const ev of ['pointerdown', 'pointerup', 'pointermove']) e.addEventListener(ev, (x) => x.stopPropagation());

  // ---------------- v7.0: HAZINE ADASI (Adem 18 Kas: B yonu) ----------------
  // Altinla sirayla 8 yapi kurulur (ilk teslimde 3'u hazir), yildizlar siradaki yapinin kilidini acar. 3B katman: ada.js
  let ADK = null, insaVar = false;
  const RZ = document.createElement('div'); RZ.className = 'ada-rz';
  RZ.innerHTML = '<button class="ada-roz" id="ada-roz" aria-label="İnşa et"><span class="ar-ik">' + IK.cekic + '</span><span class="ar-f" id="ada-rf"></span></button>';
  if (!ESKI_MENU) {
    M.insertBefore(RZ, M.querySelector('.m-alt'));
    ADK = adaKur({ kap: M.querySelector('.m-bg'), SV, kare: rozetYer });
    if (!ADK) RZ.remove();
  }
  const adaSay = () => ADA.filter((a, i) => ADK && ADK.kurulu(i)).length;
  function rozetYer() {
    const r = $('ada-roz'), s = ADK.sira(), a = ADA[s];
    const gor = acik && sekmeAd === 'ana' && !insaVar && s >= 0 && a.hazir !== false && !P.classList.contains('on');
    r.classList.toggle('on', gor); if (!gor) return;
    const p = ADK.ekran(s); if (!p) { r.classList.remove('on'); return; }
    r.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + (p.y - 6 + Math.sin(performance.now() / 260) * 4).toFixed(1) + 'px)';
  }
  function adaCiz() {
    if (!ADK) return;
    const n = adaSay(), s = ADK.sira(), a = ADA[s];
    $('ada-say').textContent = n + '/' + ADA.length; $('ada-cub').style.width = Math.round(100 * n / ADA.length) + '%';
    const r = $('ada-roz');
    if (s >= 0 && a.hazir !== false) {
      const yOk = yilTop() >= a.y, aOk = (SV.altin || 0) >= a.f;
      r.classList.toggle('hazir', yOk && aOk); r.classList.toggle('kilit', !yOk);
      $('ada-rf').innerHTML = yOk ? '<i class="coin"></i>' + a.f : I3('yildiz') + a.y;
      $('ada-bar').classList.toggle('hazir', yOk && aOk);
    } else $('ada-bar').classList.remove('hazir');
    ADK.guncelle();
  }
  function adaKarti(i) {
    const a = ADA[i], al = SV.altin || 0, yl = yilTop(), yOk = yl >= a.y, aOk = al >= a.f;
    pop(bas(a.ad) + '<div class="p-ic ada-k"><div class="ak-res"><div class="m-isin"></div><img id="ak-img" alt=""></div><p>' + esc(a.ac) + '</p>' +
      '<div class="ak-sart"><span class="' + (yOk ? 'ok' : 'yok') + '">' + I3('yildiz') + '<b>' + Math.min(yl, a.y) + ' / ' + a.y + '</b></span><span class="' + (aOk ? 'ok' : 'yok') + '"><i class="coin"></i><b>' + Math.min(al, a.f) + ' / ' + a.f + '</b></span></div></div>' +
      (yOk && aOk ? '<button class="m-btn uz ak-in" id="ak-in">İnşa Et <i class="coin"></i>' + a.f + '</button>'
        : '<p class="ak-not">' + (!yOk ? (a.y - yl) + ' yıldız daha topla, kilit açılsın!' : (a.f - al) + ' altın daha lazım. Bölüm geç, altın kazan!') + '</p><button class="m-btn tur" id="ak-oy">Bölüm ' + maxL() + ' Oyna</button>'));
    ADK.resim(i).then((u) => { const im = $('ak-img'); if (im && u) { im.src = u; im.classList.add('on'); } });
    if ($('ak-in')) $('ak-in').onclick = () => { tik(); insaEt(i); };
    if ($('ak-oy')) $('ak-oy').onclick = () => { tik(); pkapat(); bolumKarti(maxL()); };
  }
  function adaGenel() {
    const s = ADK.sira();
    pop(bas('Foxi\'nin Adası') + '<div class="p-ic ada-g"><p>Altınla adayı kur, yıldızlarla yeni yapıların kilidini aç!</p><div class="ag-kay">' +
      ADA.map((a, i) => { const k = ADK.kurulu(i), yak = a.hazir === false, sr = i === s && !yak;
        return '<div class="ag-s' + (k ? ' k' : sr ? ' sr' : '') + (yak ? ' yak' : '') + '"><span class="ag-n">' + (k ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' : i + 1) + '</span><span class="ag-ad"><b>' + esc(a.ad) + '</b><small>' +
          (k ? 'Kuruldu' : yak ? 'Yakında' : I3('yildiz') + a.y + ' &nbsp;<i class="coin"></i>' + a.f) + '</small></span>' + (sr ? '<button class="ag-git" data-i="' + i + '">Kur</button>' : '') + '</div>'; }).join('') +
      '</div></div>');
    for (const b of P.querySelectorAll('.ag-git')) b.onclick = () => { tik(); adaKarti(+b.dataset.i); };
  }
  function sars() { M.classList.remove('ada-sars'); void M.offsetWidth; M.classList.add('ada-sars'); }
  function insaEt(i) {
    const a = ADA[i]; if ((SV.altin || 0) < a.f || yilTop() < a.y || insaVar) return;
    insaVar = true; pkapat(); $('ada-roz').classList.remove('on');
    const eski = SV.altin || 0; SV.altin = eski - a.f; SV.ada = SV.ada || { y: [] }; SV.ada.y.push(a.id); A.save();
    const p = ADK.ekran(i), h = $('m-ahap').querySelector('.coin').getBoundingClientRect(), n = 10;
    ucur2d(h.left + h.width / 2, h.top + h.height / 2, p.ax, p.ay - 20, n, (k) => { altinYaz(Math.round(eski - a.f * (k + 1) / n)); A.ses('para', 0.4, 1.3 - k * 0.03); });
    setTimeout(() => ADK.insa(i, { carpinca: () => { sars(); A.sfx('slap'); A.ses('sandik', 0.6); A.buzz([70, 30, 50]); } }).then(() => {
      A.sfx('bonus'); if (T3) T3.t.oyna('sevin');
      const il = document.createElement('div'); il.className = 'ada-ilan';
      il.innerHTML = '<div class="ai-ic">' + yazi(a.ad.toLocaleUpperCase('tr'), 'altin', { w: 'min(86vw,400px)', derin: 9 }) + '<b>İNŞA EDİLDİ!</b></div>';
      M.appendChild(il); setTimeout(() => il.classList.add('cik'), 1900); setTimeout(() => il.remove(), 2400);
      insaVar = false; altinYaz(SV.altin || 0); adaCiz();
    }), 900 + n * 55);
  }
  let INS = null;
  try { INS = insaKur({ M, SV, A, sayfa: $('in-ic'), ucur2d, yazi, altinYaz, tik, oyna: () => { sekme('ana'); setTimeout(() => bolumKarti(maxL()), 380); } }); } catch (e) { console.error(e); }
  if (ADK) { $('ada-roz').onclick = () => { tik(); const s = ADK.sira(); if (s >= 0) adaKarti(s); }; $('ada-bar').onclick = () => { tik(); adaGenel(); }; }

  // ---------------- yardimcilar ----------------
  function avIc(id) {
    const k = KARAKTERLER.find((x) => x.id === id); if (k) return ['radial-gradient(circle at 50% 30%,#8fdcff,#1b6fc0)', '<img src="../' + k.av + '?v=1" alt="">'];
    const a = AVATARLAR.find((x) => x.id === id) || AVATARLAR[0]; return ['radial-gradient(circle at 50% 30%,' + a.renk[0] + ',' + a.renk[1] + ')', a.ic];
  }
  function avKoy(el, id) { const [bg, ic] = avIc(id); el.style.background = bg; el.innerHTML = ic; }
  function salla(el) { el.classList.remove('m-salla'); void el.offsetWidth; el.classList.add('m-salla'); A.buzz([40, 40, 40], 0); }
  function altinYaz(v) { $('m-altin').textContent = v; }
  // altinlar bir noktadan ustteki altin sayacina ucar; sayac vardikca artar
  function ucur(x, y, adet, eski, yeni) {
    const hedef = $('m-ahap').querySelector('.coin').getBoundingClientRect(), tx = hedef.left + hedef.width / 2, ty = hedef.top + hedef.height / 2, n = Math.max(4, Math.min(14, adet));
    altinYaz(eski);
    const vardi = (i) => { const hap = $('m-ahap'); hap.classList.remove('pop'); void hap.offsetWidth; hap.classList.add('pop');
      altinYaz(i === n - 1 ? yeni : Math.round(eski + (yeni - eski) * (i + 1) / n)); A.ses('para', 0.5, 1 + i * 0.045); };
    ucur2d(x, y, tx, ty, n, vardi);
    setTimeout(() => altinYaz(SV.altin || 0), 900 + n * 55 + 200);
  }
  function ucur2d(x, y, tx, ty, n, vardi) {
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'); c.className = 'coin m-ucan'; c.style.left = x + 'px'; c.style.top = y + 'px'; document.body.appendChild(c);
      const sx = (Math.random() - 0.5) * 150, sy = (Math.random() - 0.5) * 110 - 20;
      const an = c.animate([{ transform: 'translate(0,0) scale(.3)', opacity: 0 }, { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(1.15)', opacity: 1, offset: 0.28 }, { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(1)', opacity: 1, offset: 0.42 }, { transform: 'translate(' + (tx - x) + 'px,' + (ty - y) + 'px) scale(.75)', opacity: 1 }],
        { duration: 900, delay: i * 55, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'both' });
      an.onfinish = () => { c.remove(); vardi(i); };   // v3.4: (Adem 11 Kas) kasaya uçan her altın tik sesi (Altın 27), perdesi gittikçe yükselir
    }
  }
  function odulVer(o) { if (o.a) SV.altin = (SV.altin || 0) + o.a; if (o.g) { const s = A.ggSay(); s[o.g] = (s[o.g] || 0) + (o.n || 1); } A.save(); A.ggHud(); }
  const odulHtml = (o) => (o.a ? '<div class="o-od"><div class="g-ik"><i class="coin"></i></div>' + o.a + '</div>' : '') + (o.g ? '<div class="o-od"><div class="g-ik">' + ggIc(o.g) + '</div>' + ggAd[o.g] + ' x' + (o.n || 1) + '</div>' : '');

  // ---------------- acilir kart ----------------
  const bas = (t, x) => '<div class="p-bas"><h2>' + t + '</h2>' + (x === false ? '' : '<button class="p-x" aria-label="Kapat">✕</button>') + '</div>';
  function pop(h, kapatinca) {
    P.innerHTML = '<div class="p-kart">' + h + '</div>'; P.classList.add('on'); popKapat = kapatinca || null;
    const x = P.querySelector('.p-x'); if (x) x.onclick = () => { tik(); pkapat(true); };
  }
  function pkapat(xIle) { const f = popKapat; popKapat = null; durak = false; P.classList.remove('on'); P.innerHTML = ''; if (xIle && f) f(); else sonraki(); }
  P.addEventListener('click', (e) => { if (e.target === P && P.querySelector('.p-x')) pkapat(true); });
  const FVV = FV.querySelector('video');
  function foxiGoster(oto) {
    if (FV.classList.contains('on')) return;
    if (!FVV.getAttribute('src')) FVV.src = '../karakter/foxi_sarki.mp4?v=1';
    FV.classList.remove('sessiz', 'cik'); FV.classList.add('on');
    if (A.sarkiDur) A.sarkiDur(); if (A.muzikKis) A.muzikKis(true);
    const kapali = !!(SV.sessiz || SV.muziksiz);   // ayarlarda ses/muzik kapaliysa sessiz oynar
    FVV.muted = kapali; try { FVV.currentTime = 0; } catch (x) {}
    FVV.play().catch(() => { FVV.muted = true; if (!kapali) FV.classList.add('sessiz'); FVV.play().catch(() => {}); });   // telefon dokunussuz sesli oynatmaya izin vermezse
    if (oto) { SV.fxGun = bugun(); A.save(); }
  }
  function foxiKapat() {
    if (!FV.classList.contains('on')) return; FVV.pause(); FV.classList.add('cik');
    setTimeout(() => { FV.classList.remove('on', 'cik', 'sessiz'); }, 300);
    if (A.muzikKis) A.muzikKis(false); setTimeout(sonraki, 350);
  }
  FVV.addEventListener('ended', foxiKapat);
  FV.querySelector('.fv-gec').onclick = () => { tik(); foxiKapat(); };
  FV.querySelector('.fv-ses').onclick = () => { FVV.muted = false; FV.classList.remove('sessiz'); try { FVV.currentTime = 0; } catch (x) {} FVV.play().catch(() => {}); };
  function sonraki() { if (!acik || P.classList.contains('on') || FV.classList.contains('on')) return; const f = sira.shift(); if (f) setTimeout(f, 250); }

  // v8.0: bolum turu / zorluk rozeti (oyna dugmesi ve bolum karti)
  function egEtiket(Pl, zor) {
    if (!Pl) return zor ? 'Zor bölüm' : '';
    if (Pl.tip === 'kaptan') return '☠️ Kaptan Bölümü';
    if (Pl.tip !== 'normal') return A.EG.TUR[Pl.tip].ic + ' ' + A.EG.TUR[Pl.tip].ad;
    return Pl.etiket ? A.EG.ETIKET[Pl.etiket] : '';
  }
  // ---------------- ana sayfa cizimi ----------------
  function ciz() {
    const Pf = profilOku(), max = maxL(), I = ist();
    avKoy($('m-av'), Pf.av); $('m-ad').textContent = Pf.ad; $('m-lv').textContent = 'Bölüm ' + max;
    altinYaz(SV.altin || 0); $('m-yil').textContent = yilTop();
    const gn = A.gorevHazir(); $('m-gorevn').textContent = gn || ''; $('m-gorevn').classList.toggle('on', gn > 0); $('m-gorev').classList.toggle('hazir', gn > 0);
    const gun = !SV.go || SV.go.gun !== bugun(); $('m-gunlukn').classList.toggle('on', gun); $('m-gunluk').classList.toggle('hazir', gun);
    const sn = SV.sn || 0, sh = sn >= SANDIK_HEDEF; $('m-sandikn').classList.toggle('on', sh); $('m-sandik').classList.toggle('hazir', sh); $('m-sandikc').style.width = Math.min(100, Math.round(100 * sn / SANDIK_HEDEF)) + '%';
    const zor = A.zor(max), b = $('m-oyna'), Pl = A.plan ? A.plan(max) : null, ek = egEtiket(Pl, zor);   // v8.0: bolum turu rozeti
    const ok = $('m-oynak'); ok.classList.toggle('zor', zor); ok.classList.toggle('etk', !!ek); ok.classList.toggle('cokzor', !!Pl && (Pl.etiket === 'cokzor')); ok.classList.toggle('t-altin', !!Pl && Pl.tip === 'altin'); $('m-oynak').querySelector('.m-zor').textContent = ek || 'Zor bölüm!';
    b.querySelector('b').textContent = 'Bölüm ' + max; b.querySelector('small').textContent = A.bolumAdi(max) || '';
    if (DOST) { const sd = dostSonraki(SV), e = $('m-sdost'), kalan = sd ? sd.L - max : 0;   // v12.41: siradaki murettebat
      e.style.display = sd ? '' : 'none'; if (sd) e.innerHTML = '<img src="../karakter/dost/' + sd.d.id + '.webp?v=1" alt=""><span>' + (kalan > 0 ? sd.d.ad.split(' ').pop() + ' kafeste · <b>' + kalan + '</b> bölüm' : sd.d.ad.split(' ').pop() + ' · <b>Bu bölümde</b> kafesi aç!') + '</span>';   // v12.54 (Adem: 'yazilar cok boguyor'): tek satir
      e.classList.toggle('simdi', !!sd && kalan <= 0); $('m-tayfan').textContent = (SV.dost || []).length + '/' + DOSTLAR.length; $('m-tayfan').classList.add('on'); }
    $('m-seri').innerHTML = I.seri >= 2 ? IK.alev + ' ' + I.seri + ' bölümlük seri' : '';
    const tilkiAcik = acikMi('tilki', max), kr = KARAKTERLER.find((k) => k.id === 'tilki');
    $('m-sahne').classList.toggle('kilitli', !tilkiAcik); $('m-kilyaz').textContent = 'Bölüm ' + kr.sart + '\'e ulaş, ' + kr.ad + '\'yi kazan!';
    adaCiz(); if (INS) INS.ciz();
  }

  // ---------------- 3B tilki (ana sayfanin ortasi) ----------------
  // v3.2: (Adem 11 Kas) ana sayfadaki tilki artik Adem'in videosu: goz kirpar, gercekci bakar, el sallar ve dans eder.
  // v3.12: (Adem 11 Kas) yeni korsan tilki videosu (Gemini): eski videoda donguye girerken kesilme oluyordu. Yeni video ileri + geri (bumerang)
  // oynatilarak dikissiz 19.8 sn donguye cevrildi; 480x700, ses yok.
  // Video yesil fonlu (karakter/tilki_dans.mp4); yesil fon WebGL ile canli olarak saydam yapilir,
  // kenardaki yesil tasma temizlenir. Her telefonda calisir (saydam video bicimi gerekmez).
  // v12.18 deneme (?ocak=1): Topcu Ocagi, Osmanli kostumlu Foxi (Adem'in Gemini cizimi, karakter/ocak/): video yerine sabit resim, nefes alir, el sallar gibi hafif salinir.
  let tilkiNo = 0;   // v12.19: kostum degisince eski Foxi dongusu durur
  function ocakTilki() {
    const kc = $('m-kc'), c = kc.getContext('2d'), im = new Image(); let hazir = false, t0 = performance.now(), zip = 0;
    im.onload = () => { hazir = true; boyut(); }; im.src = kostumResim(kostumSec(SV).id, 'durus'); const no = tilkiNo;
    let pr = 1, FH = 0, FW = 0, AY = 0;
    const boyut = () => {
      const w = kc.clientWidth, h = kc.clientHeight; if (!w || !h) return; pr = Math.min(2, devicePixelRatio || 1);
      kc.width = Math.round(w * pr); kc.height = Math.round(h * pr);
      const ar = 478 / 850; let VH = kc.height * 0.97, VW = VH * ar; if (VW > kc.width * 0.98) { VW = kc.width * 0.98; VH = VW / ar; }   // eski videonun kutusu: golge ayni yerde kalsin
      AY = VH * 0.153; FH = VH * 0.7; FW = hazir ? FH * im.width / im.height : 0; if (FW > kc.width * 0.98) { FW = kc.width * 0.98; FH = FW * im.height / im.width; }
      const sn = kc.parentElement.style; sn.setProperty('--ay', (AY / pr).toFixed(1) + 'px'); sn.setProperty('--gen', (FW / pr * 0.62).toFixed(1) + 'px');
    };
    const kare = (t) => { if (no !== tilkiNo) return; requestAnimationFrame(kare); if (!hazir || document.hidden || !acik || sekmeAd !== 'ana') return;
      const s = (t - t0) / 1000, z = zip > 0 ? Math.sin(Math.min(1, (t - zip) / 450) * Math.PI) : 0; if (zip && t - zip > 450) zip = 0;
      const sy = 1 + 0.012 * Math.sin(s * 2.1) + 0.05 * z, sx = 1 - 0.006 * Math.sin(s * 2.1) - 0.025 * z, r = 0.012 * Math.sin(s * 1.3);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, kc.width, kc.height);
      c.translate(kc.width / 2, kc.height - AY); c.rotate(r); c.scale(sx, sy); c.drawImage(im, -FW / 2, -FH - 40 * z * pr, FW, FH); };
    kc.addEventListener('click', () => {
      if ($('m-sahne').classList.contains('kilitli')) { salla($('m-sahne').querySelector('.m-kil')); tik(); return; }
      zip = performance.now(); A.sfx('bonus');
      const OS = kostumSec(SV).soz;
      const b = $('m-balon'); b.textContent = OS[Math.floor(Math.random() * OS.length)]; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
    });
    addEventListener('resize', boyut); if (window.ResizeObserver) new ResizeObserver(() => boyut()).observe(kc);
    requestAnimationFrame(kare); boyut();
    T3 = { t: { oyna: () => { zip = performance.now(); } }, boyut }; return T3;
  }
  function tilkiKur() {
    if (t3yuk) return t3yuk;
    if (kostumSec(SV).id !== 'korsan') return (t3yuk = Promise.resolve(ocakTilki()));
    const no = tilkiNo;
    return (t3yuk = (async () => {
      const kc = $('m-kc'), gl = kc.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
      if (!gl) return null;
      const vid = document.createElement('video'); vid.src = '../karakter/foxi_korsan.mp4?v=1'; vid.muted = true; vid.loop = true; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.setAttribute('webkit-playsinline', ''); vid.preload = 'auto'; vid.crossOrigin = 'anonymous';
      const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
      const pg = gl.createProgram();
      gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 u; void main(){ u = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }'));
      gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, `precision mediump float; uniform sampler2D v; uniform vec2 px; varying vec2 u;
        float k(vec3 c){ return c.g - max(c.r, c.b); }
        void main(){
          vec3 c = texture2D(v, u).rgb;
          float g = k(c);
          float g2 = max(max(k(texture2D(v, u + vec2(px.x, 0.0)).rgb), k(texture2D(v, u - vec2(px.x, 0.0)).rgb)), max(k(texture2D(v, u + vec2(0.0, px.y)).rgb), k(texture2D(v, u - vec2(0.0, px.y)).rgb)));
          float a = 1.0 - smoothstep(0.045, 0.13, mix(g, g2, 0.35));
          float m = max(c.r, c.b); c.g = min(c.g, m + 0.03);
          c *= 1.0 + 0.06 * (1.0 - a);
          gl_FragColor = vec4(c * a, a);
        }`));
      gl.linkProgram(pg); gl.useProgram(pg);
      const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const lp = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform2f(gl.getUniformLocation(pg, 'px'), 1 / 478, 1 / 850);   // v6.14: yeni korsan Foxi videosu 478x850
      let VW = 0, VH = 0;
      const boyut = () => {
        const w = kc.clientWidth, h = kc.clientHeight; if (!w || !h) return; const pr = Math.min(2, devicePixelRatio || 1);
        kc.width = Math.round(w * pr); kc.height = Math.round(h * pr);
        const ar = 478 / 850; VH = kc.height * 0.97; VW = VH * ar; if (VW > kc.width * 0.98) { VW = kc.width * 0.98; VH = VW / ar; }
        gl.viewport(Math.round((kc.width - VW) / 2), 0, Math.round(VW), Math.round(VH)); ciz(true);
        { const sn = kc.parentElement.style; sn.setProperty('--ay', (VH / pr * 0.153).toFixed(1) + 'px'); sn.setProperty('--gen', (VW / pr * 0.62).toFixed(1) + 'px'); }   // v6.14: gölge Foxi'nin ayaklarının altında (videoda ayak tabanı alttan %15)
      };
      const ciz = (zorla) => {
        if (vid.readyState < 2) return;
        gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, vid);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      // v6.14 (Adem 18 Kas): videonun kendi sesi calar. Telefon sesli otomatik oynatmaya izin vermez: ilk dokunusla ses acilir.
      // Ayarlarda ses ya da muzik kapaliysa sessiz; Foxi konusurken arka plan muzigi kisilir; sarki ekrani acikken bu video durur.
      let sesIzin = false, kisik = false;
      const izin = () => { sesIzin = true; removeEventListener('pointerdown', izin, true); };
      addEventListener('pointerdown', izin, true);
      const oynat = () => {
        const gor = acik && sekmeAd === 'ana' && !document.hidden && !FV.classList.contains('on') && !document.getElementById('yolk');   // v12.49: yolculuk/kurtarma videosu acikken ana sayfa Foxi'si susar
        if (gor) { if (vid.paused) vid.play().catch(() => {}); } else if (!vid.paused) vid.pause();
        const duy = gor && sesIzin && !SV.sessiz && !SV.muziksiz; if (vid.muted === duy) vid.muted = !duy;
        const kis = duy && !vid.paused; if (kis !== kisik) { kisik = kis; if (!FV.classList.contains('on') && A.muzikKis) A.muzikKis(kis); }
      };
      const kare = () => { if (no !== tilkiNo) { vid.pause(); vid.muted = true; if (kisik && A.muzikKis) A.muzikKis(false); return; } requestAnimationFrame(kare); oynat(); if (!vid.paused) ciz(); };
      vid.addEventListener('loadeddata', () => { boyut(); ciz(true); });
      document.addEventListener('visibilitychange', oynat);
      const zipla = (n) => { kc.classList.remove('zip'); void kc.offsetWidth; kc.style.setProperty('--zn', n || 1); kc.classList.add('zip'); };
      kc.addEventListener('click', () => {
        if ($('m-sahne').classList.contains('kilitli')) { salla($('m-sahne').querySelector('.m-kil')); tik(); return; }
        zipla(1); A.sfx('bonus'); setTimeout(() => foxiGoster(false), 250);   // v3.14: dokununca Foxi'nin karsilama sarkisi (tam ekran video)
        const b = $('m-balon'); b.textContent = SOZ[Math.floor(Math.random() * SOZ.length)]; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
      });
      addEventListener('resize', boyut);
      if (window.ResizeObserver) new ResizeObserver(() => boyut()).observe(kc);   // v10.27 (Adem: 'ilk acilista Foxi genis duruyor'): acilista sahne boyu pencere degismeden oturuyordu; tuval eski boyda kalip video yana gerilirdi
      T3 = { t: { oyna: (ad, sn) => zipla(ad === 'sevin' ? 2 : 1) }, boyut }; boyut(); vid.load(); requestAnimationFrame(kare);
      return T3;
    })().catch(() => null));
  }

  // ---------------- sekmeler ----------------
  function sekme(ad, hizli) {
    sekmeAd = ad; const i = ['magaza', 'ana', 'insa', 'harita'].indexOf(ad), sy = $('m-sayfalar');
    if (hizli) { sy.style.transition = 'none'; requestAnimationFrame(() => { sy.style.transition = ''; }); }
    sy.style.transform = 'translateX(' + (-i * 25) + '%)';
    if (INS) INS.goster(ad === 'insa');
    for (const b of M.querySelectorAll('.m-alt button')) b.classList.toggle('on', b.dataset.s === ad);
    if (ad === 'magaza') magazaCiz(); if (ad === 'harita') haritaCiz(); if (ad === 'ana' && T3) T3.boyut();
  }
  for (const b of M.querySelectorAll('.m-alt button')) b.onclick = () => { if (b.dataset.s !== sekmeAd) { tik(); sekme(b.dataset.s); } };

  // ---------------- magaza ----------------
  // v12.2 Gardirop (Adem: 'o kadar altin yildiz kazandik harcayacak bir sey yok'): top arabasi ve gulle gorunumleri; pahalilar yildiz da ister
  // v12.19 (?ocak=1): kostum degisince ana sayfa Foxi'si yeni tuvalde yeniden kurulur (2B tuval ile WebGL ayni tuvalde olmaz), kartlarin resimleri de degisir
  function kostumUygula() {
    const k = kostumSec(SV); tilkiNo++; t3yuk = null; T3 = null;
    const eski = $('m-kc'), yeni = eski.cloneNode(false); eski.replaceWith(yeni); tilkiKur().then((t) => { if (t) t.boyut(); });
    const ia = new Image(); ia.onload = () => { UZANIM = ia.src; }; ia.src = k.id !== 'korsan' ? kostumResim(k.id, 'uzgun') : '../karakter/tilki_uzgun_anim.webp?v=2';
    sevincSec(k.id !== 'korsan' ? kostumResim(k.id, 'sevinc') : '../karakter/tilki_sevinc_anim.webp?v=3');
  }
  function gardirop() {
    const g = SV.gor || {}, sahip = g.s || [], sec = gorSec(SV), yl = yilTop(), al = SV.altin || 0;
    const kart = (k, u, res, secili) => { const var_ = !u.f || sahip.includes(u.id), kilit = !var_ && yl < u.y;
      const btn = secili ? '<button class="gr-b sec" data-k="' + k + '" data-id="' + u.id + '">Kullanılıyor</button>'
        : var_ ? '<button class="gr-b kul" data-k="' + k + '" data-id="' + u.id + '">Kullan</button>'
        : kilit ? '<button class="gr-b kil" data-k="' + k + '" data-id="' + u.id + '">' + I3('yildiz') + u.y + '</button>'
        : '<button class="gr-b' + (al < u.f ? ' yok' : '') + '" data-k="' + k + '" data-id="' + u.id + '"><i class="coin"></i>' + u.f + '</button>';
      return '<div class="gr-k' + (secili ? ' on' : '') + (kilit ? ' kl' : '') + '"><div class="gr-r">' + res + '</div><b>' + u.ad + '</b>' + btn + '</div>'; };
    const ks = kostumSec(SV), kk = (u) => '<img class="gr-kos" src="' + (u.id === 'korsan' ? '../karakter/tilki_avatar.webp?v=1' : '../karakter/ocak/' + u.id + '_kart.webp?v=1') + '" alt="">';
    return (OCAK ? '<h3 class="gr-bas">Topçu Ocağı: Foxi\'nin Kostümü</h3><div class="gr-iz gr-kz">' + KOSTUM.map((u) => kart('k', u, kk(u), u.id === ks.id)).join('') + '</div>' : '') +
      '<h3 class="gr-bas">Top Arabası</h3><div class="gr-iz">' + ARABA.map((u) => kart('t', u, arabaSvg(u.r), u.id === sec.araba.id)).join('') + '</div>' +
      '<h3 class="gr-bas">Gülle</h3><div class="gr-iz">' + GULLE.map((u) => kart('g', u, gulleSvg(u.c), u.id === sec.gulle.id)).join('') + '</div>' +
      '<p class="p-not" style="color:#dfe8ff!important;text-align:center">' + I3('yildiz') + ' Yıldızlar harcanmaz; yeterince toplayınca yeni görünümün kilidi açılır.</p>';
  }
  function magazaCiz() {
    const s = A.ggSay(), a = SV.altin || 0;
    $('d-liste').innerHTML = '<div class="d-urun"><div class="d-ad"><b>Elindekiler</b><small>Bölümde ya da bölüm kartında kullan</small></div><div class="d-ik" style="width:auto;flex-wrap:nowrap">' +
      A.GGT.map((t) => '<span class="d-g gb-' + t.k + '">' + t.ic + '<em>' + (s[t.k] || 0) + '</em></span>').join('') + '</div></div>' +
      URUN.map((u, n) => { const ks = Object.keys(u.ic);
        return '<div class="d-urun' + (u.one ? ' one' : '') + '">' + (u.one ? '<span class="d-et">' + u.one + '</span>' : '') + '<div class="d-ik' + (ks.length === 1 ? ' tek' : '') + '">' +
          ks.map((k) => '<span class="d-g gb-' + k + '">' + ggIc(k) + '<em>x' + u.ic[k] + '</em></span>').join('') + '</div><div class="d-ad"><b>' + u.ad + '</b><small>' + u.ac + '</small></div>' +
          '<button class="d-al' + (a < u.f ? ' yok' : '') + '" data-n="' + n + '"><i class="coin"></i>' + u.f + '</button></div>'; }).join('') +
      (GOR ? gardirop() : '') +
      '<p class="p-not" style="color:#dfe8ff!important;text-align:center">Altını bölüm kazanarak, görevlerden, günlük ödülden ve hazine sandığından toplarsın.</p>';
    for (const b of $('d-liste').querySelectorAll('.gr-b')) b.onclick = () => {   // v12.2 Gardirop: al / kullan
      const L = b.dataset.k === 'k' ? KOSTUM : b.dataset.k === 't' ? ARABA : GULLE, u = L.find((x) => x.id === b.dataset.id), g = SV.gor || (SV.gor = { s: [] }); g.s = g.s || [];
      if (!u || b.classList.contains('sec')) return;
      if (g.s.includes(u.id) || !u.f) { g[b.dataset.k] = u.id; A.save(); if (b.dataset.k === 'k') kostumUygula(); A.gorUygula && A.gorUygula(); A.sfx('bonus'); A.buzz(25); magazaCiz(); return; }
      if (yilTop() < u.y || (SV.altin || 0) < u.f) { salla(b); tik(); return; }
      const eski = SV.altin || 0; SV.altin = eski - u.f; g.s.push(u.id); g[b.dataset.k] = u.id; A.save(); if (b.dataset.k === 'k') kostumUygula(); A.gorUygula && A.gorUygula(); A.sfx('bonus'); A.ses('para', 0.5); A.buzz(40); ciz(); magazaCiz();
    };
    for (const b of $('d-liste').querySelectorAll('.d-al')) b.onclick = () => {
      const u = URUN[+b.dataset.n]; if ((SV.altin || 0) < u.f) { salla(b); tik(); return; }
      SV.altin -= u.f; const sy = A.ggSay(); for (const k in u.ic) sy[k] = (sy[k] || 0) + u.ic[k]; A.save(); A.ggHud(); A.sfx('bonus'); A.ses('para', 0.5); A.buzz(30); ciz(); magazaCiz();
    };
  }

  // ---------------- hazine haritasi ----------------
  let hOdak = 0;   // v5.0: final sahnesinden 'yildizlari tamamla': ilk eksik bolume kayar
  const ADASVG = '<svg viewBox="0 0 250 170"><defs><radialGradient id="adK" cx=".5" cy=".4"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".7" stop-color="#e8b864"/><stop offset="1" stop-color="#c08a40"/></radialGradient>' +
    '<radialGradient id="adP" cx=".5" cy=".5"><stop offset="0" stop-color="#fff6b0"/><stop offset=".5" stop-color="rgba(255,210,60,.6)"/><stop offset="1" stop-color="rgba(255,200,40,0)"/></radialGradient></defs>' +
    '<ellipse cx="125" cy="146" rx="122" ry="20" fill="#3ec6e8" opacity=".85"/><ellipse cx="125" cy="146" rx="104" ry="13" fill="#9ff0ff" opacity=".7"/>' +
    '<path d="M22 146C40 102 88 86 128 88s86 18 104 58z" fill="url(#adK)" stroke="#a8702c" stroke-width="3"/>' +
    '<path d="M74 140c4-34 6-62 0-96" stroke="#7a4a1a" stroke-width="8" fill="none" stroke-linecap="round"/>' +
    '<g fill="#2fae4a" stroke="#14682a" stroke-width="2"><path d="M74 44c-20-14-42-8-54 6 18-4 36-2 54-6z"/><path d="M74 44c10-20 34-26 52-16-18 2-36 8-52 16z"/><path d="M74 44c-6-20-24-30-42-28 16 8 30 16 42 28z"/><path d="M74 44c22-6 42 4 50 20-16-10-34-16-50-20z"/></g>' +
    '<circle cx="125" cy="98" r="44" fill="url(#adP)"/>' +
    '<g transform="translate(104 96)"><rect x="0" y="12" width="44" height="26" rx="4" fill="#b8641c" stroke="#5a2a00" stroke-width="3"/><path d="M0 14c0-14 44-14 44 0z" fill="#d8862c" stroke="#5a2a00" stroke-width="3"/>' +
    '<rect x="18" y="16" width="8" height="10" rx="2" fill="#ffd23f" stroke="#5a2a00" stroke-width="2"/><circle cx="8" cy="6" r="4" fill="#ffd23f"/><circle cx="16" cy="2" r="4" fill="#ffe680"/><circle cx="30" cy="3" r="4" fill="#ffd23f"/><path d="M36 0l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#ff5a6e"/></g>' +
    '<path d="M186 120l6-30 4 30z" fill="#e8302a"/><path d="M190 90v34" stroke="#6a3a10" stroke-width="3"/></svg>';
  const M3 = document.documentElement.classList.contains('menu3'), DEK = ['sandik', 'capa', 'altin', 'kafa', 'top5', 'bomba', 'yildiz', 'hediye'];   // v11.6
  function haritaCiz() {
    // v5.0: oyun A.toplam() bolum; en ustte son bolum buyuk bir hazine adasi
    const TOP = A.toplam ? A.toplam() : 1e9, max = maxL(), son = Math.min(TOP, Math.max(max + 7, 16)), yil = SV.yil || {}, SAT = 98, ADA = TOP < 1e9 ? 270 : 0, UST = 26 + ADA, Pf = profilOku(); let h = '', yol = '';
    const xOf = (L) => 50 + 30 * Math.sin(L * 1.05), [tbg, tic] = avIc(Pf.av);
    for (let L = son; L >= 1; L--) {
      if (L === TOP) continue;   // son bolum adada
      const bl = A.bolge(L), kilit = L > max, cur = L === max, st = yil[L] || 0, x = xOf(L), y = UST + (son - L) * SAT + 46, Pl = A.plan ? A.plan(L) : null;
      yol += (yol ? ' L' : 'M') + x.toFixed(1) + ' ' + (y - (son === TOP ? SAT : 0));
      h += '<div class="h-s t-' + bl[1] + '"><button class="h-n' + (kilit ? ' kilit' : '') + (cur ? ' cur' : '') + (A.zor(L) && !kilit ? ' zor' : '') + (Pl && Pl.etiket === 'cokzor' ? ' cokzor' : '') + (Pl && Pl.tip !== 'normal' ? ' t-' + Pl.tip : '') + '" data-l="' + L + '" style="left:' + x.toFixed(1) + '%">' + (kilit ? (M3 ? '<b class="h-no">' + L + '</b>' : '') + IK.kilit : L) + (Pl && Pl.tip !== 'normal' ? '<b class="h-tur">' + A.EG.TUR[Pl.tip].ic + '</b>' : '') +
        (st ? '<i>' + '★'.repeat(st) + '<u>' + '★'.repeat(3 - st) + '</u></i>' : '') + '</button>' +
        (cur ? '<span class="h-tilki" style="left:' + x.toFixed(1) + '%;background:' + tbg + '">' + tic + '</span>' : '') +
        (M3 && (L - 1) % 3 !== 0 ? '<img class="h-dek' + (L % 2 ? ' kck' : '') + '" loading="lazy" alt="" src="ikon/3b/' + DEK[Math.floor(L * 1.7) % DEK.length] + '.webp?v=1" style="' + (x > 50 ? 'left:' + (4 + (L * 5) % 12) + '%' : 'right:' + (4 + (L * 5) % 12) + '%') + '">' : '') +   // v11.6 harita susleri
        ((L - 1) % 3 === 0 ? '<span class="h-b" style="' + (x > 50 ? 'left:5%' : 'right:5%') + '">' + bl[0] + '</span>' : '') +
        (Pl && L % 50 === 1 ? '<div class="h-sefer"><b>' + (Math.floor((L - 1) / 50) + 1) + '. SEFER</b><small>Bölüm ' + L + '-' + (L + 49) + '</small></div>' : '') + '</div>';   // v8.0: her 50 bolum bir sefer
    }
    if (ADA) { const ac = max >= TOP, st = yil[TOP] || 0;
      h = '<div class="h-ada"><div class="h-ada-c">' + ADASVG + '<b>Hazine Adası</b><small>' + (ac ? TOP + '. bölüm · son macera!' : TOP + '. bölüm · ' + (TOP - max) + ' bölüm kaldı') + '</small>' +
        '<button class="h-n' + (ac ? (max === TOP ? ' cur' : '') : ' kilit') + '" data-l="' + TOP + '">' + (ac ? TOP : IK.kilit) + (st ? '<i>' + '★'.repeat(st) + '<u>' + '★'.repeat(3 - st) + '</u></i>' : '') + '</button></div></div>' + (son < TOP ? '<div class="h-ada-yol"></div>' : '') + h; }
    const H = UST + (son - (son === TOP ? 1 : 0)) * SAT + 6;
    $('h-yol').innerHTML = '<svg class="h-cizgi" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none"><path d="' + yol + '" fill="none" stroke="#a03a1a" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity=".75"/></svg>' + h;
    for (const el of $('h-yol').querySelectorAll('.h-n')) el.onclick = () => { const L = +el.dataset.l; tik(); if (L > max) { salla(el); return; } bolumKarti(L); };
    const c = $('h-yol').querySelector(hOdak ? '.h-n[data-l="' + hOdak + '"]' : '.h-n.cur'); hOdak = 0; if (c) setTimeout(() => { const k = $('h-kay'); k.scrollTop = c.parentNode.offsetTop - k.clientHeight / 2 + 40; }, 0);
  }

  // ---------------- bolum karti: guclendirici sec, oyna ----------------
  function bolumKarti(L) {
    if (A.hazirla) A.hazirla(L);   // v4.7: kart okunurken bolumun modelleri arkada iner
    const s = A.ggSay(), sec = new Set(), zor = A.zor(L), st = (SV.yil || {})[L] || 0, Pl = A.plan ? A.plan(L) : null, ek = egEtiket(Pl, zor), od = Pl ? A.EG.odul(Pl) : A.ZOR_ODUL;
    const maliyet = () => { let m = 0; for (const k of sec) if (!(s[k] > 0)) m += A.GGT.find((t) => t.k === k).fiyat; return m; };
    // v3.2: (Adem 11 Kas) daha profesyonel bolum karti: sus cizgili baslik, uc yildiz yuvasi, hedef satiri, adli guclendiriciler
    const GAD = { roket: 'Roket', bomba: 'Bomba', yildirim: 'Yıldırım', top: '+5 Top' };
    pop(bas('Bölüm ' + L) + (ek ? '<div class="p-zor' + (Pl && Pl.etiket === 'cokzor' ? ' cz' : '') + (Pl && Pl.tip === 'altin' ? ' ay' : '') + '">' + ek + (od ? ' · +' + od + ' altın' : '') + '</div>' : '') + '<div class="p-ic bk"><h3>' + esc(A.bolumAdi(L) || '') + '</h3>' +
      '<div class="bk-yil">' + [0, 1, 2].map((i) => i < st ? IK.yildiz : IK.yildizBos).join('') + '</div>' +
      '<div class="bk-hd"><i></i>' + (Pl ? A.EG.TUR[Pl.tip].hedef : 'Tüm blokları platformdan düşür!') + '</div>' +
      '<div class="p-et">Güçlendirici seç</div><div class="ggk">' +
      A.GGT.map((t) => '<button class="gt gt-' + t.k + '" data-k="' + t.k + '"><span class="hl"></span><i>' + t.ic + '</i>' + (s[t.k] > 0 ? '<span class="n">' + s[t.k] + '</span>' : '<span class="p"><em class="coin"></em>' + t.fiyat + '</span>') + '<span class="ok">✓</span><em class="ad">' + (GAD[t.k] || '') + '</em></button>').join('') +
      '</div><div class="p-altin"><i class="coin"></i><b id="p-al">' + (SV.altin || 0) + '</b></div></div><button class="m-btn" id="p-oyna">Oyna</button>', () => { if (!acik) ac(); });
    for (const el of P.querySelectorAll('.gt')) el.onclick = () => {
      const k = el.dataset.k;
      if (sec.has(k)) { sec.delete(k); el.classList.remove('on'); tik(); }
      else { sec.add(k); if (maliyet() > (SV.altin || 0)) { sec.delete(k); salla(el); tik(); return; } el.classList.add('on'); A.sfx('bonus'); A.buzz(30); }
      $('p-al').textContent = (SV.altin || 0) - maliyet();
    };
    $('p-oyna').onclick = () => { tik(); sira.length = 0; pkapat(); A.oyna(L, sec); if (acik) kapat(); };
  }

  // ---------------- gunluk gorevler ----------------
  function gorevKarti() {
    const l = A.gorevler();
    pop(bas('Günlük Görevler') + '<div class="p-ic">' + l.map((q, n) => { const G = A.GHAV[q.i], bitti = q.n >= G.h;
      return '<div class="gv' + (q.a ? ' alindi' : '') + '"><div class="gva"><b>' + G.ad + '</b><div class="gvp"><span style="width:' + Math.round(100 * q.n / G.h) + '%"></span><em>' + q.n + ' / ' + G.h + '</em></div></div>' +
        (q.a ? '<span class="gvok">✓</span>' : '<button class="gvb' + (bitti ? '' : ' yok') + '" data-n="' + n + '"><i class="coin"></i>' + G.o + '</button>') + '</div>'; }).join('') +
      '<p class="p-not">Görevler her gün yenilenir</p></div><button class="m-btn kck" id="p-tm">Tamam</button>');
    for (const b of P.querySelectorAll('.gvb')) b.onclick = () => {
      const q = l[+b.dataset.n], G = A.GHAV[q.i]; if (q.a || q.n < G.h) { salla(b); tik(); return; }
      const r = b.getBoundingClientRect(), eski = SV.altin || 0; q.a = 1; SV.altin = eski + G.o; A.save(); A.sfx('bonus'); A.buzz(30); gorevKarti(); ciz(); ucur(r.left + r.width / 2, r.top + r.height / 2, 8, eski, SV.altin);
    };
    $('p-tm').onclick = () => { tik(); pkapat(); };
  }

  // ---------------- gunluk odul ----------------
  function gunlukKarti() {
    const go = SV.go || { gun: '', i: 0 }, alinabilir = go.gun !== bugun(), idx = go.i % 7;
    pop(bas('Günlük Ödül') + '<div class="p-ic"><div class="g-izg">' + GUNLUK.map((o, n) => {
      const alindi = n < (alinabilir ? idx : idx || 7), bug = alinabilir && n === idx;
      return '<div class="g-g' + (alindi ? ' alindi' : '') + (bug ? ' bugun' : '') + '">' + (n + 1) + '. gün<div class="g-ik">' + (o.a ? '<i class="coin"></i>' : ggIc(o.g)) + '</div><b>' + (o.a ? o.a : 'x' + o.n) + (o.a && o.g ? ' + ' + ggIc(o.g) : '') + '</b></div>'; }).join('') +
      '</div><p class="p-not">' + (alinabilir ? 'Her gün gel, ödüller büyüsün!' : 'Bugünün ödülünü aldın. Yarın yine gel!') + '</p></div>' +
      '<button class="m-btn' + (alinabilir ? '' : ' mavi kck') + '" id="p-tm">' + (alinabilir ? 'Ödülü Al' : 'Tamam') + '</button>');
    $('p-tm').onclick = () => {
      if (!alinabilir) { tik(); pkapat(); return; }
      const o0 = GUNLUK[idx], o = o0.a && dostVar(SV, 'ahtapot') ? Object.assign({}, o0, { a: Math.round(o0.a * 1.25) }) : o0, r = P.querySelector('.bugun').getBoundingClientRect(), eski = SV.altin || 0; SV.go = { gun: bugun(), i: go.i + 1 }; odulVer(o);
      A.sfx('bonus'); A.ses('sandik', 0.5); A.buzz(40); pkapat(); ciz(); if (o.a) ucur(r.left + r.width / 2, r.top + r.height / 2, 10, eski, SV.altin);
    };
  }

  // ---------------- hazine sandigi ----------------
  function sandikOdul() { const n = SV.sa || 0; return { a: Math.round((120 + 20 * Math.min(n, 9)) * (dostVar(SV, 'maymun') ? 1.25 : 1)), g: ['roket', 'bomba', 'top', 'yildirim'][n % 4], n: n % 3 === 2 ? 2 : 1 }; }
  function sandikKarti() {
    const sn = SV.sn || 0;
    if (sn < SANDIK_HEDEF) {
      pop(bas('Hazine Sandığı') + '<div class="p-ic"><div class="o-sahne" style="height:120px">' + I3('sandik', 'o-sn', 'width:110px;height:110px;animation:none') + '</div><p>Her <b>' + SANDIK_HEDEF + '</b> yeni bölümde bir sandık açılır: altın ve güçlendirici çıkar.</p>' +
        '<div class="k-cub" style="border-color:#c9a56a"><i style="width:' + Math.round(100 * sn / SANDIK_HEDEF) + '%"></i><em>' + sn + ' / ' + SANDIK_HEDEF + '</em></div></div><button class="m-btn kck" id="p-tm">Tamam</button>');
      $('p-tm').onclick = () => { tik(); pkapat(); }; return;
    }
    const o = sandikOdul();
    pop(bas('Hazine Sandığı', false) + '<div class="p-ic"><div class="o-sahne"><div class="m-isin"></div>' + I3('sandik', 'o-sn') + '</div><h3>Sandık açıldı!</h3><div class="o-liste">' + odulHtml(o) + '</div></div><button class="m-btn" id="p-tm">Topla</button>');
    A.ses('sandik', 0.7); A.sfx('win'); A.buzz([40, 60, 40], 0);
    $('p-tm').onclick = () => { const r = P.querySelector('.o-od').getBoundingClientRect(), eski = SV.altin || 0; SV.sn = sn - SANDIK_HEDEF; SV.sa = (SV.sa || 0) + 1; odulVer(o); tik(); pkapat(); ciz(); ucur(r.left + r.width / 2, r.top + r.height / 2, 12, eski, SV.altin); };
  }

  // ---------------- yeni karakter ----------------
  function yeniKarakter() {
    const Pf = profilOku(), k = KARAKTERLER.find((x) => x.sart > 1 && acikMi(x.id, maxL()) && !Pf.gor[x.id]); if (!k) return false;   // v12.54: bastan acik karakter icin 'kazandin' karti yok
    pop(bas('Yeni Karakter!', false) + '<div class="p-ic"><div class="o-sahne"><div class="m-isin"></div><img src="../' + k.av + '?v=1" alt=""></div><h3>' + k.ad + '</h3><p>Ana sayfada seni karşılar: göz kırpar, el sallar, dans eder!</p></div><button class="m-btn" id="p-tm">Harika!</button>');
    A.sfx('win'); if (T3) T3.t.oyna('sevin', 5);
    $('p-tm').onclick = () => { Pf.gor[k.id] = 1; if (!Pf.kar) Pf.kar = k.id; if (Pf.av === 'a1') Pf.av = k.id; profilYaz(Pf); tik(); pkapat(); ciz(); };
    return true;
  }

  // ---------------- profil ----------------
  function profilKarti() {
    const Pf = profilOku(), max = maxL(), I = ist(); let av = Pf.av, kar = seciliKarakter(max) || '';
    const ciz2 = () => {
      const avl = AVATARLAR.map((a) => a.id).concat(KARAKTERLER.map((k) => k.id));
      avKoy($('p-av'), av);
      $('p-avg').innerHTML = avl.map((id) => { const kpl = KARAKTERLER.some((k) => k.id === id) && !acikMi(id, max), [bg, ic] = avIc(id);
        return '<button data-a="' + id + '" class="' + (kpl ? 'kpl' : id === av ? 'sec' : '') + '"><span class="m-av" style="background:' + bg + '">' + ic + '</span></button>'; }).join('');
      $('p-krg').innerHTML = KARAKTERLER.map((k) => { const ac = acikMi(k.id, max), [bg, ic] = avIc(k.id);
        return '<button data-k="' + k.id + '" class="' + (!ac ? 'kpl' : kar === k.id ? 'sec' : '') + '"><span class="m-av" style="background:' + bg + '">' + ic + '</span><span class="ad">' + k.ad + (ac ? '' : '<br>Bölüm ' + k.sart) + '</span></button>'; }).join('') +
        '<button data-k="" class="' + (kar === '' ? 'sec' : '') + '"><span class="m-av" style="background:#e6d3ba;border-color:#c9b08c;font:400 15px/1 var(--disp);color:#8a6a3a">Yok</span><span class="ad">Karaktersiz</span></button>' +
        '<button class="kpl" disabled><span class="m-av"></span><span class="ad">Yakında</span></button>';
    };
    pop(bas('Profil') + '<div class="p-ic"><div class="p-pro"><span class="m-av" id="p-av"></span><input id="p-in" maxlength="14" autocomplete="off" value="' + esc(Pf.ad) + '" aria-label="İsim"></div>' +
      '<div class="p-ist"><div>' + IK.yildiz + '<b>' + yilTop() + '</b>Yıldız</div><div>' + IK.gorev + '<b>' + I.ilk + '</b>İlk denemede</div><div>' + IK.alev + '<b>' + I.enSeri + '</b>En uzun seri</div><div>' + IK.blok + '<b>' + (I.blok || 0) + '</b>Yıkılan blok</div></div>' +
      '<h4>Avatar</h4><div class="p-izg" id="p-avg"></div><h4>Karakter (oyunda yanında durur)</h4><div class="p-izg kr" id="p-krg"></div></div><button class="m-btn kck" id="p-tm">Kaydet</button>');
    ciz2();
    $('p-avg').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; tik(); if (b.classList.contains('kpl')) { salla(b); return; } av = b.dataset.a; ciz2(); };
    $('p-krg').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; tik(); if (b.classList.contains('kpl')) { salla(b); return; } kar = b.dataset.k; ciz2(); };
    $('p-tm').onclick = () => { Pf.ad = ($('p-in').value || '').trim().slice(0, 14) || 'Kaptan'; Pf.av = av; Pf.kar = kar; profilYaz(Pf); tik(); pkapat(); ciz(); };
  }

  // ---------------- ayarlar / duraklatma ----------------
  function ayarKarti(oyunda) {
    const sat = (id, ad, on) => '<div class="ay"><b>' + ad + '</b><button class="tg' + (on ? ' on' : '') + '" data-a="' + id + '" aria-label="' + ad + '"><i></i></button></div>';
    pop(bas(oyunda ? 'Duraklatıldı' : 'Ayarlar') + '<div class="p-ic">' + sat('ses', 'Ses', !SV.sessiz) + sat('muzik', 'Müzik', !SV.muziksiz) + sat('titresim', 'Titreşim', !SV.titresimsiz) + '<p class="p-not">Foxi Smash ' + A.SURUM + '</p>' + (!oyunda && BILGI ? '<div class="p-blg"><button id="p-emk">Emeği Geçenler</button><a href="../gizlilik.html">Gizlilik</a></div>' : '') + (!oyunda && A.sifirla ? '<button id="p-sif" style="display:block;margin:10px auto 0;background:none;border:0;font:inherit;font-size:15px;font-weight:800;color:#b03a2e;text-decoration:underline;padding:8px">Oyunu sıfırla</button>' : '') + '</div>' +
      (oyunda ? '<button class="m-btn" id="p-dv">Devam Et</button><button class="m-btn tur kck" id="p-yb">Yeniden Başla</button><button class="m-btn mavi kck" id="p-as">Ana Sayfa</button>' : '<button class="m-btn kck" id="p-dv">Tamam</button>'));
    durak = !!oyunda;
    for (const b of P.querySelectorAll('.tg')) b.onclick = () => { A.ayar(b.dataset.a); tik(); ayarKarti(oyunda); };
    $('p-dv').onclick = () => { tik(); pkapat(); };
    if ($('p-emk')) $('p-emk').onclick = () => { tik(); emekKarti(); };
    // v12.53: oyunu sifirla (onayli); bolumler, altin, tayfa, gemi, kartlar silinir
    if ($('p-sif')) $('p-sif').onclick = () => { tik(); pop(bas('Baştan Başla') + '<div class="p-ic"><p style="text-align:center;font-size:17px;line-height:1.45;margin:6px 4px">Bütün ilerleme silinecek: bölümler, yıldızlar, altın, tayfa, gemi ve hikâye kartları. Oyun ilk günkü gibi baştan açılacak.</p><p class="p-not">Ses ve müzik ayarların kalır.</p></div><button class="m-btn" id="p-ev" style="background:linear-gradient(#ff6b5a,#d8392b);box-shadow:0 5px 0 #8e2117">Evet, sıfırla</button><button class="m-btn tur kck" id="p-hy">Vazgeç</button>');
      $('p-ev').onclick = () => { tik(); A.sifirla(); }; $('p-hy').onclick = () => { tik(); ayarKarti(false); }; };
    if (oyunda) { $('p-yb').onclick = () => { tik(); A.pes(); bolumKarti(A.LV()); }; $('p-as').onclick = () => { tik(); A.pes(); pkapat(); ac(); }; }
  }

  // ---------------- emegi gecenler (ucuncu taraf lisanslari; kaynak: ses/KAYNAKLAR.md, korsan/ses/KAYNAKLAR.md) ----------------
  function emekKarti() {
    pop(bas('Emeği Geçenler') + '<div class="p-ic p-emek">' + EMEK + '</div><button class="m-btn kck" id="p-gr">Geri</button>');
    $('p-gr').onclick = () => { tik(); ayarKarti(false); };
  }

  // ---------------- kazanma sahnesi ----------------
  let fxDur = null;
  function havaiFisek(cv) {
    const x = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), ps = []; let W = 0, H = 0, calis = true, son = 0, sonra = 0.2;
    const boy = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }; boy();
    const RENK = ['#ffd23f', '#ff9a1c', '#ff5a6e', '#5ee0ff', '#8cf05a', '#d59aff', '#ffffff'];
    const patla = () => { const cx = W * (0.14 + Math.random() * 0.72), cy = H * (0.1 + Math.random() * 0.4), c = RENK[Math.floor(Math.random() * RENK.length)], n = 36 + Math.floor(Math.random() * 22), hz = 150 + Math.random() * 130;
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + Math.random() * 0.2, v = hz * (0.55 + Math.random() * 0.55); ps.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, o: 1, c: Math.random() < 0.25 ? '#fff' : c, r: 1.6 + Math.random() * 1.8, k: 0.9 + Math.random() * 0.7 }); } };
    const kare = (ts) => {
      if (!calis) return; requestAnimationFrame(kare); const dt = Math.min(0.05, son ? (ts - son) / 1000 : 0.016); son = ts;
      sonra -= dt; if (sonra <= 0) { patla(); sonra = 0.45 + Math.random() * 0.75; }
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
      for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.vx *= 1 - dt * 1.6; p.vy = p.vy * (1 - dt * 1.6) + 90 * dt; const px = p.x, py = p.y; p.x += p.vx * dt; p.y += p.vy * dt; p.o -= dt * p.k; if (p.o <= 0) { ps.splice(i, 1); continue; }
        x.globalAlpha = Math.min(1, p.o * 1.4); x.strokeStyle = p.c; x.lineWidth = p.r; x.lineCap = 'round'; x.beginPath(); x.moveTo(px - p.vx * 0.03, py - p.vy * 0.03); x.lineTo(p.x, p.y); x.stroke(); }
      x.globalAlpha = 1;
    };
    requestAnimationFrame(kare);
    return () => { calis = false; };
  }
  // d: { L, st, kaz, once, kalan, bonus, zorB, yeniK, ilk }
  function kazan(d) {
    // v4.8: (Adem 14 Kas) yeni sahne kazan2.js; eski sahne ?eskikazan=1 ile
    if (!/[?&]eskikazan=1/.test(location.search)) {
      if (fxDur) fxDur();
      KZA = true;   // v8.1: kazanma sahnesi acikken 3B oyun ve fizik durur (donma hissi)
      fxDur = kazanSahne(KZ, d, { sesAg: A.sesAg, ses: A.ses, buzz: A.buzz, tik, sarki: A.sarki ? () => A.sarki('kazan') : null, sarkiDur: A.sarkiDur, HEDEF: SANDIK_HEDEF, sn: SV.sn || 0,
        bitir: (r) => { fxDur = null; KZA = false; KZ.classList.add('cik'); setTimeout(() => { KZ.className = ''; KZ.innerHTML = ''; }, 340);
          ac({ anlik: true, ucan: { x: r.left + r.width / 2, y: r.top + r.height / 2, n: Math.round(d.kaz / 8), eski: d.once, yeni: d.once + d.kaz } }); } });
      return;
    }
    const sn = SV.sn || 0, onceSn = d.ilk ? sn - 1 : sn, dolu = sn >= SANDIK_HEDEF, kaldi = Math.max(0, SANDIK_HEDEF - sn);
    KZ.className = 'on';
    KZ.innerHTML = '<canvas></canvas><div class="m-logo k-logo"><b>FOXI</b><span>SMASH</span></div><div class="k-ic"><h1>Tebrikler!</h1><div class="k-bol">Bölüm ' + d.L + ' tamam</div>' +
      '<div class="k-yil">' + [0, 1, 2].map((i) => (i < d.st ? IK.yildiz : IK.yildizBos).replace('<svg ', '<svg ' + (i < d.st ? '' : 'class="off" ') + 'style="animation-delay:' + (1.4 + i * 0.25) + 's" ')).join('') + '</div>' +
      '<div class="k-odul"><div class="m-isin"></div>' + YIGIN + '<b id="k-say">0</b></div>' +
      '<div class="k-sat"><span>Kalan top <b>' + d.kalan + '</b></span><span>Top bonusu <b>+' + d.bonus + '</b></span>' + (d.zorB ? '<span>' + (d.tip === 'kaptan' ? 'Kaptan ödülü' : 'Zor bölüm') + ' <b>+' + d.zorB + '</b></span>' : '') + (d.yag ? '<span>Altın yağmuru <b>+' + d.yag + '</b></span>' : '') + (d.hed ? '<span>Hediye <b>' + d.hed.ad + '</b></span>' : '') + (d.ilk ? '' : '<span>Tekrar <b>yarı ödül</b></span>') + '</div>' +
      (d.yeniK ? '<div class="k-yeni"><img src="../' + d.yeniK.av + '?v=1" alt=""><div><small>Yeni karakter kazandın!</small><b>' + d.yeniK.ad + '</b></div></div>' : '') +
      '<div class="k-sn' + (dolu ? ' dolu' : '') + '"><small>' + (dolu ? 'Hazine sandığı hazır! Ana sayfada aç.' : 'Hazine sandığına ' + kaldi + ' bölüm kaldı') + '</small><div class="k-cub"><i id="k-snc" style="width:' + Math.round(100 * Math.min(onceSn, SANDIK_HEDEF) / SANDIK_HEDEF) + '%"></i><em>' + Math.min(sn, SANDIK_HEDEF) + ' / ' + SANDIK_HEDEF + '</em></div>' + IK.sandik + '</div>' +
      '<button class="m-btn" id="k-dv">Devam Et</button></div>';
    if (fxDur) fxDur(); fxDur = havaiFisek(KZ.querySelector('canvas'));
    if (A.sarki) setTimeout(() => { if (KZ.classList.contains('on')) A.sarki('kazan'); }, 600);   // v3.13: (Adem) kazaninca Foxi'nin sarkisi
    for (let i = 0; i < d.st; i++) setTimeout(() => { if (KZ.classList.contains('on')) { A.sfx('bonus'); A.buzz(25); } }, 1400 + i * 250);
    setTimeout(() => { const c = $('k-snc'); if (c) c.style.width = Math.round(100 * Math.min(sn, SANDIK_HEDEF) / SANDIK_HEDEF) + '%'; }, 2300);
    let n = 0; const adim = Math.max(1, Math.round(d.kaz / 22));
    setTimeout(function say() { const e = $('k-say'); if (!e) return; n = Math.min(d.kaz, n + adim); e.textContent = n; A.ses('para', 0.3, 0.95 + 0.4 * n / Math.max(1, d.kaz));
      if (n < d.kaz) setTimeout(say, 50); else e.classList.add('pop'); }, 1750);
    $('k-dv').onclick = () => {
      tik(); if (A.sarkiDur) A.sarkiDur(); const r = KZ.querySelector('.k-odul').getBoundingClientRect(); KZ.classList.add('cik');
      setTimeout(() => { KZ.className = ''; KZ.innerHTML = ''; if (fxDur) { fxDur(); fxDur = null; } }, 340);
      ac({ anlik: true, ucan: { x: r.left + r.width / 2, y: r.top + r.height / 2, n: Math.round(d.kaz / 8), eski: d.once, yeni: d.once + d.kaz } });
    };
  }

  // ---------------- kaybetme: devam et? ----------------
  // d: { L, kaldi, bedava, fiyat }
  // v10.8: uzgun Foxi cizimi (Adem'in Gemini cizimi gelince karakter/tilki_uzgun.webp); yoksa normal avatar, basi egik
  let UZGUN = null, UZANIM = null; setTimeout(() => { const im = new Image(); im.onload = () => { UZGUN = im.src; }; im.src = '../karakter/tilki_uzgun.webp?v=1'; const ia = new Image(); ia.onload = () => { UZANIM = ia.src; }; ia.src = kostumSec(SV).id !== 'korsan' ? kostumResim(kostumSec(SV).id, 'uzgun') : '../karakter/tilki_uzgun_anim.webp?v=2'; sevincSec(kostumSec(SV).id !== 'korsan' ? kostumResim(kostumSec(SV).id, 'sevinc') : null); }, 7000)   // v10.9: Adem'in Gemini cizimleri (yesil zemin ayiklandi)
  function kaybet(d) {
    const yeter = (SV.altin || 0) >= d.fiyat, I = ist(), dev = d.bedava || yeter;
    // v10.7 (Adem: ticari kalite): yeni kaybetme karti: uzgun Foxi, 'Neredeyse!' basligi, kalan blok rozeti, buyuk +3 top teklifi (geri sayim halkasi),
    // kucuk 'Tekrar Dene'. Kart yayla gelir, teklif nabiz atar. Eski kart: ?kaybet=eski
    if (!/[?&]kaybet=eski/.test(location.search)) {
      const az = d.kaldi <= (d.hazine ? 1 : 5), K3 = '../yapi/ikon/3b/';
      pop('<div class="ky2' + (UZANIM ? ' boy' : '') + '">' +
        (UZANIM ? '<div class="ky2-boy"><img src="' + UZANIM + '" alt=""></div>' : '<div class="ky2-foxi"><img src="' + (UZGUN ? UZGUN : '../karakter/tilki_avatar.webp?v=1') + '" alt=""' + (UZGUN ? ' class="uz"' : '') + '></div>') +
        '<div class="ky2-bas">' + yazi(d.canli ? 'DOSTU VURDUN!' : az ? 'NEREDEYSE!' : 'TOPLAR BİTTİ!', 'altin', { derin: 10 }) + '</div>' +   // v12.74: ucan canliya degince
        '<div class="ky2-kalan"><b>' + d.kaldi + '</b>' + (d.hazine ? ' hazine kaldı' : ' blok kaldı') + '</div>' +
        (d.canli ? '<p class="ky2-ipucu">Uçan dostlara değme! Uzaklaşınca ya da aralarından at.</p>' : d.yardim ? '<p class="ky2-ipucu">🦊 Tekrar denersen Foxi <b>+' + d.yardim + ' top</b> ile yardım edecek!</p>' : '<p class="ky2-ipucu">' + (az ? 'Çok az kalmıştı, bir atış daha!' : 'Alt sıraları hedefle, kule devrilsin.') + '</p>') +
        (dev ? '<button class="ky2-teklif" id="p-dv"><span class="ky2-hal"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/></svg><img src="' + K3 + 'top5.webp?v=1" alt=""></span><span class="ky2-t">' + yazi('+3 TOP', 'yesil', { h: '34px', derin: 5, sade: 1 }) + '<small>' + 'Kaldığın yerden' + '</small></span><span class="ky2-fiyat">' + (d.bedava ? 'BEDAVA' : '<i class="coin"></i>' + d.fiyat) + '</span></button>' : '<div class="ky2-yok">Devam için ' + d.fiyat + ' altın gerekiyor</div>') +
        (I.seri >= 2 ? '<div class="ky2-seri">🔥 <b>' + I.seri + '</b> bölümlük serin bitecek</div>' : '') +
        '<button class="ky2-tekrar" id="p-td">' + yazi('TEKRAR DENE', 'altin', { h: '24px', derin: 4, sade: 1 }) + '</button>' +
        '<div class="ky2-altin"><i class="coin"></i><b>' + (SV.altin || 0) + '</b></div></div>', () => { A.pes(); ac(); });
      P.classList.add('ky2-on');
      const kapat0 = () => P.classList.remove('ky2-on');
      if (dev) $('p-dv').onclick = () => { tik(); if (A.devam()) { kapat0(); pkapat(); } };
      $('p-td').onclick = () => { tik(); kapat0(); A.pes(); bolumKarti(d.L); };
      try { A.ses && A.ses('kayip', 0.5, 1); } catch (e) {}
      return;
    }
    pop(bas('Devam Et?') + '<div class="p-ic"><h3>Toplar bitti!</h3><p>' + d.kaldi + (d.hazine ? ' hazine kaldı. ' : ' blok kaldı. ') + (d.kaldi <= (d.hazine ? 1 : 5) ? 'Çok az kalmıştı!' : 'Alt sıraları hedefle, kule devrilsin.') + '</p>' +
      (d.yardim ? '<p class="y-foxi">🦊 Tekrar denersen Foxi <b>+' + d.yardim + ' top</b> ile yardım edecek!</p>' : '') +
      '<div class="y-kay">' + (dev ? '<div class="y-k">' + IK.top + '<b style="color:#2f9a1e">+3</b>Top kazan</div>' : '') + (I.seri >= 2 ? '<div class="y-k">' + IK.alev + '<b>' + I.seri + '</b>Serin bitecek</div>' : '') + '</div>' +
      '<div class="p-altin"><i class="coin"></i><b>' + (SV.altin || 0) + '</b></div></div>' +
      (dev ? '<button class="m-btn uz" id="p-dv">' + (d.bedava ? 'Bedava Devam Et' : 'Devam Et <i class="coin"></i>' + d.fiyat) + '</button>' : '') +
      '<button class="m-btn tur' + (dev ? ' kck' : '') + '" id="p-td">Tekrar Dene</button>', () => { A.pes(); ac(); });
    if (dev) $('p-dv').onclick = () => { tik(); if (A.devam()) pkapat(); };
    $('p-td').onclick = () => { tik(); A.pes(); bolumKarti(d.L); };
  }

  // ---------------- ac / kapat ----------------
  // o.ilk: oyun yeni acildi (gunluk odul karti cikar); o.ucan: kazanilan altinlar sayaca ucar
  // v10.29 (Adem: ana sayfa resminin Gemini videosu): dalgalar, gemi, bayraklar, martilar. 9 sn dikissiz dongu (son 1 sn basa karistirildi).
  // Resim altta kalir (video yuklenene kadar o gorunur); ana sayfa kapaninca video durur (oyunda pil yemesin). Eski (yalniz resim): ?anavid=0
  function anaVid(on) { const v = M.querySelector('.m-vid'); if (!v) return; if (on) { v.muted = true; const r = v.play(); if (r && r.catch) r.catch(() => {}); } else v.pause(); }
  function ac(o = {}) {
    anaVid(true);
    durak = false; sekme('ana', true); if (ADK) ADK.goster(true); ciz(); if (o.sekme) { hOdak = o.odak || 0; setTimeout(() => sekme(o.sekme), 30); }   /* v5.0: final sahnesinden haritaya */ acik = true; M.classList.remove('cik'); M.classList.add('on'); if (!o.anlik) { M.classList.add('gir'); setTimeout(() => M.classList.remove('gir'), 450); }   // v12.70: kazanma ekranindan donuste ana sayfa altta hazir, yalniz ustteki ekran solar (cift goruntu yok)
    tilkiKur().then((t) => { if (t) { t.boyut(); if (o.ucan) t.t.oyna('sevin', 2.2); else t.t.oyna('selam', 1.6); } });
    A.muzikBasla();
    sira.length = 0;   // v3.15: karsilama sarkisi artik acilis ekraninin kendisi (index.html); burada yalniz Foxi'ye dokununca
    sira.push(() => { if (!yeniKarakter()) sonraki(); });
    if ((SV.sn || 0) >= SANDIK_HEDEF) sira.push(sandikKarti);
    if (o.ilk && (!SV.go || SV.go.gun !== bugun())) sira.push(gunlukKarti);
    if (o.ucan) { const u = o.ucan; altinYaz(u.eski); setTimeout(() => ucur(u.x, u.y, u.n, u.eski, u.yeni), 380); setTimeout(sonraki, 1900); }
    else setTimeout(sonraki, o.ilk ? 900 : 300);
  }
  function kapat() { setTimeout(() => { if (!acik) anaVid(false); }, 460); acik = false; if (ADK) setTimeout(() => { if (!acik) ADK.goster(false); }, 460); M.classList.add('cik'); setTimeout(() => { if (!acik) M.classList.remove('on', 'cik'); }, 440); }

  $('m-prof').onclick = () => { tik(); profilKarti(); };
  $('m-ayar').onclick = () => { tik(); ayarKarti(false); };
  $('m-arti').onclick = () => { tik(); sekme('magaza'); };
  $('m-gorev').onclick = () => { tik(); gorevKarti(); };
  $('m-gunluk').onclick = () => { tik(); gunlukKarti(); };
  $('m-sandik').onclick = () => { tik(); sandikKarti(); };
  // v10.44 (Adem 21 Kas): Korsan Pilot yapim asamasinda: 'Denize Acil' pasif + 'Yakinda' rozeti, eski mavi ekrana gitmez. Gelistirici: adres ?korsan=1
  const KORSAN_ACIK = /[?&]korsan=1/.test(location.search);
  // v12.41 Tayfa sayfasi: kurtarilanlar renkli (gorevi ve yardimi yazili), kalanlar golge + 'Bolum N'
  function tayfaKarti() {
    const ds = SV.dost || [];
    pop(bas('Foxi\'nin Tayfası') + '<div class="p-ic"><p class="ty-ust">Rako\'nun kulelerini yık, kafesteki tayfanı kurtar! Her tayfa Foxi\'ye yardım eder.</p><div class="ty-izg">' + DOSTLAR.map((d, i) => { const v = ds.includes(d.id);
      return '<div class="ty-k' + (v ? ' var' : '') + '"><div class="ty-r"><img src="../karakter/dost/' + d.id + '.webp?v=1" alt=""></div><b>' + (v ? d.ad : '???') + '</b><small>' + (v ? d.gorev : 'Bölüm ' + TAKVIM[i]) + '</small><em>' + (v ? YARDIM[d.id] : '🔒 Kafeste') + '</em></div>'; }).join('') +
      '</div><p class="p-not">' + ds.length + ' / ' + DOSTLAR.length + ' tayfa kurtarıldı</p></div>' + (YOLCULUK && ((SV.insa || {}).gemi || 0) >= 10 ? '<button class="m-btn tur" id="p-yol">▶ Yolculuğu izle</button>' : '') + '<button class="m-btn kck" id="p-tm">Tamam</button>');
    $('p-tm').onclick = () => { tik(); pkapat(); };
    // v12.44: Foxi'nin Yolculugu, simdiye kadar katilanlarin parcalari arka arkaya (kurtarilmayanlar gosterilmez)
    if ($('p-yol')) $('p-yol').onclick = () => { tik(); pkapat(); const ls = [0].concat(DOSTLAR.map((d, i) => (ds.includes(d.id) ? i + 1 : 0)).filter((x) => x));
      yolculukOynat(ls, 'Foxi\'nin Yolculuğu', ds.length < DOSTLAR.length ? 'Yolculuk sürüyor! Kafesteki tayfanı kurtardıkça hikâye devam edecek.' : 'Bütün tayfa gemide. Ne yolculuktu!', null, A.muzikKis); };
  }
  if ($('m-tayfa')) $('m-tayfa').onclick = () => { tik(); tayfaKarti(); };
  $('m-sdost').onclick = () => { tik(); tayfaKarti(); };
  if ($('m-korsan')) $('m-korsan').onclick = () => { tik(); pop(bas('Korsan Pilot') + '<div class="p-ic"><h3>' + (KORSAN_ACIK ? 'Deneme modu' : 'Çok Yakında Açılıyor!') + '</h3><p>Açık denizde düşman gemilerini ve kuleleri batır.' + (KORSAN_ACIK ? ' Bu mod hâlâ yapım aşamasında.' : ' Foxi gemisini hazırlıyor, az kaldı!') + '</p></div><button class="m-btn tur' + (KORSAN_ACIK ? '' : ' m-yakinda') + '" id="p-dv"' + (KORSAN_ACIK ? '' : ' disabled aria-disabled="true"') + '>Denize Açıl' + (KORSAN_ACIK ? '' : '<i class="m-rozet">Yakında</i>') + '</button>'); if (KORSAN_ACIK) $('p-dv').onclick = () => { location.href = '../korsan/'; }; };
  $('m-oyna').onclick = () => { tik(); bolumKarti(maxL()); };

  return { ac, kapat, kazan, kaybet, bolumKarti, duraklat: () => ayarKarti(true), durdur: () => acik || durak || KZA, acik: () => acik };
}
