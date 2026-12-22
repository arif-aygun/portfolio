import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import QRCode from 'qrcode';
import { encryptHtml, generateKey } from '../../lib/private-pages/crypto.mjs';
import {
  CATEGORIES, generateCode, isCalendarDate, normalizeName, parseManifest, toIstanbulDate,
} from '../../lib/private-pages/manifest.mjs';
import { renderShell } from '../../lib/private-pages/shell.mjs';

/**
 * @typedef {import('../../lib/private-pages/manifest.mjs').Page} Page
 * @typedef {{ root: string, secretsDir: string, now: Date }} Context
 * @typedef {{
 *   category: string, name: string, file: string,
 *   expires?: string, open?: boolean, title?: string, note?: string,
 * }} PageInput
 */

const SITE_URL = 'https://www.arifaygun.com';
const QR_OPTIONS = /** @type {const} */ ({ errorCorrectionLevel: 'M', margin: 4 });
const QR_PNG_WIDTH = 1024;

/** @param {Context} ctx */
const manifestPath = (ctx) => join(ctx.root, 'private-pages', 'pages.json');
/** @param {Context} ctx @param {Pick<Page, 'category' | 'slug'>} page */
const publicDir = (ctx, page) => join(ctx.root, 'private-pages', page.category, page.slug);
/** @param {Context} ctx @param {Pick<Page, 'category' | 'slug'>} page */
const secretDir = (ctx, page) => join(ctx.secretsDir, page.category, page.slug);

/** @param {Context} ctx */
async function readManifest(ctx) {
  return parseManifest(JSON.parse(await readFile(manifestPath(ctx), 'utf8')));
}

/** @param {Context} ctx @param {Page[]} pages */
async function writeManifest(ctx, pages) {
  await writeFile(manifestPath(ctx), `${JSON.stringify(parseManifest(pages), null, 2)}\n`);
}

/** @param {Context} ctx @param {string} expires */
function assertExpires(ctx, expires) {
  if (!isCalendarDate(expires)) throw new Error(`Geçersiz tarih: "${expires}". Biçim: YYYY-MM-DD.`);
  if (expires < toIstanbulDate(ctx.now)) throw new Error(`Bitiş tarihi geçmişte: ${expires}.`);
}

/** @param {Page[]} pages @param {string} slug */
function findPage(pages, slug) {
  const matches = pages.filter((page) => page.slug === slug);
  if (matches.length !== 1) {
    throw new Error(matches.length ? `Birden fazla sayfa bulundu: ${slug}` : `Sayfa bulunamadı: ${slug}`);
  }
  return matches[0];
}

/** @param {string} file */
async function readSource(file) {
  const bytes = await readFile(file).catch((error) => {
    throw new Error(`Dosya okunamadı: ${file} (${error.code})`);
  });
  let html;
  try {
    html = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error(`Dosya UTF-8 değil: ${file}`);
  }
  if (!html.trim()) throw new Error(`Dosya boş: ${file}`);
  return { bytes, html };
}

/** @param {string} html */
function readTitle(html) {
  return /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1].replace(/\s+/g, ' ').trim() || undefined;
}

/**
 * Worktree'den çağrılsa bile ana checkout'u gösterir; worktree silinince anahtarlar kaybolmaz.
 * @param {string} root
 * @returns {string}
 */
export function resolveSecretsDir(root) {
  const gitDir = execFileSync(
    'git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: root, encoding: 'utf8' },
  ).trim();
  return join(dirname(gitDir), '.private-pages');
}

/**
 * @param {Context} ctx
 * @param {PageInput} input
 * @returns {Promise<{ page: Page, url: string, qrPath: string }>}
 */
export async function createPage(ctx, input) {
  const category = CATEGORIES.find((candidate) => candidate === input.category);
  if (!category) throw new Error(`Geçersiz kategori: "${input.category}". Seçenekler: ${CATEGORIES.join(', ')}.`);
  const name = normalizeName(input.name);
  if (input.expires !== undefined) assertExpires(ctx, input.expires);
  const { bytes, html } = await readSource(input.file);
  const pages = await readManifest(ctx);

  let slug;
  do {
    slug = `${name}-${generateCode()}`;
  } while (pages.some((page) => page.slug === slug) || existsSync(secretDir(ctx, { category, slug })));

  const locked = !input.open;
  const details = {
    title: input.title ?? readTitle(html),
    ...(input.note !== undefined && { note: input.note }),
  };
  /** @type {Page} */
  const page = {
    slug,
    category,
    createdAt: toIstanbulDate(ctx.now),
    locked,
    ...(input.expires !== undefined && { expires: input.expires }),
    ...(!locked && details),
  };

  const path = `${category}/${slug}`;
  const key = locked ? generateKey() : undefined;
  const url = `${SITE_URL}/${path}${key ? `#k=${key}` : ''}`;
  const published = key ? renderShell({ payload: await encryptHtml(html, key, path), path }) : bytes;

  const qrPath = await writeSecrets(ctx, page, { bytes, url, details: { url, key, ...details } });
  await mkdir(publicDir(ctx, page), { recursive: true });
  await writeFile(join(publicDir(ctx, page), 'index.html'), published);
  await writeManifest(ctx, [...pages, page]);
  return { page, url, qrPath };
}

/**
 * @param {Context} ctx
 * @param {Page} page
 * @param {{ bytes: Buffer, url: string, details: object }} secrets
 * @returns {Promise<string>} qr.png yolu
 */
async function writeSecrets(ctx, page, { bytes, url, details }) {
  const dir = secretDir(ctx, page);
  const qrPath = join(dir, 'qr.png');
  await mkdir(dir, { recursive: true });
  // Kök .gitignore'da kaydı olmayan bir branch'te bile sırlar git'e eklenemesin.
  await writeFile(join(ctx.secretsDir, '.gitignore'), '*\n');
  await writeFile(join(dir, 'original.html'), bytes);
  await writeFile(join(dir, 'page.json'), `${JSON.stringify(details, null, 2)}\n`);
  await writeFile(join(dir, 'qr.svg'), await QRCode.toString(url, { ...QR_OPTIONS, type: 'svg' }));
  await writeFile(qrPath, await QRCode.toBuffer(url, { ...QR_OPTIONS, width: QR_PNG_WIDTH }));
  return qrPath;
}

/**
 * @param {Context} ctx
 * @param {string} slug
 * @param {string} expires
 * @returns {Promise<Page>}
 */
export async function extendPage(ctx, slug, expires) {
  assertExpires(ctx, expires);
  const pages = await readManifest(ctx);
  const page = findPage(pages, slug);
  const extended = { ...page, expires };
  await writeManifest(ctx, pages.map((candidate) => (candidate === page ? extended : candidate)));
  return extended;
}

/**
 * Yayını kaldırır; anahtar ve orijinal dosya sır klasöründe kalır.
 * @param {Context} ctx
 * @param {string} slug
 * @returns {Promise<string>} sır klasörünün yolu
 */
export async function removePage(ctx, slug) {
  const pages = await readManifest(ctx);
  const page = findPage(pages, slug);
  await rm(publicDir(ctx, page), { recursive: true, force: true });
  await writeManifest(ctx, pages.filter((candidate) => candidate !== page));
  return secretDir(ctx, page);
}
