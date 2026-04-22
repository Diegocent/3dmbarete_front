# Presupuesto referencial — sitio web e-commerce & administración  
**Proyecto:** 3D Mbarete (catálogo, carrito, panel admin, clientes fieles, integraciones básicas)  
**Moneda:** guaraníes (Gs.)  
**Fecha de referencia:** marzo 2026  
**Tipo de cambio usado para comparables en USD:** **1 USD ≈ Gs. 7.400** (referencia orientativa; el Banco Central y las casas de cambio publican la cotización oficial del día).

---

## 1. Comparables públicos (solo referencia de mercado)

Los montos en dólares provienen de **precios publicados** en sitios oficiales o guías reconocidas (suelen actualizarse; conviene verificar la fecha de facturación). Se muestran convertidos a guaraníes solo para **comparar órdenes de magnitud** con un desarrollo a medida en Paraguay.

| Concepto | Precio público referido | Equivalente orientativo (Gs.) | Nota |
|----------|-------------------------|-------------------------------|------|
| **Shopify — plan Basic** (solo plataforma, sin diseño/desarrollo custom a medida) | Desde ~**USD 39/mes** (facturación mensual estándar, según planes públicos 2025–2026) | **~Gs. 288.600 / mes** | Incluye hosting de la plataforma, SSL y soporte del producto; **no** incluye diseño único ni lógica de negocio propia fuera de apps. |
| **Shopify — plan Grow** | Del orden de **USD 105/mes** en listas públicas recientes | **~Gs. 777.000 / mes** | Más cuentas de staff y funciones; mismo matiz: es suscripción al producto, no proyecto cerrado. |
| **Desarrollo tienda WooCommerce / WordPress** (proyecto cerrado, rangos de mercado internacional) | Guías de agencias/freelance suelen citar **USD 3.000 – 8.000** para tienda básica–media | **~Gs. 22.200.000 – 59.200.000** | Depende de catálogo, integraciones de pago/envío, diseño y contenido. |
| **Desarrollo tienda “mid-level”** (mismo tipo de fuentes) | Rangos publicados **USD 8.000 – 25.000** | **~Gs. 59.200.000 – 185.000.000** | Múltiples integraciones, flujos complejos, mayor QA. |
| **Tarifa hora desarrollador e-commerce** (freelance internacional, rangos publicados) | Aprox. **USD 25 – 100+/h** según seniority y región | **~Gs. 185.000 – 740.000+/h** | Un proyecto como el vuestro suele ser **muchas decenas de horas** si es 100 % a medida. |

**Conclusión:** Un sistema **propio** (por ejemplo Next.js + base de datos + panel admin + reglas de negocio) no se compone solo con el precio de Shopify: se compara mejor con **proyectos WooCommerce/custom** o con **horas × tarifa**. En Paraguay, los valores finales suelen quedar **por debajo** de agencias de EE. UU./Europa si el equipo es local o regional, manteniendo calidad profesional.

---

## 2. Propuesta económica — desglose (Gs.)

### 2.1 Hosting (según tu parámetro)

| Ítem | Periodicidad | Monto (Gs.) |
|------|----------------|-------------|
| **Hosting** (plan acordado con el proveedor: espacio, SSL, correo si aplica) | Mensual | **30.000** |
| **Hosting — referencia anual** (12 × 30.000) | Anual | **360.000** |

*Nota:* El valor **Gs. 30.000/mes** es el que indicaste; debe coincidir con la factura real del proveedor (a veces el pago es trimestral o anual).

---

### 2.2 Dominio (aparte del hosting)

| Ítem | Periodicidad | Monto orientativo (Gs.) |
|------|----------------|-------------------------|
| **Dominio .com / .com.py / .net** (registro o renovación, según registrador) | Anual | **250.000 – 450.000** |

*Nota:* Los precios varían por **registrador** y **extensión**; conviene fijar una cotización cerrada con el proveedor elegido.

---

### 2.3 Sistema web (desarrollo e implementación — entrega inicial)

Incluye, en líneas generales: sitio público (inicio, catálogo, fichas, carrito), autenticación, área admin (productos, pedidos, usuarios), programa clientes fieles, formularios, base de datos, despliegue inicial y pruebas básicas — alineado al alcance del proyecto **3D Mbarete** ya implementado en código.

| Concepto | Descripción breve | Monto (Gs.) |
|----------|-------------------|-------------|
| **Desarrollo del sistema (entrega inicial)** | Diseño de información, UI, integración front/back, panel administrativo, reglas de negocio acordadas, puesta en marcha | **22.000.000** |

*Referencia de realismo:* Ese valor está **por debajo** del piso de muchos presupuestos internacionales de tienda “media” citados arriba (USD 8k+), y refleja un producto **hecho a medida** sin cuota mensual de plataforma tipo SaaS.

---

### 2.4 Mantenimiento — 3 meses (cambios sin tope razonable)

| Concepto | Alcance | Monto (Gs.) |
|----------|---------|-------------|
| **Mantenimiento evolutivo — 3 meses** | Período de **3 meses** desde la entrega: **cantidad ilimitada de cambios** dentro de un **alcance razonable** (textos, imágenes de productos, ajustes de maquetación, pequeñas mejoras de UX, configuraciones del panel, correcciones de bugs atribuibles al entregable). **No** incluye: nuevo módulo mayor (pasarela de pago nueva, ERP, app móvil), rediseño completo, ni carga masiva de miles de SKUs sin acuerdo previo. | **4.500.000** *(Gs. 1.500.000/mes equivalente)* |

*Realismo:* “Ilimitado” en contratos serios siempre va **acotado a cambios razonables y tiempo de respuesta hábil**; lo explícito arriba evita malentendidos y es estándar en la industria.

---

### 2.5 Soporte — 12 meses (posterior o en paralelo según contrato)

| Concepto | Alcance | Monto (Gs.) |
|----------|---------|-------------|
| **Soporte técnico — 12 meses** | Tras los 3 meses de mantenimiento (o según calendario acordado): atención a **incidencias**, dudas de uso del admin, **parches de seguridad** y actualizaciones menores de dependencias cuando apliquen, sin incluir desarrollo de funcionalidades nuevas grandes. Tiempo de respuesta y canal (mail/WhatsApp) a definir en contrato. | **6.000.000** *(Gs. 500.000/mes equivalente)* |

---

## 3. Resumen — primer año (orden de ideas)

| Concepto | Monto (Gs.) |
|----------|-------------|
| Sistema (entrega inicial) | 22.000.000 |
| Mantenimiento 3 meses | 4.500.000 |
| Soporte 12 meses | 6.000.000 |
| Dominio (estimado medio) | 350.000 |
| Hosting 12 × 30.000 | 360.000 |
| **Total orientativo año 1** | **~Gs. 33.210.000** |

*Los totales pueden variar si el dominio se cotiza distinto o si el hosting no es mensual en esas cuotas.*

---

## 4. Condiciones comerciales sugeridas (resumen)

- **Forma de pago del sistema:** porcentaje al inicio + hito a entrega en staging + saldo a puesta en producción (a acordar).
- **Mantenimiento y soporte:** facturación mensual o anticipada según preferencia; el documento puede anexarse como **anexo** al contrato con definición de “cambio razonable” y SLA de respuesta.
- **Hosting y dominio:** pueden facturarse **directo cliente–proveedor** o **agregados** a la factura del desarrollador, según acuerdo.

---

## 5. Descargo

Cifras de **Shopify**, **WooCommerce** y tarifas por hora son **ilustrativas** y tomadas de **información pública** en internet; no constituyen oferta de terceros. Los valores en **Gs.** del apartado 2 son una **propuesta modelo** para el proyecto 3D Mbarete y deben **ajustarse** por alcance final, reuniones de cambio y condiciones impositivas vigentes en Paraguay.

---

*Documento generado para uso interno / presentación a cliente. Última actualización: marzo 2026.*
