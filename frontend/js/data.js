// Datos de referencia: ciudades, puntos de encuentro, distancias y precios.
// Espejo de PRICING.md. Cuando exista backend esto vive en tablas (geo.cities,
// geo.meeting_points, pricing.rules) y la distancia sale de la ruta real.

export const PRICING = {
  suggestedPerKm: 0.045,
  capPerKm: 0.075,
  minSuggested: 1.5,
  minSeat: 1.0,
  feeBase: 0.25,
  feePct: 0.08,
  feeMax: 1.5,
};

const roundTo = (n, step) => Math.round(n / step) * step;
export const round2 = (n) => Math.round(n * 100) / 100;

export const suggestedPrice = (km) => Math.max(PRICING.minSuggested, roundTo(km * PRICING.suggestedPerKm, 0.25));
export const capPrice = (km) => Math.max(PRICING.minSuggested, roundTo(km * PRICING.capPerKm, 0.25));
export const serviceFee = (seat) => round2(Math.min(PRICING.feeMax, roundTo(PRICING.feeBase + PRICING.feePct * seat, 0.05)));

// Ciudades del piloto. `region` agrupa en el selector.
export const CITIES = [
  { id: "ss", name: "San Salvador", region: "Centro", short: "SS" },
  { id: "sa", name: "Santa Ana", region: "Occidente", short: "Santa Ana" },
  { id: "son", name: "Sonsonate", region: "Occidente", short: "Sonsonate" },
  { id: "ahu", name: "Ahuachapán", region: "Occidente", short: "Ahuachapán" },
  { id: "lib", name: "La Libertad (playas)", region: "Costa", short: "La Libertad" },
  { id: "sal", name: "Aeropuerto (SAL)", region: "Costa", short: "Aeropuerto" },
  { id: "sm", name: "San Miguel", region: "Oriente", short: "San Miguel" },
  { id: "usu", name: "Usulután", region: "Oriente", short: "Usulután" },
  { id: "zac", name: "Zacatecoluca", region: "Paracentral", short: "Zacatecoluca" },
  { id: "coj", name: "Cojutepeque", region: "Paracentral", short: "Cojutepeque" },
  { id: "cha", name: "Chalatenango", region: "Norte", short: "Chalatenango" },
  { id: "suc", name: "Suchitoto", region: "Norte", short: "Suchitoto" },
];
export const cityById = (id) => CITIES.find((c) => c.id === id);

// Puntos de encuentro públicos (por validar en campo).
export const POINTS = {
  ss: [
    { id: "ss-metro", name: "Metrocentro San Salvador", hint: "Blvd. Los Héroes, frente a la entrada principal" },
    { id: "ss-galerias", name: "Galerías Escalón", hint: "Paseo General Escalón, bahía de taxis" },
    { id: "ss-masferrer", name: "Redondel Masferrer", hint: "Gasolinera a la orilla del redondel" },
    { id: "ss-multiplaza", name: "Multiplaza", hint: "Antiguo Cuscatlán, entrada por la carretera Panamericana" },
    { id: "ss-ues", name: "UES – Ciudad Universitaria", hint: "Entrada principal, Final 25 Av. Norte" },
    { id: "ss-plazamundo", name: "Plaza Mundo Soyapango", hint: "Entrada del bulevar del Ejército" },
    { id: "ss-tecla", name: "Santa Tecla – Paseo El Carmen", hint: "Parque San Martín" },
    // Polos de empleo (destinos de Jalón Diario)
    { id: "ss-zonarosa", name: "Zona Rosa / San Benito", hint: "Blvd. del Hipódromo", hub: true },
    { id: "ss-wtc", name: "World Trade Center / Torre Futura", hint: "Paseo General Escalón y 89 Av.", hub: true },
    { id: "ss-gobierno", name: "Centro de Gobierno", hint: "Alameda Juan Pablo II", hub: true },
    { id: "ss-merliot", name: "Ciudad Merliot", hint: "Calle Chiltiupán, zona de oficinas", hub: true },
    { id: "ss-sanbartolo", name: "Zona Franca San Bartolo", hint: "Ilopango, portón principal", hub: true },
    { id: "ss-uca", name: "UCA", hint: "Entrada peatonal, Autopista Sur", hub: true },
  ],
  sa: [
    { id: "sa-metro", name: "Metrocentro Santa Ana", hint: "Entrada por el by-pass" },
    { id: "sa-centro", name: "Catedral de Santa Ana", hint: "Parque Libertad" },
    { id: "sa-ues", name: "UES – Facultad de Occidente", hint: "Entrada principal" },
  ],
  son: [
    { id: "son-metro", name: "Metrocentro Sonsonate", hint: "Bahía principal" },
    { id: "son-centro", name: "Parque central de Sonsonate", hint: "Frente a la catedral" },
  ],
  ahu: [{ id: "ahu-centro", name: "Parque central de Ahuachapán", hint: "Frente a la iglesia" }],
  lib: [
    { id: "lib-malecon", name: "Malecón del Puerto de La Libertad", hint: "Entrada del muelle" },
    { id: "lib-tunco", name: "El Tunco", hint: "Entrada desde la carretera del Litoral" },
    { id: "lib-zonte", name: "El Zonte", hint: "Entrada desde la carretera" },
  ],
  sal: [{ id: "sal-terminal", name: "Terminal de pasajeros", hint: "Nivel de salidas, puerta 1" }],
  sm: [
    { id: "sm-metro", name: "Metrocentro San Miguel", hint: "Entrada principal" },
    { id: "sm-ues", name: "UES – Facultad Oriental", hint: "Entrada principal" },
  ],
  usu: [{ id: "usu-centro", name: "Parque central de Usulután", hint: "Frente a la alcaldía" }],
  zac: [{ id: "zac-centro", name: "Parque central de Zacatecoluca", hint: "Frente a la catedral" }],
  coj: [{ id: "coj-centro", name: "Parque central de Cojutepeque", hint: "Frente a la alcaldía" }],
  cha: [{ id: "cha-centro", name: "Parque central de Chalatenango", hint: "Frente a la iglesia" }],
  suc: [{ id: "suc-centro", name: "Parque central de Suchitoto", hint: "Frente a la iglesia Santa Lucía" }],
};
export const pointById = (id) => Object.values(POINTS).flat().find((p) => p.id === id);
export const cityOfPoint = (id) => cityById(id.split("-")[0]);

// Distancia (km) y duración (min) aproximadas por carretera.
const LEGS = [
  ["ss", "sa", 64, 70], ["ss", "son", 65, 75], ["ss", "ahu", 100, 110], ["ss", "lib", 38, 50],
  ["ss", "sal", 42, 45], ["ss", "sm", 138, 150], ["ss", "usu", 110, 115], ["ss", "zac", 55, 60],
  ["ss", "coj", 33, 40], ["ss", "cha", 75, 90], ["ss", "suc", 47, 60], ["sa", "son", 40, 55],
  ["sa", "ahu", 35, 45], ["son", "ahu", 45, 55], ["son", "lib", 70, 80], ["sm", "usu", 40, 50],
  ["zac", "usu", 55, 60], ["sal", "zac", 25, 30], ["sal", "lib", 30, 35],
];
export function leg(a, b) {
  const l = LEGS.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
  return l ? { km: l[2], min: l[3] } : null;
}

// Paradas intermedias típicas de cada corredor (para mostrar "pasa por").
export const VIA = {
  "ss-sa": ["Santa Tecla", "Lourdes Colón", "El Congo"],
  "ss-son": ["Santa Tecla", "Lourdes Colón", "Armenia"],
  "ss-ahu": ["Santa Tecla", "Lourdes Colón", "Santa Ana"],
  "ss-lib": ["Santa Tecla", "Zaragoza"],
  "ss-sm": ["Cojutepeque", "San Vicente (desvío)"],
  "ss-usu": ["Zacatecoluca"],
};
export const via = (a, b) => VIA[`${a}-${b}`] || (VIA[`${b}-${a}`] ? [...VIA[`${b}-${a}`]].reverse() : []);

// Referencias para comparar en la UI (aprox., por validar).
export const COMPARE = {
  "ss-sa": { bus: "$1–2 · 1 h 45", uber: "$35–45" },
  "ss-son": { bus: "$1–2 · 1 h 45", uber: "$35–45" },
  "ss-lib": { bus: "$1 · 1 h 15", uber: "$20–25" },
  "ss-sal": { bus: "—", uber: "$25–35" },
  "ss-sm": { bus: "$3–6 · 3 h", uber: "$80–100" },
  "sa-son": { bus: "$1 · 1 h 15", uber: "$20–25" },
  "ss-ahu": { bus: "$1.50–2.50 · 2 h 30", uber: "$55+" },
};
export const compare = (a, b) => COMPARE[`${a}-${b}`] || COMPARE[`${b}-${a}`] || null;

export const POPULAR = [
  ["ss", "sa"], ["sa", "ss"], ["ss", "son"], ["son", "ss"], ["ss", "lib"], ["ss", "sal"], ["ss", "sm"], ["sa", "son"],
];

export const PREFS = {
  ac: { icon: "❄️", label: "Aire acondicionado" },
  music: { icon: "🎶", label: "Música" },
  quiet: { icon: "🤫", label: "Viaje tranquilo" },
  pets: { icon: "🐶", label: "Mascotas OK" },
  noSmoke: { icon: "🚭", label: "No fumar" },
  bigBag: { icon: "🧳", label: "Maleta grande" },
  surf: { icon: "🏄", label: "Tabla de surf" },
  women: { icon: "👩", label: "Solo mujeres" },
};

// Jalón Diario (inspirado en Kangaride Daily): rutas que el conductor repite
// varios días a la semana hacia polos de empleo. El pasajero reserva cada viaje.
export const DAILY = {
  origins: ["sa", "son", "lib", "coj", "zac", "ahu"],
  hubs: () => POINTS.ss.filter((p) => p.hub),
};
