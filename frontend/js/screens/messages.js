import * as store from "../store.js";
import { cityById } from "../data.js";
import { esc, topbar, avatar, shortName, fmtDay, fmtTime, toast } from "../ui.js";

function rideLabel(rideId) {
  const r = store.rideById(rideId);
  return r ? `${cityById(r.from).short} → ${cityById(r.to).short} · ${fmtDay(r.date)} ${fmtTime(r.time)}` : "";
}

export function inbox() {
  const threads = store.get().threads;
  return {
    html: `${topbar({ title: "Mensajes" })}
    <div class="page">
      ${threads.length ? threads.map((t) => {
        const u = store.userById(t.with);
        const last = t.messages[t.messages.length - 1];
        return `<a class="thread" href="#/chat/${t.id}">${avatar(u, 44)}
          <div class="grow"><div class="row-between"><strong>${esc(shortName(u))}</strong>${t.unread ? `<span class="dot-badge">${t.unread}</span>` : ""}</div>
          <div class="muted xsmall">${esc(rideLabel(t.rideId))}</div>
          <div class="small ellipsis">${last ? esc((last.from === "me" ? "Vos: " : "") + last.text) : "<span class='muted'>Sin mensajes</span>"}</div></div></a>`;
      }).join("") : `<div class="empty"><div class="empty-ico">💬</div><h2>Sin mensajes</h2><p class="muted">Cuando reserves un viaje, aquí vas a poder hablar con el conductor.</p></div>`}
    </div>`,
  };
}

export function newChat({ id }) {
  const r = store.rideById(id);
  if (!r) return { redirect: "/mensajes" };
  const t = store.openThread(r.id, r.driverId);
  return { redirect: `/chat/${t.id}` };
}

export function chat({ id }) {
  const t = store.threadById(id);
  if (!t) return { redirect: "/mensajes" };
  store.markRead(id);
  const u = store.userById(t.with);
  const unlocked = store.threadUnlocked(t);
  const quick = ["Ya voy en camino 🚶", "Llego en 5 min", "¿Dónde estás exactamente?", "¿Puedo llevar una maleta?"];

  return {
    html: `${topbar({ back: "#/mensajes", title: shortName(u) })}
    <div class="chat-head muted xsmall">${esc(rideLabel(t.rideId))}</div>
    <div class="chat" id="chat">
      ${unlocked ? "" : `<div class="notice notice--info xsmall">🔒 Por tu seguridad, los números de teléfono y enlaces se ocultan hasta que la reserva esté confirmada. Pagá siempre dentro de Jalón.</div>`}
      ${t.messages.map(bubble).join("")}
    </div>
    <div class="chat-quick">${quick.map((q) => `<button class="chip chip--btn" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>
    <form class="chat-input" id="chatForm"><input name="m" placeholder="Escribí un mensaje…" autocomplete="off" /><button class="btn btn--primary">➤</button></form>`,
    mount(root) {
      const box = root.querySelector("#chat");
      box.scrollTop = box.scrollHeight;
      const f = root.querySelector("#chatForm");
      const send = (text) => {
        if (!text.trim()) return;
        const m = store.sendMessage(t.id, text.trim());
        if (m.flagged) toast("🛡️ Ocultamos un teléfono o enlace: se compartirán al confirmar la reserva");
        rerender();
        setTimeout(() => { store.fakeReply(t.id); rerender(); }, 1400);
      };
      const rerender = () => {
        box.innerHTML = box.querySelector(".notice")?.outerHTML || "";
        box.innerHTML += store.threadById(t.id).messages.map(bubble).join("");
        box.scrollTop = box.scrollHeight;
        store.markRead(t.id);
      };
      f.onsubmit = (e) => { e.preventDefault(); send(f.m.value); f.m.value = ""; };
      root.querySelectorAll("[data-q]").forEach((b) => b.onclick = () => send(b.dataset.q));
    },
  };
}

const bubble = (m) => `<div class="bubble ${m.from === "me" ? "bubble--me" : ""}">${esc(m.text)}${m.flagged ? `<div class="xsmall muted">🛡️ moderado</div>` : ""}<span class="bubble-time">${new Date(m.at).toLocaleTimeString("es-SV", { hour: "numeric", minute: "2-digit" })}</span></div>`;
