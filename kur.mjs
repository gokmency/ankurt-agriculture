// Üç tasarımı tek önizlemede, ayrı klasörlerde yayınlar. Canlı siteyle ilgisi yok.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const kok = process.cwd();
const tasarimlar = { isik: 'Işık', afisler: 'Afiş', dizin: 'Dizin' };
const calistir = (cwd) => new Promise((ok, ko) => spawn(process.execPath, [path.join(kok, 'node_modules/next/dist/bin/next'), 'build', '--webpack'], { cwd, stdio: 'inherit' }).on('exit', (c) => (c ? ko(new Error(`${cwd}: ${c}`)) : ok())));
const gez = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? gez(path.join(d, e.name)) : [path.join(d, e.name)]));

fs.rmSync(path.join(kok, 'out'), { recursive: true, force: true });
fs.mkdirSync(path.join(kok, 'out'));
for (const t of Object.keys(tasarimlar)) {
  const cfg = path.join(kok, t, 'next.config.ts');
  const s = fs.readFileSync(cfg, 'utf8');
  if (!s.includes('basePath')) fs.writeFileSync(cfg, s.replace("output: 'export',", `output: 'export', basePath: '/${t}',`));
  await calistir(path.join(kok, t));
  const cikti = path.join(kok, 'out', t);
  fs.cpSync(path.join(kok, t, 'out'), cikti, { recursive: true });
  for (const f of gez(cikti).filter((f) => /\.(html|js|css|txt)$/.test(f))) {
    const once = fs.readFileSync(f, 'utf8');
    let sonra = once.replace(/(["'`(]|[\w%], )\/(arazi|afis|gpx|foto|topo|og|md)\//g, `$1/${t}/$2/`).replace(/(["'`(])\/veri\/(rotalar|iklim)\.(csv|json)/g, `$1/${t}/veri/$2.$3`);
    if (f.endsWith('.html')) sonra = sonra.replace(new RegExp(` href="/(?!/|${t}/|_next|favicon|icon|apple)`, 'g'), ` href="/${t}/`);
    if (sonra !== once) fs.writeFileSync(f, sonra);
  }
}
fs.cpSync(path.join(kok, 'genel'), path.join(kok, 'out'), { recursive: true });
fs.writeFileSync(path.join(kok, 'out/index.html'), `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Ankurt, üç tasarım</title><style>body{font:500 clamp(2.5rem,9vw,6rem)/1.25 system-ui;margin:8vw}a{display:block;color:#111}</style>${Object.entries(tasarimlar).map(([t, ad]) => `<a href="/${t}/">${ad}</a>`).join('')}</html>`);
