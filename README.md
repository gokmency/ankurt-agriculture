# Ankurt

Antalya çevresindeki yürüyüş rotalarının rehberi: 19 rota, 59 yazı, açık veri. Next.js ile statik üretilir (`out/`), Cloudflare Workers üzerinde yayınlanır.

## Komutlar

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | Yerelde çalıştırır |
| `npm run build && npm run check:export` | Siteyi üretir; kırık bağlantı, başlık, canonical, JSON-LD ve site haritasını denetler |
| `npm test` | Hesapları, verileri ve bütün yazıları denetler |
| `npm run routes -- [rota]` | Rota ölçüsünü, haritasını ve GPX dosyasını OpenStreetMap’ten yeniden üretir |
| `npm run og -- [rota]` | Paylaşım görsellerini üretir (Playwright ister) |
| `npm run check:links` | Kaynak gösterilen dış bağlantıları dener |
| `npm run indexnow` | Yayından sonra Bing’e adresleri bildirir |

## Nerede ne var

- `src/data/routes.ts`: rotaların elle yazılan bilgisi (su, ulaşım, uyarı, kaynak)
- `src/data/geo/`, `public/topo/`, `public/gpx/`: `npm run routes` çıktısı, elle değiştirmeyin
- `content/rehber/*.md`: yazılar. `{{km:rota}}`, `{{sure:rota}}`, `{{rotalar:a,b}}` gibi kısa kodlar sayıları veriden alır
- `content/en/*.md`: İngilizce rehberler. `tr:` alanı aynı konudaki Türkçe yazıyı gösterir, dil eşlemesi buradan kurulur
- `src/lib/findings.ts`: `/bulgular/` sayfaları. Sayılar rota verisinden derlemede hesaplanır
- `src/data/site.ts`: iletişim bilgileri ve deney anahtarları
- `src/data/photos.ts`: fotoğraflar, sahipleri, lisansları

## Sık işler

**Bir rotayı yürüdünüz.** `src/data/routes.ts` içinde rotaya `verified: { date: '2027-03-14', by: 'Ad Soyad' }` ekleyin. Sayfada “haritadan ölçüldü” ibaresi doğrulama tarihine döner. Yürünmemiş rotaya eklemeyin.

**Fotoğraf kaldırma isteği geldi.** `src/data/photos.ts` içinden satırı ve eşleşmesini, `public/foto/` içinden iki dosyayı silin.

**Orman yasağı kararı değişti.** `src/lib/walk.ts` içindeki `forestBan` ve `content/rehber/orman-giris-yasagi-antalya.md`.

**Bir sayfanın içeriği değişti.** `src/lib/dates.ts` içine o sayfanın tarihini yazın; yazılarda `updated` alanını değiştirin. Site haritası ve sayfadaki tarih buradan gelir. Yalnız kod ya da görünüm değiştiyse dokunmayın.

**Deneyi kapatmak.** `src/data/site.ts` içindeki `experiments` anahtarını `false` yapın. O kümenin sayfaları noindex olur ve `sitemap-deney.xml` dosyasından çıkar. Asıl sayfalar etkilenmez.

## Deneyler

| Küme | Sayfa | Risk |
| --- | --- | --- |
| Rota ve ay (`/rotalar/x/ocak/`) | 228 | 29 Aralık 2026’da dizine kapatıldı. Google bunu “ölçeklenmiş içerik” sayabilir; sayfalar ziyaretçiye açık |
| Karşılaştırma (`/karsilastir/`) | çiftler | Orta |
| İngilizce (`/en/`) | 27 | Düşük |

Search Console’da `sitemap-deney.xml` ayrı izlenir. Mart 2027 sonunda karşılaştırma ve ay kümelerine verilerle yeniden bakın.

## Yayın

`main` dalına gelen her değişiklik Cloudflare Workers Builds ile yayına çıkar. `ankurt.com` alan adı `wrangler.json` içinden `ankurt-agriculture` Worker’ına bağlıdır.

- **Siteyi geçici kapatmak:** önce `wrangler.json` içindeki `routes` satırını kaldırıp yayınlayın, sonra Cloudflare panelinden `ankurt.com` alan adını `ankurt-bakim` Worker’ına bağlayın. Satır durursa bir sonraki yayın siteyi yeniden açar.
- **Yazı ekledikten sonra:** `npm run indexnow` Bing ve diğer IndexNow motorlarına haber verir. Google için Search Console kullanılır.
- **Yapay zekâ botları:** `robots.txt` izin verir, ama Cloudflare’deki bot engeli önce çalışır; panelde kapalı olmalıdır.

Harita verisi © OpenStreetMap katkıcıları, ODbL. Hava verisi NASA POWER.
