This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Özel sayfalar

Menüde görünmeyen, QR kodla açılan tek dosyalık HTML sayfaları. Kilitli sayfaların içeriği bu public repoda yalnızca şifreli olarak bulunur; anahtar QR'daki linkin `#k=` kısmındadır ve sunucuya gönderilmez.

### Komutlar

```bash
# Ekle (kategori: g rehber, d demo, s paylaşım)
npm run new-page -- --cat g --name <ad> --file <dosya.html>

# Süreyi uzat
npm run extend-page -- <slug> --expires YYYY-MM-DD

# Yayından kaldır
npm run remove-page -- <slug>
```

`new-page` tam linki ve QR dosyasının yolunu yazdırır. Değişiklik, `private-pages/` commit edilip deploy edildikten sonra yayına girer.

İsteğe bağlı argümanlar: `--expires YYYY-MM-DD`, `--title <başlık>`, `--note <not>`, `--open`.

`--open` sayfayı şifrelemeden yayınlar: HTML, başlık ve not repoda herkesçe okunur, linkte anahtar olmaz.

### Yedek

Anahtarlar, tam linkler, QR'lar ve orijinal dosyalar ana checkout'taki `.private-pages/` klasöründedir ve git'e girmez. Bu klasörü ayrıca yedekle: anahtar kaybolursa aynı QR yeniden üretilemez.

### Süreli sayfalar

Sayfa, bitiş gününün sonuna kadar (İstanbul saati) açıktır. Kapanması için yeni bir deploy gerekir. Bunu her gece `/api/cron/redeploy` başlatır; çalışması için Vercel'de bir kez şu ayarlar yapılır:

1. Project Settings → Git → Deploy Hooks: `main` için bir hook oluştur.
2. Environment Variables (Production): `DEPLOY_HOOK_URL` olarak hook adresini, `CRON_SECRET` olarak uzun ve rastgele bir değer ekle.
3. Yeniden deploy et.

Bu ayarlar yokken süresi dolan sayfa bir sonraki deploy'a kadar açık kalır.

### Sınırlar

- QR'a ya da tam linke sahip olan herkes sayfayı açabilir. Sayfayı bir kez açan cihaz anahtarı saklar ve QR'sız da açar.
- Sayfalara şifre veya API anahtarı koyma.
- Silinen ya da süresi dolan sayfanın repodaki hali git geçmişinde kalır; anahtarı bilen biri onu yine çözebilir.
