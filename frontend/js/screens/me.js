// Perfil propio + verificación de identidad con IA (simulada).
// En producción: foto del DUI/licencia → Claude (visión) extrae datos y valida
// vigencia; selfie → comparación facial; casos dudosos → revisión humana.
import * as store from "../store.js";
import { esc, money, topbar, avatar, stars, toast } from "../ui.js";

const DOCS = [
  { key: "phone", label: "Teléfono (WhatsApp)", icon: "📱" },
  { key: "email", label: "Correo", icon: "✉️" },
  { key: "dui", label: "DUI + selfie", icon: "🪪", needed: "Para reservar y publicar" },
  { key: "license", label: "Licencia de conducir y tarjeta de circulación", icon: "🚗", needed: "Para publicar viajes" },
];

export function main() {
  const s = store.get();
  const me = store.userById("me");
  const v = s.profile.verified;
  const done = DOCS.filter((d) => v[d.key]).length;

  return {
    html: `${topbar({ title: "Perfil" })}
    <div class="page">
      <section class="profile-head">${avatar(me, 84)}<h1>${esc(me.name)}</h1>
        <div>${stars(me.rating)} <span class="muted small">· ${me.reviews} reseñas · ${me.trips} viajes</span></div></section>

      <section class="card">
        <div class="row-between"><strong>Verificación</strong><span class="muted small">${done}/${DOCS.length}</span></div>
        <div class="progress"><span style="width:${(done / DOCS.length) * 100}%"></span></div>
        ${DOCS.map((d) => `<div class="doc-row">
          <span>${d.icon}</span><div class="grow"><div class="small"><strong>${d.label}</strong></div>${d.needed && !v[d.key] ? `<div class="muted xsmall">${d.needed}</div>` : ""}</div>
          ${v[d.key] ? `<span class="badge badge--confirmed">✔︎ Verificado</span>` : `<button class="btn btn--sm btn--primary" data-verify="${d.key}">Verificar</button>`}
        </div>`).join("")}
      </section>

      <section class="card card--row">
        <div><div class="muted small">Saldo de conductor</div><div class="big">${money(store.earnings())}</div><div class="muted xsmall">Se deposita a tu cuenta cada lunes</div></div>
        <div class="right"><div class="muted small">Viajes diarios</div><div class="big">${s.series.filter((x) => x.status === "active").length}</div></div>
      </section>

      <section class="card menu">
        <a href="#/viajes?tab=conductor">🚗 Mis viajes publicados</a>
        <a href="#/diario">🔁 Jalón Diario</a>
        <a href="#/mensajes">💬 Mensajes</a>
        <a href="javascript:void 0" id="wa">🟢 Hablar con Jalón por WhatsApp (agente IA)</a>
        <a href="javascript:void 0" id="reset">↺ Reiniciar datos de demo</a>
      </section>
      <p class="muted xsmall center">Jalón · Piloto El Salvador · Prototipo con datos ficticios</p>
    </div>

    <dialog id="verifyDlg" class="sheet"><div id="verifyBody"></div></dialog>`,
    mount(root) {
      const dlg = root.querySelector("#verifyDlg"), body = root.querySelector("#verifyBody");
      root.querySelectorAll("[data-verify]").forEach((b) => b.onclick = () => openVerify(b.dataset.verify));
      function openVerify(key) {
        const doc = DOCS.find((d) => d.key === key);
        body.innerHTML = `<h2>${doc.icon} ${doc.label}</h2>
          <p class="muted small">Tomale foto de frente, sin reflejos. Nuestra IA lee los datos, revisa que esté vigente y lo compara con tu selfie. Solo lo ve una persona si hay dudas.</p>
          <label class="upload"><input type="file" accept="image/*" capture="environment" hidden /><span>📷 Tomar foto o subir imagen</span></label>
          <button class="btn btn--ghost btn--block" id="useDemo">Usar documento de ejemplo</button>
          <div id="vstate"></div>
          <button class="btn btn--block" id="closeDlg" type="button">Cerrar</button>`;
        dlg.showModal();
        body.querySelector("#closeDlg").onclick = () => dlg.close();
        const run = () => {
          const st = body.querySelector("#vstate");
          const steps = ["Leyendo documento…", "Validando número y vigencia…", key === "dui" ? "Comparando con tu selfie…" : "Revisando categoría de licencia…", "✅ Verificado"];
          steps.forEach((txt, i) => setTimeout(() => {
            st.innerHTML = `<div class="ai-step ${i === steps.length - 1 ? "ok" : ""}">${txt}</div>`;
            if (i === steps.length - 1) { store.verify(key); if (key === "dui") store.verify("dui"); setTimeout(() => { dlg.close(); location.reload(); }, 700); }
          }, i * 700));
        };
        body.querySelector("input[type=file]").onchange = run;
        body.querySelector("#useDemo").onclick = run;
      }
      root.querySelector("#wa").onclick = () => toast("En producción abre WhatsApp con el agente de Jalón");
      root.querySelector("#reset").onclick = () => { if (confirm("¿Borrar reservas, viajes y mensajes de la demo?")) { store.reset(); location.hash = "#/buscar"; location.reload(); } };
    },
  };
}
