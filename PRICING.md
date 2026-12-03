# Jalón — Modelo de precios (v1, piloto)

> Montos en USD. Son referenciales para el piloto y hay que validarlos en campo.
> En código: `PRICING` en `frontend/js/data.js` y `landing/js/landing.js`. Las dos copias deben coincidir.

## 1. Costo real de un carro en El Salvador

| Concepto | Supuesto |
|---|---|
| Gasolina regular | ~$4.10/galón → $1.08/litro |
| Rendimiento de un sedán compacto (Corolla, Accent, Rio) | ~12 km/l en carretera |
| Gasolina por km | ~$0.09 |
| Desgaste (llantas, aceite, mantenimiento, depreciación parcial) | ~$0.11 |
| **Costo total por km** | **~$0.20** |

San Salvador → Santa Ana (64 km) cuesta ≈ **$12.80** por trayecto. Si se divide entre el conductor y 3 pasajeros, sale a **$3.20 por persona**.

## 2. Precio por asiento: lo pone el conductor

**El conductor decide cuánto cobra por asiento.** Jalón le sugiere un precio según la distancia y le muestra si el suyo queda abajo, igual o arriba del sugerido. El único límite es un tope por km, que es lo que sostiene el argumento de compartir gastos. En marketing se comunica como **"desde $X"**, donde X es el precio sugerido.

```
sugerido = max($1.50, redondear_a_0.25(km × $0.045))
tope     = redondear_a_0.25(km × $0.075)        # el conductor no puede publicar más caro
mínimo   = $1.00
```

- El **sugerido** queda un poco debajo del costo compartido, para que convenga frente al bus "especial" y gane siempre frente a Uber.
- El **tope** asegura que, con 3 pasajeros, el conductor recupere como máximo ≈ el costo total del viaje y no le saque ganancia. Este es el argumento legal de que se comparte un gasto.

| Ruta | km | Sugerido | Tope |
|---|---|---|---|
| SS ↔ Santa Ana | 64 | $3.00 | $4.75 |
| SS ↔ Sonsonate | 65 | $3.00 | $5.00 |
| SS ↔ La Libertad | 38 | $1.75 | $2.75 |
| SS ↔ Aeropuerto | 42 | $2.00 | $3.25 |
| SS ↔ Ahuachapán | 100 | $4.50 | $7.50 |
| SS ↔ San Miguel | 138 | $6.25 | $10.25 |

## 3. Tarifa de servicio (ingreso de Jalón)

La paga el **pasajero**, aparte del asiento. Así el conductor recibe completo lo que publicó.

```
tarifa = redondear_a_0.05($0.25 + 8 % × asiento), máximo $1.50
```

| Asiento | Tarifa | Total pasajero | Margen |
|---|---|---|---|
| $1.75 | $0.40 | $2.15 | 19 % |
| $3.00 | $0.50 | $3.50 | 14 % |
| $6.25 | $0.75 | $7.00 | 11 % |

Por referencia: BlaBlaCar cobra entre 15 y 20 %, y Poparide cobra una tarifa fija más un porcentaje. Comparado con eso, Jalón queda en un rango bajo para la región.

**Unidad económica (SS ↔ Santa Ana):** si una persona viaja 10 veces al mes, deja $5/mes. Con 2,000 personas activas son $10k/mes. Como no hay operación física, el costo variable es pasarela + WhatsApp + IA, unos $0.08 por reserva.

## 4. Métodos de pago

| Método | Cómo funciona |
|---|---|
| **Tarjeta** (Wompi/N1co) | Se cobra al reservar y se libera al conductor 24 h después del viaje |
| **Transferencia** (Transfer365) | El asiento queda apartado 30 min con una referencia única (`JALON-00123`). La reserva se confirma al conciliar el pago automáticamente. Si no llega, se libera |
| ~~Efectivo~~ | **No se acepta.** Sin efectivo no hay control de la tarifa, de los reembolsos ni de las penalidades |

## 5. Cancelaciones

| Quién | Cuándo | Qué pasa |
|---|---|---|
| Pasajero | Más de 24 h antes | Reembolso total del asiento. La tarifa de servicio no se devuelve |
| Pasajero | Menos de 24 h antes | Se reembolsa el 50 % del asiento y el otro 50 % va al conductor |
| Pasajero | No se presenta | El conductor recibe el 100 % |
| Conductor | Cuando sea | Reembolso total al pasajero, incluida la tarifa. El conductor recibe un *strike* (3 = suspensión) |

## 6. Jalón Diario (inspirado en Kangaride Daily)

**No tiene precio especial ni planes.** Cada viaje diario se reserva y paga como cualquier otro, con la misma tarifa de servicio. La ventaja es para el conductor, que publica varias semanas de viajes de una sola vez, y para el pasajero, que encuentra siempre el mismo conductor y la misma hora.

**Ingreso:** quien viaja a diario y reserva 40 viajes al mes deja ~$20/mes en tarifas brutas en SS ↔ Santa Ana (40 × $0.50), contra ~$5/mes de un usuario frecuente que viaja suelto.

## 7. Margen real por pasajero (después de pasarela e IVA)

**Supuestos (por confirmar con Banco Agrícola y el contador):**
- **Wompi El Salvador: 3.5 % por transacción + 13 % de IVA sobre la comisión** ≈ **3.96 %** efectivo. Se cobra sobre **todo** lo que paga el pasajero (asiento + tarifa), aunque Jalón solo se queda con la tarifa. El anticipo de IVA del 2 % que retiene la pasarela no se cuenta como costo, porque es crédito fiscal recuperable.
- **N1co** no publica su tarifa: la comisión se negocia en el contrato de afiliación. Hay que cotizarla.
- La tarifa de servicio **incluye IVA**: Jalón se queda con tarifa ÷ 1.13.
- Operación (WhatsApp + IA + SMS) ≈ **$0.03 por reserva** (estimado, sin verificar).
- No incluye el costo de transferir el pago a los conductores (ACH/Transfer365), que está por cotizar.
- **Ley de Tarjetas (art. 35 lit. d):** no se puede cobrar más caro por pagar con tarjeta. La tarifa tiene que ser la misma con tarjeta y con transferencia.
- **Transferencia:** se asume que recibirla no tiene costo para Jalón (en Transfer365 normalmente paga quien envía). **Por confirmar con el banco.**

| Asiento | Tarifa | % del asiento | % del total | Pasarela (tarjeta) | **Neto Jalón con tarjeta** | **Neto con transferencia** | Pasarela se come… |
|---|---|---|---|---|---|---|---|
| $1.75 | $0.40 | 22.9 % | 18.6 % | $0.085 | **$0.24** | **$0.32** | 21 % de la tarifa |
| $3.00 | $0.50 | 16.7 % | 14.3 % | $0.138 | **$0.27** | **$0.41** | 28 % |
| $4.50 | $0.60 | 13.3 % | 11.8 % | $0.202 | **$0.30** | **$0.50** | 34 % |
| $6.25 | $0.75 | 12.0 % | 10.7 % | $0.277 | **$0.36** | **$0.63** | 37 % |

**Conclusiones:**
1. La pasarela cobra sobre el asiento, que es dinero del conductor. Mientras más cara la ruta, más se come de la tarifa.
2. La transferencia deja ~50 % más margen que la tarjeta, porque no paga pasarela. Conviene empujarla, por ejemplo con un mensaje de "más rápido con Transfer365", pero **sin descuento**: la ley no permite precios distintos según el medio de pago.
3. Opciones a decidir:
   - **(a)** subir la base de la tarifa a $0.35 + 8 %;
   - **(b)** negociar una tarifa menor con Wompi o N1co por volumen;
   - **(c)** que la transferencia sea el método por defecto en la app.
