# Jalón: app web (prototipo con datos dummy)

Web app **mobile-first**, con módulos ES y **sin build**. Los viajes "del mercado" se generan de forma determinista por (origen, destino, fecha), así que cualquier búsqueda devuelve resultados estables. Lo que hace el usuario (reservas, viajes publicados, pases, chats) se guarda en `localStorage`.

## Correr
```bash
cd jalon            # la raíz, para que funcionen los enlaces entre la landing y la app
python3 -m http.server 5190
# App:     http://localhost:5190/frontend/
# Landing: http://localhost:5190/landing/
```

## Pantallas
| Ruta | Qué hace |
|---|---|
| `#/buscar` | Buscador, próximo viaje, búsquedas recientes y rutas populares |
| `#/resultados` | Lista por día, filtros (más barato, solo mujeres) y comparación con bus y Uber. Si no hay viajes, ofrece "Avisame por WhatsApp" |
| `#/viaje/:id` | Detalle: horario, puntos, conductor, preferencias, pasajeros. Si es tuyo, panel de solicitudes |
| `#/reservar/:id` | Asientos, pago (tarjeta o transferencia; **no se acepta efectivo**) y desglose con tarifa de servicio |
| `#/reserva/:id` | Estado, datos de la transferencia (si aplica), punto de encuentro, compartir viaje, chat, cancelar (con política) y calificar |
| `#/diario` | **Jalón Diario**: conductores que repiten la ruta hacia polos de empleo; el pasajero reserva cada fecha por separado |
| `#/publicar` | Formulario + **"Escribilo como en WhatsApp"** (parser local, que en producción es Claude), precio que pone el conductor y **viajes diarios** (días + ida/regreso + 1–4 semanas → un viaje por fecha) |
| `#/viajes` | Mis viajes como pasajero o conductor |
| `#/mensajes`, `#/chat/:id` | Chat con **moderación**: oculta teléfonos y enlaces hasta que la reserva esté confirmada |
| `#/perfil` | Verificación de DUI y licencia "con IA" (simulada), saldo y reinicio de la demo |

Los botones **MODO DEMO** simulan lo que haría la otra parte (aceptar una solicitud, que llegue un pasajero).

## Estructura
```
js/data.js       ciudades, puntos de encuentro, distancias y PRICING (espejo de PRICING.md)
js/store.js      generador de viajes + estado local   → se reemplaza por la API
js/ui.js         helpers de formato y componentes
js/screens/      search, ride, trips, publish, daily, messages, me
```

## Del demo a producción
- `store.search` → consulta PostGIS de viajes que pasan cerca del origen y destino.
- `parseRide` → Claude con tool use (`create_ride_draft`), el mismo esquema por la app y por WhatsApp.
- `moderate` → la regla local más un clasificador con IA para acoso y fraude.
- Verificación → Claude con visión (DUI y licencia) + comparación facial + cola de revisión humana.
