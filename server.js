import express from 'express';
const app = express();
const cache = new Map();
let queue = Promise.resolve(); // airplanes.live allows 1 request per second

app.use((req, res, next) => {
  const origin = req.get('Origin');
  if (!origin || !/^http:\/\/127\.0\.0\.1:5\d{3}$/.test(origin)) return next();

  res.vary('Origin');
  res.set({
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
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
  if (!res.ok && res.status !== 404) throw new Error(res.status);
  const data = res.status === 404 ? {} : await res.json();
  if (cache.size > 2000) cache.clear();
  cache.set(url, { at: Date.now(), data });
  return data;
}
const send = (res, p) => p.then(d => res.json(d)).catch(() => res.status(502).json({ error: 'Data source unavailable' }));

app.use(express.static('public'));
app.get('/api/planes', (req, res) => {
  const lat = Number(req.query.lat), lon = Number(req.query.lon);
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return res.status(400).json({ error: 'Bad position' });
  send(res, cached(`https://api.airplanes.live/v2/point/${lat.toFixed(1)}/${lon.toFixed(1)}/100`, 8000, true));
});
app.get('/api/info/:hex/:callsign', (req, res) => {
  const { hex, callsign } = req.params;
  if (!/^[0-9a-f]{6}$/i.test(hex) || !/^[a-z0-9-]{1,8}$/i.test(callsign)) return res.status(400).json({});
  const get = path => cached(`https://api.adsbdb.com/v0/${path}`, 36e5).catch(() => ({}));
  send(res, Promise.all([get(`aircraft/${hex}`), get(`callsign/${callsign}`)]).then(([a, c]) =>
    ({ aircraft: a.response?.aircraft, route: c.response?.flightroute })));
});
app.listen(process.env.PORT || 3000, () => console.log('fltrkr. running'));
