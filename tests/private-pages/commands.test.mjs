import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { decryptHtml } from '../../lib/private-pages/crypto.mjs';
import { livePages } from '../../lib/private-pages/manifest.mjs';
import {
  createPage, extendPage, removePage, resolveSecretsDir,
} from '../../scripts/private-pages/commands.mjs';

const source = '<!DOCTYPE html>\r\n<title>Gizli Başlık</title>\r\n<h1>İçerik</h1>\n';

async function setup(t) {
  const base = await mkdtemp(join(tmpdir(), 'private-pages-'));
  t.after(() => rm(base, { recursive: true, force: true }));
  const root = join(base, 'repo');
  await mkdir(join(root, 'private-pages'), { recursive: true });
  await writeFile(join(root, 'private-pages/pages.json'), '[]\n');
  const file = join(base, 'kaynak.html');
  await writeFile(file, source);
  const ctx = { root, secretsDir: join(base, 'secrets'), now: new Date('2026-12-22T12:00:00Z') };
  return { base, ctx, file, input: { category: 'g', name: 'Test', file } };
}

const readManifest = async (ctx) => JSON.parse(await readFile(join(ctx.root, 'private-pages/pages.json'), 'utf8'));
const publicFile = (ctx, page) => join(ctx.root, 'private-pages', page.category, page.slug, 'index.html');
const secretDir = (ctx, page) => join(ctx.secretsDir, page.category, page.slug);
const listFiles = async (dir) => (await readdir(dir, { recursive: true })).sort();

test('kilitli sayfa: yayınlanan dosyalarda içerik, başlık, not ve anahtar yok', async (t) => {
  const { ctx, input } = await setup(t);
  const { page, url } = await createPage(ctx, { ...input, note: 'Özel not' });
  const key = url.split('#k=')[1];
  const published = await readFile(publicFile(ctx, page), 'utf8')
    + await readFile(join(ctx.root, 'private-pages/pages.json'), 'utf8');
  for (const secret of ['İçerik', 'Gizli Başlık', 'Özel not', key]) {
    assert.ok(!published.includes(secret), secret);
  }
  assert.deepEqual(await readManifest(ctx), [
    { slug: page.slug, category: 'g', createdAt: '2026-12-22', locked: true },
  ]);
});

test('kilitli sayfa: url anahtarı içerir ve yayın dosyasını çözer', async (t) => {
  const { ctx, input } = await setup(t);
  const { page, url } = await createPage(ctx, input);
  assert.match(url, /^https:\/\/www\.arifaygun\.com\/g\/test-[a-z2-9]{5}#k=[A-Za-z0-9_-]{22}$/);
  const shell = await readFile(publicFile(ctx, page), 'utf8');
  const payload = JSON.parse(shell.match(/\{"iv":"[^"]+","data":"[^"]+"\}/)[0]);
  assert.equal(await decryptHtml(payload, url.split('#k=')[1], `g/${page.slug}`), source);
});

test('açık sayfa: dosya baytları kaynakla aynı, url içinde # yok', async (t) => {
  const { ctx, input } = await setup(t);
  const { page, url } = await createPage(ctx, { ...input, open: true, note: 'Not' });
  assert.deepEqual(await readFile(publicFile(ctx, page)), Buffer.from(source));
  assert.equal(url, `https://www.arifaygun.com/g/${page.slug}`);
  assert.equal(page.title, 'Gizli Başlık');
  assert.equal(page.note, 'Not');
});

test('sır klasörü orijinali, QR dosyalarını ve sayfa bilgisini git dışında tutar', async (t) => {
  const { ctx, input } = await setup(t);
  const { page, url, qrPath } = await createPage(ctx, { ...input, note: 'Özel not' });
  const dir = secretDir(ctx, page);
  assert.deepEqual(await listFiles(dir), ['original.html', 'page.json', 'qr.png', 'qr.svg']);
  assert.equal(qrPath, join(dir, 'qr.png'));
  assert.deepEqual(await readFile(join(dir, 'original.html')), Buffer.from(source));
  assert.equal((await readFile(qrPath)).readUInt32BE(16), 1024);
  assert.deepEqual(JSON.parse(await readFile(join(dir, 'page.json'), 'utf8')), {
    url, key: url.split('#k=')[1], title: 'Gizli Başlık', note: 'Özel not',
  });
  assert.equal((await readFile(join(ctx.secretsDir, '.gitignore'), 'utf8')).trim(), '*');
});

test('geçersiz girdide hiçbir şey yazılmaz', async (t) => {
  const { base, ctx, input } = await setup(t);
  const empty = join(base, 'bos.html');
  await writeFile(empty, '');
  const notUtf8 = join(base, 'latin5.html');
  await writeFile(notUtf8, Buffer.from([0x3c, 0x70, 0x3e, 0xfe]));
  const before = await listFiles(base);
  const invalid = [
    { category: 'x' }, { name: '!!!' }, { expires: '2027-02-30' }, { expires: '2026-12-21' },
    { file: join(base, 'yok.html') }, { file: empty }, { file: notUtf8 },
  ];
  for (const patch of invalid) {
    await assert.rejects(createPage(ctx, { ...input, ...patch }), Error, JSON.stringify(patch));
  }
  assert.deepEqual(await listFiles(base), before);
  assert.deepEqual(await readManifest(ctx), []);
});

test('extendPage süresi dolmuş sayfayı yeniden yayınlanabilir yapar', async (t) => {
  const { ctx, input } = await setup(t);
  const { page } = await createPage(ctx, { ...input, expires: '2026-12-22' });
  const later = { ...ctx, now: new Date('2027-01-10T12:00:00Z') };
  assert.deepEqual(livePages(await readManifest(ctx), later.now), []);
  const extended = await extendPage(later, page.slug, '2027-02-01');
  assert.equal(extended.expires, '2027-02-01');
  assert.deepEqual(livePages(await readManifest(ctx), later.now), [extended]);
  await assert.rejects(extendPage(later, page.slug, '2027-01-09'));
  await assert.rejects(extendPage(later, 'yok-aaaaa', '2027-02-01'));
});

test('removePage yalnızca hedef sayfayı siler ve sırları bırakır', async (t) => {
  const { ctx, input } = await setup(t);
  const { page: removed } = await createPage(ctx, input);
  const { page: kept } = await createPage(ctx, input);
  assert.equal(await removePage(ctx, removed.slug), secretDir(ctx, removed));
  assert.deepEqual(await readManifest(ctx), [kept]);
  await assert.rejects(readFile(publicFile(ctx, removed)));
  await readFile(publicFile(ctx, kept));
  await readFile(join(secretDir(ctx, removed), 'page.json'));
  await assert.rejects(removePage(ctx, 'yok-aaaaa'));
});

test('worktree içinden resolveSecretsDir ana checkout yolunu döndürür', async (t) => {
  const base = await realpath(await mkdtemp(join(tmpdir(), 'private-pages-git-')));
  t.after(() => rm(base, { recursive: true, force: true }));
  const main = join(base, 'main');
  const worktree = join(base, 'worktree');
  const git = (...args) => execFileSync('git', args, { stdio: 'pipe' });
  git('init', '-q', main);
  git('-C', main, '-c', 'user.name=t', '-c', 'user.email=t@example.com', 'commit', '-q', '--allow-empty', '-m', 'x');
  git('-C', main, 'worktree', 'add', '-q', worktree);
  assert.equal(resolveSecretsDir(worktree), join(main, '.private-pages'));
  assert.equal(resolveSecretsDir(main), join(main, '.private-pages'));
});
