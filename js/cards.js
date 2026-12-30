const LEGENDARY = ["A388","A124","A3ST","A337","B741","B742","B743","B744","B748","B74S","BLCF","B52","C5M"];
const EPIC = ["A342","A343","A345","A346","MD11","DC10","C17","A400","B703","IL76","IL96"];
const RARE = ["A332","A333","A338","A339","A359","A35K","B762","B763","B764","B772","B773","B77L","B77W","B788","B789","B78X"];
function rarity(p, reg) {
  if (UNIQUE[reg]) return "unique";
  if (LEGENDARY.includes(p.t)) return "legendary";
  if (EPIC.includes(p.t) || p.dbFlags & 1) return "epic"; // flag 1 = military
  return RARE.includes(p.t) || p.category === "A7" ? "rare" : "common";
}

// Claim button floating above the selected plane
const claimButton = document.createElement("button");
claimButton.className = "claim";
const popup = L.popup({ closeButton: false, autoClose: false, closeOnClick: false, autoPan: false, offset: [0, -16] })
  .setContent(claimButton);
const today = () => new Date().toLocaleDateString("en-CA");

function syncClaim() {
  const m = markers.get(selected);
  if (!m) return popup.remove();
  const c = cards[selected], done = c?.last === today();
  claimButton.disabled = done;
  claimButton.textContent = done ? `✓ Claimed today ×${c.count}` : c ? `Claim again (you have ×${c.count || 1})` : "Claim plane card";
  popup.setLatLng(m.getLatLng());
  if (!popup.isOpen()) popup.openOn(map);
}
const drawPanel = render;
render = (fresh) => { drawPanel(fresh); syncClaim(); };

claimButton.onclick = () => {
  const p = markers.get(selected)?.data;
  if (!p) return;
  const old = cards[p.hex], a = info.aircraft, r = info.route, reg = p.r || a?.registration || p.hex;
  const c = cards[p.hex] = old ? { ...old, count: (old.count || 1) + 1, last: today() } : {
    hex: p.hex, reg, rank: rarity(p, reg), type: p.t || "–", count: 1, last: today(),
    model: a ? `${a.manufacturer} ${a.type}` : p.desc || p.t || "Unknown aircraft",
    airline: r?.airline?.name || a?.registered_owner || "–",
    photo: a?.url_photo_thumbnail || "", flight: p.flight?.trim() || "–",
    route: r?.origin && r?.destination ? `${r.origin.iata_code} → ${r.destination.iata_code}` : "–",
    alt: p.alt_baro === "ground" ? "Ground" : num(p.alt_baro, (v) => `${v} ft`),
    speed: num(p.gs, (v) => `${Math.round(v)} kt`),
    date: new Date().toLocaleDateString(),
  };
  sync();
  render();
  celebrate(c, old ? `Duplicate ×${c.count}` : "New card!");
};

// The new card bursts out, then flies into the collection link
const link = document.createElement("a");
link.href = "collection.html";
link.textContent = "Hangar";
document.querySelector("header nav").prepend(link);

function celebrate(c, message) {
  const fx = document.createElement("div");
  fx.className = "fx";
  fx.innerHTML = `<div class="fly">${cardHTML(c)}<strong>${message}</strong></div>`;
  document.body.append(fx);
  const to = link.getBoundingClientRect(), card = fx.firstChild;
  card.animate([
    { transform: "scale(.1) rotateY(-540deg)", opacity: 0 },
    { transform: "scale(1.08) rotateY(0)", opacity: 1, offset: 0.35 },
    { transform: "scale(1)", opacity: 1, offset: 0.75 },
    { transform: `translate(${to.x + to.width / 2 - innerWidth / 2}px, ${to.y - innerHeight / 2}px) scale(.05) rotate(25deg)`, opacity: 0.3 },
  ], { duration: 2600, easing: "cubic-bezier(.3,.8,.3,1)" }).onfinish = () => fx.remove();
}
render();
sync();
