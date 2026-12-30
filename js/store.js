const RANKS = { common: "Common", rare: "Rare", epic: "Epic", legendary: "Legendary", unique: "One of a kind" };
const UNIQUE = {
  N351SL: "Stratolaunch Roc, a twin-fuselage giant built to launch vehicles from the air.",
  N140SC: "Stargazer, a modified L-1011 that launches rockets from under its belly.",
  N941NA: "NASA’s Super Guppy, built to carry oversized spacecraft parts.",
};
const ART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5c1 0 1.6 1.3 1.6 3V9l8.4 5v2.3l-8.4-2.6v5l2.4 1.8V22L12 21l-4 1v-1.5l2.4-1.8v-5L2 16.3V14l8.4-5V4.5c0-1.7.6-3 1.6-3z"/></svg>';
let cards = {}, code = "", syncState = "Saved on this device.";
try {
  cards = JSON.parse(localStorage.getItem("cards")) || {};
  code = localStorage.getItem("collector") || crypto.randomUUID();
  localStorage.setItem("collector", code);
} catch {}
const owned = (hex) => !!cards[hex];
const keep = () => { try { localStorage.setItem("cards", JSON.stringify(cards)); } catch {} };

async function sync() {
  keep();
  if (!code) return;
  try {
    const res = await fetch(`${API}/api/collection/${code}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cards }),
    });
    if (!res.ok) throw new Error(res.status);
    for (const [hex, c] of Object.entries((await res.json()).cards))
      if (!cards[hex] || c.count > cards[hex].count) cards[hex] = c;
    keep();
    syncState = "Saved online.";
  } catch { syncState = "Online save unavailable, kept on this device."; }
}

function cardHTML(c, i = 0) {
  const rank = RANKS[c.rank] ? c.rank : "common";
  return `<button class="card ${rank}" data-hex="${esc(c.hex)}" style="--i:${Math.min(i, 20)}"><span class="inner">
    <span class="face"><em>${RANKS[rank]}${c.count > 1 ? ` ×${+c.count}` : ""}</em>
      <span class="art">${c.photo ? `<img src="${esc(c.photo)}" alt="" loading="lazy">` : ART}</span>
      <b>${esc(c.model)}</b><span>${esc(c.airline)}</span><small>${esc(c.reg)}</small></span>
    <span class="face back">${ART}<b>${esc(c.type)}</b><small>Claimed ${esc(c.date)}</small></span></span></button>`;
}
