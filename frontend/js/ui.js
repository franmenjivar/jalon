import { CITIES, cityById, pointById, PREFS } from "./data.js";
import { parseYmd, arriveDate, ymd, addDays } from "./store.js";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const money = (n) => `$${Number(n).toFixed(2)}`;
export const qs = (obj) => new URLSearchParams(Object.entries(obj).filter(([, v]) => v !== undefined && v !== "" && v !== null)).toString();

const DAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const DAYS_L = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function fmtDay(dateStr, long = false) {
  const d = parseYmd(dateStr);
  const t = ymd(new Date()), tm = ymd(addDays(new Date(), 1));
  const base = `${long ? DAYS_L[d.getDay()] : DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
  if (dateStr === t) return `Hoy, ${base}`;
  if (dateStr === tm) return `Mañana, ${base}`;
  return base.charAt(0).toUpperCase() + base.slice(1);
}
export function fmtTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const ap = h < 12 ? "a. m." : "p. m.";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${ap}`;
}
export const fmtClock = (d) => fmtTime(`${d.getHours()}:${d.getMinutes()}`);
export const fmtDur = (min) => (min >= 60 ? `${Math.floor(min / 60)} h ${min % 60 ? `${min % 60} min` : ""}`.trim() : `${min} min`);

const COLORS = ["#5B3CF5", "#12B5AE", "#FF6B3D", "#E0306E", "#8B5CF6", "#0EA5E9", "#F59E0B", "#16122E"];
export function avatar(user, size = 44) {
  const initials = user.name.split(" ").slice(0, 2).map((w) => w[0]).join("");
  const color = COLORS[[...user.id].reduce((s, c) => s + c.charCodeAt(0), 0) % COLORS.length];
  return `<span class="avatar" style="--s:${size}px;background:${color}">${esc(initials)}</span>`;
}
export const firstName = (u) => u.name.split(" ")[0];
export const shortName = (u) => { const [a, b] = u.name.split(" "); return b ? `${a} ${b[0]}.` : a; };
export const stars = (n) => `<span class="stars">★ ${Number(n).toFixed(1)}</span>`;

export function prefChips(prefs, women) {
  const list = [...(women ? ["women"] : []), ...prefs];
  return list.map((p) => `<span class="chip ${p === "women" ? "chip--women" : ""}" title="${esc(PREFS[p].label)}">${PREFS[p].icon} ${esc(PREFS[p].label)}</span>`).join("");
}

// Línea de tiempo origen → destino
export function routeTimeline(ride, { points = true } = {}) {
  const b = arriveDate(ride);
  const fp = pointById(ride.fromPt), tp = pointById(ride.toPt);
  return `<div class="timeline">
    <div class="tl-row"><span class="tl-time">${fmtTime(ride.time)}</span><span class="tl-dot"></span>
      <div><strong>${esc(cityById(ride.from).name)}</strong>${points ? `<div class="muted small">${esc(fp.name)}</div>` : ""}</div></div>
    <div class="tl-row tl-mid"><span class="tl-time muted small">${fmtDur(ride.min)}</span><span class="tl-line"></span><div></div></div>
    <div class="tl-row"><span class="tl-time">${fmtClock(b)}</span><span class="tl-dot tl-dot--end"></span>
      <div><strong>${esc(cityById(ride.to).name)}</strong>${points ? `<div class="muted small">${esc(tp.name)}</div>` : ""}</div></div>
  </div>`;
}

export function topbar({ title = "", back = null, right = "", logo = false } = {}) {
  return `<header class="topbar">
    ${back ? `<a class="icon-btn" href="${back === true ? "javascript:history.back()" : back}" aria-label="Volver">←</a>` : `<span class="icon-btn icon-btn--ghost"></span>`}
    ${logo ? `<span class="logo">jal<span>ó</span>n</span>` : `<h1 class="topbar-title">${esc(title)}</h1>`}
    <span class="topbar-right">${right || `<span class="icon-btn icon-btn--ghost"></span>`}</span>
  </header>`;
}

export function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));
  setTimeout(() => { el.classList.remove("show"); setTimeout(() => el.remove(), 300); }, 2600);
}

export function citySelect(name, selected, placeholder = "Elige ciudad") {
  const regions = [...new Set(CITIES.map((c) => c.region))];
  return `<select name="${name}" required>
    <option value="" ${selected ? "" : "selected"} disabled>${esc(placeholder)}</option>
    ${regions.map((r) => `<optgroup label="${r}">${CITIES.filter((c) => c.region === r).map((c) => `<option value="${c.id}" ${c.id === selected ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</optgroup>`).join("")}
  </select>`;
}
