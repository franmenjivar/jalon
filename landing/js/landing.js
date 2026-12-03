// Landing de Jalón. PRICING debe coincidir con frontend/js/data.js y PRICING.md.
(function () {
  const APP = "../frontend/index.html";
  const PRICING = { suggestedPerKm: 0.045, minSuggested: 1.5, feeBase: 0.25, feePct: 0.08, feeMax: 1.5, gasPerKm: 1.08 / 12 };
  const r25 = (n) => Math.round(n / 0.25) * 0.25;
  const r05 = (n) => Math.round(n / 0.05) * 0.05;
  const seatPrice = (km) => Math.max(PRICING.minSuggested, r25(km * PRICING.suggestedPerKm));
  const fee = (p) => Math.min(PRICING.feeMax, r05(PRICING.feeBase + PRICING.feePct * p));
  const money = (n) => "$" + n.toFixed(2);

  const CITIES = { ss: "San Salvador", sa: "Santa Ana", son: "Sonsonate", ahu: "Ahuachapán", lib: "La Libertad (playas)", sal: "Aeropuerto (SAL)", sm: "San Miguel", usu: "Usulután", zac: "Zacatecoluca", coj: "Cojutepeque", cha: "Chalatenango", suc: "Suchitoto" };
  const ROUTES = [
    { a: "ss", b: "sa", km: 64, bus: "$1–2", uber: "$35–45", hot: true },
    { a: "ss", b: "son", km: 65, bus: "$1–2", uber: "$35–45", hot: true },
    { a: "ss", b: "lib", km: 38, bus: "$1", uber: "$20–25" },
    { a: "ss", b: "sal", km: 42, bus: "—", uber: "$25–35" },
    { a: "sa", b: "son", km: 40, bus: "$1", uber: "$20–25" },
    { a: "ss", b: "ahu", km: 100, bus: "$1.50–2.50", uber: "$55+" },
    { a: "ss", b: "sm", km: 138, bus: "$3–6", uber: "$80–100" },
  ];

  // Menú móvil
  const toggle = document.querySelector(".nav__toggle");
  toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll(".nav__links a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("nav-open")));

  // Buscador del hero → app
  const sFrom = document.getElementById("sFrom"), sTo = document.getElementById("sTo"), sDate = document.getElementById("sDate");
  const opts = (sel) => Object.entries(CITIES).map(([id, n]) => `<option value="${id}" ${id === sel ? "selected" : ""}>${n}</option>`).join("");
  sFrom.innerHTML = opts("ss");
  sTo.innerHTML = opts("sa");
  const t = new Date(); t.setDate(t.getDate() + 1);
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  sDate.value = ymd(t);
  sDate.min = ymd(new Date());
  const hint = () => {
    const r = ROUTES.find((x) => (x.a === sFrom.value && x.b === sTo.value) || (x.b === sFrom.value && x.a === sTo.value));
    document.getElementById("sHint").innerHTML = r ? `Desde <strong>${money(seatPrice(r.km))}</strong> por asiento (cada conductor pone su precio) · Uber ${r.uber}` : "";
  };
  sFrom.onchange = sTo.onchange = hint; hint();
  document.getElementById("sSwap").onclick = () => { const a = sFrom.value; sFrom.value = sTo.value; sTo.value = a; hint(); };
  document.getElementById("heroSearch").addEventListener("submit", (e) => {
    e.preventDefault();
    if (sFrom.value === sTo.value) { document.getElementById("sHint").textContent = "Elegí un destino distinto al origen."; return; }
    location.href = `${APP}#/resultados?from=${sFrom.value}&to=${sTo.value}&date=${sDate.value}&seats=1`;
  });

  // Cómo funciona: pestañas
  document.querySelectorAll("[data-how]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-how]").forEach((x) => x.classList.toggle("is-active", x === b));
    document.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.how));
  }));

  // Tabla de rutas
  document.getElementById("routesBody").innerHTML = ROUTES.map((r) => {
    const p = seatPrice(r.km);
    return `<tr>
      <td><strong>${CITIES[r.a]} ↔ ${CITIES[r.b].replace(" (playas)", "")}</strong>${r.hot ? ' <span class="tag">Más viajes</span>' : ""}</td>
      <td>${r.km} km</td>
      <td class="price">${money(p)}</td>
      <td>${r.bus}</td>
      <td class="strike">${r.uber}</td>
      <td><a href="${APP}#/resultados?from=${r.a}&to=${r.b}&date=${ymd(t)}&seats=1">Ver viajes →</a></td>
    </tr>`;
  }).join("");

  // Calculadora de conductor
  const cRoute = document.getElementById("cRoute"), cSeats = document.getElementById("cSeats"), cTrips = document.getElementById("cTrips");
  cRoute.innerHTML = ROUTES.map((r, i) => `<option value="${i}">${CITIES[r.a]} ↔ ${CITIES[r.b].replace(" (playas)", "")}</option>`).join("");
  const calc = () => {
    const r = ROUTES[cRoute.value];
    const seats = Number(cSeats.value), trips = Number(cTrips.value);
    const fill = 0.7; // ocupación esperada
    const month = seatPrice(r.km) * seats * fill * trips * 4.3;
    const gas = r.km * PRICING.gasPerKm * trips * 4.3;
    document.getElementById("cSeatsOut").textContent = seats;
    document.getElementById("cTripsOut").textContent = trips;
    document.getElementById("cMonth").textContent = "$" + Math.round(month);
    document.getElementById("cGas").textContent = "$" + Math.round(gas);
    document.getElementById("cNote").textContent = month >= gas
      ? `Con ${Math.round(fill * 100)} % de ocupación cubrís toda tu gasolina y parte del mantenimiento.`
      : `Cubrís el ${Math.round((month / gas) * 100)} % de tu gasolina (con ${Math.round(fill * 100)} % de ocupación).`;
  };
  [cRoute, cSeats, cTrips].forEach((el) => el.addEventListener("input", calc));
  calc();

  // "Quiero info" de empresas → preselecciona rol
  document.querySelectorAll("[data-role]").forEach((a) => a.addEventListener("click", () => {
    const sel = document.querySelector("#waitlist [name=role]");
    sel.value = a.dataset.role;
  }));

  // Lista de espera (demo: localStorage). En producción → backend + WhatsApp de bienvenida.
  document.getElementById("waitlist").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const lead = Object.fromEntries(new FormData(f));
    lead.at = new Date().toISOString();
    try {
      const all = JSON.parse(localStorage.getItem("jalon-waitlist") || "[]");
      all.push(lead);
      localStorage.setItem("jalon-waitlist", JSON.stringify(all));
    } catch { /* modo privado */ }
    f.reset();
    document.getElementById("wlMsg").innerHTML = `¡Listo, ${lead.name.split(" ")[0]}! 🙌 Te escribimos al WhatsApp cuando arranquemos. Mientras tanto, <a href="${APP}">probá la app demo</a>.`;
  });
})();
