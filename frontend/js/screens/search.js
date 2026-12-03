import * as store from "../store.js";
import { cityById, pointById, POPULAR, leg, suggestedPrice, compare } from "../data.js";
import { esc, money, topbar, citySelect, fmtDay, fmtTime, fmtClock, avatar, shortName, stars, qs, toast } from "../ui.js";

export function home() {
  const s = store.get();
  const me = store.userById("me");
  const next = s.bookings
    .filter((b) => b.status === "confirmed" || b.status === "pending")
    .map((b) => ({ b, r: store.rideById(b.rideId) }))
    .filter((x) => x.r && store.departDate(x.r) > new Date())
    .sort((a, b) => store.departDate(a.r) - store.departDate(b.r))[0];
  const tomorrow = store.ymd(store.addDays(new Date(), 1));

  return {
    html: `${topbar({ logo: true, right: `<a class="icon-btn" href="#/perfil" aria-label="Perfil">◎</a>` })}
    <div class="page">
      <section class="hero-card">
        <h1>¿Para dónde vas, ${esc(me.name.split(" ")[0])}?</h1>
        <p class="muted">Viajes compartidos entre ciudades. Dividí el gasto, no la comodidad.</p>
        <form class="search-form" id="searchForm">
          <label class="field"><span class="field-ico">●</span>${citySelect("from", s.recent[0]?.from || "ss", "Saliendo de")}</label>
          <button type="button" class="swap" id="swap" aria-label="Intercambiar">⇅</button>
          <label class="field"><span class="field-ico field-ico--end">●</span>${citySelect("to", s.recent[0]?.to || "sa", "Yendo a")}</label>
          <div class="row2">
            <label class="field"><span class="field-ico">📅</span><input type="date" name="date" value="${tomorrow}" min="${store.today()}" required /></label>
            <label class="field"><span class="field-ico">👤</span><select name="seats">${[1, 2, 3, 4].map((n) => `<option value="${n}">${n} ${n === 1 ? "pasajero" : "pasajeros"}</option>`).join("")}</select></label>
          </div>
          <label class="check"><input type="checkbox" name="women" /> <span>👩 Solo viajes para mujeres</span></label>
          <button class="btn btn--primary btn--block" type="submit">Buscar jalón</button>
        </form>
      </section>

      ${next ? `<a class="next-trip" href="#/reserva/${next.b.id}">
        <div class="eyebrow">Tu próximo viaje</div>
        <div class="next-trip-row"><strong>${esc(cityById(next.r.from).short)} → ${esc(cityById(next.r.to).short)}</strong><span class="badge badge--${next.b.status}">${next.b.status === "confirmed" ? "Confirmado" : "Pendiente"}</span></div>
        <div class="muted small">${fmtDay(next.r.date)} · ${fmtTime(next.r.time)} · con ${esc(shortName(store.userById(next.r.driverId)))}</div>
      </a>` : ""}

      ${s.recent.length ? `<h2 class="section-title">Búsquedas recientes</h2>
      <div class="chips-scroll">${s.recent.map((q) => `<a class="route-chip" href="#/resultados?${qs({ from: q.from, to: q.to, date: tomorrow, seats: 1 })}">${esc(cityById(q.from).short)} → ${esc(cityById(q.to).short)}</a>`).join("")}</div>` : ""}

      <h2 class="section-title">Rutas populares</h2>
      <div class="routes-grid">
        ${POPULAR.map(([a, b]) => {
          const l = leg(a, b), p = store.fromPrice(a, b);
          return `<a class="route-card" href="#/resultados?${qs({ from: a, to: b, date: tomorrow, seats: 1 })}">
            <div><strong>${esc(cityById(a).short)} → ${esc(cityById(b).short)}</strong><div class="muted small">${l.km} km</div></div>
            <div class="route-price">desde<br><strong>${money(p)}</strong></div></a>`;
        }).join("")}
      </div>

      <a class="promo-card" href="#/publicar">
        <div><strong>¿Vas en carro y llevás asientos vacíos?</strong><p class="small">Publicá tu viaje en 30 segundos (o mandalo por WhatsApp) y cubrí la gasolina.</p></div>
        <span class="promo-ico">🚗</span>
      </a>
    </div>`,
    mount(root) {
      const f = root.querySelector("#searchForm");
      root.querySelector("#swap").onclick = () => { const a = f.from.value; f.from.value = f.to.value; f.to.value = a; };
      f.onsubmit = (e) => {
        e.preventDefault();
        if (f.from.value === f.to.value) return toast("Origen y destino no pueden ser iguales");
        store.rememberSearch({ from: f.from.value, to: f.to.value });
        location.hash = `#/resultados?${qs({ from: f.from.value, to: f.to.value, date: f.date.value, seats: f.seats.value, women: f.women.checked ? 1 : "" })}`;
      };
    },
  };
}

export function results(_, query) {
  const from = query.get("from"), to = query.get("to");
  const date = query.get("date") || store.today();
  const seats = Number(query.get("seats") || 1);
  const women = query.get("women") === "1";
  const sort = query.get("sort") || "time";
  if (!cityById(from) || !cityById(to)) return { redirect: "/buscar" };

  let list = store.search({ from, to, date, seats, women });
  if (sort === "price") list = [...list].sort((a, b) => a.price - b.price);
  const l = leg(from, to);
  const cmp = compare(from, to);
  const days = [-1, 0, 1, 2, 3].map((i) => store.ymd(store.addDays(store.parseYmd(date), i))).filter((d) => d >= store.today());
  const link = (o) => `#/resultados?${qs({ from, to, date, seats, women: women ? 1 : "", sort, ...o })}`;

  return {
    html: `${topbar({ back: "#/buscar", title: `${cityById(from).short} → ${cityById(to).short}`, right: `<a class="icon-btn" href="${link({ from: to, to: from })}" aria-label="Ver regreso">⇄</a>` })}
    <div class="page">
      <div class="day-tabs">${days.map((d) => `<a class="day-tab ${d === date ? "is-active" : ""}" href="${link({ date: d })}">${fmtDay(d).replace(/^(Hoy|Mañana), /, "$1 · ")}</a>`).join("")}</div>
      <div class="filters">
        <a class="pill ${sort === "time" ? "is-active" : ""}" href="${link({ sort: "time" })}">Más temprano</a>
        <a class="pill ${sort === "price" ? "is-active" : ""}" href="${link({ sort: "price" })}">Más barato</a>
        <a class="pill ${women ? "is-active" : ""}" href="${link({ women: women ? "" : 1 })}">👩 Solo mujeres</a>
        <span class="muted small">${seats} ${seats === 1 ? "pasajero" : "pasajeros"}</span>
      </div>

      ${l && cmp ? `<div class="compare">
        <div><span class="muted small">Jalón desde</span><strong>${money(list.length ? Math.min(...list.map((r) => r.price)) : suggestedPrice(l.km))}</strong></div>
        <div><span class="muted small">Bus</span><strong>${esc(cmp.bus.split(" · ")[0])}</strong></div>
        <div><span class="muted small">Uber</span><strong>${esc(cmp.uber)}</strong></div>
      </div>` : ""}

      ${list.length ? `<p class="muted small">${list.length} ${list.length === 1 ? "viaje" : "viajes"} · ${fmtDay(date, true)} · Cada conductor pone su precio por asiento</p>
      <div class="list">${list.map(rideCard).join("")}</div>` : empty(from, to, date, seats)}
    </div>`,
    mount(root) {
      root.querySelector("#alertBtn")?.addEventListener("click", (e) => {
        store.addAlert({ from, to, date });
        e.target.outerHTML = `<div class="notice notice--ok">🔔 Listo. Te avisamos por WhatsApp apenas alguien publique ${esc(cityById(from).short)} → ${esc(cityById(to).short)}.</div>`;
      });
    },
  };
}

function rideCard(r) {
  const d = store.userById(r.driverId);
  const full = r.left === 0;
  return `<a class="ride-card ${full || !r.fits ? "is-full" : ""}" href="#/viaje/${encodeURIComponent(r.id)}">
    <div class="ride-top">
      <div class="ride-times">
        <strong>${fmtTime(r.time)}</strong>
        <span class="ride-line"></span>
        <strong>${fmtClock(store.arriveDate(r))}</strong>
      </div>
      <div class="ride-price">${full ? `<span class="badge badge--full">Lleno</span>` : money(r.price)}</div>
    </div>
    <div class="ride-pts small">
      <span>${esc(pointName(r.fromPt))}</span><span>${esc(pointName(r.toPt))}</span>
    </div>
    <div class="ride-bottom">
      ${avatar(d, 32)}
      <div class="grow"><div class="small"><strong>${esc(shortName(d))}</strong> ${stars(d.rating)}</div>
        <div class="muted xsmall">${esc(d.car.split(" · ")[0])}</div></div>
      <div class="ride-flags">
        ${r.women ? `<span title="Solo mujeres">👩</span>` : ""}
        ${r.instant ? `<span title="Reserva instantánea">⚡</span>` : ""}
        ${r.recurring ? `<span title="Viaje diario">🔁</span>` : ""}
        <span class="muted xsmall">${full ? "" : `${r.left} ${r.left === 1 ? "asiento" : "asientos"}`}</span>
      </div>
    </div>
  </a>`;
}
const pointName = (id) => pointById(id).name;

function empty(from, to, date, seats) {
  const alt = store.nextDaysWithRides(from, to, date);
  const l = leg(from, to);
  return `<div class="empty">
    <div class="empty-ico">🛣️</div>
    <h2>${l ? "Todavía no hay viajes para ese día" : "Esta ruta aún no está en el piloto"}</h2>
    <p class="muted">${l ? "Los conductores suelen publicar 1 o 2 días antes." : "Empezamos por occidente, centro y oriente. Si te interesa, avisanos y la priorizamos."}</p>
    ${alt.length ? `<div class="stack-sm">${alt.map((a) => `<a class="btn btn--ghost btn--block" href="#/resultados?${qs({ from, to, date: a.date, seats })}">${fmtDay(a.date)} · ${a.n} ${a.n === 1 ? "viaje" : "viajes"}</a>`).join("")}</div>` : ""}
    <button class="btn btn--primary btn--block" id="alertBtn">🔔 Avisame por WhatsApp</button>
  </div>`;
}
