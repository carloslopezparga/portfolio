# Preparación de lanzamientos
> Launch readiness

- **Estado:** en producción
- **Dónde:** PropHero
- **Hecho en:** PropHero
- **Temas:** automatización, datos
- **Tramo:** vender
- **Tipo de problema:** saber cómo va
- **Empezó:** noviembre de 2026
- **Hecho con:** Next.js, TypeScript, Supabase, Airtable, Google Sheets, Playwright, Vercel, Claude Code
- **Demo:** readiness

## En una frase

Dice qué le falta a cada proyecto para salir al mercado y si va a llegar a su fecha.

> Shows what each project still needs before it goes to market, and whether it will make its date.

## Lo que diría quien tiene el problema

No sabemos qué falta para lanzar, ni si llegamos a la fecha.

> We do not know what is missing before launch, or whether we will make the date.

## Antes

Lo que sabía cada equipo estaba en su hoja.

> What each team knew was in its own spreadsheet.

## Ahora

Todo se ve en un sitio, que se actualiza solo cada mañana.

> It all shows in one place, updated by itself every morning.

## El problema

Antes de salir a la venta, un proyecto tiene que cumplir una lista larga de puntos que dependen de varios equipos. Saber cuánto faltaba, y si daba tiempo, obligaba a mirar en muchos sitios.

> Before it goes on sale, a project has to tick off a long list of points that depend on several teams. Knowing how much was left, and whether there was time, meant looking in many places.

## Lo que construí

Una herramienta web que lee cada mañana la base de datos y las hojas de los equipos, calcula cuánto le falta a cada proyecto y señala los que van tarde. Cada equipo sigue trabajando en su hoja: la herramienta solo lee.

> A web tool that reads the database and the teams' spreadsheets every morning, works out how much each project still needs and flags the ones running late. Each team keeps working in its own sheet: the tool only reads.

## Mi parte

Requisitos con cada equipo, diseño, desarrollo con Claude Code y un manual para cada uno.

> Requirements with each team, design, build with Claude Code and a manual for each of them.

## Cómo funciona

### Lee las fuentes
> It reads the sources

Airtable y las hojas de cada equipo, cada mañana y cuando alguien lo pide.

> Airtable and each team's sheets, every morning and on request.

### Cuenta lo que falta
> It counts what is left

Cada tipo de proyecto tiene su lista. El avance es lo hecho entre lo que aplica.

> Each kind of project has its own list. Progress is what is done over what applies.

### Mide el ritmo
> It measures the pace

Verde, ámbar o rojo, según lo vencido y lo que bloquea la salida.

> Green, amber or red, depending on what is overdue and what blocks the launch.

### Guarda lo prometido
> It keeps the promise

La fecha comprometida se fija una vez, y después se compara con la real.

> The committed date is set once and then compared with the real one.

## Decisiones que lo explican

### Si dos fuentes no cuadran, lo dice
> If two sources disagree, it says so

No elige por su cuenta: enseña la diferencia y deja escrita la pregunta para quien la puede resolver.

> It does not pick one on its own: it shows the difference and drafts the question for whoever can settle it.

### Lo que decide una persona manda
> What a person decides wins

Las hojas pueden marcar un punto como hecho, pero nunca desmarcar lo que alguien ha puesto a mano.

> The sheets can tick a point, but never untick what someone has set by hand.

### Cada cifra explica su cuenta
> Every figure explains itself

Al pasar por encima de un indicador se ve cómo se ha calculado. Nadie tiene que fiarse a ciegas.

> Hover over an indicator and you see how it was worked out. Nobody has to take it on trust.

## En cifras

- **600+** pruebas automáticas del código | **600+** automated code tests
- **100+** pruebas de uso en un navegador real | **100+** usage tests in a real browser

Pruebas que se pasan antes de cada cambio, a diciembre de 2026.

> Tests run before every change, as of December 2026.

## Lo que no hace

No corrige datos: las fechas se cambian en su fuente y aquí se ven a la mañana siguiente, o al momento con un botón.

> It does not fix data: dates are changed at the source and show here the next morning, or right away with a button.

## Lo siguiente

Que cada proyecto lleve su lista en su propia hoja financiera. La lectura ya está a prueba; falta acordar qué puntos la forman.

> Having each project carry its list in its own financial sheet. The reading is already on trial; what is left is agreeing on the points.

## La figura

Cada columna es un proyecto que se va llenando; el anillo marca cuándo está listo.

> Each column is a project filling up; the ring marks when it is ready.
