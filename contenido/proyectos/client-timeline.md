# Plazos para el cliente
> Client timeline

- **Estado:** en validación
- **Dónde:** PropHero
- **Hecho en:** PropHero
- **Temas:** automatización
- **Tramo:** vender
- **Tipo de problema:** trabajo que se repite
- **Empezó:** diciembre de 2026
- **Hecho con:** Next.js, TypeScript, Airtable, Google Apps Script, Playwright, Claude Code
- **Demo:** days

## En una frase

Calcula las fechas que se le dan a un cliente a partir de las de la obra, listas para copiar.

> Works out the dates a client is given from those of the building work, ready to copy.

## Lo que diría quien tiene el problema

Las fechas que damos a cada cliente se calculan a mano, una por una.

> The dates we give each client are worked out by hand, one by one.

## Antes

Las fechas del documento para el cliente se ponían a mano.

> The dates in the client's document were filled in by hand.

## Ahora

Salen calculadas en la ficha del proyecto, con su origen y un botón para copiarlas.

> They come already worked out on the project's page, with their source and a button to copy them.

## El problema

Cuando se vende una vivienda, el cliente recibe un documento con plazos: cuándo acaba la obra, cuándo estará el papeleo y cuándo habrá luz y agua. Unos dependen de otros, así que si la obra se mueve hay que rehacerlos.

> When a home is sold, the client gets a document with dates: when the work ends, when the paperwork will be ready and when there will be power and water. Some depend on others, so if the work moves they have to be redone.

## Lo que construí

Una tarjeta dentro de la herramienta de lanzamientos que calcula esas fechas con una regla escrita una sola vez, dice de dónde sale cada una y las copia con el formato del documento.

> A card inside the launch tool that works out those dates with a rule written only once, says where each one comes from and copies them in the document's format.

La segunda parte, que el documento se rellene solo a partir de una plantilla, está escrita y probada con datos inventados.

> The second part, a document that fills itself in from a template, is written and tested with made-up data.

## Mi parte

Leer los documentos que ya se mandaban, sacar la regla, y construirlo con Claude Code.

> Reading the documents already being sent, working out the rule, and building it with Claude Code.

## Cómo funciona

### Coge la fecha real, o la prevista
> It takes the real date, or the planned one

Si la obra aún no ha acabado usa la prevista, y lo marca.

> If the work has not ended yet it uses the planned one, and marks it.

### Aplica la regla
> It applies the rule

Cada plazo son unos días contados desde esa fecha.

> Each deadline is a number of days counted from that date.

### Avisa si algo no encaja
> It warns if something does not fit

Falta un dato, o algo saldría antes de que acabe la obra.

> A date is missing, or something would come before the work ends.

### Se copia y se pega
> Copy and paste

Un botón deja el bloque entero listo para el documento.

> One button leaves the whole block ready for the document.

## Decisiones que lo explican

### Días de calendario, no horas
> Calendar days, not hours

Sumar sesenta días en horas daba un día menos al cruzar un cambio de hora. Ahora suma fechas.

> Adding sixty days as hours came out a day short when it crossed a clock change. Now it adds dates.

### Si la fecha es de otro sitio, lo dice
> If the date comes from elsewhere, it says so

Un proyecto en venta no tiene obra propia: la toma del edificio al que está vinculado, y la tarjeta lo cuenta.

> A project for sale has no building work of its own: it takes the date from the building it is linked to, and the card says so.

### Primero a la vista, después automático
> First in view, then automatic

Mientras las fechas se copian a mano se puede comprobar la regla. Rellenar el documento solo viene después, cuando ya nadie dude de ella.

> While the dates are copied by hand, the rule can be checked. A document that fills itself in comes later, once nobody doubts it.

## Lo que no hace

Falta que quien lleva las ventas confirme los plazos y la plantilla. No cambia documentos ya enviados.

> Whoever runs the sales still has to confirm the deadlines and the template. It does not change documents already sent.

## La figura

Un año, con una cuenta por día. Encendidos, los que van del fin de la obra a la fecha del cliente.

> A year, one bead per day. Lit, the ones between the end of the work and the client's date.
