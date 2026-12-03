// Jalón Diario: conductores que repiten la misma ruta varios días por semana
// hacia polos de empleo (inspirado en Kangaride Daily). No hay planes ni pases:
// el pasajero reserva y paga cada viaje por separado, día por día.
import * as store from "../store.js";
import { cityById, pointById, DAILY } from "../data.js";
import { esc, money, topbar, fmtTime, fmtDay, avatar, shortName, stars, qs, toast } from "../ui.js";

const DOW = ["D", "L", "M", "M", "J", "V", "S"];

export function finder(_, query) {
  const origin = query.get("de") || "sa";
  const hub = query.get("a") || "ss-zonarosa";
  const routes = store.dailyRoutes(origin, hub);

  return {
    html: `${topbar({ back: "#/buscar", title: "Jalón Diario" })}
    <div class="page">
      <section class="hero-card hero-card--daily">
        <div class="eyebrow">🔁 Para ir al trabajo o a la U</div>
        <h1>El mismo jalón, todos los días.</h1>
        <p class="muted">Conductores que hacen tu ruta de lunes a viernes. Reservás solo los días que necesitás, cada viaje por separado.</p>
        <form id="dailyForm" class="search-form">
          <label class="field"><span class="field-ico">●</span><select name="de">${DAILY.origins.map((c) => `<option value="${c}" ${c === origin ? "selected" : ""}>Vivo en ${esc(cityById(c).name)}</option>`).join("")}</select></label>
          <label class="field"><span class="field-ico field-ico--end">●</span><select name="a">${DAILY.hubs().map((h) => `<option value="${h.id}" ${h.id === hub ? "selected" : ""}>Trabajo en ${esc(h.name)}</option>`).join("")}</select></label>
        </form>
      </section>

      ${routes.length ? `<h2 class="section-title">${routes.length} ${routes.length === 1 ? "conductor hace" : "conductores hacen"} esta ruta</h2>
      <div class="list">${routes.map(routeCard).join("")}</div>`
      : `<div class="empty"><div class="empty-ico">🛣️</div><h2>Todavía nadie hace esta ruta a diario</h2>
        <p class="muted">Te avisamos por WhatsApp apenas un conductor la publique.</p>
        <button class="btn btn--primary btn--block" id="alertBtn">🔔 Avisame</button></div>`}

      <section class="card card--soft small">
        <strong>¿Cómo funciona?</strong>
        <ul class="facts">
          <li>📅 Tocá el día que querés y reservás ese viaje, como cualquier otro.</li>
          <li>💳 Pagás cada viaje con tarjeta o transferencia. Sin planes ni mensualidades.</li>
          <li>🔁 ¿Vas toda la semana? Reservá cada día; el conductor y la hora son los mismos.</li>
        </ul>
      </section>

      <a class="promo-card" href="#/publicar?diario=1">
        <div><strong>¿Manejás a tu trabajo todos los días?</strong><p class="small">Publicá tu ruta una vez y queda lista para toda la semana (o el mes).</p></div>
        <span class="promo-ico">🔁</span>
      </a>
    </div>`,
    mount(root) {
      const f = root.querySelector("#dailyForm");
      f.onchange = () => { location.hash = `#/diario?${qs({ de: f.de.value, a: f.a.value })}`; };
      root.querySelector("#alertBtn")?.addEventListener("click", () => { store.addAlert({ from: origin, to: "ss", hub }); toast("🔔 Listo, te avisamos por WhatsApp"); });
    },
  };
}

function dateChips(sr, dir) {
  return store.nextDates(sr.days, 5).map((date) => {
    const id = store.seriesRideId(sr, date, dir);
    const r = store.rideById(id);
    if (!r || store.departDate(r) < new Date()) return "";
    const full = r.left === 0;
    const mine = store.get().bookings.some((b) => b.rideId === id && store.HOLDS.includes(b.status));
    return `<a class="date-chip ${full ? "is-full" : ""} ${mine ? "is-mine" : ""}" href="#/viaje/${encodeURIComponent(id)}">
      <strong>${fmtDay(date).replace(/^(Hoy|Mañana), /, "$1 ").split(" ").slice(0, 2).join(" ")}</strong>
      <span>${mine ? "✓ Reservado" : full ? "Lleno" : `${r.left} libres`}</span></a>`;
  }).join("");
}

function routeCard(sr) {
  const d = store.userById(sr.driverId);
  return `<div class="ride-card">
    <div class="ride-top">
      <div><strong>${fmtTime(sr.out)}</strong> <span class="muted small">ida · regreso ${fmtTime(sr.back)}</span></div>
      <div class="ride-price">${money(sr.price)}<span class="muted xsmall">/viaje</span></div>
    </div>
    <div class="dow">${[1, 2, 3, 4, 5, 6, 0].map((n) => `<span class="${sr.days.includes(n) ? "on" : ""}">${DOW[n]}</span>`).join("")}</div>
    <div class="ride-pts small"><span>${esc(pointById(sr.fromPt).name)}</span><span>${esc(pointById(sr.hubId).name)}</span></div>
    <div class="muted xsmall">Ida, elegí el día:</div>
    <div class="date-chips">${dateChips(sr, "i")}</div>
    <div class="muted xsmall">Regreso:</div>
    <div class="date-chips">${dateChips(sr, "v")}</div>
    <a class="ride-bottom" href="#/usuario/${d.id}">${avatar(d, 32)}
      <div class="grow"><div class="small"><strong>${esc(shortName(d))}</strong> ${stars(d.rating)}</div><div class="muted xsmall">${esc(d.car)}</div></div>
      <div class="ride-flags">${sr.women ? "👩" : ""}⚡</div>
    </a>
  </div>`;
}
