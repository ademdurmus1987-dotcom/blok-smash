---
name: release-checklist
description: "Foxi Smash yayın öncesi kontrol: App Store / Google Play için eksikleri önem sırasıyla listeler. 'Yayına hazır mı', 'yayın kontrolü'."
argument-hint: "[ios|android|hepsi]"
user-invocable: true
allowed-tools: Read, Glob, Grep, Bash, Write
---

# Yayın Öncesi Kontrol (Foxi Smash)

Donchitos/Claude-Code-Game-Studios (MIT) içindeki release-checklist'ten bu projeye uyarlandı.
Proje: derlemesiz Three.js web oyunu (CLAUDE.md). Argüman yoksa `hepsi`.

## Kural
- Her madde: **TAMAM** (kanıtıyla: dosya/komut), **EKSİK** veya **BAKILAMADI** (nedeniyle). Bakılmayan şey TAMAM sayılmaz.
- Sayım verirken kaç dosyaya bakıldığını da yaz.
- Mağaza kuralları değişir: güncel resmi Apple / Google sayfalarından doğrula; doğrulanamazsa BAKILAMADI.
- Oyun koduna dokunma; yalnız rapor ver.

## Kontroller
1. **Paketleme:** mağaza için uygulama sarmalayıcısı (Capacitor/TWA vb.) ve imzalı paket var mı; iOS derleme yolu (Adem'in Mac'i yok).
2. **Çalışma:** 390x844'te açılış, harita, bölüm, kazanma/kaybetme; konsol hatası; dosya eksikliği (404).
3. **Çevrimdışı ve boyut:** toplam ve ilk açılış boyutu, pakete girmemesi gereken kaynak/araç/referans dosyaları, `sw.js`.
4. **Performans:** gerçek telefonda FPS, bellek, ısınma, arka plana alınca ses/oyun duruyor mu.
5. **Kayıt:** localStorage kaybolma riski, sürüm geçişi.
6. **Kod:** `yapi/` içinde TODO/FIXME/HACK, açık kalan deneme adres parametreleri.
7. **Yasal:** gizlilik politikası, üçüncü taraf lisansları (Three.js, cannon, yazı tipi, sesler, modeller), yapay zekâ ile üretilen varlıkların kullanım hakkı, rakip referans görselleri herkese açık repoda/pakette mi.
8. **Çocuk kitlesi:** yaş derecelendirme, Apple Kids / Google Families kuralları, reklam/satın alma/analitik.
9. **Mağaza sayfası:** ad, açıklama, ikon, ekran görüntüleri, tanıtım videosu, veri güvenliği formu, geliştirici hesapları.
10. **İçerik:** yer tutucu metin/görsel, yazım, emeği geçenler.

## Çıktı (Türkçe)
`Karar: HAZIR | HAZIR DEĞİL | BELİRSİZ`, sonra Engelleyen / Önemli / Sonra listeleri, sonra bakılamayanlar.
Herhangi bir engel varsa HAZIR DEĞİL; yoksa ve bakılamayan varsa BELİRSİZ.
