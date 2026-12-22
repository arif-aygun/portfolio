import { randomBytes } from 'node:crypto';

/** @typedef {{ iv: string, data: string }} Payload base64 */

/** @returns {string} 128 bit, base64url */
export function generateKey() {
  return randomBytes(16).toString('base64url');
}

/**
 * @param {string} html
 * @param {string} key
 * @param {string} aad sayfanın yolu: `<kategori>/<slug>`
 * @returns {Promise<Payload>}
 */
export async function encryptHtml(html, key, aad) {
  const iv = new Uint8Array(randomBytes(12));
  const cryptoKey = await crypto.subtle.importKey(
    'raw', Buffer.from(key, 'base64url'), 'AES-GCM', false, ['encrypt'],
  );
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(aad) },
    cryptoKey,
    new TextEncoder().encode(html),
  );
  return { iv: Buffer.from(iv).toString('base64'), data: Buffer.from(data).toString('base64') };
}

/**
 * Kaynağı kilit ekranına gömülür: yalnızca tarayıcı global'lerini kullanmalı,
 * bu modüldeki hiçbir şeye başvurmamalı.
 * @param {Payload} payload
 * @param {string} key
 * @param {string} aad
 * @returns {Promise<string>}
 */
export async function decryptHtml(payload, key, aad) {
  /** @param {string} base64 */
  const toBytes = (base64) => Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  const rawKey = toBytes(key.replace(/-/g, '+').replace(/_/g, '/'));
  const cryptoKey = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['decrypt']);
  const data = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: toBytes(payload.iv), additionalData: new TextEncoder().encode(aad) },
    cryptoKey,
    toBytes(payload.data),
  );
  return new TextDecoder().decode(data);
}
