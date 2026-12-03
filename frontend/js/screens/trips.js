import * as store from "../store.js";
import { cityById, pointById } from "../data.js";
import { esc, money, topbar, fmtDay, fmtTime, avatar, shortName, firstName, stars, routeTimeline, toast } from "../ui.js";

const STATUS = { confirmed: "Confirmado", pending: "Esperando al conductor", awaiting_payment: "Esperando transferencia", cancelled: "Cancelado", completed: "Completado" };

export function list(_, query) {
  const tab = query.get("tab") || "pasajero";
  const s = store.get();
  const now = new Date();
  const bookings = s.bookings.map((b) => ({ b, r: store.rideById(b.rideId) })).filter((x) => x.r);
  const upcoming = bookings.filter((x) => store.HOLDS.includes(x.b.status) && store.departDate(x.r) > now);
  const past = bookings.filter((x) => !upcoming.includes(x));
  const mine = s.published.filter((r) => r.driverId === "me" && !r.series).map((r) => store.rideById(r.id));
  const series = s.series.filter((x) => x.status === "active");

  return {
    html: `${topbar({ title: "Mis viajes" })}
    <div class="page">
      <div class="segment">
        <a class="${tab === "pasajero" ? "is-active" : ""}" href="#/viajes?tab=pasajero">Como pasajero</a>
        <a class="${tab === "conductor" ? "is-active" : ""}" href="#/viajes?tab=conductor">Como conductor</a>
      </div>
      ${tab === "pasajero" ? `
        <h2 class="section-title">Próximos</h2>
        ${upcoming.length ? upcoming.map(tripRow).join("") : `<div class="empty-sm muted">No tenés viajes próximos. <a href="#/buscar">Buscar jalón →</a></div>`}
        ${past.length ? `<h2 class="section-title">Anteriores</h2>${past.map(tripRow).join("")}` : ""}
      ` : `
        <div class="card card--row"><div><div class="muted small">Recuperado este mes</div><div class="big">${money(store.earnings())}</div></div>
          <a class="btn btn--primary btn--sm" href="#/publicar">+ Publicar</a></div>
        ${series.length ? `<h2 class="section-title">Mis viajes diarios</h2>${series.map(seriesRow).join("")}` : ""}
        ${mine.length ? `<h2 class="section-title">Viajes sueltos</h2>` : ""}
        ${mine.length ? mine.map((r) => `<a class="trip-row" href="#/viaje/${r.id}">
            <div><strong>${esc(cityById(r.from).short)} → ${esc(cityById(r.to).short)}</strong>
            <div class="muted small">${fmtDay(r.date)} · ${fmtTime(r.time)}${r.recurring ? " · 🔁 L–V" : ""}</div></div>
            <div class="right"><span class="badge badge--${r.status === "cancelled" ? "cancelled" : "confirmed"}">${r.status === "cancelled" ? "Cancelado" : `${r.taken}/${r.seats}`}</span><div class="muted xsmall">${money(r.price)}/asiento</div></div></a>`).join("")
          : series.length ? "" : `<div class="empty"><div class="empty-ico">🚗</div><h2>Todavía no publicaste viajes</h2><p class="muted">Si ya vas a Santa Ana o Sonsonate, llevá a alguien y cubrí la gasolina.</p><a class="btn btn--primary btn--block" href="#/publicar">Publicar mi primer viaje</a></div>`}
      `}
    </div>`,
    mount(root) {
      root.querySelectorAll("[data-cancel-series]").forEach((b) => b.onclick = () => {
        if (!confirm("¿Cancelar todos los viajes futuros de esta ruta diaria? Se reembolsa completo a quien ya reservó.")) return;
        store.cancelSeries(b.dataset.cancelSeries); toast("Viajes diarios cancelados"); location.reload();
      });
    },
  };
}

function tripRow({ b, r }) {
  const d = store.userById(r.driverId);
  return `<a class="trip-row" href="#/reserva/${b.id}">
    ${avatar(d, 40)}
    <div class="grow"><strong>${esc(cityById(r.from).short)} → ${esc(cityById(r.to).short)}</strong>
      <div class="muted small">${fmtDay(r.date)} · ${fmtTime(r.time)} · ${esc(firstName(d))}</div></div>
    <span class="badge badge--${b.status}">${b.status === "completed" && !b.rating ? "Calificar" : STATUS[b.status].split(" ")[0]}</span>
  </a>`;
}

export function booking({ id }, query) {
  const b = store.bookingById(id);
  if (!b) return { redirect: "/viajes" };
  const r = store.rideById(b.rideId);
  const d = store.userById(r.driverId);
  const fresh = query.get("nueva") === "1";
  const active = store.HOLDS.includes(b.status);
  const thread = store.get().threads.find((t) => t.rideId === r.id);

  return {
    html: `${topbar({ back: "#/viajes", title: "Tu reserva" })}
    <div class="page">
      ${fresh && b.status !== "awaiting_payment" ? `<div class="success-hero"><div class="success-ico">${b.status === "confirmed" ? "🎉" : "⏳"}</div>
        <h1>${b.status === "confirmed" ? "¡Listo, tenés jalón!" : "Solicitud enviada"}</h1>
        <p class="muted">${b.status === "confirmed" ? `Te mandamos los detalles por WhatsApp. ${esc(firstName(d))} ya sabe que vas.` : `${esc(firstName(d))} tiene 2 h para confirmar. Si no responde, se te devuelve todo.`}</p></div>` : ""}
      ${b.status === "awaiting_payment" ? `<section class="card transfer">
        <div class="eyebrow">🏦 Completá tu transferencia</div>
        <p class="small">Tu asiento está apartado por <strong>30 minutos</strong>. Transferí el monto exacto con la referencia:</p>
        <dl class="transfer-data">
          <dt>Monto</dt><dd><strong>${money(b.total)}</strong></dd>
          <dt>Banco</dt><dd>Banco Agrícola · Cuenta corriente</dd>
          <dt>Cuenta</dt><dd>0000-000000-0 (demo)</dd>
          <dt>A nombre de</dt><dd>Jalón, S.A. de C.V.</dd>
          <dt>Referencia</dt><dd><strong>${esc(b.ref)}</strong></dd>
        </dl>
        <p class="xsmall muted">Confirmamos automáticamente apenas llega (Transfer365 es inmediato). Te avisamos por WhatsApp.</p>
        <div class="demo"><div class="xsmall muted">MODO DEMO</div><button class="btn btn--sm btn--ghost" id="simTransfer">Simular: transferencia recibida</button></div>
      </section>` : ""}

      <section class="card">
        <div class="row-between"><span class="badge badge--${b.status}">${STATUS[b.status]}</span><span class="muted small">${fmtDay(r.date)}</span></div>
        ${routeTimeline(r)}
        <div class="meet small"><strong>📍 Punto de encuentro</strong><div>${esc(pointById(r.fromPt).name)}</div><div class="muted">${esc(pointById(r.fromPt).hint)}</div></div>
      </section>

      <a class="card driver" href="#/usuario/${d.id}">${avatar(d, 48)}
        <div class="grow"><strong>${esc(shortName(d))}</strong> ${stars(d.rating)}<div class="muted small">${esc(d.car)}</div></div><span class="muted">›</span></a>

      <section class="card">
        <div class="row-between small"><span>${b.seats} × asiento</span><span>${money(b.seatTotal)}</span></div>
        <div class="row-between small"><span>Tarifa de servicio</span><span>${money(b.fee)}</span></div>
        <div class="row-between"><strong>Total</strong><strong>${money(b.total)}</strong></div>
        <div class="muted xsmall">${b.pay === "card" ? "💳 Pagado con tarjeta" : b.status === "awaiting_payment" ? "🏦 Transferencia pendiente" : "🏦 Pagado por transferencia"}</div>
        ${b.status === "cancelled" ? `<div class="notice notice--info small">Reembolso: ${money(b.refund || 0)}</div>` : ""}
      </section>

      ${active ? `<div class="grid2">
        <a class="btn btn--ghost" href="${thread ? `#/chat/${thread.id}` : `#/chat-nuevo/${encodeURIComponent(r.id)}`}">💬 Chat</a>
        <button class="btn btn--ghost" id="share">📡 Compartir viaje</button>
      </div>
      <div class="card card--soft small">🛡️ El día del viaje vas a tener un <strong>botón de emergencia</strong> (911) y el seguimiento en vivo para tu familia.</div>
      <div class="demo"><div class="xsmall muted">MODO DEMO</div>
        ${b.status === "pending" ? `<button class="btn btn--sm btn--ghost" id="simConfirm">Simular: el conductor acepta</button>` : ""}
      </div>
      <button class="btn btn--danger-ghost btn--block" id="cancel">Cancelar reserva</button>` : ""}

      ${b.status === "completed" && !b.rating ? `<section class="card">
        <strong>¿Cómo estuvo tu viaje con ${esc(firstName(d))}?</strong>
        <div class="rate" id="rate">${[1, 2, 3, 4, 5].map((n) => `<button data-star="${n}">★</button>`).join("")}</div>
        <textarea id="rateText" rows="2" placeholder="Contale a otros pasajeros (opcional)"></textarea>
        <button class="btn btn--primary btn--block" id="rateBtn" disabled>Enviar reseña</button>
      </section>` : ""}
      ${b.rating ? `<div class="card small">Tu reseña: <span class="stars">${"★".repeat(b.rating.stars)}</span> ${esc(b.rating.text)}</div>` : ""}
    </div>`,
    mount(root) {
      root.querySelector("#share")?.addEventListener("click", async () => {
        const text = `Voy en Jalón: ${cityById(r.from).short} → ${cityById(r.to).short}, ${fmtDay(r.date)} ${fmtTime(r.time)}, con ${shortName(d)} (${d.car}). Seguimiento: https://jalon.app/v/${b.id}`;
        if (navigator.share) { try { await navigator.share({ text }); } catch { /* cancelado */ } }
        else { navigator.clipboard?.writeText(text); toast("Enlace copiado. Pegalo en WhatsApp a tu familia"); }
      });
      root.querySelector("#simTransfer")?.addEventListener("click", () => { store.transferReceived(b.id); toast("Transferencia recibida ✅"); location.hash = `#/reserva/${b.id}?nueva=1`; location.reload(); });
      root.querySelector("#simConfirm")?.addEventListener("click", () => { store.confirmPending(b.id); toast("Reserva confirmada"); location.reload(); });
      root.querySelector("#cancel")?.addEventListener("click", () => {
        const hours = (store.departDate(r) - new Date()) / 36e5;
        const msg = hours > 24 ? `Se te reembolsan ${money(b.seatTotal)} (la tarifa de servicio no es reembolsable).` : `Faltan menos de 24 h: se reembolsa ${money(b.seatTotal / 2)} y el resto va al conductor.`;
        if (!confirm(`¿Cancelar la reserva? ${msg}`)) return;
        store.cancelBooking(b.id);
        toast("Reserva cancelada");
        location.reload();
      });
      let stars_ = 0;
      root.querySelectorAll("[data-star]").forEach((s) => s.onclick = () => {
        stars_ = Number(s.dataset.star);
        root.querySelectorAll("[data-star]").forEach((x) => x.classList.toggle("on", Number(x.dataset.star) <= stars_));
        root.querySelector("#rateBtn").disabled = false;
      });
      root.querySelector("#rateBtn")?.addEventListener("click", () => {
        store.rateBooking(b.id, stars_, root.querySelector("#rateText").value.trim());
        toast("¡Gracias! Tu reseña ayuda a toda la comunidad");
        location.reload();
      });
    },
  };
}

const DOW = ["D", "L", "M", "M", "J", "V", "S"];
function seriesRow(sr) {
  const rides = sr.rides.map((id) => store.rideById(id)).filter((r) => r && r.status !== "cancelled" && store.departDate(r) > new Date());
  const booked = rides.reduce((n, r) => n + r.taken, 0);
  return `<div class="card series">
    <div class="row-between"><strong>🔁 ${esc(cityById(sr.from).short)} ⇄ ${esc(cityById(sr.to).short)}</strong><span class="muted small">${money(sr.price)}/asiento</span></div>
    <div class="dow">${[1, 2, 3, 4, 5, 6, 0].map((n) => `<span class="${sr.days.includes(n) ? "on" : ""}">${DOW[n]}</span>`).join("")}</div>
    <div class="muted small">Ida ${fmtTime(sr.time)}${sr.backTime ? ` · regreso ${fmtTime(sr.backTime)}` : ""} · ${rides.length} viajes próximos · ${booked} asientos reservados</div>
    <div class="chips-scroll">${rides.slice(0, 8).map((r) => `<a class="route-chip" href="#/viaje/${r.id}">${fmtDay(r.date).split(",").pop().trim().split(" ").slice(0, 2).join(" ")} ${fmtTime(r.time).replace(" a. m.", "a").replace(" p. m.", "p")} · ${r.taken}/${r.seats}</a>`).join("")}</div>
    <div class="row-gap"><button class="btn btn--sm btn--danger-ghost" data-cancel-series="${sr.id}">Cancelar viajes diarios</button></div>
  </div>`;
}
