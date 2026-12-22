const markers = new Map();
let selected, info = {}, mode = "easy", glideTimer;
try { mode = localStorage.getItem("mode") || "easy"; } catch {}

function highlight() {
  for (const [hex, m] of markers) m.getElement()?.classList.toggle("active", hex === selected);
}

async function select(hex) {
  selected = hex;
  info = {};
  highlight();
  render(true);
  const cs = markers.get(hex).data.flight?.trim() || "NONE";
  try {
    const d = await (await fetch(`${API}/api/info/${hex}/${cs}`)).json();
    if (selected === hex) { info = d; render(true); }
  } catch {}
}

async function refresh() {
  clearTimeout(refresh.t);
  try {
    const { lat, lng } = map.getCenter().wrap();
    const res = await fetch(`${API}/api/planes?lat=${lat}&lon=${lng}`);
    if (!res.ok) throw new Error(res.status);
    const seen = new Set();
    const box = map.getContainer();
    box.classList.add("gliding");
    for (const p of (await res.json()).ac || []) {
      if (p.lat == null || p.hex.startsWith("~")) continue;
      seen.add(p.hex);
      let m = markers.get(p.hex);
      if (!m) {
        const icon = L.divIcon({ className: "plane", iconSize: [30, 30], html: PLANE });
        m = L.marker([p.lat, p.lon], { icon, title: p.flight || p.hex })
          .addTo(map)
          .on("click", () => select(p.hex));
        markers.set(p.hex, m);
      }
      m.data = p;
      m.setLatLng([p.lat, p.lon]);
      const svg = m.getElement()?.querySelector("svg");
      if (svg) svg.style.rotate = `${Number(p.track) || 0}deg`;
    }
    for (const [hex, m] of markers)
      if (!seen.has(hex) && hex !== selected) { m.remove(); markers.delete(hex); }
    clearTimeout(glideTimer);
    glideTimer = setTimeout(() => box.classList.remove("gliding"), 1600);
    $("status").textContent = `${seen.size} planes nearby.`;
    render();
  } catch {
    $("status").textContent = "connection lost, retrying…";
  } finally {
    clearTimeout(refresh.t);
    refresh.t = setTimeout(refresh, 1500);
  }
}

function setMode(value) {
  mode = value;
  try { localStorage.setItem("mode", value); } catch {}
  for (const b of $("mode").children) b.setAttribute("aria-pressed", b.dataset.mode === mode);
  render(true);
}
$("mode").onclick = (e) => e.target.dataset.mode && setMode(e.target.dataset.mode);
$("panel").onclick = (e) => {
  if (!e.target.closest(".close")) return;
  selected = null;
  highlight();
  render();
};
map.on("zoomstart", () => map.getContainer().classList.remove("gliding"));
map.on("moveend", refresh);
setMode(mode);
refresh();
