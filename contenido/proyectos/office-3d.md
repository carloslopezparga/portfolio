# Oficina 3D
> 3D Office

- **Estado:** en construcción
- **Dónde:** Proyecto propio | Own project
- **Hecho en:** por mi cuenta
- **Temas:** web y 3D, IA
- **Tipo de problema:** saber cómo va
- **Empezó:** diciembre de 2026
- **Hecho con:** React Three Fiber, three.js, Vite, GSAP, Node.js, Claude Code
- **Demo:** events

## En una frase

Una oficina en miniatura que enseña en directo qué hace cada agente de programación.

> A miniature office that shows, live, what each coding agent is doing.

## Lo que diría quien tiene el problema

Tenemos varios agentes de IA en marcha y no vemos cuál está parado.

> We have several AI agents running and cannot see which one is stuck.

## Antes

Varias sesiones de agentes abiertas, y ninguna forma de ver cuál te espera.

> Several agent sessions open, and no way to see which one is waiting for you.

## Ahora

Una mirada: quién trabaja, en qué, y quién necesita una respuesta.

> One look: who is working, on what, and who needs an answer.

## El problema

Trabajo con varios agentes de IA a la vez. Lo caro no es que uno tarde, sino que se quede parado esperando un permiso que nadie ha visto.

> I work with several AI agents at once. The expensive part is not one being slow, but one sitting idle, waiting for a permission nobody saw.

## Lo que construí

Está diseñada así: un pequeño programa recoge lo que avisa cada sesión, lo limpia y lo manda a una escena 3D en el navegador. Cada proyecto es una mesa y cada agente, un personaje que lee, escribe, prueba o levanta la mano.

> The design: a small program collects what each session reports, cleans it and sends it to a 3D scene in the browser. Every project is a desk and every agent a character that reads, writes, tests or raises its hand.

## Cómo funciona

### El agente avisa
> The agent reports

Claude Code lanza un aviso en cada cosa que hace.

> Claude Code fires an event for everything it does.

### Se limpia
> It gets cleaned

Se queda el nombre de la acción; se tira todo lo demás.

> The name of the action stays; everything else is dropped.

### Se dibuja
> It gets drawn

La mesa de ese proyecto cambia en el momento.

> That project's desk changes on the spot.

## Decisiones que lo explican

### Lo que me espera, primero
> What is waiting for me comes first

De todos los estados, el que de verdad para el trabajo es «necesito tu permiso». Es el que más se ve.

> Of all the states, the one that really stops the work is “I need your permission”. It is the most visible one.

### Nada sale del ordenador
> Nothing leaves the computer

Ni el código, ni las órdenes, ni los mensajes: solo qué tipo de cosa está pasando.

> No code, no commands, no messages: only what kind of thing is happening.

## Lo que no hace

Está a medio construir y solo funciona en mi ordenador.

> It is half built and only runs on my computer.

## La figura

La maqueta de la oficina: una mesa por proyecto.

> The model of the office: one desk per project.
