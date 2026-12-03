// Router por hash. Cada pantalla devuelve { html, mount? } o { redirect }.
import * as store from "./store.js";
import { esc } from "./ui.js";
import * as search from "./screens/search.js";
import * as ride from "./screens/ride.js";
import * as trips from "./screens/trips.js";
import * as publish from "./screens/publish.js";
import * as messages from "./screens/messages.js";
import * as daily from "./screens/daily.js";
import * as me from "./screens/me.js";

const ROUTES = [
  ["/buscar", search.home, { tab: "buscar" }],
  ["/resultados", search.results],
  ["/viaje/:id", ride.detail],
  ["/reservar/:id", ride.bookScreen],
  ["/usuario/:id", ride.profile],
  ["/diario", daily.finder, { tab: "diario" }],
  ["/publicar", publish.publishScreen, { tab: "publicar" }],
  ["/viajes", trips.list, { tab: "viajes" }],
  ["/reserva/:id", trips.booking],
  ["/mensajes", messages.inbox, { tab: "mensajes" }],
  ["/chat/:id", messages.chat, { noTabs: true }],
  ["/chat-nuevo/:id", messages.newChat],
  ["/perfil", me.main, { tab: "perfil" }],
];

function match(path) {
  for (const [pattern, screen, opts = {}] of ROUTES) {
    const keys = [];
    const re = new RegExp("^" + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), "([^/]+)")) + "$");
    const m = path.match(re);
    if (m) return { screen, opts, params: Object.fromEntries(keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}

const TABS = [
  ["buscar", "#/buscar", "🔍", "Buscar"],
  ["diario", "#/diario", "🔁", "Diario"],
  ["publicar", "#/publicar", "＋", "Publicar"],
  ["viajes", "#/viajes", "🧭", "Viajes"],
  ["mensajes", "#/mensajes", "💬", "Mensajes"],
];
function tabbar(active) {
  const unread = store.unreadCount();
  return `<nav class="tabbar">${TABS.map(([k, href, ico, label]) => `<a href="${href}" class="${k === active ? "is-active" : ""} ${k === "publicar" ? "tab-cta" : ""}">
    <span class="tab-ico">${ico}${k === "mensajes" && unread ? `<i class="dot-badge">${unread}</i>` : ""}</span><span>${label}</span></a>`).join("")}</nav>`;
}

function render() {
  const raw = location.hash.slice(1) || "/buscar";
  const [path, q = ""] = raw.split("?");
  const m = match(path);
  if (!m) { location.replace("#/buscar"); return; }
  let out;
  try { out = m.screen(m.params, new URLSearchParams(q)); }
  catch (err) { console.error(err); out = { html: `<div class="page"><div class="empty"><h2>Algo salió mal</h2><p class="muted">${esc(err.message)}</p><a class="btn btn--primary" href="#/buscar">Volver al inicio</a></div></div>` }; }
  if (out.redirect) { location.replace("#" + out.redirect); return; }
  const root = document.getElementById("app");
  const showTabs = !m.opts.noTabs && (m.opts.tab || !/bottom-bar/.test(out.html));
  root.innerHTML = out.html + (showTabs ? tabbar(m.opts.tab) : "");
  root.classList.toggle("has-tabs", !!showTabs);
  root.classList.toggle("has-bottom", /bottom-bar/.test(out.html));
  window.scrollTo(0, 0);
  out.mount?.(root);
}

window.addEventListener("hashchange", render);
render();
