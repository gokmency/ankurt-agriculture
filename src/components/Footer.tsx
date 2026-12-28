import Link from 'next/link';
import { site } from '@/data/site';
import { Brand } from './Header';

const groups: [string, [string, string][]][] = [
  ['Yürüyüş', [['/rotalar/', 'Bütün rotalar'], ['/bolgeler/', 'Bölgeler'], ['/aylar/', 'Ay ay yürüyüş'], ['/karsilastir/', 'Rota karşılaştırma'], ['/araclar/', 'Araçlar']]],
  ['Bilgi', [['/rehber/', 'Rehber yazıları'], ['/sozluk/', 'Yürüyüş sözlüğü'], ['/bulgular/', 'Bulgular'], ['/veri/', 'Açık veri ve istatistik'], ['/yontem/', 'Nasıl ölçüyoruz'], ['/en/', 'English']]],
  ['Site', [['/hakkimizda/', 'Hakkında ve iletişim'], ['/isletmeler/', 'İşletmeler için'], ['/fotograflar/', 'Fotoğraf kaynakları'], ['/gizlilik/', 'Gizlilik']]],
];

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-grid">
          <div className="stack">
            <p className="foot-brand"><Brand /></p>
            <p>Antalya ve çevresindeki yürüyüş rotalarını ölçer, karşılaştırır, GPX dosyalarını ücretsiz verir.</p>
            <p>Dağda acil durumda <a href="tel:112"><b>112</b></a>, orman yangınında yine 112.</p>
          </div>
          {groups.map(([title, links]) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>{links.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="foot-note">
          <span>Harita verisi © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap katkıcıları</a> (ODbL). Arazi görselleri açık yükseklik verisinden çizildi, bitki örtüsü temsilidir.</span>
          <span>Bir <a href={site.owner.url} rel="noopener">{site.owner.name}</a> projesi</span>
        </div>
      </div>
    </footer>
  );
}
