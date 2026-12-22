import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createPage, extendPage, removePage, resolveSecretsDir } from './commands.mjs';

const USAGE = `Kullanım:
  new-page --cat <g|d|s> --name <ad> --file <dosya> [--expires YYYY-MM-DD] [--open] [--title <başlık>] [--note <not>]
  extend-page <slug> --expires YYYY-MM-DD
  remove-page <slug>`;

const EXPIRES_REMINDER = 'Süreli sayfanın zamanında kapanması için otomatik deploy ayarı gerekir: README, "Süreli sayfalar".';

/**
 * @template T
 * @param {T | undefined} value
 * @param {string} label
 * @returns {T}
 */
function required(value, label) {
  if (value === undefined) throw new Error(`Eksik argüman: ${label}\n\n${USAGE}`);
  return value;
}

/** @param {string[]} positionals */
function onlySlug(positionals) {
  if (positionals.length > 1) throw new Error(`Fazla argüman: ${positionals.slice(1).join(' ')}\n\n${USAGE}`);
  return required(positionals[0], '<slug>');
}

/** @type {Record<string, (ctx: import('./commands.mjs').Context, args: string[]) => Promise<string[]>>} */
const COMMANDS = {
  'new-page': async (ctx, args) => {
    const { values } = parseArgs({
      args,
      options: {
        cat: { type: 'string' },
        name: { type: 'string' },
        file: { type: 'string' },
        expires: { type: 'string' },
        open: { type: 'boolean' },
        title: { type: 'string' },
        note: { type: 'string' },
      },
    });
    const { cat, name, file, ...options } = values;
    const { url, qrPath } = await createPage(ctx, {
      ...options,
      category: required(cat, '--cat'),
      name: required(name, '--name'),
      file: resolve(required(file, '--file')),
    });
    return [`Adres: ${url}`, `QR: ${qrPath}`, ...(options.expires ? [EXPIRES_REMINDER] : [])];
  },
  'extend-page': async (ctx, args) => {
    const { values, positionals } = parseArgs({
      args, allowPositionals: true, options: { expires: { type: 'string' } },
    });
    const page = await extendPage(ctx, onlySlug(positionals), required(values.expires, '--expires'));
    return [`${page.slug} artık ${page.expires} gününün sonuna kadar açık.`, EXPIRES_REMINDER];
  },
  'remove-page': async (ctx, args) => {
    const { positionals } = parseArgs({ args, allowPositionals: true });
    const secrets = await removePage(ctx, onlySlug(positionals));
    return ['Sayfa yayından kaldırıldı.', `Anahtar ve orijinal dosya duruyor: ${secrets}`];
  },
};

try {
  const [name = '', ...args] = process.argv.slice(2);
  if (!Object.hasOwn(COMMANDS, name)) throw new Error(USAGE);
  const root = resolve(import.meta.dirname, '../..');
  const ctx = { root, secretsDir: resolveSecretsDir(root), now: new Date() };
  process.stdout.write(`${(await COMMANDS[name](ctx, args)).join('\n')}\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
