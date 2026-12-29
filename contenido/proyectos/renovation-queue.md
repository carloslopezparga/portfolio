# Cola de reformas
> Renovation queue

- **Estado:** en producción
- **Dónde:** PropHero
- **Hecho en:** PropHero
- **Temas:** automatización, datos
- **Tramo:** reformar
- **Tipo de problema:** saber cómo va
- **Empezó:** diciembre de 2026
- **Hecho con:** Next.js, TypeScript, Supabase, REST APIs, Vercel, Claude Code
- **Demo:** queue

## En una frase

Enseña qué proyectos esperan para entrar en obra, desde cuándo y qué les falta.

> Shows which projects are waiting to go into renovation, for how long and what they lack.

## Lo que diría quien tiene el problema

Hay expedientes parados y nadie sabe desde cuándo.

> Some files are stuck and nobody can say for how long.

## Antes

Para saber qué estaba parado había que entrar en otra plataforma y mirarlo.

> To know what was stuck, someone had to open another platform and look.

## Ahora

Se ve en una pantalla, en directo, y va cada lunes en el informe semanal.

> It shows on one screen, live, and goes out every Monday in the weekly report.

## El problema

Antes de empezar una obra, cada proyecto tiene que reunir sus documentos. Los que no los completan se quedan esperando sin hacer ruido, en una plataforma que no todo el mundo abre.

> Before any building work starts, each project has to gather its documents. The ones that do not complete them wait in silence, on a platform that not everyone opens.

## Lo que construí

Una pantalla y una tabla dentro del informe semanal que leen esa plataforma en directo. De cada proyecto se ve en qué fase está, cuántas viviendas tiene, cuánto lleva esperando, qué documentos le faltan y a quién le toca moverlo.

> A screen, and a table inside the weekly report, that read that platform live. For each project you see its stage, how many homes it has, how long it has been waiting, which documents are missing and whose turn it is.

## Mi parte

Acordar qué tenía que verse con quien lo pidió, escribir para el equipo de Tecnología la lista de datos que hacían falta, y construirlo con Claude Code. El acceso a la plataforma lo abrieron ellos.

> Agreeing on what had to show with whoever asked for it, writing the list of data needed for the Technology team, and building it with Claude Code. They opened the access to the platform.

## Cómo funciona

### Lee, y no toca
> It reads and does not touch

Un acceso de solo lectura, con su clave. Desde aquí no se puede cambiar nada.

> Read-only access, with its own key. Nothing can be changed from here.

### Cuenta los días
> It counts the days

Desde que se creó el proyecto hasta hoy, o hasta el cierre de la semana en el correo.

> From the day the project was created until today, or until the week closes in the email.

### Dice qué falta
> It says what is missing

Cada tipo de proyecto tiene sus documentos obligatorios: salen los que quedan por entregar.

> Each kind of project has its own required documents: the ones still to come are listed.

### Señala los que se eternizan
> It flags the ones that drag on

Pasado un límite de días, la espera sale en rojo.

> Past a set number of days, the wait turns red.

## Decisiones que lo explican

### Mejor «pendiente» que un cero
> “Pending” rather than a zero

Al principio el acceso no daba ni el tamaño ni la fecha de creación. La tabla lo decía en vez de poner un cero, y se rellenó sola el día en que llegaron.

> At first the access gave neither the size nor the creation date. The table said so instead of showing a zero, and filled itself in the day they arrived.

### Montada antes de tener los datos
> Built before the data was there

La tabla se hizo con datos de ejemplo y se quedó apagada. Cuando llegó el acceso solo hubo que conectarla, probarla y encenderla.

> The table was made with sample data and left switched off. When the access came, it only had to be connected, tested and switched on.

### Las pruebas, en otra puerta
> Tests through another door

Los datos de prueba solo se ven en una pantalla de ajustes. El correo de verdad nunca los lee.

> Test data only shows on a settings screen. The real email never reads it.

## Lo que no hace

Enseña la cola, no la mueve: los documentos se siguen entregando en su plataforma.

> It shows the queue, it does not move it: the documents are still handed in on their own platform.

## La figura

Bloques a medio completar que avanzan hacia un arco. Encendidos, los que llevan demasiado esperando.

> Half-finished blocks moving towards an arch. The lit ones have been waiting too long.
