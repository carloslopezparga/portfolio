# Handover de viviendas
> Property handover

- **Estado:** prototipo
- **Dónde:** Prototipo propio, datos ficticios | Own prototype, fictional data
- **Hecho en:** por mi cuenta
- **Temas:** automatización
- **Tipo de problema:** trabajo que se repite
- **Empezó:** octubre de 2026
- **Hecho con:** Next.js, TypeScript, Tailwind CSS
- **Demo:** gate

## En una frase

Una ficha que no deja firmar mientras falte un dato, y que al firmar crea el traspaso.

> A record that cannot be signed while a field is missing, and that writes the handover when it is.

## Lo que diría quien tiene el problema

Se firma con datos sin rellenar y luego hay que perseguirlos.

> Things get signed with gaps in the data, and then someone has to chase them.

## Antes

Se firma con datos sin rellenar y luego hay que perseguirlos a mano.

> Homes are signed with gaps in the data, and someone then chases them by hand.

## Ahora

Si falta un dato, no se puede firmar, y la ficha dice cuál.

> If a field is missing it cannot be signed, and the record says which.

## El problema

Cuando un equipo pasa el trabajo a otro con la información a medias, el segundo pierde tiempo preguntando y el primero pierde tiempo contestando.

> When one team hands work to another with half the information, the second wastes time asking and the first wastes time answering.

## Lo que construí

Una ficha única con campos obligatorios en cada etapa, del primer contacto a la firma. Al firmar, genera sola el traspaso con una copia completa. El equipo que lo recibe lo acepta o lo devuelve con un motivo.

> A single record with required fields at every stage, from first contact to signing. On signing it writes the handover by itself, with a full copy. The receiving team accepts it or sends it back with a reason.

## Cómo funciona

### Se rellena por etapas
> Filled in by stage

Cada una pide lo suyo y no deja avanzar si falta algo.

> Each one asks for its own fields and will not move on if any is missing.

### Se firma
> Signed

El traspaso se crea en ese momento, sin copiar nada.

> The handover is created on the spot, with nothing to copy.

### Se revisa
> Reviewed

Quien lo recibe acepta, o señala el campo y el motivo.

> The receiver accepts it, or points at the field and says why.

### Se mide
> Measured

Cuántos salen completos a la primera y cuántos vuelven.

> How many are complete first time, and how many come back.

## Decisiones que lo explican

### Un modo piloto que solo avisa
> A pilot mode that only warns

Para que un equipo la pruebe sin frenar su trabajo: con el interruptor puesto, la ficha avisa y lo apunta, pero deja seguir.

> So that a team can try it without slowing down: with the switch on, the record warns and logs it, but lets you carry on.

### Sin servidor a propósito
> No server, on purpose

Es una demo para enseñar la idea: los datos viven en el navegador y se reinician con un botón.

> It is a demo to show the idea: the data lives in the browser and resets with one button.

## Lo que no hace

Es un prototipo: no tiene usuarios ni base de datos, y todos los nombres y direcciones son inventados.

> It is a prototype: no users, no database, and every name and address is made up.

## Enlaces

- **Demo:** https://handover-demo.vercel.app
- **Código:** https://github.com/carloslopezparga/handover-demo

## La figura

Un arco por el que solo pasan los cubos completos.

> A gate that only lets complete cubes through.
