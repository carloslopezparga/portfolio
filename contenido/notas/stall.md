# 3D que no para la página
> 3D that does not stall the page

- **Dirección:** 3d-que-no-para-la-pagina | 3d-that-does-not-stall-the-page
- **En una frase:** De 170 KB y medio segundo de parón a 10 KB que no se notan: primero con una fórmula, después sin librería. | From 170 KB and a half-second stall to 10 KB nobody notices: first with a formula, then without a library.
- **Fecha:** diciembre de 2026
- **Proyecto:** portfolio

Esta web mueve decenas de miles de bolitas, y tiene una regla: que nadie lo pague con una página que se atasca. Cumplirla llevó dos vueltas.

> This site moves tens of thousands of beads, and it has one rule: nobody should pay for them with a page that gets stuck. Keeping it took two rounds.

## El parón
> The stall

La primera versión eran 9.600 bolas de acero hechas con three.js. Al arrancar, la página se quedaba quieta más de medio segundo en Safari. La culpa era de los reflejos: la librería fotografía el plató en todas direcciones y desenfoca esa foto por niveles, todo de golpe, antes del primer fotograma.

> The first version was 9,600 steel balls made with three.js. When it started, the page froze for more than half a second in Safari. The reflections were to blame: the library photographs the studio in every direction and blurs that photo level by level, all at once, before the first frame.

La solución fue no hacer la foto. Aquel plató eran unas pocas luces, siempre las mismas, así que cada píxel pasó a calcular lo que refleja con una fórmula, ajustada contra la integral exacta.

> The fix was not to take the photo. That studio was a handful of lights, always the same ones, so every pixel started working out what it reflects with a formula, fitted against the exact integral.

- **Demo:** stall

## La segunda vuelta
> The second round

El parón se arregló, pero quedaba lo demás: 170 KB de motor, y un procesador que movía cada bola en cada fotograma. Así que la versión de ahora no usa librería. Cada figura es una fórmula o una lista de hilos, y dónde cae cada bolita lo calcula la gráfica con su número y la hora que es. Hay diez veces más bolitas y el motor pesa 10 KB.

> The stall was fixed, but the rest remained: a 170 KB engine, and a processor moving every ball on every frame. So today's version uses no library. Each figure is a formula or a list of threads, and the graphics card works out where each bead falls from its number and the time. There are ten times more beads and the engine weighs 10 KB.

## Solo lo que se ve
> Only what is on screen

Cada figura se enciende al acercarse y se apaga al alejarse. Si se ha pedido reducir el movimiento o ahorrar datos, sale una imagen y no se descarga nada más.

> Each figure switches on as you get close and off as you leave. If reduced motion or data saving is on, an image comes up and nothing else downloads.

## Se mide a sí mismo
> It measures itself

El 3D cuenta sus propios fotogramas. Si el equipo no llega, dibuja con menos detalle. Si sigue sin llegar, pasa a imágenes y no lo intenta más en esa visita.

> The 3D counts its own frames. If the device falls behind, it draws with less detail. If that is not enough, it switches to images and does not try again on that visit.
