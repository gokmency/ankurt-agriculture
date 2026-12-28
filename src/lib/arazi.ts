import fs from 'node:fs';
import path from 'node:path';

/** Yükseklik verisinden çizilen görseller ve üstlerindeki rota çizgileri (scripts/arazi). */
export type Cizgi = { w: number; h: number; on: string; off: string };
export type Sahne = { w: number; h: number; routes: { slug: string; d: string; at: [number, number] }[] };
const read = <T,>(f: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/arazi', f), 'utf8')) as T;

export const cizgiler = read<Record<string, Cizgi>>('rotalar.json');
export const sahne = { d: read<Sahne>('sahne-d.json'), m: read<Sahne>('sahne-m.json') };
