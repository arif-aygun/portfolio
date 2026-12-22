import { needsRedeploy } from './manifest.mjs';

/**
 * Süresi son build'den sonra dolan sayfa varsa yeni deploy başlatır.
 * @param {{
 *   authorization: string | null,
 *   cronSecret: string | undefined,
 *   hookUrl: string | undefined,
 *   pages: import('./manifest.mjs').Page[],
 *   builtAt: Date,
 *   now: Date,
 *   fetch: (url: string, init: { method: string }) => Promise<{ ok: boolean }>,
 * }} options
 * @returns {Promise<{ status: number, body: { status: string } }>}
 */
export async function handleRedeploy({ authorization, cronSecret, hookUrl, pages, builtAt, now, fetch }) {
  if (!cronSecret || authorization !== `Bearer ${cronSecret}`) return reply(401, 'unauthorized');
  if (!needsRedeploy(pages, builtAt, now)) return reply(200, 'nothing-to-do');
  if (!hookUrl) return reply(500, 'not-configured');

  // Hook adresi gizlidir; hata ayrıntısı onu içerebileceği için yanıta konmaz.
  const started = await fetch(hookUrl, { method: 'POST' }).then(({ ok }) => ok, () => false);
  return started ? reply(200, 'redeploy-started') : reply(502, 'hook-failed');
}

/** @param {number} status @param {string} message */
function reply(status, message) {
  return { status, body: { status: message } };
}
