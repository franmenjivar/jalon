import * as store from "../store.js";
import { cityById, pointById, via, PREFS, suggestedPrice } from "../data.js";
import { esc, money, topbar, fmtDay, fmtTime, avatar, shortName, firstName, stars, prefChips, routeTimeline, toast } from "../ui.js";

export function detail({ id }) {
  const r = store.rideById(id);
  if (!r) return { redirect: "/buscar" };
  const d = store.userById(r.driverId);
  const mine = r.driverId === "me";
  const myBooking = store.get().bookings.find((b) => b.rideId === r.id && ["confirmed", "pending"].includes(b.status));
  const stops = via(r.from, r.to);
  const pax = r.passengers.map(store.userById).filter(Boolean);

  return {
    html: `${topbar({ back: true, title: fmtDay(r.date) })}
    <div class="page">
      <section class="card">
        ${routeTimeline(r)}
        ${stops.length ? `<p class="muted small via">Pasa por: ${stops.map(esc).join(" · ")}</p>` : ""}
      </section>

      <section class="card card--row">
        <div><div class="muted small">Precio por asiento</div><div class="big">${money(r.price)}</div>
          <div class="muted xsmall">Lo puso ${esc(mine ? "vos" : firstName(d))} · sugerido ${money(suggestedPrice(r.km))}</div></div>
        <div class="right"><div class="muted small">Disponibles</div><div class="big">${r.left}<span class="muted small"> / ${r.seats}</span></div></div>
      </section>

      <a class="card driver" href="#/usuario/${d.id}">
        ${avatar(d, 52)}
        <div class="grow">
          <strong>${esc(shortName(d))}</strong> ${stars(d.rating)}<span class="muted small"> · ${d.reviews} reseñas</span>
          <div class="muted small">${esc(d.car)}</div>
          <div class="verif small">✔︎ DUI verificado · ✔︎ Licencia · ✔︎ Teléfono</div>
        </div>
        <span class="muted">›</span>
      </a>

      ${r.note ? `<section class="card"><div class="muted small">Nota de ${esc(firstName(d))}</div><p>“${esc(r.note)}”</p></section>` : ""}

      <section class="card">
        <div class="chips">${prefChips(r.prefs, r.women)}</div>
        <ul class="facts">
          <li>${r.instant ? "⚡ <strong>Reserva instantánea</strong>: tu asiento queda confirmado al pagar." : "🕐 <strong>Con aprobación</strong>: el conductor confirma en menos de 2 h."}</li>
          ${r.recurring ? `<li>🔁 <strong>Viaje diario</strong>: ${esc(firstName(d))} hace esta ruta seguido. Cada día se reserva por separado.</li>` : ""}
          <li>🛡️ Compartí tu viaje en vivo con tu familia desde la app.</li>
          <li>💳 Pagás en la app con tarjeta o transferencia. Nada de efectivo.</li>
        </ul>
      </section>

      ${pax.length ? `<section class="card"><div class="muted small">Pasajeros</div>
        <div class="pax">${pax.map((p) => `<div class="pax-item">${avatar(p, 36)}<span class="small">${esc(firstName(p))}</span></div>`).join("")}</div></section>` : ""}

      ${mine ? driverPanel(r) : ""}
    </div>
    ${mine ? "" : `<div class="bottom-bar">
      ${myBooking
        ? `<a class="btn btn--ghost btn--block" href="#/reserva/${myBooking.id}">Ver mi reserva</a>`
        : r.left > 0
          ? `<a class="btn btn--ghost" href="#/chat-nuevo/${encodeURIComponent(r.id)}">💬</a><a class="btn btn--primary btn--block" href="#/reservar/${encodeURIComponent(r.id)}">${r.instant ? "Reservar" : "Solicitar asiento"} · ${money(r.price + r.fee)}</a>`
          : `<button class="btn btn--block" disabled>Viaje lleno</button>`}
    </div>`}`,
    mount(root) {
      root.querySelector("#simReq")?.addEventListener("click", () => {
        const q = store.simulateRequest(r.id);
        toast(q ? "Nueva solicitud de pasajero" : "No hay más pasajeros de demo o el viaje está lleno");
        location.reload();
      });
      root.querySelectorAll("[data-answer]").forEach((b) => b.addEventListener("click", () => {
        store.answerRequest(b.dataset.id, b.dataset.answer === "yes");
        location.reload();
      }));
      root.querySelector("#cancelRide")?.addEventListener("click", () => {
        if (!confirm("¿Cancelar este viaje? Se reembolsa completo a los pasajeros y suma un strike.")) return;
        store.cancelPublished(r.id);
        toast("Viaje cancelado");
        location.hash = "#/viajes?tab=conductor";
      });
    },
  };
}

function driverPanel(r) {
  const reqs = store.requestsFor(r.id);
  return `<section class="card">
    <div class="row-between"><strong>Solicitudes</strong><span class="muted small">${r.taken}/${r.seats} ocupados</span></div>
    ${reqs.length ? reqs.map((q) => {
      const p = store.userById(q.userId);
      return `<div class="req">${avatar(p, 36)}<div class="grow"><strong class="small">${esc(p.name)}</strong> ${stars(p.rating)}<div class="muted xsmall">${q.seats} asiento · ${money(r.price)}</div></div>
        ${q.status === "pending" ? `<button class="btn btn--sm btn--ghost" data-answer="no" data-id="${q.id}">Rechazar</button><button class="btn btn--sm btn--primary" data-answer="yes" data-id="${q.id}">Aceptar</button>`
          : `<span class="badge badge--${q.status === "accepted" ? "confirmed" : "cancelled"}">${q.status === "accepted" ? "Aceptado" : "Rechazado"}</span>`}</div>`;
    }).join("") : `<p class="muted small">Todavía nadie reservó. Te avisamos por WhatsApp apenas llegue una solicitud.</p>`}
    <div class="demo">
      <div class="xsmall muted">MODO DEMO</div>
      <button class="btn btn--sm btn--ghost" id="simReq">Simular solicitud de pasajero</button>
    </div>
    ${r.status !== "cancelled" ? `<button class="btn btn--sm btn--danger-ghost" id="cancelRide">Cancelar viaje</button>` : `<span class="badge badge--cancelled">Cancelado</span>`}
  </section>`;
}

export function bookScreen({ id }, query) {
  const r = store.rideById(id);
  if (!r) return { redirect: "/buscar" };
  const seats = Math.min(Number(query.get("seats") || 1), r.left);
  const d = store.userById(r.driverId);

  return {
    html: `${topbar({ back: true, title: r.instant ? "Reservar" : "Solicitar asiento" })}
    <div class="page">
      <section class="card">
        <div class="row-between"><strong>${esc(cityById(r.from).short)} → ${esc(cityById(r.to).short)}</strong><span class="muted small">${fmtDay(r.date)} · ${fmtTime(r.time)}</span></div>
        <div class="muted small">Con ${esc(shortName(d))} · Salida en ${esc(pointById(r.fromPt).name)}</div>
      </section>

      <form id="bookForm" class="stack">
        <section class="card">
          <div class="row-between"><strong>Asientos</strong>
            <div class="stepper"><button type="button" data-step="-1">−</button><span id="seatsN">${seats}</span><button type="button" data-step="1">+</button></div>
          </div>
        </section>

        <section class="card">
          <strong>Método de pago</strong>
          <label class="radio-card"><input type="radio" name="pay" value="card" checked />
            <div><strong>💳 Tarjeta</strong><div class="muted small">Débito o crédito. Tu asiento queda apartado al instante.</div></div></label>
          <label class="radio-card"><input type="radio" name="pay" value="transfer" />
            <div><strong>🏦 Transferencia bancaria</strong><div class="muted small">Transfer365 desde tu banco. Tenés 30 min para pagar o se libera el asiento.</div></div></label>
          <p class="xsmall muted">No se acepta efectivo: todo pago pasa por Jalón y se le paga al conductor después del viaje.</p>
        </section>

        <section class="card" id="breakdown"></section>

        <p class="muted xsmall">Cancelación gratis hasta 24 h antes (la tarifa de servicio no se reembolsa). Con menos de 24 h se reembolsa el 50 % del asiento.</p>
        <p class="muted xsmall">Jalón es un intermediario que conecta a personas para compartir gastos de viaje. No es una empresa de transporte ni se hace responsable del trato entre conductor y pasajeros ni de accidentes o incidentes de tránsito. Al reservar aceptás estas condiciones.</p>
      </form>
    </div>
    <div class="bottom-bar"><button class="btn btn--primary btn--block" id="confirm">${r.instant ? "Confirmar reserva" : "Enviar solicitud"}</button></div>`,
    mount(root) {
      let n = seats;
      const f = root.querySelector("#bookForm");
      const render = () => {
        root.querySelector("#seatsN").textContent = n;
        const seat = r.price * n, fee = r.fee * n;
        root.querySelector("#breakdown").innerHTML = `
          <div class="row-between small"><span>${n} × asiento</span><span>${money(seat)}</span></div>
          <div class="row-between small"><span>Tarifa de servicio Jalón <span class="muted" title="Cubre verificación, seguro de viaje y soporte 24/7">ⓘ</span></span><span>${money(fee)}</span></div>
          <hr><div class="row-between"><strong>Total</strong><strong class="big">${money(seat + fee)}</strong></div>`;
      };
      root.querySelectorAll("[data-step]").forEach((b) => b.onclick = () => { n = Math.max(1, Math.min(r.left, n + Number(b.dataset.step))); render(); });
      render();
      root.querySelector("#confirm").onclick = (e) => {
        e.target.disabled = true;
        e.target.textContent = "Procesando…";
        setTimeout(() => {
          try {
            const b = store.book({ rideId: r.id, seats: n, pay: f.pay.value });
            location.hash = `#/reserva/${b.id}?nueva=1`;
          } catch (err) { toast(err.message); e.target.disabled = false; }
        }, 700);
      };
    },
  };
}

export function profile({ id }) {
  const u = store.userById(id);
  if (!u) return { redirect: "/buscar" };
  const reviews = store.reviewsFor(u.id);
  return {
    html: `${topbar({ back: true, title: "" })}
    <div class="page">
      <section class="profile-head">${avatar(u, 84)}<h1>${esc(shortName(u))}</h1>
        <div>${stars(u.rating)} <span class="muted small">· ${u.reviews} reseñas · ${u.trips} viajes</span></div>
        <div class="muted small">En Jalón desde ${u.since}</div></section>
      ${u.bio ? `<section class="card"><p>“${esc(u.bio)}”</p></section>` : ""}
      <section class="card"><div class="verif-list">
        <div>✔︎ DUI verificado</div><div>✔︎ Licencia de conducir</div><div>✔︎ Teléfono</div><div>✔︎ Correo</div>
      </div><div class="muted small">Responde el ${u.resp} % de los mensajes</div></section>
      ${u.car ? `<section class="card"><div class="muted small">Carro</div><strong>🚗 ${esc(u.car)}</strong></section>` : ""}
      <section class="card"><div class="chips">${(u.prefs || []).map((p) => `<span class="chip">${PREFS[p].icon} ${esc(PREFS[p].label)}</span>`).join("")}</div></section>
      <section class="card">
        <div class="ai-summary"><span class="ai-tag">✨ Resumen IA</span> Los pasajeros destacan su <strong>puntualidad</strong> y que <strong>maneja con cuidado</strong>. Ninguna reseña negativa en los últimos 3 meses.</div>
        ${reviews.map((rv) => `<div class="review"><div class="row-between small"><strong>${esc(rv.author)}</strong><span class="stars">${"★".repeat(rv.stars)}</span></div><p class="small">${esc(rv.text)}</p><div class="muted xsmall">${rv.ago}</div></div>`).join("")}
      </section>
    </div>`,
  };
}
