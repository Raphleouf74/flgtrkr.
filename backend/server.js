import express from 'express';
import { MongoClient } from 'mongodb';
const app = express();
const cache = new Map();
let queue = Promise.resolve(); // adsb.fi allows 1 request per second

// Set ALLOWED_ORIGIN on Render to allow an additional origin.
const allowed = (process.env.ALLOWED_ORIGIN || '').replace(/\/$/, '');
const trustedOrigins = new Set(['https://flgtrkr.netlify.app', allowed]);
app.use((req, res, next) => {
  const origin = req.get('Origin');
  const local = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin || '');
  res.vary('Origin');
  if (origin && (local || trustedOrigins.has(origin))) res.set({
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, PUT',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

async function cached(url, ttl, throttle = false) {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < ttl) return hit.data;
  if (throttle) {
    const turn = queue;
    queue = turn.then(() => new Promise(r => setTimeout(r, 1100)));
    await turn;
  }
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok && res.status !== 404) throw new Error(`${new URL(url).host} answered ${res.status}`);
  const data = res.status === 404 ? {} : await res.json();
  if (cache.size > 2000) cache.clear();
  cache.set(url, { at: Date.now(), data });
  return data;
}
const send = (res, p) => p.then(d => res.json(d)).catch(e => (console.error(e.message), res.status(502)).json({ error: 'Data source unavailable' }));

const RADIUS_NM = 189; // 350 km (these APIs use nautical miles)
app.get('/api/planes', (req, res) => {
  const lat = Number(req.query.lat), lon = Number(req.query.lon);
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return res.status(400).json({ error: 'Bad position' });
  const la = lat.toFixed(1), lo = lon.toFixed(1);
  send(res, cached(`https://opendata.adsb.fi/api/v3/lat/${la}/lon/${lo}/dist/${RADIUS_NM}`, 4000, true)
    .catch(e => {
      console.error(e.message, '- trying adsb.lol');
      return cached(`https://api.adsb.lol/v2/point/${la}/${lo}/${RADIUS_NM}`, 4000, true);
    }));
});
app.get('/api/info/:hex/:callsign', (req, res) => {
  const { hex, callsign } = req.params;
  if (!/^[0-9a-f]{6}$/i.test(hex) || !/^[a-z0-9-]{1,8}$/i.test(callsign)) return res.status(400).json({});
  const get = path => cached(`https://api.adsbdb.com/v0/${path}`, 36e5).catch(() => ({}));
  send(res, Promise.all([get(`aircraft/${hex}`), get(`callsign/${callsign}`)]).then(([a, c]) =>
    ({ aircraft: a.response?.aircraft, route: c.response?.flightroute })));
});
// Card collections (set MONGODB_URI on Render)
const db = process.env.MONGODB_URI ? new MongoClient(process.env.MONGODB_URI) : null;
app.put('/api/collection/:code', express.json({ limit: '1mb' }), async (req, res) => {
  const { code } = req.params, incoming = req.body?.cards;
  if (!/^[0-9a-f-]{36}$/i.test(code) || typeof incoming !== 'object' || !incoming) return res.status(400).json({});
  if (!db) return res.status(503).json({ error: 'No database configured' });
  try {
    const table = db.db('flgtrkr').collection('collections');
    const cards = (await table.findOne({ _id: code }))?.cards || {};
    for (const [hex, c] of Object.entries(incoming))
      if (/^[0-9a-f]{6}$/i.test(hex) && c && (!cards[hex] || c.count > cards[hex].count)) cards[hex] = c;
    await table.updateOne({ _id: code }, { $set: { cards } }, { upsert: true });
    res.json({ cards });
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: 'Database unavailable' });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('flgtrkr. running'));
