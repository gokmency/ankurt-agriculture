import fs from 'node:fs';
import path from 'node:path';

/** Yükseklik verisinden çizilen görseller ve üstlerindeki rota çizgileri (scripts/arazi). */
export type Cizgi = { w: number; h: number; on: string; off: string };
export type Sahne = { w: number; h: number; routes: { slug: string; d: string; gap: string; at: [number, number] }[]; gunes?: { r: number; yol: [number, number, number][]; ufuk: string } };
const read = <T,>(f: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/arazi', f), 'utf8')) as T;

export const cizgiler = read<Record<string, Cizgi>>('rotalar.json');

/** Sırtın arkasında kalan yerler ince noktalı devam eder; birkaç piksellik kırıntılar atılır. */
function topla(s: Sahne): Sahne {
  return { ...s, routes: s.routes.map((r) => {
    const parts = r.d.split('M').filter(Boolean).map((p) => p.split('L').map((q) => q.trim().split(' ').map(Number)));
    const long = parts.filter((p) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) > s.w * 0.012);
    const keep = long.length ? long : parts;
    return { ...r, d: keep.map((p) => `M${p.map((q) => q.join(' ')).join('L')}`).join(''), gap: keep.slice(1).map((p, i) => `M${keep[i].at(-1)!.join(' ')}L${p[0].join(' ')}`).join('') };
  }) };
}
export const sahne = { d: topla(read<Sahne>('sahne-d.json')), m: topla(read<Sahne>('sahne-m.json')) };
