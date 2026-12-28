# Ingresos según contrato
> Revenue by contract

- **Estado:** en validación
- **Dónde:** PropHero
- **Hecho en:** PropHero
- **Temas:** datos, automatización
- **Tramo:** facturar y cobrar
- **Tipo de problema:** cuentas y pagos
- **Empezó:** noviembre de 2026
- **Hecho con:** Next.js, TypeScript, Supabase, Airtable, Google Sheets, Claude Code
- **Demo:** rules

## En una frase

Recalcula el ingreso de cada venta con las reglas de su contrato y lo compara con las otras fuentes.

> Recomputes the revenue of every sale from its contract's rules and compares it with the other sources.

## Lo que diría quien tiene el problema

Para comprobar una cifra hay que abrir el contrato y rehacer la cuenta.

> To check a figure, someone has to open the contract and redo the sum.

## Antes

Comprobar una cifra era abrir el contrato y rehacer la cuenta.

> Checking a figure meant opening the contract and redoing the sum.

## Ahora

La cuenta se rehace sola cada hora y la diferencia queda a la vista.

> The sum redoes itself every hour and the difference is there to see.

## El problema

Cada contrato reparte el dinero a su manera. Para saber cuánto corresponde a una venta hay que leerlo, aplicar sus condiciones y mirar si coincide con lo que dicen las demás fuentes.

> Every contract splits the money its own way. To know what a sale should bring in, you have to read it, apply its terms and see whether it matches what the other sources say.

## Lo que construí

El segundo bloque del cuadro de ingresos. Traduce las condiciones de cada contrato a reglas, las aplica venta a venta y pone el resultado al lado de las otras dos cifras.

> The second block of the revenue dashboard. It turns each contract's terms into rules, applies them sale by sale and puts the result next to the other two figures.

## Mi parte

Leer los contratos, escribir las reglas con quien los conoce, y construirlo con Claude Code.

> Reading the contracts, writing the rules with the people who know them, and building it with Claude Code.

## Cómo funciona

### Del contrato a la regla
> From contract to rule

Cada condición se escribe una vez y se aplica siempre igual.

> Each term is written once and always applied the same way.

### Venta a venta
> Sale by sale

La regla se aplica a cada operación, no a un total.

> The rule is applied to each deal, not to a total.

### Tres cifras juntas
> Three figures together

La calculada, la de la base de datos y la del equipo, en la misma fila.

> The computed one, the database's and the team's, on the same row.

### La diferencia, explicada
> The difference, explained

Se ve de qué condición sale, para corregirla en su origen.

> You see which term it comes from, so it can be fixed at the source.

## Decisiones que lo explican

### Manda el contrato
> The contract rules

Cuando dos cifras no coincidían, la pregunta no era cuál gustaba más, sino qué se firmó. La cifra principal es la que sale de aplicarlo.

> When two figures disagreed, the question was not which one looked better but what had been signed. The main figure is the one that comes from applying it.

### Las dudas, por escrito y con dueño
> Doubts in writing, with an owner

Lo que no estaba claro en un contrato quedó en una lista con su pregunta y la persona que la puede contestar.

> Whatever was unclear in a contract went on a list with its question and the person who can answer it.

### Una hoja menos
> One spreadsheet fewer

Empezó leyendo una hoja hecha a mano. Cuando las reglas funcionaron, la quité.

> It started by reading a hand-made sheet. Once the rules worked, I removed it.

## Lo que no hace

Está en validación: en una parte de las ventas la cuenta ya coincide al euro, y el resto se está revisando contrato a contrato.

> It is being validated: for part of the sales the sum already matches to the euro, and the rest is being reviewed contract by contract.

## La figura

Una balanza: a un lado la cifra calculada; al otro, la registrada.

> A balance: the computed figure on one side, the recorded one on the other.
