// Store de demo. Los viajes "del mercado" se generan de forma determinista por
// (origen, destino, fecha), así cualquier búsqueda devuelve resultados estables
// sin una base de datos. Lo que hace el usuario (reservas, viajes publicados,
// mensajes) se guarda en localStorage. Cuando exista la API este módulo se
// reemplaza por llamadas HTTP con la misma forma.
import { leg, suggestedPrice, capPrice, serviceFee, pointById, POINTS, round2, DAILY } from "./data.js";

const KEY = "jalon-demo-v2"; // v2: sin efectivo ni pases

// ---------- Personas (conductores dummy) ----------
export const DRIVERS = [
  { id: "u1", name: "Carlos Menéndez", gender: "m", rating: 4.9, reviews: 132, trips: 210, since: 2025, car: "Toyota Corolla 2019 · gris", prefs: ["ac", "music", "noSmoke"], bio: "Trabajo en San Salvador y vivo en Santa Ana. Salgo puntual, ¡no me esperen tarde! 😄", resp: 98 },
  { id: "u2", name: "Andrea Rivas", gender: "f", rating: 5.0, reviews: 87, trips: 120, since: 2025, car: "Kia Rio 2021 · blanco", prefs: ["ac", "quiet", "noSmoke", "women"], bio: "Enfermera, viajo Sonsonate–San Salvador casi todos los días.", resp: 100 },
  { id: "u3", name: "José Luis Hernández", gender: "m", rating: 4.8, reviews: 64, trips: 95, since: 2025, car: "Toyota Hilux 2018 · negro", prefs: ["ac", "bigBag", "surf", "pets"], bio: "Surfista de fin de semana. Paila para tablas.", resp: 91 },
  { id: "u4", name: "Gabriela Portillo", gender: "f", rating: 4.9, reviews: 51, trips: 70, since: 2026, car: "Hyundai Accent 2020 · rojo", prefs: ["ac", "music", "women"], bio: "Estudio en la UES, regreso a Santa Ana los viernes.", resp: 95 },
  { id: "u5", name: "Mauricio Alvarado", gender: "m", rating: 4.7, reviews: 203, trips: 340, since: 2025, car: "Nissan Sentra 2017 · azul", prefs: ["ac", "noSmoke", "bigBag"], bio: "Viajo seguido al aeropuerto y a San Miguel por trabajo.", resp: 88 },
  { id: "u6", name: "Karla Vásquez", gender: "f", rating: 4.9, reviews: 39, trips: 44, since: 2026, car: "Suzuki Swift 2022 · celeste", prefs: ["music", "noSmoke"], bio: "Diseñadora. Música tranqui y buena plática.", resp: 97 },
  { id: "u7", name: "Daniel Cruz", gender: "m", rating: 4.6, reviews: 18, trips: 22, since: 2026, car: "Mitsubishi Mirage 2020 · plata", prefs: ["ac", "quiet"], bio: "Ingeniero, viajo de lunes a viernes.", resp: 85 },
  { id: "u8", name: "Fátima López", gender: "f", rating: 5.0, reviews: 72, trips: 80, since: 2025, car: "Honda CR-V 2019 · blanco", prefs: ["ac", "bigBag", "pets", "women"], bio: "Mamá y emprendedora. Viajes tranquilos y seguros.", resp: 99 },
  { id: "u9", name: "Ricardo Escobar", gender: "m", rating: 4.8, reviews: 110, trips: 160, since: 2025, car: "Mazda 3 2020 · rojo", prefs: ["ac", "music", "noSmoke"], bio: "Vendedor, recorro occidente toda la semana.", resp: 93 },
  { id: "u10", name: "Sofía Guzmán", gender: "f", rating: 4.9, reviews: 26, trips: 31, since: 2026, car: "Kia Picanto 2023 · amarillo", prefs: ["ac", "quiet", "noSmoke"], bio: "Abogada. Salgo temprano.", resp: 96 },
  { id: "u11", name: "Óscar Bonilla", gender: "m", rating: 4.7, reviews: 58, trips: 76, since: 2025, car: "Toyota Yaris 2018 · gris", prefs: ["music", "pets"], bio: "Voy a ver a mi familia a Usulután cada fin de semana.", resp: 90 },
  { id: "u12", name: "Michelle Flores", gender: "f", rating: 4.8, reviews: 44, trips: 57, since: 2026, car: "Hyundai Tucson 2021 · negro", prefs: ["ac", "surf", "bigBag"], bio: "Fines de semana en El Tunco 🌊", resp: 94 },
];
export const ME = { id: "me", name: "Alex Martínez", gender: "f", rating: 4.9, reviews: 12, trips: 15, since: 2026, car: "Toyota Corolla 2020 · blanco", prefs: ["ac", "music", "noSmoke"], bio: "", resp: 100 };
const PASSENGERS = [
  { id: "p1", name: "Luis Aguilar", rating: 4.8 }, { id: "p2", name: "Valeria Mejía", rating: 5.0 },
  { id: "p3", name: "Jonathan Peña", rating: 4.7 }, { id: "p4", name: "Paola Rosales", rating: 4.9 },
  { id: "p5", name: "Kevin Orellana", rating: 4.6 }, { id: "p6", name: "Andrea Campos", rating: 5.0 },
  { id: "p7", name: "Diego Henríquez", rating: 4.9 }, { id: "p8", name: "Tatiana Molina", rating: 4.8 },
];
export const userById = (id) => (id === "me" ? { ...ME, ...state.profile } : DRIVERS.find((d) => d.id === id) || PASSENGERS.find((p) => p.id === id));

const REVIEWS = [
  "Súper puntual y manejó con mucho cuidado. 100 % recomendado.",
  "Muy amable, el carro limpio y con aire. Volvería a viajar.",
  "Excelente plática, el viaje se hizo corto.",
  "Me esperó 5 minutos porque me atrasé, muy buena onda.",
  "Todo bien, llegamos antes de lo esperado.",
  "Respetó el punto de encuentro y avisó por el chat cuando iba en camino.",
];
export function reviewsFor(userId) {
  const r = rng(hash(userId + "rev"));
  return Array.from({ length: 3 }, (_, i) => ({
    author: PASSENGERS[Math.floor(r() * PASSENGERS.length)].name.split(" ")[0],
    stars: r() > 0.2 ? 5 : 4,
    text: REVIEWS[(Math.floor(r() * REVIEWS.length) + i) % REVIEWS.length],
    ago: `hace ${1 + Math.floor(r() * 8)} semanas`,
  }));
}

// ---------- PRNG determinista ----------
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

// ---------- Fechas (siempre hora local de El Salvador) ----------
export const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseYmd = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const today = () => ymd(new Date());
export const departDate = (ride) => { const [h, m] = ride.time.split(":").map(Number); const d = parseYmd(ride.date); d.setHours(h, m); return d; };
export const arriveDate = (ride) => new Date(departDate(ride).getTime() + ride.min * 60000);

// ---------- Generador de viajes del mercado ----------
const HOT = new Set(["ss-sa", "sa-ss", "ss-son", "son-ss"]);
function volume(from, to, weekend) {
  const k = `${from}-${to}`;
  if (HOT.has(k)) return weekend ? [3, 5] : [6, 9];
  if (["ss-lib", "lib-ss"].includes(k)) return weekend ? [5, 7] : [1, 3];
  if (["ss-sal", "sal-ss", "ss-sm", "sm-ss", "sa-son", "son-sa"].includes(k)) return [2, 4];
  return [0, 2];
}
function timesFor(r, from, to, weekend, n) {
  const toCapital = to === "ss";
  const out = [];
  for (let i = 0; i < n; i++) {
    let h, m = pick(r, [0, 0, 15, 30, 30, 45]);
    if (weekend) h = 6 + Math.floor(r() * 11);
    else if (toCapital) h = r() < 0.65 ? 4 + Math.floor(r() * 4) : 12 + Math.floor(r() * 7);
    else h = r() < 0.65 ? 16 + Math.floor(r() * 4) : 6 + Math.floor(r() * 6);
    if (h === 4) m = 45;
    out.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
  }
  return out.sort();
}

function generate(from, to, date) {
  const l = leg(from, to);
  if (!l) return [];
  const r = rng(hash(`${from}|${to}|${date}`));
  const dow = parseYmd(date).getDay();
  const weekend = dow === 0 || dow === 6;
  const [lo, hi] = volume(from, to, weekend);
  const n = lo + Math.floor(r() * (hi - lo + 1));
  const times = timesFor(r, from, to, weekend, n);
  const sug = suggestedPrice(l.km), cap = capPrice(l.km);
  return times.map((time, i) => {
    const driver = pick(r, DRIVERS);
    const seats = pick(r, [3, 3, 3, 4, 2]);
    const taken = Math.min(seats, Math.floor(r() * (seats + 1)));
    const delta = pick(r, [0, 0, 0, -0.25, -0.25, -0.5, 0.25, 0.5, 0.75, 1]); // cada conductor pone su precio
    const price = Math.min(cap, Math.max(1, round2(sug + delta)));
    const fromPt = pick(r, POINTS[from]).id, toPt = pick(r, POINTS[to]).id;
    const women = driver.gender === "f" && driver.prefs.includes("women") && r() < 0.6;
    return {
      id: `g~${from}~${to}~${date}~${i}`,
      driverId: driver.id, from, to, fromPt, toPt, date, time,
      km: l.km, min: l.min + Math.floor(r() * 15),
      seats, baseTaken: taken, price,
      instant: r() < 0.7, women,
      prefs: driver.prefs.filter((p) => p !== "women"),
      recurring: false,
      note: r() < 0.3 ? pick(r, ["Salgo puntual, avisen si se atrasan.", "Puedo dejar en la entrada de la UES.", "Espacio para una maleta mediana por persona.", "Paso por Lourdes por si a alguien le queda mejor."]) : "",
      passengers: PASSENGERS.slice(0, taken).map((p) => p.id),
    };
  });
}

// ---------- Estado persistente ----------
const empty = () => ({
  profile: { verified: { phone: true, email: true, dui: false, license: false }, driverMode: false, wallet: 0 },
  bookings: [],          // reservas como pasajero
  published: [],         // viajes publicados como conductor
  requests: [],          // solicitudes de pasajeros a mis viajes (demo)
  threads: [],           // chats
  alerts: [],            // "avísame cuando haya un viaje"
  recent: [],            // búsquedas recientes
  series: [],            // viajes diarios que publiqué (cada fecha es un viaje aparte)
  seq: 100,
  seeded: false,
});
let state = load();
function load() {
  try { return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return empty(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* modo privado */ } }
export const get = () => state;
export function reset() { state = empty(); seed(); save(); }
const nextId = (p) => `${p}${++state.seq}`;

// ---------- Viajes ----------
export const HOLDS = ["confirmed", "pending", "awaiting_payment"]; // estados que apartan asiento
export function rideById(id) {
  if (id.startsWith("s~")) { const r = seriesRide(id); return r ? decorate(r) : null; }
  if (id.startsWith("g~")) {
    const [, from, to, date, i] = id.split("~");
    const r = generate(from, to, date)[Number(i)];
    return r ? decorate(r) : null;
  }
  const r = state.published.find((x) => x.id === id);
  return r ? decorate(r) : null;
}
function decorate(r) {
  const mine = state.bookings.filter((b) => b.rideId === r.id && HOLDS.includes(b.status));
  const reqs = state.requests.filter((q) => q.rideId === r.id && q.status === "accepted");
  const taken = (r.baseTaken || 0) + mine.reduce((s, b) => s + b.seats, 0) + reqs.reduce((s, q) => s + q.seats, 0);
  return { ...r, taken, left: Math.max(0, r.seats - taken), fee: serviceFee(r.price) };
}

export function search({ from, to, date, seats = 1, women = false }) {
  const now = new Date();
  const list = [...generate(from, to, date), ...seriesRidesOn(from, to, date), ...state.published.filter((p) => p.from === from && p.to === to && p.date === date && p.status !== "cancelled")]
    .map(decorate)
    .filter((r) => departDate(r) > now)
    .filter((r) => !women || r.women)
    .sort((a, b) => a.time.localeCompare(b.time));
  return list.map((r) => ({ ...r, fits: r.left >= seats }));
}

// Precio "desde" real: el más barato publicado en los próximos días.
export function fromPrice(from, to, days = 3) {
  const prices = [];
  for (let i = 0; i < days; i++) prices.push(...search({ from, to, date: ymd(addDays(new Date(), i)) }).map((r) => r.price));
  const l = leg(from, to);
  return prices.length ? Math.min(...prices) : l ? suggestedPrice(l.km) : null;
}

export function nextDaysWithRides(from, to, date, days = 3) {
  const out = [];
  for (let i = 1; i <= days; i++) {
    const d = ymd(addDays(parseYmd(date), i));
    const n = search({ from, to, date: d }).length;
    if (n) out.push({ date: d, n });
  }
  return out;
}

export function rememberSearch(q) {
  state.recent = [q, ...state.recent.filter((x) => !(x.from === q.from && x.to === q.to))].slice(0, 4);
  save();
}

// ---------- Reservas (pasajero) ----------
export function book({ rideId, seats, pay }) {
  const ride = rideById(rideId);
  if (!ride || ride.left < seats) throw new Error("Ya no hay asientos suficientes.");
  const fee = round2(ride.fee * seats);
  const b = {
    id: nextId("b"), rideId, seats, pay,
    seatTotal: round2(ride.price * seats), fee, total: round2(ride.price * seats + fee),
    status: pay === "transfer" ? "awaiting_payment" : ride.instant ? "confirmed" : "pending",
    ref: `JALON-${String(state.seq).padStart(5, "0")}`,
    createdAt: new Date().toISOString(),
  };
  state.bookings.unshift(b);
  if (b.status === "awaiting_payment") { save(); return b; }
  ensureThread(rideId, ride.driverId, ride.instant
    ? `¡Hola! Ya vi tu reserva 🙌 Nos vemos en ${pointById(ride.fromPt).name} a las ${ride.time}.`
    : "¡Hola! Recibí tu solicitud, en un ratito la confirmo.");
  save();
  return b;
}
export const bookingById = (id) => state.bookings.find((b) => b.id === id);
export function confirmPending(id) { const b = bookingById(id); if (b) { b.status = "confirmed"; save(); } }
// La transferencia llegó (en producción: conciliación automática con el estado de cuenta)
export function transferReceived(id) {
  const b = bookingById(id); if (!b) return;
  const ride = rideById(b.rideId);
  b.status = ride.instant ? "confirmed" : "pending";
  ensureThread(b.rideId, ride.driverId, ride.instant ? `¡Hola! Ya vi tu reserva 🙌 Nos vemos en ${pointById(ride.fromPt).name} a las ${ride.time}.` : "¡Hola! Recibí tu solicitud, en un ratito la confirmo.");
  save();
}
export function cancelBooking(id) {
  const b = bookingById(id); if (!b) return null;
  const ride = rideById(b.rideId);
  const hours = (departDate(ride) - new Date()) / 36e5;
  b.refund = hours > 24 ? b.seatTotal : round2(b.seatTotal / 2);
  b.status = "cancelled";
  save();
  return b;
}
export function rateBooking(id, stars, text) { const b = bookingById(id); if (b) { b.rating = { stars, text }; save(); } }

// ---------- Viajes publicados (conductor) ----------
export function publish(input) {
  const l = leg(input.from, input.to);
  const ride = {
    id: nextId("r"), driverId: "me", status: "active",
    from: input.from, to: input.to, fromPt: input.fromPt, toPt: input.toPt,
    date: input.date, time: input.time, km: l.km, min: l.min,
    seats: input.seats, baseTaken: 0, price: input.price, instant: input.instant, women: input.women,
    prefs: input.prefs || [], recurring: !!input.recurring, series: input.series || null, note: input.note || "", passengers: [],
    createdAt: new Date().toISOString(),
  };
  state.published.push(ride);
  state.published.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  state.profile.driverMode = true;
  save();
  return ride;
}
export function cancelPublished(id) { const r = state.published.find((x) => x.id === id); if (r) { r.status = "cancelled"; save(); } }
export const requestsFor = (rideId) => state.requests.filter((q) => q.rideId === rideId);
export function simulateRequest(rideId) {
  const ride = rideById(rideId);
  const used = requestsFor(rideId).map((q) => q.userId);
  const p = PASSENGERS.find((x) => !used.includes(x.id));
  if (!p || ride.left < 1) return null;
  const q = { id: nextId("q"), rideId, userId: p.id, seats: 1, status: ride.instant ? "accepted" : "pending", at: new Date().toISOString() };
  state.requests.push(q);
  save();
  return q;
}
export function answerRequest(id, accept) {
  const q = state.requests.find((x) => x.id === id);
  if (q) { q.status = accept ? "accepted" : "declined"; save(); }
}
export function earnings() {
  const acc = state.requests.filter((q) => q.status === "accepted");
  return round2(acc.reduce((s, q) => s + rideById(q.rideId).price * q.seats, 0));
}

// ---------- Mensajes ----------
const PHONE = /(\+?503[\s-]?)?\b[267]\d{3}[\s-]?\d{4}\b/g;
const LINK = /(https?:\/\/\S+|www\.\S+|wa\.me\/\S+)/gi;
export function moderate(text, unlocked) {
  if (unlocked) return { text, flagged: false };
  const clean = text.replace(PHONE, "•••• ••••").replace(LINK, "[enlace oculto]");
  return { text: clean, flagged: clean !== text };
}
function ensureThread(rideId, withId, firstMsg) {
  let t = state.threads.find((x) => x.rideId === rideId && x.with === withId);
  if (!t) { t = { id: nextId("t"), rideId, with: withId, messages: [], unread: 0 }; state.threads.unshift(t); }
  if (firstMsg) { t.messages.push({ from: withId, text: firstMsg, at: new Date().toISOString() }); t.unread++; }
  return t;
}
export const threadById = (id) => state.threads.find((t) => t.id === id);
export function openThread(rideId, withId) { const t = ensureThread(rideId, withId); save(); return t; }
export function threadUnlocked(t) {
  return state.bookings.some((b) => b.rideId === t.rideId && b.status === "confirmed");
}
export function sendMessage(threadId, text) {
  const t = threadById(threadId);
  const m = moderate(text, threadUnlocked(t));
  t.messages.push({ from: "me", text: m.text, at: new Date().toISOString(), flagged: m.flagged });
  save();
  return m;
}
const REPLIES = ["¡Perfecto! 👍", "Sí, ahí nos vemos.", "Dale, cualquier cosa me escribes por aquí.", "Va, te aviso cuando vaya saliendo.", "¡Claro! Sin problema."];
export function fakeReply(threadId) {
  const t = threadById(threadId);
  t.messages.push({ from: t.with, text: REPLIES[t.messages.length % REPLIES.length], at: new Date().toISOString() });
  save();
}
export function markRead(id) { const t = threadById(id); if (t && t.unread) { t.unread = 0; save(); } }
export const unreadCount = () => state.threads.reduce((s, t) => s + (t.unread || 0), 0);

// ---------- Alertas y verificación ----------
export function addAlert(q) { state.alerts.push({ ...q, at: new Date().toISOString() }); save(); }
export function verify(doc) { state.profile.verified[doc] = true; save(); }

// ---------- Jalón Diario ----------
// Para el pasajero no hay planes: cada viaje se reserva y paga por separado.
// Lo "diario" es para el conductor: publica una serie (días + horas) y se crea
// un viaje independiente por cada fecha.
const DOWS = [1, 2, 3, 4, 5];
export function dailyRoutes(origin, hubId) {
  const l = leg(origin, "ss");
  if (!l) return [];
  const r = rng(hash(`daily|${origin}|${hubId}`));
  const n = Math.floor(r() * 3); // 0–2 conductores por (origen, polo)
  return Array.from({ length: n }, (_, i) => {
    const driver = pick(r, DRIVERS);
    const h = 4 + Math.floor(r() * 3), m = pick(r, [15, 30, 45]);
    const back = 16 + Math.floor(r() * 2), bm = pick(r, [0, 30]);
    const price = Math.min(capPrice(l.km), Math.max(1, suggestedPrice(l.km) + pick(r, [0, 0, -0.25, 0.25])));
    return {
      key: `${origin}~${hubId}~${i}`, driverId: driver.id, origin, hubId,
      fromPt: pick(r, POINTS[origin]).id,
      out: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
      back: `${back}:${String(bm).padStart(2, "0")}`,
      days: r() < 0.8 ? DOWS : [1, 2, 3, 4],
      seats: pick(r, [3, 3, 4]), price, km: l.km, min: l.min + 10,
      women: driver.gender === "f" && driver.prefs.includes("women") && r() < 0.5,
    };
  }).sort((a, b) => a.out.localeCompare(b.out));
}
// id: s~origen~polo~i~fecha~(i|v)  (ida al polo o vuelta al origen)
function seriesRide(id) {
  const [, origin, hubId, i, date, dir] = id.split("~");
  const sr = dailyRoutes(origin, hubId).find((x) => x.key === `${origin}~${hubId}~${i}`);
  if (!sr || !sr.days.includes(parseYmd(date).getDay())) return null;
  const r = rng(hash(id));
  const out = dir === "i";
  const driver = DRIVERS.find((d) => d.id === sr.driverId);
  return {
    id, driverId: sr.driverId, series: sr.key,
    from: out ? origin : "ss", to: out ? "ss" : origin,
    fromPt: out ? sr.fromPt : hubId, toPt: out ? hubId : sr.fromPt,
    date, time: out ? sr.out : sr.back, km: sr.km, min: sr.min,
    seats: sr.seats, baseTaken: Math.floor(r() * sr.seats), price: sr.price,
    instant: true, women: sr.women, prefs: driver.prefs.filter((p) => p !== "women"),
    recurring: true, days: sr.days, note: "", passengers: PASSENGERS.slice(3, 3 + Math.floor(r() * 2)).map((p) => p.id),
  };
}
export const seriesRideId = (sr, date, dir) => `s~${sr.key}~${date}~${dir}`;
function seriesRidesOn(from, to, date) {
  const dow = parseYmd(date).getDay();
  const origin = to === "ss" ? from : from === "ss" ? to : null;
  if (!origin || !DAILY.origins.includes(origin)) return [];
  const dir = to === "ss" ? "i" : "v";
  return DAILY.hubs().flatMap((h) => dailyRoutes(origin, h.id))
    .filter((sr) => sr.days.includes(dow))
    .map((sr) => seriesRide(seriesRideId(sr, date, dir)));
}
// Próximas fechas hábiles de una serie (para que el pasajero reserve día por día)
export function nextDates(days, n = 5) {
  const out = [];
  for (let i = 0; out.length < n && i < 21; i++) {
    const d = addDays(new Date(), i);
    if (days.includes(d.getDay())) out.push(ymd(d));
  }
  return out;
}

// Conductor: publicar una serie → un viaje por fecha (ida y, si quiere, regreso)
export function publishSeries(input) {
  const sid = nextId("s");
  const start = parseYmd(input.date);
  const ids = [];
  for (let i = 0; i < input.weeks * 7; i++) {
    const d = addDays(start, i);
    if (!input.days.includes(d.getDay())) continue;
    const date = ymd(d);
    if (date === today() && input.time <= `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`) continue;
    ids.push(publish({ ...input, date, recurring: true, series: sid }).id);
    if (input.backTime) ids.push(publish({ ...input, from: input.to, to: input.from, fromPt: input.toPt, toPt: input.fromPt, time: input.backTime, date, recurring: true, series: sid }).id);
  }
  state.series.unshift({ id: sid, from: input.from, to: input.to, days: input.days, time: input.time, backTime: input.backTime || null, weeks: input.weeks, price: input.price, status: "active", rides: ids, createdAt: new Date().toISOString() });
  save();
  return state.series[0];
}
export function cancelSeries(id) {
  const sr = state.series.find((x) => x.id === id); if (!sr) return;
  sr.status = "cancelled";
  sr.rides.forEach((rid) => { const r = state.published.find((x) => x.id === rid); if (r && departDate(r) > new Date()) r.status = "cancelled"; });
  save();
}

// ---------- Semilla de demo ----------
function seed() {
  if (state.seeded) return;
  state.seeded = true;
  const t = new Date();
  // Una reserva próxima (mañana SS → Santa Ana por la tarde) y una pasada (para calificar).
  for (let i = 1; i < 6; i++) {
    const d = ymd(addDays(t, i));
    const r = generate("ss", "sa", d).map(decorate).find((x) => x.left > 0 && x.instant);
    if (r) {
      const fee = serviceFee(r.price);
      state.bookings.push({ id: "b1", rideId: r.id, seats: 1, pay: "card", seatTotal: r.price, fee, total: round2(r.price + fee), status: "confirmed", createdAt: new Date().toISOString() });
      ensureThread(r.id, r.driverId, `¡Hola Alex! Te espero en ${pointById(r.fromPt).name}. Voy en un ${userById(r.driverId).car} 🚗`);
      break;
    }
  }
  const past = { id: "r1", driverId: "u2", status: "done", from: "son", to: "ss", fromPt: "son-metro", toPt: "ss-metro", date: ymd(addDays(t, -3)), time: "05:45", km: 65, min: 75, seats: 3, baseTaken: 2, price: 3, instant: true, women: true, prefs: ["ac", "quiet"], recurring: true, note: "", passengers: ["p2", "p4"] };
  state.published.push(past); // vive en "published" solo como contenedor de demo; driverId u2
  state.bookings.push({ id: "b0", rideId: "r1", seats: 1, pay: "card", seatTotal: 3, fee: 0.5, total: 3.5, status: "completed", createdAt: past.date });
}
seed();
save();
