const fields = ["search", "group", "rarity", "layout", "units", "size"];
let picked;

for (const [key, value] of Object.entries(RANKS)) {
  $("rarity").add(new Option(value, key));
}

try {
  const saved = JSON.parse(localStorage.getItem("view")) || {};
  for (const field of fields) {
    if (saved[field] && field !== "search") $(field).value = saved[field];
  }
  $("motion").checked = saved.motion !== false;
} catch {
  // The defaults remain usable when storage is unavailable or malformed.
}

function groupBy(list, key) {
  const groups = new Map();
  for (const card of list) {
    const groupName = key === "rank" ? RANKS[card.rank] : card[key];
    groups.set(groupName, [...(groups.get(groupName) || []), card]);
  }
  return [...groups].sort(([a], [b]) => String(a).localeCompare(String(b)));
}

function draw() {
  const query = $("search").value.trim().toLowerCase();
  const group = $("group").value;
  const all = Object.values(cards);
  const shown = all.filter((card) =>
    ($("rarity").value === "all" || card.rank === $("rarity").value) &&
    `${card.model} ${card.airline} ${card.reg} ${card.type}`.toLowerCase().includes(query)
  );
  const unique = (key) => new Set(all.map((card) => card[key])).size;

  $("stats").textContent = `${all.length} cards collected  ·  ${unique("type")} aircraft types  ·  ${unique("airline")} operators`;
  document.body.style.setProperty("--size", `${$("size").value}px`);
  document.body.dataset.layout = $("layout").value;
  document.body.classList.toggle("still", !$("motion").checked);

  $("list").innerHTML = groupBy(shown, group).map(([name, list]) =>
    `<section>
      <h2>${esc(name)} <span>${list.length}</span></h2>
      ${groupBy(list, group === "airline" ? "model" : "airline")
        .map(([subgroup, items]) =>
          `<h3>${esc(subgroup)}</h3><div class="cards">${items.map(cardHTML).join("")}</div>`
        ).join("")}
    </section>`
  ).join("") || '<p class="empty">No aircraft match these filters. Try another search or rarity.</p>';

  $("save").textContent = `${syncState} Your private code: ${code}`;

  try {
    localStorage.setItem("view", JSON.stringify({
      ...Object.fromEntries(fields.map((field) => [field, $(field).value])),
      motion: $("motion").checked,
    }));
  } catch {
    // View preferences are optional; the collection itself is saved separately.
  }
}

function stage() {
  const card = cards[picked];
  if (!card) {
    $("stage").innerHTML = "";
    return;
  }

  const spec = SPECS[card.type];
  const aviationUnits = $("units").value === "avia";
  const stat = (label, value, max, unit, factor = 1) =>
    `<div class="stat">
      <span>${label}</span>
      <b>${Math.round(value * factor * 10) / 10} ${unit}</b>
      <i style="--w:${Math.min(100, (value / max) * 100)}%"></i>
    </div>`;

  const specs = spec ? [
    stat("Length", spec[0], 77, aviationUnits ? "ft" : "m", aviationUnits ? 3.281 : 1),
    stat("Wingspan", spec[1], 80, aviationUnits ? "ft" : "m", aviationUnits ? 3.281 : 1),
    stat("Height", spec[2], 25, aviationUnits ? "ft" : "m", aviationUnits ? 3.281 : 1),
    stat("Max takeoff weight", spec[3], 575, aviationUnits ? "thousand lb" : "t", aviationUnits ? 2.2046 : 1),
    stat("Max range", spec[4], 16100, aviationUnits ? "NM" : "km", aviationUnits ? 0.54 : 1),
    stat("Cruising speed", spec[5], 920, aviationUnits ? "kt" : "km/h", aviationUnits ? 0.54 : 1),
    stat("Highest altitude", spec[6], 13100, aviationUnits ? "ft" : "m", aviationUnits ? 3.281 : 1),
    `<div class="stat"><span>Typical seats</span><b>${spec[7]}</b></div>`,
  ].join("") : "<p>No spec sheet for this aircraft type yet. Add it in specs.js.</p>";

  $("stage").innerHTML = `
    <div class="hero ${card.rank}">
      ${cardHTML(card)}
      <article>
        <div class="article-topline">
          <span>TECHNICAL DOSSIER / ${esc(card.reg)}</span>
          <button id="shut" type="button" aria-label="Close aircraft details">✕</button>
        </div>
        <h2>${esc(card.model)}</h2>
        <p>${esc(UNIQUE[card.reg] || `${card.airline} · ${card.reg}`)}</p>
        <div class="stats">${specs}</div>
        <small>Approximate figures. Specifications vary by aircraft variant and configuration.</small>
      </article>
    </div>`;
}

const morph = (change) => {
  if (document.startViewTransition && $("motion").checked) {
    document.startViewTransition(change);
  } else {
    change();
  }
};

document.addEventListener("click", (event) => {
  const card = event.target.closest(".card");
  if (event.target.id === "shut") {
    morph(() => {
      picked = null;
      stage();
    });
    return;
  }
  if (!card) return;
  if (card.closest("#stage")) {
    card.classList.toggle("flipped");
    return;
  }
  morph(() => {
    picked = card.dataset.hex;
    stage();
  });
  $("stage").scrollIntoView({ behavior: $("motion").checked ? "smooth" : "auto", block: "nearest" });
});

document.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;
  const card = event.target.closest(".card");
  if (!card || !$("motion").checked) return;
  const bounds = card.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  card.style.setProperty("--rx", `${(0.5 - y) * 13}deg`);
  card.style.setProperty("--ry", `${(x - 0.5) * 13}deg`);
  card.style.setProperty("--x", `${x * 100}%`);
  card.style.setProperty("--y", `${y * 100}%`);
});

document.addEventListener("pointerout", (event) => {
  const card = event.target.closest(".card");
  if (!card || (event.relatedTarget && card.contains(event.relatedTarget))) return;
  for (const property of ["--rx", "--ry", "--x", "--y"]) card.style.removeProperty(property);
});

$("settings").oninput = () => morph(() => {
  draw();
  stage();
});

$("restore").onclick = async () => {
  const value = $("code").value.trim();
  if (!/^[0-9a-f-]{36}$/i.test(value)) {
    $("save").textContent = "That collector code doesn’t look valid.";
    return;
  }
  code = value;
  localStorage.setItem("collector", code);
  await sync();
  morph(() => {
    draw();
    stage();
  });
};

draw();
sync().then(() => morph(draw));
