import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { photoFor } from '../src/data/photos';
import { articles } from '../src/lib/articles';
import { routeAnswer, routeFaq } from '../src/lib/copy';
import { dayPlan } from '../src/lib/months';
import { overview, regions, routes, routesIn } from '../src/lib/routes';
import { pairs, pairSlug } from '../src/lib/tables';
import { coreUrls, articleUrls, experimentUrls } from '../src/lib/urls';
import { ask } from '../src/lib/text';
import { levelOf, sunTimes, walkMinutes, waterLitres } from '../src/lib/walk';

test('DIN 33466 süresi bilinen örneklerle tutar', () => {
  assert.equal(walkMinutes(4, 0, 0), 60);
  // 8 km = 2 sa, 600 m çıkış = 2 sa: 2 + 1 = 3 sa
  assert.equal(walkMinutes(8, 600, 0), 180);
});

test('zorluk ve su, girdiler arttıkça azalmaz', () => {
  assert.equal(levelOf(5, 100), 'Kolay');
  assert.equal(levelOf(20, 1500), 'Çok zor');
  assert.ok(waterLitres(240, 40) > waterLitres(240, 15));
});

test('Antalya’da gün batımı küresel astronomi hesabıyla tutar', () => {
  // Eğim ±23,44°, zaman denklemi ∓1,8 dk ile elle hesap: 20:20 ve 17:44 (UTC+3)
  assert.ok(Math.abs(sunTimes(new Date(2027, 5, 21), 36.9, 30.7).set - (20 * 60 + 20)) <= 4);
  assert.ok(Math.abs(sunTimes(new Date(2027, 11, 21), 36.9, 30.7).set - (17 * 60 + 44)) <= 4);
});

test('her rotanın verisi, haritası, GPX ve paylaşım görseli var', () => {
  for (const r of routes) {
    for (const f of [`public/topo/${r.slug}.svg`, `public/gpx/${r.slug}.gpx`, `public/og/${r.slug}.jpg`]) assert.ok(fs.existsSync(f), f);
    assert.equal(r.climate.length, 12, r.slug);
    assert.ok(Math.abs(r.ground.path + r.ground.track + r.ground.road - 100) <= 2, r.slug);
    assert.ok(Math.abs(r.min + r.up - r.down - r.min - (r.profile.at(-1)![1] - r.profile[0][1])) < 60, `${r.slug}: çıkış ve iniş profille tutmuyor`);
    assert.ok(overview.routes[r.slug], r.slug);
    assert.ok(r.bestMonths.length > 0, r.slug);
    assert.ok(routeAnswer(r).length < 420, r.slug);
    assert.ok(routeFaq(r).every((f) => f.a.length > 40), r.slug);
  }
  const listed = regions.flatMap((g) => routesIn(g.slug));
  assert.equal(listed.length, routes.length);
});

test('çıkış saati planı gün ışığını aşmaz', () => {
  for (const r of routes) for (let m = 0; m < 12; m++) {
    const p = dayPlan(r, m);
    if (p.fits) assert.ok(p.latest + r.minutes + 60 <= p.set - 55, `${r.slug} ${m}`);
  }
});

test('fotoğraf dosyaları yerinde', () => {
  for (const r of routes) {
    const p = photoFor(r.slug);
    if (p) for (const w of [640, 1200]) assert.ok(fs.existsSync(`public/foto/${p.file}-${w}.webp`), p.file);
  }
});

test('yazılar benzersiz, kaynaklı ve uzun tire içermez', () => {
  assert.ok(articles.length >= 50);
  assert.equal(new Set(articles.map((a) => a.title)).size, articles.length);
  assert.equal(new Set(articles.map((a) => a.description)).size, articles.length);
  for (const a of articles) {
    assert.ok(a.sources.length >= 2, a.slug);
    assert.ok(!a.markdown.includes('—'), a.slug);
    assert.ok(!a.markdown.includes('{{'), a.slug);
  }
});

test('adresler tekrarsız, karşılaştırma çiftleri tek yönlü', () => {
  const all = [...coreUrls(), ...articleUrls(), ...experimentUrls()].map((u) => u.path);
  assert.equal(new Set(all).size, all.length);
  assert.ok(pairs().every((p) => p[0].slug < p[1].slug && pairSlug(p).includes('-vs-')));
});

test('soru eki ünlü uyumuna uyar', () => {
  assert.deepEqual(['Kabak Koyu', 'Faralya', 'Tahtalı Dağı zirvesi', 'Göynük'].map(ask), ['Kabak Koyu mu', 'Faralya mı', 'Tahtalı Dağı zirvesi mi', 'Göynük mü']);
});
