import { getRoute, routes } from '@/lib/routes';
import { abs } from '@/lib/seo';
import { duration, num } from '@/lib/text';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => routes.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const r = getRoute((await params).slug);
  return { title: `${r.name} rota kartı`, alternates: { canonical: abs(`/rotalar/${r.slug}/`) } };
}

export default async function Page({ params }: Props) {
  const r = getRoute((await params).slug);
  const url = abs(`/rotalar/${r.slug}/`);
  return (
    <main className="embed">
      <a href={url} target="_blank" rel="noopener">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/og/${r.slug}.jpg`} width={1200} height={630} alt={`${r.name} rotasının haritası`} />
      </a>
      <h1><a href={url} target="_blank" rel="noopener">{r.name}</a></h1>
      <p>{num(r.km)} km, {duration(r.minutes)}, {num(r.up)} m çıkış, {r.level.toLocaleLowerCase('tr')}. <a href={url} target="_blank" rel="noopener">Harita ve GPX: Ankurt</a></p>
      <p><small>Harita verisi © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap katkıcıları</a></small></p>
    </main>
  );
}
