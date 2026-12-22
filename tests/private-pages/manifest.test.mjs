import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  generateCode, isExpired, livePages, needsRedeploy, normalizeName, parseManifest,
} from '../../lib/private-pages/manifest.mjs';

const page = {
  slug: 'x-k7m2q', category: 'g', createdAt: '2026-12-22', locked: true, expires: '2027-06-01',
};

test('generateCode karışan karakterleri kullanmayan 5 karakter üretir', () => {
  for (let i = 0; i < 200; i += 1) {
    assert.match(generateCode(), /^[23456789abcdefghjkmnpqrstuvwxyz]{5}$/);
  }
});

test('normalizeName adı adrese uygun hale getirir', () => {
  assert.equal(normalizeName('SotanahT'), 'sotanaht');
  assert.equal(normalizeName('Işık Çiğ'), 'isik-cig');
  assert.throws(() => normalizeName('!!!'));
});

test('sayfa bitiş gününün sonuna kadar İstanbul saatiyle açıktır', () => {
  assert.equal(isExpired(page, new Date('2027-06-01T20:59:00Z')), false);
  assert.equal(isExpired(page, new Date('2027-06-01T21:00:00Z')), true);
  assert.equal(isExpired({ ...page, expires: undefined }, new Date('2099-01-01')), false);
});

test('livePages süresi geçenleri çıkarır', () => {
  const permanent = { ...page, slug: 'y-k7m2q', expires: undefined };
  assert.deepEqual(livePages([page, permanent], new Date('2027-07-01')), [permanent]);
});

test('needsRedeploy yalnızca build sonrasında dolan süre için true döner', () => {
  assert.equal(needsRedeploy([page], new Date('2027-05-01'), new Date('2027-06-02')), true);
  assert.equal(needsRedeploy([page], new Date('2027-06-02'), new Date('2027-06-03')), false);
  assert.equal(needsRedeploy([page], new Date('2027-05-01'), new Date('2027-05-02')), false);
});

test('parseManifest geçerli kayıtları kabul eder', () => {
  const open = { ...page, slug: 'y-k7m2q', locked: false, title: 'Başlık', note: 'Not' };
  assert.deepEqual(parseManifest([page, open]), [page, open]);
  assert.deepEqual(parseManifest([]), []);
});

test('parseManifest geçersiz kayıtları reddeder', () => {
  const invalid = [
    { slug: '../x-k7m2q' }, { slug: 'x' }, { slug: 'X-k7m2q' }, { category: 'projects' },
    { expires: '2027-02-30' }, { createdAt: undefined }, { locked: 'yes' },
    { title: 'gizli' }, { note: 'gizli' }, { key: 'gizli' }, { locked: false, title: 5 },
  ];
  for (const patch of invalid) {
    assert.throws(() => parseManifest([{ ...page, ...patch }]), Error, JSON.stringify(patch));
  }
  assert.throws(() => parseManifest([page, page]));
  assert.throws(() => parseManifest({}));
  assert.throws(() => parseManifest([null]));
});
