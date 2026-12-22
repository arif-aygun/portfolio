import { randomInt } from 'node:crypto';

/**
 * @typedef {'g' | 'd' | 's'} Category
 * @typedef {{
 *   slug: string,
 *   category: Category,
 *   createdAt: string,
 *   locked: boolean,
 *   expires?: string,
 *   title?: string,
 *   note?: string,
 * }} Page
 */

/** g: rehber, d: demo, s: paylaşım */
export const CATEGORIES = /** @type {const} */ (['g', 'd', 's']);

const CODE_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
const CODE_LENGTH = 5;
const SLUG_PATTERN = new RegExp(`^[a-z0-9]+(?:-[a-z0-9]+)*-[${CODE_ALPHABET}]{${CODE_LENGTH}}$`);
const FIELDS = new Set(['slug', 'category', 'createdAt', 'locked', 'expires', 'title', 'note']);
const istanbulDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit',
});

/** @returns {string} */
export function generateCode() {
  return Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
}

/**
 * @param {string} name
 * @returns {string}
 */
export function normalizeName(name) {
  const normalized = name
    .toLocaleLowerCase('tr')
    .replaceAll('ı', 'i')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (!normalized) throw new Error(`Geçersiz ad: "${name}". En az bir harf ya da rakam gerekir.`);
  return normalized;
}

/**
 * İstanbul saatiyle gün, YYYY-MM-DD.
 * @param {Date} date
 * @returns {string}
 */
export function toIstanbulDate(date) {
  return istanbulDate.format(date);
}

/**
 * @param {unknown} value
 * @returns {boolean}
 */
export function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/**
 * @param {unknown} value
 * @returns {Page}
 */
function parsePage(value) {
  if (typeof value !== 'object' || value === null) throw new Error('Manifest kaydı bir nesne olmalı.');
  const page = /** @type {Record<string, unknown>} */ (value);
  /** @param {string} reason */
  const fail = (reason) => new Error(`Geçersiz manifest kaydı (${String(page.slug)}): ${reason}`);

  const unknownField = Object.keys(page).find((field) => !FIELDS.has(field));
  if (unknownField) throw fail(`bilinmeyen alan "${unknownField}"`);
  if (typeof page.slug !== 'string' || !SLUG_PATTERN.test(page.slug)) throw fail('slug');
  if (!CATEGORIES.some((category) => category === page.category)) throw fail('category');
  if (!isCalendarDate(page.createdAt)) throw fail('createdAt');
  if (typeof page.locked !== 'boolean') throw fail('locked');
  if (page.expires !== undefined && !isCalendarDate(page.expires)) throw fail('expires');
  for (const field of ['title', 'note']) {
    if (page[field] === undefined) continue;
    if (page.locked) throw fail(`kilitli sayfada ${field} bulunamaz`);
    if (typeof page[field] !== 'string') throw fail(field);
  }
  return /** @type {Page} */ (value);
}

/**
 * @param {unknown} value
 * @returns {Page[]}
 */
export function parseManifest(value) {
  if (!Array.isArray(value)) throw new Error('Manifest bir liste olmalı.');
  const pages = value.map(parsePage);
  const paths = new Set(pages.map((page) => `${page.category}/${page.slug}`));
  if (paths.size !== pages.length) throw new Error('Manifestte aynı adres birden fazla kez var.');
  return pages;
}

/**
 * Bitiş günü dahil açıktır, ertesi gün kapanır.
 * @param {Page} page
 * @param {Date} now
 * @returns {boolean}
 */
export function isExpired(page, now) {
  return page.expires !== undefined && toIstanbulDate(now) > page.expires;
}

/**
 * @param {Page[]} pages
 * @param {Date} now
 * @returns {Page[]}
 */
export function livePages(pages, now) {
  return pages.filter((page) => !isExpired(page, now));
}

/**
 * Son build'de açık olup artık süresi dolmuş sayfa var mı?
 * @param {Page[]} pages
 * @param {Date} builtAt
 * @param {Date} now
 * @returns {boolean}
 */
export function needsRedeploy(pages, builtAt, now) {
  return pages.some((page) => !isExpired(page, builtAt) && isExpired(page, now));
}
