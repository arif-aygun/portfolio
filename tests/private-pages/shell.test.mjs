import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import vm from 'node:vm';
import { encryptHtml, generateKey } from '../../lib/private-pages/crypto.mjs';
import { renderShell } from '../../lib/private-pages/shell.mjs';

const path = 'g/x-k7m2q';
const storageKey = `private-page:${path}`;
const html = '<!DOCTYPE html><h1>İçerik 🗡</h1>';
const key = generateKey();
let shell = '';

before(async () => {
  shell = renderShell({ payload: await encryptHtml(html, key, path), path });
});

/** Kabuğun script'ini sahte tarayıcı global'leriyle çalıştırır. */
function runShell(source, { hash = '', storage = new Map(), storageThrows = false, readyState = 'complete' } = {}) {
  const guard = () => { if (storageThrows) throw new Error('SecurityError'); };
  const calls = [];
  const lock = { hidden: false };
  const location = { hash };
  const listeners = {};
  const settled = async (done) => {
    for (let i = 0; i < 400 && !done(); i += 1) await new Promise((resolve) => setTimeout(resolve, 5));
    assert.ok(done(), 'kabuk zamanında sonuçlanmadı');
  };
  vm.runInNewContext(source.match(/<script>([\s\S]*)<\/script>/)[1], {
    document: {
      readyState,
      getElementById: () => lock,
      open: () => calls.push('open'),
      write: (text) => calls.push(text),
      close: () => calls.push('close'),
    },
    location,
    localStorage: {
      getItem: (name) => { guard(); return storage.get(name) ?? null; },
      setItem: (name, value) => { guard(); storage.set(name, value); },
    },
    addEventListener: (type, listener) => { listeners[type] = listener; },
    crypto, atob, TextEncoder, TextDecoder, Uint8Array,
  });
  return {
    calls, storage, lock,
    opened: () => settled(() => calls.includes('close')),
    locked: () => settled(() => !lock.hidden),
    finishParsing: () => listeners.DOMContentLoaded(),
    waitFor: settled,
    listeners,
    changeHash: (next) => { location.hash = next; listeners.hashchange(); },
  };
}

const openedCalls = ['open', html, 'close'];

test('hash anahtarıyla açılır ve anahtarı saklar', async () => {
  const run = runShell(shell, { hash: `#k=${key}` });
  assert.equal(run.lock.hidden, true, 'çözülürken kilit metni görünmemeli');
  await run.opened();
  assert.deepEqual(run.calls, openedCalls);
  assert.equal(run.storage.get(storageKey), key);
});

// Chromium, sayfa ayrıştırılırken çağrılan document.open()'ı yok sayar; rehber kilit sayfasının içine yazılır.
test('sayfa ayrıştırılırken yazmaz, bitmesini bekler', async () => {
  const run = runShell(shell, { hash: `#k=${key}`, readyState: 'loading' });
  await run.waitFor(() => run.listeners.DOMContentLoaded || run.calls.length > 0);
  assert.deepEqual(run.calls, []);
  run.finishParsing();
  await run.opened();
  assert.deepEqual(run.calls, openedCalls);
});

test('hash #step-2 iken saklanan anahtarla açılır', async () => {
  const run = runShell(shell, { hash: '#step-2', storage: new Map([[storageKey, key]]) });
  await run.opened();
  assert.deepEqual(run.calls, openedCalls);
});

test('hash anahtarı yanlışsa saklanan anahtarı dener', async () => {
  const run = runShell(shell, { hash: `#k=${generateKey()}`, storage: new Map([[storageKey, key]]) });
  await run.opened();
  assert.deepEqual(run.calls, openedCalls);
  assert.equal(run.storage.get(storageKey), key);
});

test('anahtar yoksa kilit metni kalır', async () => {
  const run = runShell(shell);
  await run.locked();
  assert.deepEqual(run.calls, []);
  assert.ok(shell.includes('Bu sayfa QR kodla açılır.'));
  assert.ok(shell.includes('This page opens with its QR code.'));
});

test('yanlış anahtar saklanmaz', async () => {
  const run = runShell(shell, { hash: `#k=${generateKey()}` });
  await run.locked();
  assert.deepEqual(run.calls, []);
  assert.equal(run.storage.size, 0);
});

test('localStorage hata fırlatırsa hash ile açılır', async () => {
  const run = runShell(shell, { hash: `#k=${key}`, storageThrows: true });
  await run.opened();
  assert.deepEqual(run.calls, openedCalls);
});

test('kilitliyken #k= gelince açılır, başka hash yok sayılır', async () => {
  const run = runShell(shell);
  await run.locked();
  run.changeHash('#step-2');
  assert.equal(run.lock.hidden, false);
  run.changeHash(`#k=${key}`);
  await run.opened();
  assert.deepEqual(run.calls, openedCalls);
});

test('çıktı orijinal metni ve anahtarı içermez', () => {
  assert.ok(!shell.includes('İçerik'));
  assert.ok(!shell.includes(key));
});

test('çıktı arama motorlarına kapalıdır ve dış kaynak istemez', () => {
  assert.match(shell, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(shell, /<title>QR<\/title>/);
  assert.doesNotMatch(shell, /https?:|src=|<link/);
});

test('gömülen veri script etiketini kapatamaz', () => {
  const output = renderShell({ payload: { iv: '', data: '</script>' }, path });
  assert.equal(output.match(/<\/script>/g).length, 1);
});
