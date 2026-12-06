# KUVVET

Gün sayısına ve ekipmana göre antrenman programı, şablondan kendi programını kurma aracı, kas başına haftalık set hesabı, bar yükleyici, 1RM, yağ oranı, DOTS ve nabız araçları.
Önerilerin hangi Ağırsağlam videosundan geldiği ve hakemli yayınlarla karşılaştırması sitede `#kaynaklar` bölümünde.

Canlı: https://omerseyfettinozd.github.io/kuvvet-fitness/

## Dosyalar
- `index.html`: görünümler (`#programlar`, `#evde-spor`, `#olustur`, `#gunluk`, `#olcum`, `#biyomekanik`, `#takviyeler`, `#rehberler`, `#kaynaklar`)
- `data.js`: programlar, ev hareketleri, hareket kalıbı -> kas katkısı (ana kas 1, yardımcı 0,5 set), program oluşturucunun hareket kütüphanesi (`builder.lib`), kategorileri ve şablonları (`builder.templates`)
- `kaynaklar.src.js`: kurallar, kaslar, takviyeler, rehber, iddia karşılaştırması. Elle düzenlenen dosya bu.
- `kaynaklar.js`: üretilen dosya. `kaynaklar.src.js` + video altyazı analizinden oluşturulur. Altyazı verisi olmadan içerik düzeltmesi yaptıysan `node tools/regen.js` ile yeniden üret (video listesini korur, tanımsız kaynak anahtarlarını yakalar).
- `design.md`: renk, yazı ve yerleşim kuralları
- `manifest.webmanifest`, `sw.js`: telefona kurulum ve çevrimdışı kullanım (yalnızca https'de kaydolur; dosyalar değişince `sw.js` içindeki `SURUM`'u artır)
- Tarayıcıda saklananlar (`localStorage`): oluşturucu programı, kayıtlı programlar, antrenman günlüğü, deload tarihi. Günlükteki "Yedek indir" hepsini tek dosyada verir.

## İçerik nasıl üretildi
1. Kanalın 820 videosundan bilgi içeren 107'si seçildi, Türkçe altyazıları `yt-dlp` ile indirildi.
2. Gemini her videodan somut iddiaları saniye ve birebir alıntıyla çıkardı.
3. Alıntı altyazıda ±60 sn içinde bulunamayan iddia atıldı.
4. Sitede kullanılan iddialar PubMed'deki yayınlarla elle karşılaştırıldı.

Saf HTML, CSS ve JavaScript; derleme adımı yok. Yerelde: `python3 -m http.server` ve tarayıcıda `http://localhost:8000`.

Site genel bilgi verir, tıbbi tavsiye değildir. Ağırsağlam kanalının resmi sitesi değildir.
