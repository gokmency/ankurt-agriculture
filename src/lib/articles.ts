import fs from 'node:fs';
import path from 'node:path';
import { Marked, type Tokens } from 'marked';
import { getRoute, routes, type Route } from './routes';
import { duration, months, num, slugify } from './text';

export const categories = {
  'likya-yolu': 'Likya Yolu',
  'nerede-yurunur': 'Nerede yürünür',
  yerler: 'Yer rehberleri',
  'kamp-ve-guvenlik': 'Kamp, kurallar, güvenlik',
  'ekipman-ve-teknik': 'Ekipman ve teknik',
} as const;
export type Category = keyof typeof categories;

export type Article = {
  slug: string;
  title: string;
  description: string;
  question: string;
  answer: string;
  category: Category;
  /** Doluysa yazının başına, geçen rotaları gösteren harita ve bu alt yazı konur */
  map?: string;
  routes: string[];
  related: string[];
  sources: { label: string; url: string }[];
  published: string;
  updated: string;
  /** Kısa kodları açılmış Markdown */
  markdown: string;
  html: string;
  toc: { id: string; text: string }[];
  faq: { q: string; a: string }[];
  words: number;
  readMinutes: number;
};

const DIR = path.join(process.cwd(), 'content/rehber');
const link = (r: Route) => `[${r.name}](/rotalar/${r.slug}/)`;

const inline: Record<string, (r: Route) => string> = {
  ad: link,
  km: (r) => `${num(r.km)} km`,
  sure: (r) => duration(r.minutes),
  cikis: (r) => `${num(r.up)} m`,
  inis: (r) => `${num(r.down)} m`,
  tepe: (r) => `${num(r.max)} m`,
  zorluk: (r) => r.level.toLocaleLowerCase('tr'),
};

export function routeTable(list: Route[]) {
  return [
    '| Rota | Mesafe | Süre | Çıkış | İniş | Zorluk |',
    '| --- | --- | --- | --- | --- | --- |',
    ...list.map((r) => `| ${link(r)} | ${num(r.km)} km | ${duration(r.minutes)} | ${num(r.up)} m | ${num(r.down)} m | ${r.level} |`),
  ].join('\n');
}

export function climateTable(r: Route) {
  return [
    '| Ay | Ortalama | 25 yılın en yükseği | Yağış | Hava | Orman girişi (2026) |',
    '| --- | --- | --- | --- | --- | --- |',
    ...r.climate.map((c, i) => `| ${months[i]} | ${c.mean}° | ${c.peak}° | ${c.rain} mm | ${r.verdicts[i]} | ${r.ban.includes(i) ? 'yasak dönemi' : 'açık'} |`),
  ].join('\n');
}

export function waterTable(r: Route) {
  if (!r.waterPoints.length) return `${r.name} rotasında haritada işaretli su noktası yok.`;
  return ['| Kilometre | Haritadaki su noktası |', '| --- | --- |', ...r.waterPoints.map((w) => `| ${num(w.km)} | ${w.label} |`)].join('\n');
}

const sorters: Record<string, (a: Route, b: Route) => number> = {
  mesafe: (a, b) => a.km - b.km,
  sure: (a, b) => a.minutes - b.minutes,
  cikis: (a, b) => a.up - b.up,
  patika: (a, b) => b.ground.path - a.ground.path,
};

function expand(src: string, where: string) {
  return src.replace(/\{\{\s*([a-z-]+)\s*:?\s*([^}]*)\}\}/g, (_, key: string, raw: string) => {
    const arg = raw.trim();
    if (key === 'rotalar') return routeTable(arg.split(',').map((s) => getRoute(s.trim())));
    if (key === 'iklim') return climateTable(getRoute(arg));
    if (key === 'su') return waterTable(getRoute(arg));
    if (key === 'hepsi') return routeTable([...routes].sort(sorters[arg] ?? sorters.sure));
    if (inline[key]) return inline[key](getRoute(arg));
    throw new Error(`${where}: bilinmeyen kısa kod ${key}`);
  });
}

export function parseFrontmatter(raw: string, where: string) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) throw new Error(`${where}: frontmatter yok`);
  const data: Record<string, string | string[]> = {};
  let list: string[] | null = null;
  for (const line of m[1].split(/\r?\n/)) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && list) {
      list.push(item[1].trim());
      continue;
    }
    const kv = line.match(/^([a-z]+):\s*(.*)$/);
    if (!kv) continue;
    if (kv[2]) {
      data[kv[1]] = kv[2].trim().replace(/^"(.*)"$/, '$1');
      list = null;
    } else {
      list = [];
      data[kv[1]] = list;
    }
  }
  return { data, body: m[2].trim() };
}

export function render(markdown: string, tableLabel = 'Tablo') {
  const toc: { id: string; text: string }[] = [];
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading({ tokens, depth }: Tokens.Heading) {
        const html = this.parser.parseInline(tokens);
        const text = html.replace(/<[^>]+>/g, '');
        const id = slugify(text);
        if (depth === 2) toc.push({ id, text });
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
      link({ href, tokens }: Tokens.Link) {
        const html = this.parser.parseInline(tokens);
        return href.startsWith('http') ? `<a href="${href}" rel="noopener">${html}</a>` : `<a href="${href}">${html}</a>`;
      },
      table(token: Tokens.Table) {
        const cell = (c: Tokens.TableCell) => this.parser.parseInline(c.tokens);
        const head = token.header.map((c) => `<th scope="col">${cell(c)}</th>`).join('');
        const rows = token.rows
          .map((r) => `<tr>${r.map((c, i) => `<td data-label="${token.header[i].text}">${cell(c)}</td>`).join('')}</tr>`)
          .join('');
        return `<div class="table-wrap" tabindex="0" role="region" aria-label="${tableLabel}"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
      },
    },
  });
  return { html: md.parse(markdown) as string, toc };
}

export const plain = (md: string) =>
  md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

function faqOf(md: string) {
  const section = md.split(/^## Sık sorulan sorular\s*$/m)[1]?.split(/^## /m)[0];
  if (!section) return [];
  return section
    .split(/^### /m)
    .slice(1)
    .map((s) => {
      const [q, ...rest] = s.split('\n');
      return { q: q.trim(), a: plain(rest.join('\n')) };
    });
}

function load(file: string): Article {
  const slug = file.replace(/\.md$/, '');
  const { data, body } = parseFrontmatter(fs.readFileSync(path.join(DIR, file), 'utf8'), file);
  const str = (k: string) => {
    const v = data[k];
    if (typeof v !== 'string') throw new Error(`${file}: ${k} eksik`);
    return expand(v, file);
  };
  const arr = (k: string) => (Array.isArray(data[k]) ? (data[k] as string[]) : typeof data[k] === 'string' ? (data[k] as string).split(',').map((s) => s.trim()).filter(Boolean) : []);
  const category = str('category') as Category;
  if (!(category in categories)) throw new Error(`${file}: kategori ${category}`);
  const markdown = expand(body, file);
  const { html, toc } = render(markdown);
  const words = plain(markdown).split(' ').length;
  return {
    slug,
    title: str('title'),
    description: str('description'),
    question: str('question'),
    answer: plain(str('answer')),
    category,
    map: typeof data.map === 'string' ? data.map : undefined,
    routes: arr('routes').map((s) => getRoute(s).slug),
    related: arr('related'),
    sources: arr('sources').map((s) => {
      const i = s.lastIndexOf(' | ');
      if (i < 0) throw new Error(`${file}: kaynak biçimi ${s}`);
      return { label: s.slice(0, i), url: s.slice(i + 3).trim() };
    }),
    published: str('published'),
    updated: str('updated'),
    markdown,
    html,
    toc,
    faq: faqOf(markdown),
    words,
    readMinutes: Math.max(2, Math.round(words / 200)),
  };
}

export const articles: Article[] = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith('.md'))
  .sort()
  .map(load);

const bySlug = new Map(articles.map((a) => [a.slug, a]));
export function getArticle(slug: string) {
  const a = bySlug.get(slug);
  if (!a) throw new Error(`Yazı bulunamadı: ${slug}`);
  return a;
}
export const articlesFor = (route: string) => articles.filter((a) => a.routes.includes(route));
