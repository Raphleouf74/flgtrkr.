function routeCard(p, r) {
  if (!r?.origin || !r?.destination) return "";
  const at = (x) => [x.latitude, x.longitude];
  const done = map.distance(at(r.origin), [p.lat, p.lon]);
  const left = map.distance([p.lat, p.lon], at(r.destination));
  const pct = Math.round((done / (done + left)) * 100) || 0;
  const end = (x) => `<div><b>${esc(x.iata_code)}</b>${esc(x.municipality)}</div>`;
  return `<section class="route"><div class="ends">${end(r.origin)}${end(r.destination)}</div>
    <div class="track"><i style="width:${pct}%"></i><span>${PLANE.replace("<svg", `<svg style="left:${pct}%"`)}</span></div>
    <small>Usual route for this callsign, may differ today. Progress is approximate.</small></section>`;
}

function render(fresh = false) {
  const panel = $("panel");
  const p = markers.get(selected)?.data;
  panel.classList.toggle("open", !!p);
  if (!p) return;
  const geek = mode === "geek", a = info.aircraft, r = info.route;
  const rows = [
    ["Aircraft", a ? `${a.manufacturer} ${a.type}` : p.desc || p.t],
    ["Airline or owner", r?.airline?.name || a?.registered_owner],
    ["Altitude", p.alt_baro === "ground" ? "On the ground" : num(p.alt_baro, (v) => geek ? `${v} ft` : `${Math.round(v * 0.3048)} m`)],
    ["Speed", num(p.gs, (v) => geek ? `${Math.round(v)} kt GS` : `${Math.round(v * 1.852)} km/h`)],
  ];
  if (geek)
    rows.push(
      ["Registration", p.r], ["ICAO type", p.t], ["Hex code", p.hex], ["Squawk", p.squawk],
      ["Track", num(p.track, (v) => Math.round(v) + "°")],
      ["Vertical rate", num(p.baro_rate, (v) => v + " ft/min")],
      ["IAS / TAS", `${p.ias ?? "–"} / ${p.tas ?? "–"} kt`],
      ["Mach", p.mach],
      ["Selected altitude", num(p.nav_altitude_mcp, (v) => v + " ft")],
      ["QNH", num(p.nav_qnh, (v) => v + " hPa")],
      ["Wind", num(p.wd, (v) => `${v}° / ${p.ws} kt`)],
      ["Outside air", num(p.oat, (v) => v + " °C")],
    );
  const scroll = panel.scrollTop;
  panel.innerHTML = `<div class="${fresh ? "fresh" : ""}">
    <div><button class="close" aria-label="Close flight details">✕</button><h2>${esc(p.flight?.trim() || p.r || p.hex)}</h2></div>
    ${routeCard(p, r)}
    ${a?.url_photo_thumbnail ? `<img src="${esc(a.url_photo_thumbnail)}" alt="Photo of this aircraft">` : ""}
    <dl>${rows.map(row).join("")}</dl><p class="learn">${lesson(p, geek)}</p></div>`;
  panel.scrollTop = fresh ? 0 : scroll;
}
