# Resumen para dirección
> Leadership brief

- **Estado:** listo para activar
- **Dónde:** PropHero
- **Hecho en:** PropHero
- **Temas:** IA, automatización
- **Tramo:** dirigir
- **Tipo de problema:** saber cómo va
- **Empezó:** diciembre de 2026
- **Hecho con:** Next.js, APIs de LLMs, Supabase, Google Sheets, Gmail, Claude Code
- **Demo:** brief

## En una frase

Lee la hoja de seguimiento, elige lo importante y redacta el correo para dirección.

> Reads the tracking sheet, picks what matters and writes the email for leadership.

## Lo que diría quien tiene el problema

Dirección pregunta cómo va y le mandamos una tabla enorme.

> Management asks how it is going and we send them a huge table.

## Antes

El correo se escribía a mano a partir de la hoja.

> The email was written by hand from the sheet.

## Ahora

El borrador se prepara solo y una persona decide si sale.

> The draft prepares itself and a person decides whether it goes out.

## El problema

Quien dirige no necesita la hoja entera: necesita saber qué ha cambiado, qué urge y cuánto hay en juego. Sacar eso de una tabla larga cada dos semanas es un trabajo de editor.

> Whoever runs the company does not need the whole sheet: they need to know what changed, what is urgent and how much is at stake. Getting that out of a long table every two weeks is an editor's job.

## Lo que construí

Una herramienta que lee la última actualización, la compara con la anterior, ordena los asuntos con reglas acordadas y redacta el correo con IA. Antes de enseñarlo, comprueba cada cifra y cada fecha contra la hoja.

> A tool that reads the latest update, compares it with the previous one, orders the items by agreed rules and writes the email with AI. Before showing it, it checks every figure and every date against the sheet.

## Mi parte

Reglas acordadas con el equipo, diseño, desarrollo con Claude Code y manual de uso.

> Rules agreed with the team, design, build with Claude Code and a user manual.

## Cómo funciona

### Lee y compara
> It reads and compares

La actualización nueva contra la anterior: lo que ha cambiado sube.

> The new update against the last one: whatever changed moves up.

### Elige con reglas
> It picks by rules

Primero lo que tiene fecha cercana y dinero en juego. El resto va en una frase.

> First whatever has a close date and money at stake. The rest goes in one sentence.

### Redacta
> It writes

La IA pone el orden en palabras, corto y sin adornos.

> The AI puts the order into words, short and plain.

### Comprueba
> It checks

Cada cifra y cada fecha del texto tiene que estar en la hoja.

> Every figure and every date in the text has to be in the sheet.

### Decide una persona
> A person decides

Se revisa en pantalla y sale desde su cuenta.

> It is reviewed on screen and goes out from their account.

## Decisiones que lo explican

### Las reglas eligen, la IA redacta
> Rules choose, AI writes

Qué es importante no lo decide un modelo: son reglas que se pueden leer y discutir.

> What matters is not up to a model: it is a set of rules anyone can read and argue with.

### «Sin estimar» no es cero
> “Not estimated” is not zero

Un hueco en la hoja se cuenta como hueco. Sumarlo como 0 habría dado una cifra bonita y falsa.

> A gap in the sheet is reported as a gap. Adding it as 0 would have given a neat, false figure.

### Nunca escribe en el original
> It never writes to the original

La hoja es de quien la lleva. La herramienta solo la lee.

> The sheet belongs to whoever keeps it. The tool only reads it.

## Lo que no hace

Funciona con datos reales, pero el envío está apagado hasta que lo apruebe quien lo firma.

> It runs on real data, but sending is switched off until whoever signs it approves.

## La figura

Una lupa sobre una tabla larga: dentro quedan tres líneas.

> A loupe over a long table: three lines are left inside.
