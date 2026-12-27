# Ankurt

Antalya çevresindeki yürüyüş rotalarının rehberi: 19 rota, 51 yazı, açık veri. Next.js ile statik üretilir (`out/`), Cloudflare Workers üzerinde yayınlanır.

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
- `src/data/site.ts`: iletişim bilgileri ve deney anahtarları
- `src/data/photos.ts`: fotoğraflar, sahipleri, lisansları

## Sık işler

**Bir rotayı yürüdünüz.** `src/data/routes.ts` içinde rotaya `verified: { date: '2027-03-14', by: 'Ad Soyad' }` ekleyin. Sayfada “haritadan ölçüldü” ibaresi doğrulama tarihine döner. Yürünmemiş rotaya eklemeyin.

**Fotoğraf kaldırma isteği geldi.** `src/data/photos.ts` içinden satırı ve eşleşmesini, `public/foto/` içinden iki dosyayı silin.

**Orman yasağı kararı değişti.** `src/lib/walk.ts` içindeki `forestBan` ve `content/rehber/orman-giris-yasagi-antalya.md`.

**Deneyi kapatmak.** `src/data/site.ts` içindeki `experiments` anahtarını `false` yapın. O kümenin sayfaları noindex olur ve `sitemap-deney.xml` dosyasından çıkar. Asıl sayfalar etkilenmez.

## Deneyler

| Küme | Sayfa | Risk |
| --- | --- | --- |
| Rota ve ay (`/rotalar/x/ocak/`) | 228 | En riskli küme: Google bunu “ölçeklenmiş içerik” sayabilir |
| Karşılaştırma (`/karsilastir/`) | çiftler | Orta |
| İngilizce (`/en/`) | 20 | Düşük |

Search Console’da `sitemap-deney.xml` ayrı izlenir. 8-12 hafta sonra sayfaların çoğu “tarandı, dizine eklenmedi” durumundaysa rota-ay kümesini kapatın.

## Yayına alma

1. Cloudflare tarafındaki “Yayın geçici olarak durduruldu” 503 yanıtını kaldırın (depo dışında ayarlı).
2. Cloudflare’de yapay zekâ botlarını engelleyen ayar açıksa kapatın; `robots.txt` onlara izin verir ama güvenlik duvarı önce çalışır.
3. Yayın dalına birleştirin, `https://ankurt.com/rotalar/` ve `https://ankurt.com/sitemap.xml` adreslerini kontrol edin.
4. Search Console ve Bing Webmaster Tools’a `sitemap.xml` gönderin.
5. `npm run indexnow` çalıştırın.

Harita verisi © OpenStreetMap katkıcıları, ODbL. Hava verisi NASA POWER.
