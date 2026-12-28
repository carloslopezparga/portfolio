# Esta web y su agente
> This site and its agent

- **Estado:** en construcción
- **Dónde:** Proyecto propio, código abierto | Own project, open source
- **Hecho en:** por mi cuenta
- **Temas:** web y 3D, IA
- **Tipo de problema:** que se entienda
- **Empezó:** octubre de 2026
- **Hecho con:** Next.js, TypeScript, three.js, GLSL, APIs de LLMs, Playwright, GitHub Actions, Claude Code
- **Demo:** beads

## En una frase

Todo su 3D son las mismas bolas de acero, y un agente contesta por mí.

> Every figure is made with the same steel beads, and an agent answers for me.

## Lo que diría quien tiene el problema

Quien entra en nuestra web se va con las mismas preguntas.

> People leave our website with the same questions they came with.

## Antes

Un CV no contesta preguntas, y abrir repositorios lleva tiempo.

> A CV answers no questions, and opening repositories takes time.

## Ahora

Se puede preguntar, tocar cada proyecto y ver cómo funciona.

> You can ask, try every project and see how it works.

## El problema

Quien contrata tiene unos minutos. Hay que enseñar deprisa qué sé hacer, sin que la página pese, falle en un móvil o deje fuera a quien usa el teclado o un lector de pantalla.

> People who hire have a few minutes. The site has to show quickly what I can do, without being heavy, breaking on a phone or leaving out anyone who uses a keyboard or a screen reader.

## Lo que construí

Una web en dos idiomas con un solo objeto 3D: 9.600 bolas de acero que se reorganizan en una figura distinta para cada sección y cada proyecto. El motor es propio, sobre three.js, con su luz, sus reflejos y su cámara.

> A site in two languages with a single 3D object: 9,600 steel beads that rearrange into a different figure for every section and every project. The engine is my own, on top of three.js, with its own light, reflections and camera.

El agente contesta con los datos de esta página y lleva a quien pregunta al sitio del que habla. Tiene una lista cerrada de acciones y límites por persona y por día.

> The agent answers from the data on this page and can take whoever asks to the place it is talking about. It only has a closed list of actions, with limits per person and per day.

Añadir un proyecto es escribir una ficha. De ella salen su página, su hoja del PDF y lo que contesta el agente; un robot hace las imágenes y pasa las pruebas.

> Adding a project means writing one card. Its page, its PDF sheet and the agent's answers come from it; a robot makes the images and runs the tests.

## Cómo funciona

### Primero, una foto
> First, a photo

La página se lee desde el primer instante: la figura está ahí como imagen.

> The page is readable from the first moment: the figure is there as an image.

### Luego, el 3D
> Then, the 3D

Se prepara a trozos cuando el navegador está libre, para no parar la lectura.

> It gets ready in pieces while the browser is idle, so reading never stops.

### Se mide a sí mismo
> It measures itself

Si el equipo no llega, baja de calidad y, si hace falta, vuelve a las fotos.

> If the device cannot keep up, it lowers the quality and, if need be, goes back to photos.

### Y se comprueba
> And it is checked

Un programa repasa el contraste, el teclado y tres navegadores.

> A program goes over contrast, keyboard use and three browsers.

## Decisiones que lo explican

### Un objeto, no un catálogo de efectos
> One object, not a catalogue of effects

Las bolas no aparecen ni desaparecen: vuelan de una figura a la siguiente. Es la misma idea que cuenta la web, poner orden en lo que ya hay.

> The beads never appear or vanish: they fly from one figure to the next. It is the idea the site is about: putting order into what is already there.

### Reflejos calculados, no fotografiados
> Reflections computed, not photographed

Preparar los reflejos como lo hace la librería paraba la página. Cada píxel los calcula ahora con una fórmula ajustada contra la integral exacta.

> Preparing reflections the way the library does it stalled the page. Every pixel now works them out with a formula fitted against the exact integral.

### Siempre se puede volver
> There is always a way back

La versión anterior sigue entera. Cambiar de una a otra es cambiar una palabra.

> The previous version is still there, complete. Switching between them means changing one word.

## En cifras

- **9.600** bolas de acero, las mismas en todas las figuras | **9,600** steel beads, the same ones in every figure
- **300+** pruebas en tres navegadores antes de cada cambio | **300+** tests in three browsers before every change

En un ordenador; en el móvil son 3.600 bolas. Pruebas a diciembre de 2026.

> On a computer; on a phone there are 3,600 beads. Tests as of December 2026.

## Enlaces

- **Código:** https://github.com/carloslopezparga/portfolio

## La figura

Una página despiezada: el texto delante, la interfaz en medio y el 3D detrás.

> A page taken apart: text in front, interface in the middle and 3D behind.
