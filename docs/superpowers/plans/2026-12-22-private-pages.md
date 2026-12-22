# Özel Sayfalar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Public repoda içeriği okunamayan, QR kodla açılan tek dosyalık HTML sayfaları yayınlamak ve ilk rehberi eklemek.

**Architecture:** `new-page` script'i HTML'i yerelde şifreler ve şifreli veriyi taşıyan hazır bir kabuk `index.html` üretir. Next.js route'u, manifestteki süresi geçmemiş dosyaları build sırasında olduğu gibi yayınlar. Anahtarlar ve orijinaller yalnızca git dışı bir klasörde durur.

**Tech Stack:** Next.js 16.1.3, Node 24, Web Crypto, `node:test`, `qrcode` 1.5.4 (devDependency)

**Spec:** `docs/superpowers/specs/2026-12-22-private-pages-design.md`

## Global Constraints

- Kategoriler: `g`, `d`, `s`. Slug: `<ad>-<kod>`, tamamı küçük harf.
- Kod: 5 karakter, alfabe `23456789abcdefghjkmnpqrstuvwxyz`, `crypto.randomInt` ile.
- Şifreleme: AES-GCM, 128 bit anahtar, her şifrelemede yeni 12 bayt IV, AAD = `<kategori>/<slug>`. Anahtar base64url, 22 karakter.
- Header'lar: `X-Robots-Tag: noindex, nofollow`, `Referrer-Policy: no-referrer`, `Content-Type: text/html; charset=utf-8`.
- robots.txt'e `Disallow` eklenmez.
- Orijinal HTML, anahtar, tam URL ve QR hiçbir zaman commit edilmez. Rehber dosyası değiştirilmez.
- `expires` günü sayfa hâlâ açıktır; ertesi gün `Europe/Istanbul` saatiyle kapanır.
- Yeni modüller `.mjs` + JSDoc: hem Node script'leri hem Next route'u derleme adımı olmadan kullanabilsin.
- Site adresi: `https://www.arifaygun.com`.

## Review Focus

- Bölüm linkine (`#step-2`) basıp yenilemek: sayfa açık kalmalı. (Görev 2, 6)
- Kilit ekranı açıkken aynı sekmede QR linkini açmak: yalnızca hash değişir, sayfa yine de çözülmeli. (Görev 2, 6)
- `localStorage` kapalı tarayıcı: QR linki yine açılmalı. (Görev 2)
- Worktree silinince anahtarların kaybolması: sırlar ana checkout'a yazılmalı. (Görev 3)
- Windows'ta satır sonu dönüşümü: yayınlanan dosya bayt bayt aynı kalmalı. (Görev 4)

---

### Task 1: Manifest ve şifreleme

**Files:**
- Create: `lib/private-pages/manifest.mjs`, `lib/private-pages/crypto.mjs`
- Modify: `package.json` (`"test": "node --test \"tests/**/*.test.mjs\""`)
- Test: `tests/private-pages/manifest.test.mjs`, `tests/private-pages/crypto.test.mjs`

**Interfaces:**
- Produces, `manifest.mjs`:
  - `CATEGORIES: readonly ['g','d','s']`
  - `Page = { slug, category, createdAt: 'YYYY-MM-DD', locked: boolean, expires?: 'YYYY-MM-DD', title?: string, note?: string }`
  - `generateCode(): string`, `normalizeName(name: string): string`
  - `parseManifest(value: unknown): Page[]`, geçersizse `Error`
  - `isExpired(page: Page, now: Date): boolean`, `livePages(pages: Page[], now: Date): Page[]`
  - `needsRedeploy(pages: Page[], builtAt: Date, now: Date): boolean`
- Produces, `crypto.mjs`:
  - `generateKey(): string`
  - `encryptHtml(html: string, key: string, aad: string): Promise<{ iv: string, data: string }>` (base64)
  - `decryptHtml(payload, key, aad): Promise<string>`: yalnızca tarayıcı global'lerini kullanır, modül kapsamına başvurmaz. Görev 2 kaynağını `toString()` ile sayfaya gömer.

- [ ] **Step 1: Manifest testlerini yaz**

```js
assert.match(generateCode(), /^[23456789abcdefghjkmnpqrstuvwxyz]{5}$/);
assert.equal(normalizeName('SotanahT'), 'sotanaht');
assert.equal(normalizeName('Işık Çiğ'), 'isik-cig');
assert.throws(() => normalizeName('!!!'));

const page = { slug: 'x-k7m2q', category: 'g', createdAt: '2026-12-22', locked: true, expires: '2027-06-01' };
assert.equal(isExpired(page, new Date('2027-06-01T20:59:00Z')), false); // 23:59 İstanbul
assert.equal(isExpired(page, new Date('2027-06-01T21:00:00Z')), true);  // 00:00 İstanbul
assert.equal(isExpired({ ...page, expires: undefined }, new Date('2099-01-01')), false);
assert.equal(needsRedeploy([page], new Date('2027-05-01'), new Date('2027-06-02')), true);
assert.equal(needsRedeploy([page], new Date('2027-06-02'), new Date('2027-06-03')), false);

const invalid = [{ slug: '../x-k7m2q' }, { category: 'projects' }, { expires: '2027-02-30' },
  { locked: 'yes' }, { title: 'gizli' }]; // kilitli sayfada title/note yasak
for (const patch of invalid) assert.throws(() => parseManifest([{ ...page, ...patch }]));
assert.throws(() => parseManifest([page, page])); // aynı kategori + slug
```

- [ ] **Step 2: Şifreleme testlerini yaz**

```js
const key = generateKey();
const html = '<h1>İçerik 🗡</h1>';
const payload = await encryptHtml(html, key, 'g/x-k7m2q');
assert.match(key, /^[A-Za-z0-9_-]{22}$/);
assert.equal(await decryptHtml(payload, key, 'g/x-k7m2q'), html);
await assert.rejects(decryptHtml(payload, generateKey(), 'g/x-k7m2q'));
await assert.rejects(decryptHtml(payload, key, 'g/baska-k7m2q'));
assert.notEqual((await encryptHtml(html, key, 'g/x-k7m2q')).iv, payload.iv);
const isolated = new Function(`return (${decryptHtml.toString()})`)();
assert.equal(await isolated(payload, key, 'g/x-k7m2q'), html);
```

- [ ] **Step 3:** `npm test` çalıştır. Beklenen: modüller bulunamadığı için FAIL.
- [ ] **Step 4:** İki modülü yukarıdaki imzalarla yaz.
- [ ] **Step 5:** `npm test` çalıştır. Beklenen: PASS.
- [ ] **Step 6:** Commit: `feat: add private page manifest and encryption`

### Task 2: Kilit ekranı

**Files:**
- Create: `lib/private-pages/shell.mjs`
- Test: `tests/private-pages/shell.test.mjs`

**Interfaces:**
- Consumes: `decryptHtml`, `encryptHtml`, `generateKey`
- Produces: `renderShell({ payload, path }: { payload: { iv: string, data: string }, path: string }): string`, dış kaynak istemeyen tam HTML. `path` = `<kategori>/<slug>`.

Kabuğun davranışı:
1. `#k=<22 karakter>` varsa önce onu, olmazsa `localStorage['private-page:' + path]` değerini dener. Her `localStorage` erişimi `try/catch` içindedir.
2. Başarılı anahtarı saklar, sonra `document.open/write/close` ile orijinal HTML'i yazar.
3. İkisi de olmazsa kilit metnini gösterir.
4. Kilit ekranında `hashchange` dinler ve yalnızca yeni hash `#k=` biçimindeyse yeniden dener.

Metinler: `Bu sayfa QR kodla açılır.` / `This page opens with its QR code.` Sekme başlığı: `QR`. Head'de `noindex, nofollow` meta etiketi bulunur.

- [ ] **Step 1: Testleri yaz**

`runShell(html, { hash, storage })` yardımcı fonksiyonu kabuğun inline script'ini `node:vm` içinde sahte `document`, `location`, `localStorage` ve `addEventListener` ile çalıştırır, `document.write`'a gelen metni döndürür.

```js
test('hash anahtarıyla açılır ve anahtarı saklar');      // written === html, storage'da key var
test('hash #step-2 iken saklanan anahtarla açılır');     // written === html
test('hash anahtarı yanlışsa saklanan anahtarı dener');  // written === html
test('anahtar yoksa kilit metni kalır');                 // written === null, iki dilde metin var
test('localStorage hata fırlatırsa hash ile açılır');    // written === html
test('kilitliyken #k= gelince açılır');                  // hashchange tetikle, written === html
test('çıktı orijinal metni ve anahtarı içermez');        // !shell.includes('İçerik'), !shell.includes(key)
```

- [ ] **Step 2:** `npm test` çalıştır. Beklenen: `shell.mjs` bulunamadığı için FAIL.
- [ ] **Step 3:** `renderShell`'i yaz. `payload` ve `path` JSON olarak gömülür, `<` karakteri `\u003c` yapılır.
- [ ] **Step 4:** `npm test` çalıştır. Beklenen: PASS.
- [ ] **Step 5:** Commit: `feat: add locked page shell`

### Task 3: Komutlar

**Files:**
- Create: `scripts/private-pages/commands.mjs`, `scripts/private-pages/cli.mjs`, `private-pages/pages.json` (`[]`)
- Modify: `package.json`, `package-lock.json`, `.gitignore`
- Test: `tests/private-pages/commands.test.mjs`

**Interfaces:**
- Consumes: Görev 1 ve 2'nin fonksiyonları
- Produces (`ctx = { root: string, secretsDir: string, now: Date }`):
  - `createPage(ctx, { category, name, file, expires?, open?, title?, note? }): Promise<{ page: Page, url: string, qrPath: string }>`
  - `extendPage(ctx, slug: string, expires: string): Promise<Page>`
  - `removePage(ctx, slug: string): Promise<void>`
  - `resolveSecretsDir(root: string): string`

Kararlar:
- `resolveSecretsDir`, `git rev-parse --path-format=absolute --git-common-dir` çıktısının üst klasöründeki `.private-pages` yolunu döndürür. Böylece worktree silinse de anahtarlar ana checkout'ta kalır.
- Script bu klasöre içeriği `*` olan bir `.gitignore` yazar. Ana checkout'un branch'inde kök `.gitignore` kaydı olmasa bile dosyalar git'e eklenemez.
- Sır düzeni: `.private-pages/<kategori>/<slug>/{original.html,qr.svg,qr.png,page.json}`. `page.json`: `{ url, key?, title?, note? }`.
- Yayın dosyası: `private-pages/<kategori>/<slug>/index.html`. Açık sayfada kaynak dosyanın bayt bayt kopyasıdır.
- `title` verilmezse HTML'in `<title>` değeri alınır. Kilitli sayfada `title` ve `note` yalnızca sır dosyasına yazılır.
- Bütün girdiler yazmadan önce doğrulanır. Manifest en son yazılır.
- QR hata düzeltme seviyesi `M`, kenar boşluğu 4 modül, PNG genişliği 1024.
- `removePage` yayın klasörünü ve manifest kaydını siler, sır klasörünü bırakır ve yolunu bildirir.
- `package.json` komutları: `new-page`, `extend-page`, `remove-page`; hepsi `cli.mjs <komut>` çağırır. Argümanlar `node:util` `parseArgs` ile okunur, bilinmeyen argüman hatadır.
- `--expires` kullanılırsa CLI, README'deki otomatik deploy ayarını hatırlatır.

- [ ] **Step 1:** `npm install --save-dev --save-exact qrcode@1.5.4`
- [ ] **Step 2: Testleri geçici klasörlerle yaz**

```js
test('kilitli sayfa: yayın dosyasında ve manifestte içerik, başlık, not, anahtar yok');
test('kilitli sayfa: url ^https://www\\.arifaygun\\.com/g/test-[a-z2-9]{5}#k=[A-Za-z0-9_-]{22}$');
test('kilitli sayfa: yayın dosyası url içindeki anahtarla çözülünce orijinali verir');
test('açık sayfa: dosya baytları kaynakla aynı, url içinde # yok');
test('qr.svg, qr.png ve page.json sır klasöründe; .gitignore içeriği "*"');
test('geçersiz kategori, ad, tarih, geçmiş tarih veya eksik dosyada hiçbir şey yazılmaz');
test('extendPage süresi dolmuş sayfayı yeniden yayınlanabilir yapar');
test('removePage yalnızca hedef sayfayı siler; bilinmeyen slug hata verir');
test('worktree içinden resolveSecretsDir ana checkout yolunu döndürür');
```

- [ ] **Step 3:** `npm test` çalıştır. Beklenen: `commands.mjs` bulunamadığı için FAIL.
- [ ] **Step 4:** `commands.mjs` ve `cli.mjs`'i yaz, `.gitignore`'a `/.private-pages/` ekle.
- [ ] **Step 5:** `npm test` çalıştır. Beklenen: PASS.
- [ ] **Step 6:** PowerShell'de `npm run new-page -- --cat x --name a --file yok.html` çalıştır. Beklenen: geçersiz kategori hatası ve çıkış kodu 1. Argümanlar ulaşmıyorsa README'de PowerShell için `node scripts/private-pages/cli.mjs new-page ...` biçimini göster.
- [ ] **Step 7:** Commit: `feat: add private page commands`

### Task 4: Yayın route'u

**Files:**
- Create: `app/[category]/[slug]/route.ts`
- Modify: `app/globals.css`, `.gitattributes`

**Interfaces:**
- Consumes: `parseManifest`, `livePages`, `private-pages/pages.json`
- Produces: `/<kategori>/<slug>` adresleri

- [ ] **Step 1:** Biri açık, biri açık ve süresi manifestte elle geçmişe çekilmiş iki geçici sayfa oluştur.
- [ ] **Step 2:** Route'u yaz: `dynamic = 'force-static'`, `dynamicParams = false`, `generateStaticParams()` = `livePages(...)`. `GET`, `private-pages/<category>/<slug>/index.html` baytlarını Global Constraints'teki header'larla döndürür.
- [ ] **Step 3:** `.gitattributes`'a `private-pages/** -text`, `globals.css`'e Tailwind importundan sonra `@source not "../private-pages";` ekle. İkincisi Tailwind'in bu dosyalardan sınıf üretmesini önler.
- [ ] **Step 4:** `npm run build`, ardından `npm run start` çalıştır ve `curl` ile kontrol et:

| Adres | Beklenen |
|---|---|
| `/`, `/projects/lanista-demo-private`, `/projects/letmeclick-demo-private` | 200 |
| Açık geçici sayfa | 200, üç header doğru, gövde kaynakla bayt bayt aynı |
| Süresi geçmiş sayfa, `/g`, `/d`, `/s`, `/g/yok-aaaaa`, `/projects/yok` | 404 |

- [ ] **Step 5:** Geçici sayfaları `remove-page` ile, sır klasörlerini elle sil. `pages.json` yeniden `[]` olmalı. `npm run build` boş manifestle de geçmeli.
- [ ] **Step 6:** `npm run lint` çalıştır. Beklenen: `main`'e göre yeni hata yok.
- [ ] **Step 7:** Commit: `feat: serve private pages`

### Task 5: Süreli sayfalar için otomatik deploy

Kod hazır olur, ancak Vercel ayarları yapılana kadar deploy başlatmaz.

**Files:**
- Create: `lib/private-pages/redeploy.mjs`, `app/api/cron/redeploy/route.ts`, `vercel.json`
- Modify: `next.config.ts` (`env.BUILD_TIME = new Date().toISOString()`)
- Test: `tests/private-pages/redeploy.test.mjs`

**Interfaces:**
- Consumes: `needsRedeploy`, `parseManifest`
- Produces: `handleRedeploy({ authorization, cronSecret, hookUrl, pages, builtAt, now, fetch }): Promise<{ status: number, body: { status: string } }>`

- [ ] **Step 1: Testleri yaz**

| Durum | Sonuç | Hook çağrısı |
|---|---|---|
| `cronSecret` yok ya da `authorization !== 'Bearer ' + cronSecret` | 401 `unauthorized` | 0 |
| Build'den beri süresi dolan yok | 200 `nothing-to-do` | 0 |
| Süresi dolan var, `hookUrl` yok | 500 `not-configured` | 0 |
| Süresi dolan var | 200 `redeploy-started` | 1 POST |
| Hook hata döndürür ya da `fetch` fırlatır | 502 `hook-failed`, hook adresi yanıtta yok | 1 |

- [ ] **Step 2:** `npm test` çalıştır. Beklenen: `redeploy.mjs` bulunamadığı için FAIL.
- [ ] **Step 3:** `handleRedeploy`'u ve onu çağıran `force-dynamic` `GET` route'unu yaz. Ortam değişkenleri: `CRON_SECRET`, `DEPLOY_HOOK_URL`.
- [ ] **Step 4:** `vercel.json`'a `/api/cron/redeploy` için `10 21 * * *` cron'unu ekle (İstanbul 00:10).
- [ ] **Step 5:** `npm test` ve `npm run build` çalıştır. Beklenen: ikisi de geçer.
- [ ] **Step 6:** Commit: `feat: prepare redeploy for expiring pages`

### Task 6: İlk sayfa, README ve doğrulama

**Files:**
- Create: `private-pages/g/sotanaht-<kod>/index.html` (script üretir)
- Modify: `private-pages/pages.json` (script), `README.md`

- [ ] **Step 1:** `C:\Users\arif\Downloads\index.html` dosyasının SHA-256 değerini al, sonra kilitli ve süresiz sayfayı oluştur:

```bash
npm run new-page -- --cat g --name SotanahT --file "C:\Users\arif\Downloads\index.html"
```

- [ ] **Step 2:** `original.html` ve kaynak dosyanın SHA-256 değerlerinin Step 1'deki değerle aynı olduğunu doğrula.
- [ ] **Step 3:** README'ye "Özel sayfalar" bölümünü ekle: ekleme, kaldırma, süre uzatma, `.private-pages/` yedeği, `--open` farkı, süreli sayfa için Vercel ayarları (deploy hook, `DEPLOY_HOOK_URL`, `CRON_SECRET`) ve sınırlar. Sınırlar: QR'a ya da tam linke sahip olan herkes açar; sayfaya şifre veya API anahtarı konmaz; silinen sayfanın şifreli hali git geçmişinde kalır.
- [ ] **Step 4:** `npm test`, `npm run lint`, `npm run build` çalıştır. Görev 4'teki mevcut sayfa ve 404 kontrollerini tekrarla.
- [ ] **Step 5:** `npm run start` ile, 390×844 görünümde `/browse` kullanarak kontrol et ve ekran görüntüsü al. Localhost'ta üretim adresi yerine aynı yol ve `#k=` kullanılır.
  - Temiz profilde anahtarsız adres: kilit ekranı.
  - Aynı sekmede `#k=` eklenince: rehber açılır.
  - TR/EN butonu çalışır, bütün görseller yüklenir, konsolda hata yok.
  - Bölüm 2 linki, sonra yenileme: rehber açık kalır.
- [ ] **Step 6:** `qr.png` dosyasını bir QR çözücüyle oku ve `page.json` içindeki `url` ile aynı olduğunu doğrula.
- [ ] **Step 7:** `git add` sonrası, branch'in `main`'e göre bütün diff'inde anahtarın, rehber başlığının ve `.private-pages/` yolunun içerik dosyası olarak bulunmadığını doğrula. Plan ve spec dosyalarındaki anlatım bunun dışındadır.
- [ ] **Step 8:** Commit: `feat: add first private page and docs`
- [ ] **Step 9:** Değişen dosyaları, tam URL'yi, QR yolunu ve ekran görüntüsünü bildir. Push ve PR için onay iste. Üretim linki ancak merge ve deploy sonrası çalışır; o zaman canlı adres ve gerçek telefon kontrolü yapılır.
