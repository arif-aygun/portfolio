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

## Başvuru sayfaları

Bir iş başvurusuna özel portfolyo linki: `https://www.arifaygun.com/for/<şirket>-<kod>`. İlgili 3-5 proje ayrıntılı olarak üstte, diğerleri adı ve tek cümlesiyle altta görünür. Ardından deneyim, beceriler ve eğitim gelir. Sayfa Türkçe ve İngilizcedir, ilanın dilinde açılır.

### Kullanım

Konektör bağlıyken claude.ai'da ya da telefonda ilanı verip şunu yaz:

> Bu ilana başvuracağım, portfolyo sayfamı hazırla.

Claude proje bilgilerini okur, projeleri seçer, giriş cümlesini ve seçilen projelerde yaptıklarını ilana göre iki dilde yazar ve gösterir. Onaylarsan sayfayı kaydedip linki verir. Kayıt hemen yayına girer, deploy gerekmez.

Giriş cümlesinde ve ilana göre yazılan maddelerde `**kalın**` ve `*italik*` çalışır. Claude bunları yalnızca sen istersen kullanır.

| Araç | Ne yapar |
|---|---|
| `list_projects` | Projeleri ve yazım kurallarını verir |
| `create_application` | Sayfa oluşturur, linki döndürür |
| `update_application` | Sayfayı değiştirir, link aynı kalır |
| `list_applications` | Sayfaları listeler |
| `delete_application` | Sayfayı siler, link ana sayfayı açar |
| `get_project_knowledge` | Projelerin özel bilgilerini okur |
| `save_project_knowledge` | Bir projenin bilgisini baştan yazar |
| `add_project` | Siteye yeni proje ekler |
| `update_project` | Konektörden eklenen bir projeyi değiştirir |
| `set_project_visibility` | Bir projeyi her yerden gizler ya da geri gösterir |

### Proje bilgileri

Claude'un ilana göre metin yazarken kullandığı ayrıntılar repoda değil, private Blob deposunda `knowledge/` altında durur. Hiçbir sayfa bunları göstermez, yalnızca onayladığın cümleler başvuru sayfasına girer. Sitede herkesin gördüğü kısa metinler `data/portfolio.ts` ve `data/portfolio.tr.ts` içindedir. Projelerdeki problem ve "ne yaptım" maddeleri `data/project-details.ts`, deneyim, beceri ve eğitim `data/resume.ts` içindedir. Telefon numarası gibi kişisel bilgileri buralara yazma.

Bir projeye yenilik eklediğinde Claude'a şunu yazman yeterli, deploy gerekmez:

> Crema'nın proje bilgisine şunu ekle: ...

### Yeni proje ekleme

> Yeni bir proje yaptım, portfolyoma ekle.

Claude eksikleri sorar, iki dilde metinleri gösterir ve onaydan sonra kaydeder. Deploy gerekmez. Proje, sen ana sayfayı istemezsen yalnızca başvuru sayfalarında görünür. Ana sayfada en fazla 14 kart olur (`HOME_LIMIT`), doluysa önce birini gizlemek gerekir.

- Eklenen ve gizlenen projeler private Blob deposunda `catalog/projects.json` içindedir. `data/` altındaki projelerin metinleri yalnızca kodda değişir, ama onlar da gizlenebilir.
- Gizlenen proje, daha önce gönderilmiş başvuru sayfalarından da kalkar. Silinmez, geri gösterilebilir.
- Depo okunamazsa başvuru sayfaları yalnızca koddaki projelerle açılır. Ana sayfa son iyi halini korur.
- Görsel eklemek için projeyi aynı `id` ile `data/` dosyalarına taşı. Koddaki kayıt depodakinin yerine geçer.

### Kurulum

1. Vercel'de projeye **private** bir Blob deposu bağla.
2. Kendi terminalinde bir anahtar üret:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```

3. Anahtarı Vercel'de `PORTFOLIO_MCP_KEY` (Production) olarak ekle ve yeniden deploy et. 43 karakterden kısa anahtar kabul edilmez.
4. claude.ai → Connectors → **Add custom connector**: adres `https://www.arifaygun.com/api/mcp`, giriş yöntemi **API key**, gönderim `Authorization: Bearer`. Adreste `www` olmalı; `www`'suz adres yönlenir ve anahtar yolda düşer.

Anahtarı yenilemek için Vercel'deki değeri değiştir, yeniden deploy et, konektörü silip yeni anahtarla ekle. Sayfalar etkilenmez.

### Yerel deneme

`TAILORED_STORE_DIR` verilirse kayıtlar Blob yerine o klasöre yazılır. `.tailored-dev/` git'e girmez. `PORTFOLIO_MCP_KEY` yerelde de gerekir.

```bash
TAILORED_STORE_DIR=.tailored-dev npm run dev
```

### Sınırlar

- Linki alan herkes sayfayı açar ve adreste şirket adını görür. Sayfalar arama motorlarına kapalıdır.
- Anahtarı bilen biri sayfa ekleyebilir, değiştirebilir, silebilir ve proje bilgilerini okuyabilir. Anahtarı sohbete ya da repoya yazma.
- Gerçek şirket adlarını koda, testlere ve commit mesajlarına yazma: repo public.
- Vercel Hobby planında Blob sınırı ayda 10.000 okuma, 2.000 yazma ve listelemedir. Sınır aşılırsa linkler ana sayfayı açar.
