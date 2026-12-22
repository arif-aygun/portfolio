import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleRedeploy } from '../../lib/private-pages/redeploy.mjs';

const hookUrl = 'https://hooks.example.com/gizli-hook';
const page = { slug: 'x-k7m2q', category: 'g', createdAt: '2026-12-22', locked: true, expires: '2027-06-01' };

async function run(overrides = {}, respond = async () => ({ ok: true })) {
  const requests = [];
  const result = await handleRedeploy({
    authorization: 'Bearer sifre',
    cronSecret: 'sifre',
    hookUrl,
    pages: [page],
    builtAt: new Date('2027-05-01'),
    now: new Date('2027-06-02'),
    fetch: (url, init) => { requests.push([url, init.method]); return respond(); },
    ...overrides,
  });
  return { result, requests };
}

test('yetkisiz istek reddedilir', async () => {
  const cases = [
    { cronSecret: undefined }, { cronSecret: undefined, authorization: 'Bearer undefined' },
    { cronSecret: '', authorization: 'Bearer ' }, { authorization: null }, { authorization: 'Bearer yanlis' },
  ];
  for (const overrides of cases) {
    const { result, requests } = await run(overrides);
    assert.deepEqual(result, { status: 401, body: { status: 'unauthorized' } });
    assert.deepEqual(requests, []);
  }
});

test('build sonrası süresi dolan yoksa deploy başlatmaz', async () => {
  const { result, requests } = await run({ builtAt: new Date('2027-06-02'), hookUrl: undefined });
  assert.deepEqual(result, { status: 200, body: { status: 'nothing-to-do' } });
  assert.deepEqual(requests, []);
});

test('hook adresi yoksa ayar eksik der', async () => {
  const { result, requests } = await run({ hookUrl: undefined });
  assert.deepEqual(result, { status: 500, body: { status: 'not-configured' } });
  assert.deepEqual(requests, []);
});

test('süresi dolan varsa bir kez deploy başlatır', async () => {
  const { result, requests } = await run();
  assert.deepEqual(result, { status: 200, body: { status: 'redeploy-started' } });
  assert.deepEqual(requests, [[hookUrl, 'POST']]);
});

test('hook hatası, adresi sızdırmadan bildirilir', async () => {
  for (const respond of [async () => ({ ok: false }), async () => { throw new Error(`fetch ${hookUrl}`); }]) {
    const { result, requests } = await run({}, respond);
    assert.deepEqual(result, { status: 502, body: { status: 'hook-failed' } });
    assert.equal(requests.length, 1);
  }
});
