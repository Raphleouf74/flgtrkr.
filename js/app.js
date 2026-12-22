const markers = new Map();
  let selected,
    info = {};
  try {
    $("mode").value = localStorage.getItem("mode") || "easy";
  } catch {}

  async function select(hex) {
    selected = hex;
    info = {};
    render();
    const cs = markers.get(hex).data.flight?.trim() || "NONE";
    try {
      const d = await (await fetch(`${API}/api/info/${hex}/${cs}`)).json();
      if (selected === hex) {
        info = d;
        render();
      }
    } catch {}
  }

  async function refresh() {
    try {
      const { lat, lng } = map.getCenter().wrap();
      const res = await fetch(`${API}/api/planes?lat=${lat}&lon=${lng}`);
      if (res.status === 404)
        throw new Error(
          "The API isn’t available. Start the app with `npm start` and open http://localhost:3000 instead of VS Code Live Preview.",
        );
      if (!res.ok) throw new Error("The plane service is temporarily unavailable.");
      const seen = new Set();
      for (const p of (await res.json()).ac || []) {
        if (p.lat == null || p.hex.startsWith("~")) continue;
        seen.add(p.hex);
        let m = markers.get(p.hex);
        if (!m) {
          m = L.marker([p.lat, p.lon], { title: p.flight || p.hex })
            .addTo(map)
            .on("click", () => select(p.hex));
          markers.set(p.hex, m);
        }
        m.data = p;
        m.setLatLng([p.lat, p.lon]).setIcon(
          L.divIcon({
            className: "plane",
            iconSize: [24, 24],
            html: `<div style="transform:rotate(${(Number(p.track) || 0) - 90}deg)">✈︎</div>`,
          }),
        );
      }
      for (const [hex, m] of markers)
        if (!seen.has(hex) && hex !== selected) {
          m.remove();
          markers.delete(hex);
        }
      render();
    } catch (error) {
      if (!selected)
        $("panel").textContent =
          error instanceof Error
            ? `${error.message} Retrying in 10 seconds.`
            : "Can’t load planes right now. Retrying in 10 seconds.";
    } finally {
      clearTimeout(refresh.t);
      refresh.t = setTimeout(refresh, 10000);
    }
  }
  $("mode").onchange = () => {
    try {
      localStorage.setItem("mode", $("mode").value);
    } catch {}
    render();
  };
  map.on("moveend", refresh);
  refresh();
