# Jalón — Plan de producto

> *Jalón*: en El Salvador, "¿me das jalón?" significa "¿me llevas?".
> Carpooling interurbano para compartir el costo del viaje. Piloto en El Salvador, con la visión de crecer a Centroamérica.

## 1. Qué es (y qué no)

Es un **marketplace de asientos libres**, igual que BlaBlaCar (Europa, desde 2006), Poparide (Canadá, desde 2013) y Kangaride/Amigo Express (Quebec, desde 2000). La persona que conduce ya iba a hacer el viaje: publica sus asientos vacíos y los pasajeros los reservan para dividir el costo.

- **No es Uber.** No hay conductores profesionales ni viajes a pedido dentro de la ciudad. Son viajes **entre ciudades**, con hora fija y publicados con anticipación.
- **Por ley y por diseño, nadie gana dinero manejando.** El precio por asiento tiene un **tope** que solo cubre la gasolina y el desgaste (ver `PRICING.md`). Con eso queda claro que se comparte un gasto y que no es transporte remunerado de pasajeros, que el VMT regula aparte. **Esto hay que validarlo con un abogado antes del lanzamiento.**

## 2. Lo que se copia tal cual de los modelos probados

| Mecánica | Origen | En Jalón |
|---|---|---|
| El conductor publica ruta, hora, asientos y precio | BlaBlaCar / Poparide | Igual. Además, **se puede publicar escribiendo en lenguaje natural o por WhatsApp** y la IA llena el formulario |
| El conductor pone su precio; la plataforma sugiere uno y fija un tope | BlaBlaCar / Poparide | El conductor fija el precio por asiento; sugerido $0.045/km y tope de $0.075/km. Se comunica "desde $3" |
| Puntos de encuentro públicos y conocidos | Kangaride | Centros comerciales, universidades y parques centrales (ver §4) |
| Tarifa de servicio que paga el pasajero | BlaBlaCar / Poparide | $0.25 + 8 % del asiento (≈ $0.50 en San Salvador–Santa Ana) |
| Reserva instantánea o con aprobación | BlaBlaCar | Igual, lo elige el conductor |
| Perfiles verificados y reseñas mutuas | Todos | DUI y licencia verificados por IA, y reseñas después de cada viaje |
| **Daily Carpool**: commute con conductores verificados y alianza con polos de empleo (MOBA en Montreal) | Kangaride Daily | **Jalón Diario**: el conductor publica su ruta recurrente una sola vez y se crean los viajes de las próximas semanas, con destinos en los polos de empleo de San Salvador. Sin planes: el pasajero reserva cada viaje (ver §3b) |
| Política de cancelación con penalización | Poparide | Gratis hasta 24 h antes; después se cobra el 50 % del asiento |

## 3. Lo que se tropicaliza

- **Cero efectivo.** Solo **tarjeta** (Wompi/N1co) o **transferencia** (Transfer365) dentro de la app. Así Jalón controla cada pago, la tarifa de servicio y los reembolsos, y se pueden aplicar las penalidades por cancelar o no presentarse. La transferencia aparta el asiento 30 minutos y se concilia automáticamente.
- **WhatsApp primero.** Notificaciones, soporte y publicación de viajes van por la API de WhatsApp Business, con un agente de IA. La app y la web existen, pero el día a día pasa por WhatsApp.
- **Solo mujeres.** Una conductora puede publicar viajes solo para mujeres. Es clave para la confianza y como diferenciador.
- **Compartir el viaje en vivo** con la familia, con un enlace de seguimiento y un botón de emergencia (911 / PNC).
- **Viajes diarios (commute).** Gran parte de la demanda es gente que trabaja o estudia en San Salvador y vive en Santa Ana, Sonsonate, La Libertad o Cojutepeque. Los viajes se pueden publicar como recurrentes (lunes a viernes, 5:30 a. m.).
- **Aeropuerto.** Las rutas al aeropuerto (SAL) van con maleta grande incluida, y hay una ruta frecuente con la diáspora que viene de visita.
- **Playa los fines de semana.** El Tunco, El Zonte y el Puerto de La Libertad (el *Surf City*), con espacio para tablas de surf.

## 3b. Jalón Diario (commute)

Es una copia de Kangaride Daily adaptada a El Salvador. Es el producto con más frecuencia de uso: la persona que viaja a diario hace unos 40 jalones al mes, contra 2 de quien viaja solo los fines de semana.

- **Para el pasajero no hay planes ni pases.** Cada viaje se reserva y paga por separado, con la tarifa normal. Si un día no va, no reserva.
- **Lo que cambia es para el conductor:** publica su ruta una sola vez (días de la semana, hora de ida, hora de regreso opcional, por 1, 2 o 4 semanas). Jalón crea un viaje independiente por cada fecha. El conductor ve todos sus "viajes diarios" juntos y los puede cancelar de una vez.
- **Descubrimiento:** la pantalla Diario muestra, por ciudad de origen y polo de empleo, los conductores que hacen esa ruta seguido, con chips de las próximas fechas para reservar día por día.
- **Polos de empleo (destinos):** Zona Rosa / San Benito, WTC / Torre Futura, Centro de Gobierno, Ciudad Merliot, Zona Franca San Bartolo y la UCA.
- **B2B (más adelante):** alianzas con zonas francas, call centers y universidades, como la alianza de Kangaride con MOBA en Montreal.

## 4. Rutas y puntos del piloto

**Fase 1, corredor occidente–centro** (donde hay más tráfico diario):

| Ruta | km | Asiento sugerido | Bus (aprox.) | Uber (aprox.) |
|---|---|---|---|---|
| San Salvador ↔ Santa Ana | 64 | $3.00 | $1–2, 1 h 45 | $35–45 |
| San Salvador ↔ Sonsonate | 65 | $3.00 | $1–2, 1 h 45 | $35–45 |
| San Salvador ↔ La Libertad / El Tunco | 38 | $1.75 | $1, 1 h 15 | $20–25 |
| San Salvador ↔ Aeropuerto (SAL) | 42 | $2.00 | — | $25–35 |
| Santa Ana ↔ Sonsonate | 40 | $1.75 | $1, 1 h 15 | $20–25 |
| San Salvador ↔ Ahuachapán | 100 | $4.50 | $1.50–2.50 | $55+ |

**Fase 1b, oriente:** San Salvador ↔ San Miguel (138 km, $6.25), Usulután, Zacatecoluca y Cojutepeque.

**Puntos de encuentro (dummy, por validar en campo):** Metrocentro San Salvador, Galerías Escalón, Multiplaza, Redondel Masferrer, la Universidad de El Salvador, Plaza Mundo Soyapango, Santa Tecla (Paseo El Carmen), Metrocentro Santa Ana, Metrocentro Sonsonate, Metrocentro San Miguel, el malecón del Puerto de La Libertad y la terminal del aeropuerto.

**Fase 4, Centroamérica:** San Salvador ↔ Ciudad de Guatemala (240 km) y San Salvador ↔ Tegucigalpa. Requiere multimoneda (GTQ, HNL), verificar documentos de cada país y pensar en el paso de frontera (CA-4).

## 5. AI-native: qué se automatiza

La meta es operarlo con una sola persona fundadora. Todo lo repetitivo lo hace un agente (Claude), y los humanos solo atienden excepciones.

| Proceso | Automatización | Humano |
|---|---|---|
| **Verificar conductores** | La IA lee el DUI, la licencia y la tarjeta de circulación (visión), compara la selfie con el DUI y revisa que los datos cuadren y estén vigentes | Solo revisa los casos dudosos |
| **Publicar viajes** | "Salgo mañana 6am de Santa Ana a San Salvador, 3 cupos" por WhatsApp → la IA arma el viaje, sugiere el precio y los puntos, y pide confirmación | — |
| **Soporte** | Un agente en WhatsApp responde preguntas, cambia reservas, procesa cancelaciones y reembolsos dentro de la política, y escala lo demás | Escalamiento |
| **Moderar el chat** | Bloquea teléfonos y enlaces antes de que exista una reserva, para que no saquen el pago de la plataforma, y detecta acoso | Reportes graves |
| **Fraude y seguridad** | Puntúa el riesgo de cada cuenta y reserva, detecta patrones de "taxi pirata" (viajes demasiado frecuentes) y alertas por desvíos de ruta | Bloqueos |
| **Precios y demanda** | Sugiere horarios a los conductores según búsquedas sin resultados ("40 personas buscaron SS → Santa Ana el viernes a las 5 p. m.") | — |
| **Crecimiento** | Genera el contenido para redes y grupos de Facebook de cada ruta, y avisa a quien buscó una ruta cuando se publica un viaje | Aprobar campañas |
| **Reseñas** | Resume las reseñas en el perfil y marca las que hay que revisar | — |
| **Finanzas** | Concilia pagos (Wompi/N1co), liquida a los conductores y lleva la contabilidad básica | Revisión mensual |

## 6. Arquitectura del repo

```
jalon/
├── landing/    # Sitio de marketing estático: buscador, rutas, calculadora para conductores, lista de espera
├── frontend/   # App web del pasajero y del conductor (prototipo sin build, datos dummy)
└── backend/    # (pendiente) API + DB
```

### Stack propuesto
- **Landing:** HTML/CSS/JS estático en Cloudflare Pages.
- **Frontend:** hoy son módulos ES sin build y con datos dummy. Se porta a Next.js + PWA cuando haya Node.
- **Backend:** Supabase (Postgres + Auth + Realtime para el chat), con PostGIS para buscar viajes que pasen cerca de un punto. Pagos con Wompi o N1co, y la API de WhatsApp Business.
- **IA:** API de Claude con *tool use* para el agente de WhatsApp, verificación de documentos (visión) y moderación.

## 7. Roadmap

| Fase | Entregable |
|---|---|
| **0, ahora** | Landing con lista de espera y frontend con datos dummy (este repo). Encuesta a conductores en grupos de Facebook y WhatsApp de cada ruta. |
| **1, piloto** | Backend, autenticación por WhatsApp OTP, verificación con IA, reservas con pago (tarjeta + transferencia, sin efectivo) y agente de soporte. Solo el corredor SS ↔ Santa Ana / Sonsonate. |
| **1b** | **Jalón Diario** (publicación recurrente para conductores) en el corredor Santa Ana / Sonsonate → polos de empleo de SS. |
| **2** | Rutas de oriente y app instalable (PWA). |
| **3** | Viajes con paradas intermedias calculadas por geometría de la ruta, y alianzas con universidades y empresas (carpool corporativo). |
| **4** | Guatemala y Honduras. |

## 8. Pendientes de negocio
- [ ] Opinión legal: carpooling con tope de costo vs. la Ley de Transporte Terrestre y el VMT.
- [ ] Revisar con el abogado el aviso de "intermediario tecnológico" (landing, reserva y publicación) y llevarlo a los Términos y Condiciones. Un aviso no basta para eximir de responsabilidad frente a la Ley de Protección al Consumidor.
- [ ] Seguro: ¿alcanza la póliza del conductor? ¿Hay un seguro de pasajero por viaje?
- [ ] Pasarela: Wompi vs. N1co (comisión, split payments, pagos a conductores).
- [ ] Validar en campo los puntos de encuentro y los precios de bus y Uber.
- [ ] Número de WhatsApp Business, dominio y correo.
- [ ] Logo definitivo (en `landing/assets/` hay una versión temporal en SVG).
