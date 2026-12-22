const map = L.map("map", { zoomControl: false }).setView([48.85, 2.35], 8);
L.control.zoom({ position: "bottomleft" }).addTo(map);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '© OpenStreetMap · <a href="https://adsb.fi">adsb.fi</a> · <a href="https://adsb.lol">adsb.lol</a> · adsbdb',
}).addTo(map);
const PLANE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5c1 0 1.6 1.3 1.6 3V9l8.4 5v2.3l-8.4-2.6v5l2.4 1.8V22L12 21l-4 1v-1.5l2.4-1.8v-5L2 16.300V14l8.4-5V4.500c0-1.7.6-3 1.6-3z"/></svg>';
