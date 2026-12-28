// Elevation (Terrarium tiles on AWS Open Data) and contour maps.
import sharp from 'sharp';
import { contours } from 'd3-contour';
import { cached } from './osm.mjs';

const tiles = new Map();
const world = (lat, lon, z) => {
  const n = 256 * 2 ** z, s = Math.sin((lat * Math.PI) / 180);
  return [((lon + 180) / 360) * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n];
};
const inverse = (x, y, z) => {
  const n = 256 * 2 ** z;
  return [(Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI, (x / n) * 360 - 180];
};
function tile(z, x, y) {
  const key = `${z}/${x}/${y}`;
  if (!tiles.has(key)) {
    tiles.set(key, (async () => {
      const png = await cached(`dem/${z}-${x}-${y}.png`, `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${key}.png`, true);
      const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const out = new Float32Array(256 * 256);
      for (let i = 0; i < out.length; i++) out[i] = data[i * info.channels] * 256 + data[i * info.channels + 1] + data[i * info.channels + 2] / 256 - 32768;
      return out;
    })());
  }
  return tiles.get(key);
}
async function pixel(z, x, y) {
  const t = await tile(z, Math.floor(x / 256), Math.floor(y / 256));
  return t[(((y % 256) + 256) % 256) * 256 + (((x % 256) + 256) % 256)];
}
export async function elevation(lat, lon, z = 13) {
  const [wx, wy] = world(lat, lon, z);
  const x = Math.floor(wx - 0.5), y = Math.floor(wy - 0.5), fx = wx - 0.5 - x, fy = wy - 0.5 - y;
  const [a, b, c, d] = await Promise.all([pixel(z, x, y), pixel(z, x + 1, y), pixel(z, x, y + 1), pixel(z, x + 1, y + 1)]);
  return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy;
}

function smooth(grid, w, h) {
  const out = new Float64Array(grid.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy;
      if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const k = (dx ? 1 : 2) * (dy ? 1 : 2); s += grid[Y * w + X] * k; n += k;
    }
    out[y * w + x] = s / n;
  }
  return out;
}
const ringPath = (ring, k) => {
  const pts = [];
  let last = null;
  for (const [x, y] of ring) {
    const p = [Math.round(x * k), Math.round(y * k)];
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 4) { pts.push(p); last = p; }
  }
  return pts.length < 7 ? '' : `M${pts.map((p) => p.join(' ')).join('L')}Z`;
};

/** Topographic background for a bounding box. Returns the SVG and a lat/lon -> viewBox projector. */
const STEPS = [10, 20, 25, 50, 100, 200, 250];
export async function topo({ box, width = 1200, cells = 200, z, lines: wanted = 15, tint }) {
  const [x0, y0] = world(box[2], box[1], z), [x1, y1] = world(box[0], box[3], z);
  const w = cells, h = Math.round((cells * (y1 - y0)) / (x1 - x0)), k = width / w, height = Math.round(h * k);
  let grid = new Float64Array(w * h);
  const jobs = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [la, lo] = inverse(x0 + ((x + 0.5) / w) * (x1 - x0), y0 + ((y + 0.5) / h) * (y1 - y0), z);
    jobs.push(elevation(la, lo, z).then((v) => { grid[y * w + x] = v; }));
  }
  await Promise.all(jobs);
  grid = smooth(grid, w, h);
  let top = -Infinity, low = Infinity;
  for (const v of grid) { if (v > top) top = v; if (v < low) low = v; }
  const interval = STEPS.find((v) => (top - Math.max(0, low)) / v <= wanted) ?? 250;
  const make = contours().size([w, h]).smooth(true);
  const path = (level) => make.contour(grid, level).coordinates.flatMap((poly) => poly.map((r) => ringPath(r, k))).join('');
  const land = path(0.6);
  const lines = [], major = [];
  for (let v = interval, i = 1; v < top; v += interval, i++) (i % 5 ? lines : major).push(path(v));
  const tints = tint.filter((t) => t.at < top).map((t) => `<path d="${path(t.at)}" fill="${t.fill}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><path fill="#c3dde6" d="M0 0h${width}v${height}H0z"/><path d="${land}" fill="#e9eee6" stroke="#4d8ba0" stroke-width="1.5" fill-rule="evenodd"/><g fill-rule="evenodd">${tints}</g><g fill="none" stroke="#5c7d6b" stroke-opacity=".42" stroke-width=".8"><path d="${lines.join('')}"/><path d="${major.join('')}" stroke-opacity=".75" stroke-width="1.3"/></g></svg>`;
  const project = (lat, lon) => { const [x, y] = world(lat, lon, z); return [((x - x0) / (x1 - x0)) * width, ((y - y0) / (y1 - y0)) * height]; };
  return { svg, width, height, interval, project };
}
