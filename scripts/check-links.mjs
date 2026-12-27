// Yazı ve rota kaynaklarındaki dış bağlantıları dener. Ağ ister, CI'da çalışmaz: node scripts/check-links.mjs
import fs from 'node:fs';

const files = [...fs.readdirSync('content/rehber').map((f) => `content/rehber/${f}`), 'src/data/routes.ts'];
const where = new Map();
for (const f of files) for (const [u] of fs.readFileSync(f, 'utf8').matchAll(/https?:\/\/[^\s)'"\]|>]+/g)) where.set(u, [...new Set([...(where.get(u) ?? []), f.split('/').pop()])]);
const queue = [...where.keys()];
async function worker() {
  for (let u; (u = queue.pop()); ) {
    let r;
    try {
      r = (await fetch(u, { signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; link-check)' } })).status;
    } catch (e) { r = e.cause?.code ?? e.name; }
    if (r !== 200) console.log(r, u, where.get(u).join(','));
  }
}
await Promise.all(Array.from({ length: 12 }, worker));
console.log(where.size, 'bağlantı denendi');
