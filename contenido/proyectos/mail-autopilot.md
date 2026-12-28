# Correo en piloto automático
> Email on autopilot

- **Estado:** en construcción
- **Dónde:** Automatización personal | Personal automation
- **Hecho en:** por mi cuenta
- **Temas:** automatización, IA
- **Tipo de problema:** trabajo que se repite
- **Empezó:** octubre de 2026
- **Hecho con:** n8n, APIs de LLMs, Automatización de procesos, Gmail
- **Demo:** digest

## En una frase

Cada día lee mi correo y me deja un resumen escrito con IA.

> Reads my email every day and leaves me an AI-written summary.

## Lo que diría quien tiene el problema

El correo se come la primera hora del día.

> Email eats up the first hour of the day.

## Antes

Revisar el correo cada día, por si había algo importante.

> Checking email every day, in case something mattered.

## Ahora

Un solo resumen al día, en la propia bandeja.

> One summary a day, in the inbox itself.

## El problema

Mirar todo el correo para no perderse uno importante se come horas que deberían ir a construir cosas.

> Reading all your email so as not to miss the one that matters eats hours that should go into building things.

## Lo que construí

Un flujo de n8n que recoge el correo del día, se lo pasa a Claude y me devuelve el resumen en la propia bandeja. Fue mi primera automatización con n8n.

> An n8n workflow that collects the day's email, hands it to Claude and delivers the summary to my own inbox. It was my first n8n automation.

## Cómo funciona

### Un reloj lo despierta
> A clock wakes it up

Una vez al día, sin que yo haga nada.

> Once a day, without me doing anything.

### Recoge
> It collects

Los correos del día, con la cuenta de Gmail.

> The day's messages, from the Gmail account.

### Resume
> It sums up

Claude deja el día en unas pocas líneas.

> Claude gets the day down to a few lines.

### Entrega
> It delivers

Llega como un correo más, que se lee en el móvil.

> It arrives as one more email, easy to read on a phone.

## Decisiones que lo explican

### Lee, no contesta
> It reads, it does not reply

Contestar en mi nombre es otra cosa. El flujo resume, y las respuestas las escribo yo.

> Replying on my behalf is another matter. The workflow sums up, and I write the answers.

### Piezas que ya existen
> Parts that already exist

Para esto no hacía falta una aplicación: basta un flujo visual, que se entiende de un vistazo y se cambia sin programar.

> This did not need an app: a visual workflow is enough, easy to follow and to change without coding.

## Lo siguiente

En construcción: una búsqueda diaria de prácticas con avisos por Telegram.

> In progress: a daily internship search with Telegram alerts.

## La figura

Un montón de correos que entra en un solo sobre.

> A pile of messages that goes into a single envelope.
