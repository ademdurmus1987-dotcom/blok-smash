// Foxi Smash v13.1: once / sonra denetim karsilastirma tablosu (markdown). node yapi/uretici/denetim_tablo.mjs once sonra
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DIR = path.join(KOK, 'yapi/uretici/rapor/denetim');
const [A = 'once', B = 'sonra'] = process.argv.slice(2);
const a = JSON.parse(fs.readFileSync(path.join(DIR, A + '_ozet.json'), 'utf8')), b = JSON.parse(fs.readFileSync(path.join(DIR, B + '_ozet.json'), 'utf8'));
const AD = { acilmadi: 'Açılmayan bölüm', bos: '0 bloklu bölüm', tanimsiz: 'Tanımsız blok', yikilma: 'Kendiliğinden yıkılan (2 sn, atışsız)', tasma: 'Platformdan taşan blok', ortusme: 'İç içe giren blok', engelTemas: 'Engelle başlangıçta çarpışan', gecilemez: 'Geçilemez top (top < bot atışı)', konsol: 'Konsol hatası', ciliz: '30 blok altı cılız kule (15+)', topFazla: 'Top > 32 (15+)', az55: 'Tek platformda 55 blok altı (15+)',
  asiriTop: 'Aşırı top (> 2,2 × bot)', ucYildizZor: '3 yıldız neredeyse imkânsız', asiriBlok: 'Mobil için aşırı blok (> 110)', sablonTekrar: '5 bölüm içinde aynı şablon', engelTekrar: '5 bölüm içinde aynı engel' };
let o = '| Ölçüt | Önce | Sonra |\n|---|---:|---:|\n';
o += `| **KRİTİK bölüm sayısı** | **${a.kritikBolum}** | **${b.kritikBolum}** |\n`;
for (const k in a.kritik) o += `| ${AD[k] || k} | ${a.kritik[k]} | ${b.kritik[k]} |\n`;
for (const k in a.uyari) o += `| ${AD[k] || k} (uyarı) | ${a.uyari[k]} | ${b.uyari[k]} |\n`;
o += `| Farklı şablon / yapı ailesi (51-2000) | ${a.cesit} | ${b.cesit} |\n| Ortalama blok / bölüm | ${a.ortBlok} | ${b.ortBlok} |\n| En çok blok | ${a.enCokBlok} | ${b.enCokBlok} |\n`;
o += `| Zor bölüm (26-2000) | ${a.egri.zor} | ${b.egri.zor} |\n| Rahat / ödül bölümü | ${a.egri.rahat} | ${b.egri.rahat} |\n| Kaptan bölümü | ${a.egri.kaptan} | ${b.egri.kaptan} |\n`;
console.log(o);
