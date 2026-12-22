import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decryptHtml, encryptHtml, generateKey } from '../../lib/private-pages/crypto.mjs';

const aad = 'g/x-k7m2q';
const html = '<h1>İçerik 🗡</h1>';

test('şifrelenen HTML doğru anahtarla aynen geri gelir', async () => {
  const key = generateKey();
  assert.match(key, /^[A-Za-z0-9_-]{22}$/);
  assert.equal(await decryptHtml(await encryptHtml(html, key, aad), key, aad), html);
});

test('yanlış anahtar veya başka sayfanın adresi reddedilir', async () => {
  const key = generateKey();
  const payload = await encryptHtml(html, key, aad);
  await assert.rejects(decryptHtml(payload, generateKey(), aad));
  await assert.rejects(decryptHtml(payload, key, 'g/baska-k7m2q'));
});

test('her şifrelemede yeni IV kullanılır', async () => {
  const key = generateKey();
  const [first, second] = [await encryptHtml(html, key, aad), await encryptHtml(html, key, aad)];
  assert.equal(Buffer.from(first.iv, 'base64').length, 12);
  assert.notEqual(first.iv, second.iv);
});

test('decryptHtml modül kapsamı olmadan çalışır', async () => {
  const key = generateKey();
  const isolated = new Function(`return (${decryptHtml.toString()})`)();
  assert.equal(await isolated(await encryptHtml(html, key, aad), key, aad), html);
});
