import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter, plain, render } from './articles';
import { answerEn, levelEn, monthsEn, verdictEn } from './en';
import { getRoute, type Route } from './routes';
import { durationEn, numEn } from './text';

/** İngilizce rehberler: content/en/<slug>.md. `tr` alanı aynı konudaki Türkçe yazıyı gösterir. */
export type Guide = {
  slug: string;
  title: string;
  description: string;
  question: string;
  answer: string;
  tr: string;
  map?: string;
  routes: string[];
  sources: { label: string; url: string }[];
  published: string;
  updated: string;
  markdown: string;
  html: string;
  toc: { id: string; text: string }[];
  faq: { q: string; a: string }[];
  words: number;
};

const DIR = path.join(process.cwd(), 'content/en');
const link = (r: Route) => `[${r.en.name}](/en/${r.slug}/)`;

const routeTableEn = (list: Route[]) =>
  ['| Route | Distance | Time | Up | Down | Grade |', '| --- | --- | --- | --- | --- | --- |', ...list.map((r) => `| ${link(r)} | ${numEn(r.km)} km | ${durationEn(r.minutes)} | ${numEn(r.up)} m | ${numEn(r.down)} m | ${levelEn[r.level]} |`)].join('\n');
const climateTableEn = (r: Route) =>
  ['| Month | Average | 25-year record | Rain | Weather | Forest entry in 2026 |', '| --- | --- | --- | --- | --- | --- |', ...r.climate.map((c, i) => `| ${monthsEn[i]} | ${c.mean}° | ${c.peak}° | ${c.rain} mm | ${verdictEn[r.verdicts[i]]} | ${r.ban.includes(i) ? 'restricted' : 'open'} |`)].join('\n');

const inline: Record<string, (r: Route) => string> = { name: link, km: (r) => `${numEn(r.km)} km`, time: (r) => durationEn(r.minutes), up: (r) => `${numEn(r.up)} m`, down: (r) => `${numEn(r.down)} m`, answer: answerEn };

function expand(src: string, where: string) {
  return src.replace(/\{\{\s*([a-z-]+)\s*:\s*([^}]*)\}\}/g, (_, key: string, raw: string) => {
    if (key === 'routes') return routeTableEn(raw.split(',').map((s) => getRoute(s.trim())));
    if (key === 'climate') return climateTableEn(getRoute(raw.trim()));
    if (inline[key]) return inline[key](getRoute(raw.trim()));
    throw new Error(`${where}: unknown shortcode ${key}`);
  });
}

function load(file: string): Guide {
  const { data, body } = parseFrontmatter(fs.readFileSync(path.join(DIR, file), 'utf8'), file);
  const str = (k: string) => {
    const v = data[k];
    if (typeof v !== 'string') throw new Error(`${file}: ${k} missing`);
    return expand(v, file);
  };
  const markdown = expand(body, file);
  const { html, toc } = render(markdown, 'Table');
  const faq = (markdown.split(/^## Common questions\s*$/m)[1] ?? '').split(/^### /m).slice(1).map((s) => {
    const [q, ...rest] = s.split('\n');
    return { q: q.trim(), a: plain(rest.join('\n').split(/^## /m)[0]) };
  });
  return {
    slug: file.replace(/\.md$/, ''),
    title: str('title'), description: str('description'), question: str('question'), answer: plain(str('answer')), tr: str('tr'),
    map: typeof data.map === 'string' ? data.map : undefined,
    routes: str('routes').split(',').map((s) => getRoute(s.trim()).slug),
    sources: (data.sources as string[]).map((s) => { const i = s.lastIndexOf(' | '); return { label: s.slice(0, i), url: s.slice(i + 3).trim() }; }),
    published: str('published'), updated: str('updated'),
    markdown, html, toc, faq, words: plain(markdown).split(' ').length,
  };
}

export const guides: Guide[] = fs.readdirSync(DIR).filter((f) => f.endsWith('.md')).sort().map(load);
export const getGuide = (slug: string) => guides.find((g) => g.slug === slug)!;
/** Türkçe yazının İngilizce karşılığı */
export const guideOf = (tr: string) => guides.find((g) => g.tr === tr);
