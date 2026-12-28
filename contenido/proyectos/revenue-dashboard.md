# Cuadro de ingresos
> Revenue dashboard

- **Estado:** en validación
- **Dónde:** PropHero
- **Hecho en:** PropHero
- **Temas:** datos
- **Tramo:** facturar y cobrar
- **Tipo de problema:** cuentas y pagos
- **Empezó:** noviembre de 2026
- **Hecho con:** Next.js, Supabase, Google Sheets, Vercel, Claude Code
- **Demo:** match

## En una frase

Lo facturado, lo cobrado y lo pendiente, cruzado con Finanzas.

> What is billed, collected and outstanding, matched against Finance.

## Lo que diría quien tiene el problema

Nuestra hoja dice una cosa y la de Finanzas, otra.

> Our spreadsheet says one thing and Finance's says another.

## Antes

Para cuadrar dos hojas había que ponerlas una al lado de la otra.

> Reconciling two spreadsheets meant putting them side by side.

## Ahora

Las dos se leen solas y cada diferencia sale como un aviso.

> Both are read automatically and every difference shows up as an alert.

## El problema

El equipo de obra nueva lleva sus facturas en una hoja maestra y Finanzas lleva los cobros por su lado. Cuando una factura está pagada en un sitio y pendiente en el otro, alguien tiene que darse cuenta.

> The new-build team keeps its invoices in a master sheet and Finance tracks collections on its side. When an invoice is paid in one place and pending in the other, someone has to notice.

## Lo que construí

Un panel que lee la hoja maestra cada hora y los cobros de Finanzas cada día, los cruza factura a factura y enseña lo facturado, lo cobrado, lo vencido y la previsión por meses.

> A dashboard that reads the master sheet every hour and Finance's collections every day, matches them invoice by invoice and shows what is billed, collected, overdue and forecast by month.

## Mi parte

Requisitos, diseño, desarrollo con Claude Code y las rondas de cambios con quien lo usa.

> Requirements, design, build with Claude Code and the rounds of changes with the people who use it.

## Cómo funciona

### Lee las dos fuentes
> It reads both sources

Cada una a su ritmo, con una segunda lectura por si la primera falla.

> Each at its own pace, with a second read in case the first one fails.

### Las cruza
> It matches them

Factura a factura, no por totales: así se ve dónde está la diferencia.

> Invoice by invoice, not by totals, so you can see where the difference is.

### Avisa
> It alerts

Cada diferencia se asigna a quien la puede resolver y se cierra sola cuando las dos fuentes coinciden.

> Each difference goes to whoever can settle it, and closes itself once both sources agree.

### Prevé
> It looks ahead

Lo facturado y lo previsto, en la misma tabla y con las mismas columnas.

> Billed and forecast in the same table, with the same columns.

## Decisiones que lo explican

### Primero, dudar de la herramienta
> Doubt the tool first

Dos totales no cuadraban con la hoja. El fallo era mío: la herramienta sumaba juntos conceptos distintos. Lo corregí y los dejé separados, como en el original.

> Two totals did not match the sheet. The mistake was mine: the tool was adding different items together. I fixed it and kept them apart, as in the original.

### Barras, porque se leen mejor
> Bars, because they read better

Las primeras gráficas eran de líneas y a quien las usaba no le decían mucho. Las cambié todas por barras.

> The first charts were lines, and they did not say much to the people using them. I changed them all to bars.

### Entra solo quien debe
> Only the right people get in

Se abre con la cuenta de la empresa. Desde fuera no se ve nada.

> It opens with the company account. Nothing is visible from outside.

## Lo que no hace

Está en validación: funciona con datos reales, y sus usuarios están revisando que cada cifra sea la que esperan.

> It is being validated: it runs on real data, and its users are checking that every figure is the one they expect.

## La figura

Dos filas de barras que deberían ser iguales. La encendida es la que no cuadra.

> Two rows of bars that should be the same. The lit one is the one that does not match.
