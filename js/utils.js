const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "–").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const num = (v, f) => (v == null ? "–" : f(v));
  const row = ([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
