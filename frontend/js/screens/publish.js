// Publicar viaje. El conductor puede escribirlo como lo mandaría por WhatsApp y
// la "IA" llena el formulario. En la demo es un parser local; en producción es
// la API de Claude con tool use (misma salida: un objeto ride_draft).
import * as store from "../store.js";
import { POINTS, PREFS, leg, suggestedPrice, capPrice, serviceFee, cityById, round2 } from "../data.js";
import { esc, money, topbar, citySelect, toast, fmtDay } from "../ui.js";

const ALIASES = [
  ["sa", ["santa ana", "santaneco", "chalchuapa"]],
  ["son", ["sonsonate", "sonso", "izalco", "armenia"]],
  ["ahu", ["ahuachapan", "ahuachapán"]],
  ["lib", ["la libertad", "el tunco", "tunco", "el zonte", "zonte", "playa", "el puerto", "surf city"]],
  ["sal", ["aeropuerto", "comalapa", "sal"]],
  ["sm", ["san miguel", "migueleño"]],
  ["usu", ["usulutan", "usulután"]],
  ["zac", ["zacatecoluca", "zacate"]],
  ["coj", ["cojutepeque", "cojute"]],
  ["cha", ["chalatenango", "chalate"]],
  ["suc", ["suchitoto"]],
  ["ss", ["san salvador", "la capital", "santa tecla", "escalon", "multiplaza", "ss"]],
];
const DAYS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
const norm = (s) => ` ${s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")} `;

export function parseRide(text) {
  const t = norm(text);
  const found = [];
  for (const [id, words] of ALIASES) for (const w of words) {
    const m = new RegExp(`[^a-z0-9]${norm(w).trim()}(?=[^a-z0-9])`).exec(t); // palabra completa
    if (m) { found.push({ id, i: m.index + 1 }); break; }
  }
  found.sort((a, b) => a.i - b.i);
  const out = {};
  // "a X" / "para X" marca destino aunque aparezca primero
  if (found.length >= 2) { out.from = found[0].id; out.to = found[1].id; }
  else if (found.length === 1) out.to = found[0].id;
  if (found.length >= 2) {
    const destHint = found.find((f) => /( a | para | hacia | rumbo a )\s*$/.test(t.slice(0, f.i)));
    if (destHint && destHint.id === out.from) [out.from, out.to] = [out.to, out.from];
  }
  // fecha
  const now = new Date();
  if (/pasado manana/.test(t)) out.date = store.ymd(store.addDays(now, 2));
  else if (/manana/.test(t.replace(/de la manana|en la manana|por la manana/g, ""))) out.date = store.ymd(store.addDays(now, 1));
  else if (/\bhoy\b/.test(t)) out.date = store.today();
  else {
    const d = DAYS.findIndex((x) => t.includes(` ${x}`));
    if (d >= 0 && !/lunes a viernes/.test(t)) out.date = store.ymd(store.addDays(now, ((d - now.getDay() + 7) % 7) || 7));
  }
  // hora: 6am, 6:30 pm, 5 de la tarde, a las 17:00
  const m = t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|a\.m\.|pm|p\.m\.|de la manana|de la tarde|de la noche|hrs|h\b)?/g);
  if (m) {
    for (const cand of m) {
      const mm = cand.match(/(\d{1,2})(?::(\d{2}))?\s*(.*)/);
      let h = Number(mm[1]); const min = Number(mm[2] || 0); const suf = mm[3] || "";
      if (!suf && !mm[2]) continue; // número suelto (cupos, precio)
      if (/pm|p\.m\.|tarde|noche/.test(suf) && h < 12) h += 12;
      if (h > 23) continue;
      out.time = `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
      break;
    }
  }
  const seats = t.match(/(\d)\s*(cupos?|asientos?|lugares|espacios|personas|pasajeros)/);
  if (seats) out.seats = Number(seats[1]);
  const price = t.match(/\$\s?(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)\s*(dolares|dolar|usd)/);
  if (price) out.price = Number(price[1] || price[2]);
  out.women = /solo mujeres|solo chicas|solo para mujeres/.test(t);
  out.recurring = /lunes a viernes|todos los dias|diario|cada dia/.test(t);
  out.prefs = [];
  if (/aire/.test(t)) out.prefs.push("ac");
  if (/mascota|perr|gat/.test(t)) out.prefs.push("pets");
  if (/maleta|equipaje/.test(t)) out.prefs.push("bigBag");
  if (/surf|tabla/.test(t)) out.prefs.push("surf");
  if (/musica/.test(t)) out.prefs.push("music");
  if (/no fum|sin fumar/.test(t)) out.prefs.push("noSmoke");
  return out;
}

export function publishScreen(_, query) {
  const daily = query?.get("diario") === "1";
  const s = store.get();
  const v = s.profile.verified;
  const tomorrow = store.ymd(store.addDays(new Date(), 1));
  const ready = v.dui && v.license;

  return {
    html: `${topbar({ back: "#/buscar", title: "Publicar viaje" })}
    <div class="page">
      ${ready ? "" : `<a class="notice notice--warn" href="#/perfil">🪪 Para publicar necesitamos verificar tu DUI y licencia (toma 2 minutos con IA). <strong>Verificar →</strong></a>`}

      <section class="card ai-box">
        <div class="row-between"><strong>✨ Escribilo como en WhatsApp</strong><span class="ai-tag">IA</span></div>
        <textarea id="aiText" rows="3" placeholder="Ej: Salgo mañana 6am de Santa Ana a San Salvador, 3 cupos, con aire. Llego a Metrocentro."></textarea>
        <div class="chips-scroll">
          <button class="chip chip--btn" data-ex="Salgo mañana a las 5:30 am de Santa Ana para San Salvador, 3 cupos, de lunes a viernes">Commute Santa Ana</button>
          <button class="chip chip--btn" data-ex="El sábado 8am de San Salvador al Tunco, 2 lugares, llevo tabla de surf">Playa sábado</button>
          <button class="chip chip--btn" data-ex="Hoy a las 6 de la tarde de San Salvador a Sonsonate, 2 asientos, solo mujeres">Solo mujeres</button>
        </div>
        <button class="btn btn--accent btn--block" id="aiGo">Llenar con IA</button>
        <p class="xsmall muted">También podés mandarlo al WhatsApp de Jalón y te lo publicamos.</p>
      </section>

      <form id="pubForm" class="stack">
        <section class="card stack">
          <label class="lbl">Saliendo de ${citySelect("from", "ss")}</label>
          <label class="lbl">Punto de salida <select name="fromPt"></select></label>
          <label class="lbl">Yendo a ${citySelect("to", "sa")}</label>
          <label class="lbl">Punto de llegada <select name="toPt"></select></label>
          <div class="row2">
            <label class="lbl"><span id="dateLbl">Fecha</span> <input type="date" name="date" value="${tomorrow}" min="${store.today()}" required /></label>
            <label class="lbl">Hora <input type="time" name="time" value="06:00" required /></label>
          </div>
          <label class="check"><input type="checkbox" name="recurring" ${daily ? "checked" : ""} /> <span>🔁 Lo hago seguido: publicar varios días de una vez</span></label>
          <div class="series-box" id="seriesBox" ${daily ? "" : "hidden"}>
            <div class="lbl">Días que hacés el viaje</div>
            <div class="day-pick">${[[1, "L"], [2, "M"], [3, "M"], [4, "J"], [5, "V"], [6, "S"], [0, "D"]].map(([n, l]) => `<label><input type="checkbox" name="dow" value="${n}" ${n >= 1 && n <= 5 ? "checked" : ""}/><span>${l}</span></label>`).join("")}</div>
            <label class="check"><input type="checkbox" name="withBack" checked /> <span>También publico el regreso</span></label>
            <label class="lbl" id="backWrap">Hora de regreso <input type="time" name="backTime" value="17:30" /></label>
            <label class="lbl">Publicar por <select name="weeks"><option value="1">1 semana</option><option value="2" selected>2 semanas</option><option value="4">4 semanas</option></select></label>
            <div class="notice notice--info small" id="seriesPreview" style="display:block"></div>
          </div>
        </section>

        <section class="card stack">
          <div class="row-between"><strong>Asientos disponibles</strong>
            <div class="stepper"><button type="button" data-seat="-1">−</button><span id="seatsN">3</span><button type="button" data-seat="1">+</button></div></div>
          <div class="price-box">
            <div class="row-between"><strong>Tu precio por asiento</strong><span class="muted xsmall">Lo ponés vos</span></div>
            <div class="price-set">
              <button type="button" data-price="-0.25" aria-label="Bajar 25 centavos">−</button>
              <label class="price-input"><span>$</span><input type="number" name="price" step="0.25" min="1" inputmode="decimal" /></label>
              <button type="button" data-price="0.25" aria-label="Subir 25 centavos">+</button>
            </div>
            <div class="row-between xsmall"><span class="muted" id="priceHint"></span><button type="button" class="link-btn" id="useSug">Usar sugerido</button></div>
            <div class="price-verdict" id="priceVerdict"></div>
          </div>
          <div class="notice notice--info small" id="earn" style="display:block"></div>
        </section>

        <section class="card stack">
          <strong>Preferencias</strong>
          <div class="chips">${Object.entries(PREFS).map(([k, p]) => `<label class="chip chip--toggle"><input type="checkbox" name="pref" value="${k}" ${["ac", "noSmoke"].includes(k) ? "checked" : ""}/> ${p.icon} ${esc(p.label)}</label>`).join("")}</div>
          <label class="check"><input type="checkbox" name="instant" checked /> <span>⚡ Reserva instantánea (recomendado: llena 2× más rápido)</span></label>
          <label class="lbl">Nota para pasajeros <input name="note" maxlength="140" placeholder="Ej: Salgo puntual, paso por Lourdes" /></label>
        </section>
        <p class="muted xsmall">Al publicar confirmás que tu licencia, la tarjeta de circulación y el seguro de tu vehículo están vigentes. El viaje es un acuerdo entre vos y tus pasajeros: Jalón solo los conecta para compartir gastos y no se hace responsable del trato entre las partes ni de incidentes de tránsito.</p>
      </form>
    </div>
    <div class="bottom-bar"><button class="btn btn--primary btn--block" id="pubBtn" ${ready ? "" : "disabled"}>${ready ? "Publicar viaje" : "Verificá tu perfil para publicar"}</button></div>`,
    mount(root) {
      const f = root.querySelector("#pubForm");
      let seats = 3;
      const fillPoints = (sel, city, keep) => {
        sel.innerHTML = (POINTS[city] || []).map((p) => `<option value="${p.id}" ${p.id === keep ? "selected" : ""}>${esc(p.name)}</option>`).join("");
      };
      const refresh = (keepPrice) => {
        const l = leg(f.from.value, f.to.value);
        fillPoints(f.fromPt, f.from.value, f.fromPt.value);
        fillPoints(f.toPt, f.to.value, f.toPt.value);
        if (!l) {
          root.querySelector("#priceHint").textContent = "";
          root.querySelector("#earn").textContent = "Esa ruta todavía no está en el piloto.";
          return;
        }
        const sug = suggestedPrice(l.km), cap = capPrice(l.km);
        f.price.max = cap;
        if (!keepPrice) f.price.value = sug.toFixed(2);
        let p = Number(f.price.value) || 0;
        if (p > cap) { p = cap; f.price.value = cap.toFixed(2); toast(`El tope para esta ruta es ${money(cap)}`); }
        if (p < 1 && document.activeElement !== f.price) { p = 1; f.price.value = "1.00"; }
        root.querySelector("#priceHint").innerHTML = `Sugerido para ${l.km} km: <strong>${money(sug)}</strong> · tope ${money(cap)}`;
        const diff = p - sug;
        const v = root.querySelector("#priceVerdict");
        v.className = "price-verdict " + (diff < 0 ? "is-low" : diff === 0 ? "is-ok" : diff <= 0.5 ? "is-ok" : "is-high");
        v.textContent = diff < 0 ? `🚀 Más barato que el sugerido: se llena más rápido.`
          : diff === 0 ? "✓ Precio sugerido: justo para vos y para el pasajero."
          : diff <= 0.5 ? "✓ Un poquito arriba del sugerido, sigue siendo buen precio."
          : "⚠️ Bastante arriba del sugerido: puede costar más llenar el carro.";
        const gas = round2(l.km / 12 * 1.08);
        root.querySelector("#earn").innerHTML = `Con ${seats} ${seats === 1 ? "pasajero" : "pasajeros"} recuperás <strong>${money(p * seats)}</strong>. La gasolina de este viaje cuesta unos ${money(gas)}. El pasajero paga además ${money(serviceFee(p))} de tarifa de servicio.`;
        root.querySelector("#seatsN").textContent = seats;
      };
      const pubBtn = root.querySelector("#pubBtn");
      const seriesDates = () => {
        const days = [...f.querySelectorAll("[name=dow]:checked")].map((c) => Number(c.value));
        const start = store.parseYmd(f.date.value), out = [];
        for (let i = 0; i < Number(f.weeks.value) * 7; i++) { const d = store.addDays(start, i); if (days.includes(d.getDay())) out.push(store.ymd(d)); }
        return { days, dates: out };
      };
      const refreshSeries = () => {
        const on = f.recurring.checked;
        root.querySelector("#seriesBox").hidden = !on;
        root.querySelector("#dateLbl").textContent = on ? "Empieza el" : "Fecha";
        root.querySelector("#backWrap").hidden = !f.withBack.checked;
        if (!on) { if (ready) pubBtn.textContent = "Publicar viaje"; return; }
        const { dates } = seriesDates();
        const n = dates.length * (f.withBack.checked ? 2 : 1);
        root.querySelector("#seriesPreview").innerHTML = dates.length
          ? `Se publican <strong>${n} viajes</strong> (${dates.length} de ida${f.withBack.checked ? ` y ${dates.length} de regreso` : ""}), del ${fmtDay(dates[0])} al ${fmtDay(dates[dates.length - 1])}. Cada pasajero reserva y paga cada viaje por separado. Podés cancelar los viajes diarios cuando querás.`
          : "Elegí al menos un día.";
        if (ready) pubBtn.textContent = `Publicar ${n} viajes`;
      };
      ["recurring", "withBack", "weeks", "date"].forEach((k) => f[k].addEventListener("change", refreshSeries));
      f.querySelectorAll("[name=dow]").forEach((c) => c.addEventListener("change", refreshSeries));
      refreshSeries();
      f.from.onchange = f.to.onchange = () => refresh(false);
      f.price.oninput = () => refresh(true);
      f.price.onblur = () => { f.price.value = Math.max(1, Math.round(Number(f.price.value) / 0.25) * 0.25 || 1).toFixed(2); refresh(true); };
      root.querySelectorAll("[data-price]").forEach((b) => b.onclick = () => { f.price.value = Math.max(1, Number(f.price.value) + Number(b.dataset.price)).toFixed(2); refresh(true); });
      root.querySelector("#useSug").onclick = () => refresh(false);
      root.querySelectorAll("[data-seat]").forEach((b) => b.onclick = () => { seats = Math.max(1, Math.min(6, seats + Number(b.dataset.seat))); refresh(true); });
      refresh(false);

      root.querySelectorAll("[data-ex]").forEach((b) => b.onclick = () => { root.querySelector("#aiText").value = b.dataset.ex; });
      root.querySelector("#aiGo").onclick = (e) => {
        const text = root.querySelector("#aiText").value.trim();
        if (!text) return toast("Escribí tu viaje primero");
        e.target.textContent = "Pensando…";
        setTimeout(() => {
          const d = parseRide(text);
          const filled = [];
          if (d.from) { f.from.value = d.from; filled.push(cityById(d.from).short); }
          if (d.to) { f.to.value = d.to; filled.push(cityById(d.to).short); }
          if (d.date) { f.date.value = d.date; filled.push(fmtDay(d.date)); }
          if (d.time) { f.time.value = d.time; filled.push(d.time); }
          if (d.seats) { seats = d.seats; filled.push(`${d.seats} asientos`); }
          f.recurring.checked = !!d.recurring;
          if (d.recurring) f.querySelectorAll("[name=dow]").forEach((c) => { c.checked = Number(c.value) >= 1 && Number(c.value) <= 5; });
          refreshSeries();
          f.querySelectorAll("[name=pref]").forEach((c) => { if (d.prefs.includes(c.value) || (c.value === "women" && d.women)) c.checked = true; });
          refresh(false);
          if (d.price) { f.price.value = d.price.toFixed(2); refresh(true); }
          e.target.textContent = "Llenar con IA";
          toast(filled.length ? `✨ Listo: ${filled.join(" · ")}. Revisá y publicá.` : "No entendí bien, probá con 'de X a Y, mañana 6am, 3 cupos'");
        }, 600);
      };

      root.querySelector("#pubBtn").onclick = () => {
        if (f.from.value === f.to.value) return toast("Origen y destino no pueden ser iguales");
        if (!leg(f.from.value, f.to.value)) return toast("Esa ruta aún no está disponible");
        const prefs = [...f.querySelectorAll("[name=pref]:checked")].map((c) => c.value);
        const input = {
          from: f.from.value, to: f.to.value, fromPt: f.fromPt.value, toPt: f.toPt.value,
          date: f.date.value, time: f.time.value, seats, price: Math.max(1, Number(f.price.value)),
          instant: f.instant.checked, women: prefs.includes("women"), prefs: prefs.filter((p) => p !== "women"),
          note: f.note.value.trim(),
        };
        if (f.recurring.checked) {
          const { days } = seriesDates();
          if (!days.length) return toast("Elegí al menos un día");
          const sr = store.publishSeries({ ...input, days, weeks: Number(f.weeks.value), backTime: f.withBack.checked ? f.backTime.value : null });
          toast(`¡${sr.rides.length} viajes publicados! 🔁`);
          location.hash = "#/viajes?tab=conductor";
          return;
        }
        const ride = store.publish(input);
        toast("¡Viaje publicado! Lo compartimos en los grupos de tu ruta 🚀");
        location.hash = `#/viaje/${ride.id}`;
      };
    },
  };
}
