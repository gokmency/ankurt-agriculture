// Yayından sonra Bing ve diğer IndexNow motorlarına adresleri bildirir: npm run indexnow
// Önce canlı sitedeki anahtar dosyasını doğrular, yanlış ortamda istek göndermez.
const SITE = 'https://ankurt.com';
const KEY = 'c41b7f0e92d84a6fb35e7d1a08c96f24';
const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.text(); };
if ((await get(`${SITE}/${KEY}.txt`)).trim() !== KEY) throw new Error('Anahtar dosyası canlıda yok, önce yayına alın.');
const locs = (x) => [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const urlList = (await Promise.all(locs(await get(`${SITE}/sitemap.xml`)).map(get))).flatMap(locs);
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'ankurt.com', key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }) });
console.log(res.status, `${urlList.length} adres`, (await res.text()).slice(0, 300));
if (!res.ok) process.exit(1);
