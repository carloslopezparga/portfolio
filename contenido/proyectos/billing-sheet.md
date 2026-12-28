# De la hoja a la factura
> From sheet to invoice

- **Estado:** prototipo
- **Dónde:** PropHero
- **Hecho en:** PropHero
- **Temas:** datos, automatización
- **Tramo:** facturar y cobrar
- **Tipo de problema:** cuentas y pagos
- **Empezó:** diciembre de 2026
- **Hecho con:** Google Sheets, Excel, Claude Code
- **Demo:** control

## En una frase

Lleva las cifras de cada proyecto a la tabla con la que se factura, y comprueba que suman.

> Carries each project's figures to the table used for billing, and checks that they add up.

## Lo que diría quien tiene el problema

Antes de facturar, las cifras se copian a mano de una hoja a otra.

> Before billing, the figures are copied by hand from one sheet to another.

## Antes

Un documento con una pestaña por proyecto, rellenada aparte, y notas sueltas sobre qué facturar.

> A document with one tab per project, filled in separately, and loose notes about what to bill.

## Ahora

En el piloto, la fila se rellena sola desde la hoja del proyecto y dos controles dicen si suma.

> In the pilot, the row fills itself in from the project's sheet and two checks say whether it adds up.

## El problema

Para facturar una reforma hacen falta una docena de partidas que ya están en la hoja financiera del proyecto. Pasarlas a otro documento es trabajo repetido, y las instrucciones de cada factura vivían en notas de texto.

> Billing a renovation takes a dozen items that are already in the project's financial sheet. Moving them to another document is repeated work, and the instructions for each invoice lived in text notes.

## Lo que construí

Primero, el estudio: qué tiene cada pestaña, de dónde sale cada columna y qué dicen las notas, que son muchas pero de pocas clases. Después, un piloto con un proyecto nuevo: una fila que lee la hoja financiera con fórmulas y un control que comprueba la suma.

> First, the study: what each tab holds, where each column comes from and what the notes say, which are many but of few kinds. Then, a pilot with one new project: a row that reads the financial sheet through formulas and a check on the total.

## Mi parte

El estudio, el piloto y la propuesta, con ayuda de Claude.

> The study, the pilot and the proposal, with help from Claude.

## Cómo funciona

### Inventario
> Inventory

Qué hay en cada pestaña, cuáles están rotas y qué columnas se repiten.

> What each tab holds, which ones are broken and which columns repeat.

### Cada columna, con su origen
> Every column, with its source

Se casa con su línea en la hoja financiera. Las que no la tienen quedan como pregunta.

> It is matched to its line in the financial sheet. The ones without a match become a question.

### La fila lee el origen
> The row reads the source

Si una cifra cambia en la hoja, cambia en la tabla.

> If a figure changes in the sheet, it changes in the table.

### El control
> The check

Dos sumas hechas por caminos distintos que tienen que dar el total del proyecto.

> Two sums made in different ways that must both give the project's total.

## Decisiones que lo explican

### Cuadrar sirve para encontrar
> Adding up is how you find things

La primera suma no daba. Faltaban unos gastos pequeños que la hoja apunta más abajo, fuera del bloque: sin el control nadie los habría echado en falta.

> The first sum was off. It was missing some small costs that the sheet lists further down, outside the block: without the check nobody would have noticed.

### Una fórmula antes que un programa
> A formula before a program

Entre dos hojas basta con que una lea a la otra. No todo necesita una herramienta nueva.

> Between two sheets, it is enough for one to read the other. Not everything needs a new tool.

### Sin tocar los originales
> The originals stay as they are

El piloto vive en una copia. El documento de verdad no cambia hasta que lo aprueben quienes facturan con él.

> The pilot lives in a copy. The real document does not change until the people who bill with it approve.

## Lo que no hace

Es un piloto con un solo proyecto y falta que lo valide Finanzas.

> It is a pilot with a single project, and Finance has yet to validate it.

## Lo siguiente

Convertir las clases de notas en columnas fijas, para que ninguna instrucción dependa de leer un texto.

> Turn the kinds of notes into fixed columns, so that no instruction depends on reading a text.

## La figura

Cada línea de una hoja viaja por su hilo hasta su columna. Encendidas, las dos que faltaban en la suma.

> Each line of a sheet travels along its thread to its column. Lit, the two that were missing from the sum.
