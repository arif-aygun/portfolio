# Özel sayfalar: kısa tasarım

Durum: onaylandı (2026-12-22)

## Amaç

Portfolyoda linklenmeyen, QR kodla açılan tek dosyalık HTML sayfaları yayınlamak. İlk kullanım: hediye edilen bir modelin kurulum rehberi. Repo public olduğu için içerik repoda da okunamamalı.

**Hedef değil:** kullanıcı girişi, kişiye ya da cihaza özel erişim, PIN, yönetim paneli.

**Olmaması gereken:** anahtarın, QR görselinin ya da kilitli sayfanın orijinal HTML'inin repoya girmesi; mevcut sayfaların bozulması.

## Yaklaşımlar

| Yaklaşım | Artısı | Eksisi |
|---|---|---|
| **Şifreli sayfa, aynı repo (seçilen)** | Tek repo, tek deploy; içerik public repoda okunamaz | Anahtar kaybolursa QR yeniden üretilemez |
| Ayrı private repo ve yönlendirme | Kaynak dosyalar da gizli | İkinci repo ve Vercel projesi; siteyi açan herkes sayfayı yine görür |
| Portfolyoyu private yapmak | En az iş | Portfolyo kodu kapanır; siteyi açan herkes sayfayı yine görür |

## Adres

- Kilitli: `/<kategori>/<ad>-<kod>#k=<anahtar>`
- Açık (`--open`): `/<kategori>/<ad>-<kod>`
- Kategoriler: `g` rehber, `d` demo, `s` paylaşım.
- Ad küçük harfe çevrilir. Kod 5 karakterdir; `0 o 1 l i` kullanılmaz.
- `/g`, `/d`, `/s` ve bilinmeyen adresler 404 döner.

## Dosyalar

| Yer | İçerik | Git'te |
|---|---|---|
| `private-pages/pages.json` | slug, kategori, oluşturulma, kilitli mi, opsiyonel bitiş; açık sayfalarda başlık ve not | Evet |
| `private-pages/<kategori>/<slug>/` | Kilitli sayfada şifreli veriyi taşıyan kabuk HTML, açık sayfada orijinal HTML | Evet |
| `.private-pages/` | Anahtarlar, tam URL'ler, başlık ve notlar, QR'lar, orijinal HTML'ler | **Hayır** |
| `app/[category]/[slug]/route.ts` | Sayfaları build sırasında üreten route | Evet |

Klasörün adı `pages/` değil, çünkü Next.js bu adı kendi yönlendirmesi için kullanıyor.

## Kilit

- Her sayfa için rastgele 128 bit anahtar, AES-GCM ile şifreleme, tarayıcının yerleşik Web Crypto API'si ile çözme.
- Site, şifreli veriyi içeren küçük bir kabuk sayfa sunar. Kabuk, anahtarı `#k=` kısmından alır, sayfayı çözer ve olduğu gibi gösterir.
- Anahtar yoksa ya da yanlışsa: "Bu sayfa QR kodla açılır" (TR/EN).
- Rehberin içindeki `#step-1` gibi linkler adresteki anahtarın yerine geçer. Yenileyince sayfa kilitlenmesin diye anahtar o cihazda `localStorage`'da saklanır. Sonuç: QR'ı bir kez okutan cihaz sayfayı QR'sız da açabilir.

## Gizlilik

- Bu adreslerde `X-Robots-Tag: noindex, nofollow` ve `Referrer-Policy: no-referrer` header'ları bulunur.
- Sayfalar menüde ya da listelerde yer almaz. Sitemap ileride eklenirse oraya da girmez.
- robots.txt'e `Disallow` eklenmez: tarayıcı botun `noindex`i görebilmesi gerekir ve yollar ilan edilmemiş olur.
- QR'a ya da tam linke sahip olan herkes sayfayı açabilir. Sayfalara şifre veya API anahtarı konmaz.

## Süre

- Bitiş tarihi geçen sayfa build'e alınmaz ve 404 döner.
- Günlük bir Vercel Cron görevi, süresi yeni dolan sayfa varsa deploy başlatır. Kodu şimdi hazırlanır, ayarı ilk süreli sayfada yapılır. Bunun için Vercel'de bir deploy hook ve iki ortam değişkeni gerekir.
- İlk sayfanın bitiş tarihi yoktur.

## Komutlar

- `npm run new-page -- --cat g --name <ad> --file <dosya> [--expires YYYY-MM-DD] [--open]`
- `npm run extend-page -- <slug> --expires YYYY-MM-DD`
- `npm run remove-page -- <slug>`

`new-page` sonunda tam URL'yi ve QR dosyasının yolunu yazdırır. Geçersiz kategori, ad, tarih ya da dosyada hiçbir şey yazmadan durur.

## Doğrulama

- Otomatik testler: şifrele/çöz, yanlış anahtar, kod üretimi, süre kontrolü, manifest doğrulama.
- Build sonrası: mevcut sayfalar 200, özel sayfa 200, `/g` ve süresi dolmuş sayfa 404, header'lar doğru.
- Telefon boyutunda tarayıcı: QR'daki linkle açılma, TR/EN butonu, bölüm linkinden sonra yenileme, anahtarsız açılış.
- Commit öncesi: git'e eklenecek dosyalarda anahtar, QR ya da orijinal HTML bulunmadığının kontrolü.
- README: ekleme, kaldırma, süre uzatma, yedekleme ve gizlilik sınırları.

## Uygulayana bırakılan

QR kütüphanesi, kabuk sayfanın görünümü ve script'lerin iç yapısı. Çalışma, mevcut bitmemiş değişikliklerden ayrı bir branch'te yapılır.
