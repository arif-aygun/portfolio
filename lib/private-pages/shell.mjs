import { decryptHtml } from './crypto.mjs';

/**
 * Tarayıcıda çalışır; kaynağı sayfaya gömülür, modül kapsamına başvurmamalı.
 * @param {import('./crypto.mjs').Payload} payload
 * @param {string} path
 * @param {typeof decryptHtml} decrypt
 */
function unlock(payload, path, decrypt) {
  const storageKey = 'private-page:' + path;
  const lock = /** @type {HTMLElement} */ (document.getElementById('lock'));

  const keyFromHash = () => (/^#k=([A-Za-z0-9_-]{22})$/.exec(location.hash) || [])[1];
  // localStorage kapalı olabilir; o zaman sayfa yalnızca QR linkiyle açılır.
  const readKey = () => {
    try { return localStorage.getItem(storageKey); } catch { return null; }
  };
  /** @param {string} key */
  const saveKey = (key) => {
    try { localStorage.setItem(storageKey, key); } catch { /* saklanamazsa da sayfa açılır */ }
  };

  const attempt = async () => {
    lock.hidden = true;
    for (const key of [keyFromHash(), readKey()]) {
      if (!key) continue;
      let html;
      try { html = await decrypt(payload, key, path); } catch { continue; }
      saveKey(key);
      // Ayrıştırma sürerken Chromium document.open()'ı yok sayar ve sayfayı kilit ekranının içine yazar.
      if (document.readyState === 'loading') {
        await new Promise((resolve) => addEventListener('DOMContentLoaded', resolve, { once: true }));
      }
      document.open();
      document.write(html);
      document.close();
      return;
    }
    lock.hidden = false;
  };

  addEventListener('hashchange', () => { if (keyFromHash()) attempt(); });
  attempt();
}

/** @param {unknown} value */
const toInlineJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

/**
 * Şifreli içeriği taşıyan, dış kaynak istemeyen kilit sayfası.
 * @param {{ payload: import('./crypto.mjs').Payload, path: string }} options path: `<kategori>/<slug>`
 * @returns {string}
 */
export function renderShell({ payload, path }) {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>QR</title>
<style>
:root { color-scheme: light dark; }
body { margin: 0; min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; font: 500 18px/1.5 system-ui, sans-serif; }
main { padding: 24px; text-align: center; }
p { margin: 0; }
p + p { margin-top: 4px; font-size: 16px; opacity: .7; }
</style>
</head>
<body>
<main id="lock">
<p>Bu sayfa QR kodla açılır.</p>
<p lang="en">This page opens with its QR code.</p>
</main>
<script>
(${unlock.toString()})(${toInlineJson(payload)}, ${toInlineJson(path)}, ${decryptHtml.toString()});
</script>
</body>
</html>
`;
}
