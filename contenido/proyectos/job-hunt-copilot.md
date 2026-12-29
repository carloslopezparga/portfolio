# Shortlist

- **Estado:** publicado
- **Dónde:** Proyecto propio, código abierto | Own project, open source
- **Hecho en:** por mi cuenta
- **Temas:** automatización, IA
- **Tipo de problema:** trabajo que se repite
- **Empezó:** octubre de 2026
- **Hecho con:** Python, SQLite, Telegram, Typer, Jinja2, pytest, GitHub Actions, Claude Code
- **Demo:** ranking

## En una frase

Lee ofertas de empleo públicas, las puntúa de 0 a 100 y prepara la candidatura.

> Reads public job postings, scores them from 0 to 100 and drafts the application.

## Lo que diría quien tiene el problema

Hay que leer cientos de documentos para quedarse con unos pocos.

> Someone reads hundreds of documents to find the few that matter.

## Antes

Decenas de tableros de empleo, mirados uno a uno.

> Dozens of job boards, checked one by one.

## Ahora

Más de 6.400 ofertas leídas y ordenadas. Postularme lo sigo haciendo yo.

> Over 6,400 postings read and ranked. I still do the applying.

## El problema

Encontrar las pocas ofertas que encajan entre miles, y preparar para cada una un CV y una carta que no parezcan de plantilla, es un trabajo lento y repetitivo.

> Finding the few postings that fit among thousands, and preparing a CV and a letter for each that do not read like a template, is slow, repetitive work.

## Lo que construí

Un programa de línea de comandos y un bot de Telegram que leen las APIs públicas de tres portales, puntúan cada oferta contra un perfil, explican la nota en una línea y preparan el CV, la carta y la nota de LinkedIn de las mejores.

> A command-line program and a Telegram bot that read the public APIs of three job boards, score each posting against a profile, explain the score in one line and prepare the CV, the letter and the LinkedIn note for the best ones.

## Cómo funciona

### Busca
> Find

En las APIs públicas de Greenhouse, Lever y Ashby.

> In the public APIs of Greenhouse, Lever and Ashby.

### Puntúa
> Score

De 0 a 100, con siete criterios de peso conocido y límites duros.

> From 0 to 100, on seven criteria with known weights and hard limits.

### Redacta
> Draft

CV en PDF, carta y nota, solo con lo que hay escrito en el perfil.

> PDF CV, letter and note, using only what the profile says.

### Sigue
> Track

Guarda cada candidatura y avisa a los siete días.

> It stores every application and reminds you after seven days.

## Decisiones que lo explican

### Nunca se postula por ti
> It never applies for you

No rellena formularios, no escribe a nadie y no automatiza LinkedIn. Deja el material listo y decide la persona.

> It fills in no forms, writes to nobody and does not automate LinkedIn. It leaves the material ready and the person decides.

### Un guardián contra los adornos
> A guard against embellishment

Si la IA que pule el texto añade un número, un nombre o un enlace que no estaba en el perfil, se descarta su versión.

> If the AI polishing the text adds a number, a name or a link that was not in the profile, its version is thrown away.

### Una nota que se puede discutir
> A score you can argue with

Puesto, contrato y ubicación pesan 20 puntos cada uno; el resto, menos. Los pesos se cambian en un archivo.

> Role, contract and location weigh 20 points each; the rest, less. The weights live in a file you can edit.

## En cifras

- **6.400+** ofertas leídas | **6,400+** postings read
- **3** portales de empleo | **3** job-board APIs
- **7** criterios con peso | **7** weighted criteria

## Enlaces

- **Demo:** https://motionforge-gamma.vercel.app/taller/job-hunt-copilot#informe | https://motionforge-gamma.vercel.app/workshop/job-hunt-copilot#informe
- **Código:** https://github.com/carloslopezparga/job-hunt-copilot

## Capturas

### Ofertas y candidatura
> Postings and application

![](../../public/v2/capturas/job-hunt-copilot/lista.webp)

Las ofertas con su nota y, debajo, el CV y la carta que prepara para una de ellas. El candidato y las empresas son inventados.

> The postings with their scores and, below, the CV and the letter it prepares for one of them. The candidate and the companies are made up.

## La figura

Cada bolita es una oferta leída, 6.400 en total. Las que mejor encajan suben al centro.

> Each bead is a posting it has read, 6,400 in all. The best fits rise to the centre.
