# Informe semanal de proyectos
> Weekly project report

- **Estado:** en producción
- **Dónde:** PropHero
- **Hecho en:** PropHero
- **Temas:** automatización, IA
- **Tramo:** dirigir
- **Tipo de problema:** trabajo que se repite
- **Empezó:** noviembre de 2026
- **Hecho con:** Next.js, Supabase, Airtable, APIs de LLMs, Slack, Gmail, Vercel, Claude Code
- **Demo:** report

## En una frase

Reúne las novedades de cada proyecto, redacta el informe y lo envía cada lunes.

> Gathers every project's updates, drafts the report and sends it every Monday.

## Lo que diría quien tiene el problema

Cada semana alguien pierde una mañana escribiendo el informe.

> Every week someone loses a morning writing the report.

## Antes

El informe se montaba a mano cada semana.

> The report was put together by hand every week.

## Ahora

Sale solo cada lunes, y hasta el último momento se puede corregir o parar.

> It goes out by itself every Monday, and can be edited or stopped until the last moment.

## El problema

Contar cómo va cada proyecto es leer las notas de todos, resumirlas y escribir un correo. Cada semana, y a mano.

> Telling people where every project stands means reading everyone's notes, summing them up and writing an email. Every week, by hand.

## Lo que construí

Una herramienta web que lleva la semana entera: abre el ciclo, avisa a quien falta por actualizar, lee las notas de Airtable, las resume con IA y prepara el correo. Quien lo firma puede corregirlo, pararlo o adelantarlo desde la propia herramienta.

> A web tool that runs the whole week: it opens the cycle, nudges whoever still has to update, reads the notes in Airtable, sums them up with AI and prepares the email. Whoever signs it can edit it, stop it or send it early from the tool itself.

## Mi parte

Los requisitos con quien hacía el informe, el diseño, el desarrollo con Claude Code y la puesta en marcha.

> The requirements with the people who wrote the report, the design, the build with Claude Code and the launch.

## Cómo funciona

### Se abre la semana
> The week opens

Una persona valida qué proyectos entran.

> A person confirms which projects are in.

### Avisa a quien falta
> It nudges who is missing

Un mensaje en Slack con los proyectos que siguen sin novedades.

> A Slack message with the projects that still have no update.

### Lee y resume
> It reads and sums up

Deja cada nota en una o dos frases, sin añadir nada que no esté en ella.

> Each note becomes one or two sentences, with nothing that was not in it.

### Se revisa
> It gets reviewed

El borrador llega por Slack y por correo, con un enlace para corregirlo.

> The draft arrives by Slack and email, with a link to edit it.

### Se envía
> It goes out

El lunes sale solo, desde la cuenta de quien lo firma.

> On Monday it sends itself, from the account of whoever signs it.

## Decisiones que lo explican

### El correo no depende de la IA
> The email does not depend on the AI

Si el modelo falla, o si alguien cambia la nota después del resumen, sale la nota original. El informe llega siempre.

> If the model fails, or someone edits the note after it was summed up, the original note goes out. The report always arrives.

### Un resumen no puede inventar
> A summary cannot make things up

Solo usa lo que dice la nota, con sus fechas y sus matices. Los primeros se compararon uno a uno con el original.

> It only uses what the note says, dates and nuances included. The first ones were checked one by one against the original.

### Un reloj puntual
> A clock that is on time

El planificador que usaba al principio llegaba hasta una hora tarde. Moví la comprobación a la base de datos y ahora se lanza cada cinco minutos.

> The scheduler I started with could be up to an hour late. I moved the check into the database and it now runs every five minutes.

### Un botón que lo para todo
> One switch that stops everything

Una pausa general corta los avisos y los envíos sin tocar el código.

> A general pause stops every reminder and every send without touching the code.

## Lo que no hace

No decide nada: ordena, redacta y avisa. Lo que se envía lo puede cambiar una persona.

> It decides nothing: it sorts, drafts and reminds. A person can change what goes out.

## La figura

Notas sueltas que acaban ordenadas en una página.

> Loose notes that end up in order on a page.
