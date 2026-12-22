function render() {
    const p = markers.get(selected)?.data;
    if (!p) return;
    const geek = $("mode").value === "geek",
      a = info.aircraft,
      r = info.route;
    const rows = [
      ["Aircraft", a ? `${a.manufacturer} ${a.type}` : p.desc || p.t],
      ["Airline or owner", r?.airline?.name || a?.registered_owner],
      [
        "Altitude",
        p.alt_baro === "ground"
          ? "On the ground"
          : num(p.alt_baro, (v) =>
              geek ? `${v} ft` : `${Math.round(v * 0.3048)} m`,
            ),
      ],
      [
        "Speed",
        num(p.gs, (v) =>
          geek ? `${Math.round(v)} kt GS` : `${Math.round(v * 1.852)} km/h`,
        ),
      ],
    ];
    if (geek)
      rows.push(
        ["Registration", p.r],
        ["ICAO type", p.t],
        ["Hex code", p.hex],
        ["Squawk", p.squawk],
        ["Track", num(p.track, (v) => Math.round(v) + "°")],
        ["Vertical rate", num(p.baro_rate, (v) => v + " ft/min")],
        ["IAS / TAS", `${p.ias ?? "–"} / ${p.tas ?? "–"} kt`],
        ["Mach", p.mach],
        ["Selected altitude", num(p.nav_altitude_mcp, (v) => v + " ft")],
        ["QNH", num(p.nav_qnh, (v) => v + " hPa")],
        ["Wind", num(p.wd, (v) => `${v}° / ${p.ws} kt`)],
        ["Outside air", num(p.oat, (v) => v + " °C")],
      );
    const city = (x) => (x ? `${x.municipality} (${x.iata_code})` : "–");
    $("panel").innerHTML =
      `<h2>${esc(p.flight?.trim() || p.r || p.hex)}</h2>
${r ? `<p>${esc(city(r.origin))} to ${esc(city(r.destination))}<br><small>Usual route for this callsign, may differ today.</small></p>` : ""}
${a?.url_photo_thumbnail ? `<img src="${esc(a.url_photo_thumbnail)}" alt="Photo of this aircraft">` : ""}
<dl>${rows.map(row).join("")}</dl><p class="learn">${lesson(p, geek)}</p>`;
  }
