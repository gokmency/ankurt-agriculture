/** Yazı denetimi: npx tsx scripts/check-articles.ts [slug ...]  (slug verilmezse hepsi) */
import fs from 'node:fs';
import { articles } from '../src/lib/articles';

const only = process.argv.slice(2);
const known = new Set(articles.map((a) => a.slug));
const strict = only.length === 0;
let bad = 0;
const banned = [/—/, /eşsiz/i, /büyüleyici/i, /nefes kes/i, /vazgeçilmez/i, /unutmayın ki/i, /yürüdük/i, /gittiğimizde/i, /ekibimiz/i, /\{\{/];

for (const a of articles.filter((x) => !only.length || only.includes(x.slug))) {
  const e: string[] = [];
  if (a.title.length > 65) e.push(`başlık ${a.title.length} karakter`);
  if (a.description.length < 110 || a.description.length > 165) e.push(`açıklama ${a.description.length} karakter`);
  const aw = a.answer.split(' ').length;
  if (aw < 35 || aw > 75) e.push(`cevap ${aw} kelime`);
  if (a.words < 850) e.push(`${a.words} kelime`);
  if (a.toc.length < 5) e.push(`${a.toc.length} H2`);
  if (a.faq.length < 4) e.push(`${a.faq.length} soru`);
  if (!a.sources.length) e.push('kaynak yok');
  if (a.related.length < 3) e.push('ilgili yazı az');
  if (!a.html.includes('<table')) e.push('tablo yok');
  for (const r of banned) if (r.test(a.markdown + a.title + a.answer + a.description)) e.push(`yasak ifade ${r}`);
  const links = [...a.markdown.matchAll(/\]\((\/[^)]+)\)/g)].map((m) => m[1]);
  for (const l of links) {
    if (!l.endsWith('/') && !l.includes('#')) e.push(`bağlantı / ile bitmiyor: ${l}`);
    const g = l.match(/^\/rehber\/([^/]+)\//)?.[1];
    if (g && strict && !known.has(g)) e.push(`yazı yok: ${g}`);
    const r = l.match(/^\/rotalar\/([^/]+)\//)?.[1];
    if (r && !fs.existsSync(`src/data/geo/${r}.json`)) e.push(`rota yok: ${r}`);
  }
  if (links.filter((l) => l.startsWith('/rehber/')).length < 3) e.push('yazı bağlantısı az');
  if (strict) for (const r of a.related) if (!known.has(r)) e.push(`ilgili yazı yok: ${r}`);
  if (e.length) {
    bad++;
    console.log(`${a.slug}: ${e.join('; ')}`);
  }
}
const missing = only.filter((s) => !known.has(s));
if (missing.length) console.log('Dosya yok:', missing.join(', '));
console.log(`${only.length || articles.length} yazı denetlendi, ${bad + missing.length} sorunlu.`);
if (bad || missing.length) process.exit(1);
