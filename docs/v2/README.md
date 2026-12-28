# v2: versión ejecutiva

La misma idea de la v1, llevada más lejos y contada para quien tiene poco tiempo: un responsable de selección o un cliente. Se ve en `/v2` (inglés) y `/es/v2` (español). La portada sigue siendo la v1 hasta que Carlos decida (`SITE_VERSION` en `lib/site.ts`). Cómo deshacerlo: [VOLVER-ATRAS.md](VOLVER-ATRAS.md).

![Antes y después en escritorio](muestras/antes-despues-escritorio.jpg)

## La idea

El hero de la v1 era una red de puntos. Aquí esa red es el centro de un proceso completo: a la izquierda entra trabajo suelto y desordenado; la red lo lee; a la derecha salen lotes iguales que avanzan solos. Es el titular («Convierto operaciones manuales en sistemas automatizados») en una imagen.

Todo el 3D es **un solo objeto que se reorganiza**. Las mismas bolas de acero vuelan de una figura a la siguiente:

| Sección | Figura | De dónde viene | Qué cuenta |
| --- | --- | --- | --- |
| Portada | proceso | la red 4-5-5-3 de la v1 | del desorden al sistema |
| Cómo trabajo | el mismo proceso, de cerca, y dos columnas | barras de la v1 | detectar, automatizar y medir; la columna de «después» mide el 20 % de la de «antes», el dato real de Classy |
| Experiencia | tren de cuatro engranajes | los engranajes de la v1 | un engranaje por trabajo; se ilumina el que se está leyendo |
| MotionForge | retícula en reposo | | el protagonista es su vídeo |
| Quant Vol Stack | superficie de P(Up) | | probabilidad por precio y tiempo restante, con una t de Student de verdad |
| OleaCarb | láminas de carbono y sodio | | el hard carbon por dentro |
| Contacto | globo | la esfera de la v1 | Madrid, encendido |

Los resultados, el resto de proyectos, la formación, las herramientas y el voluntariado van sobre papel claro, sin 3D: ahí se lee.

## Reglas

- **Color:** azul noche, acero y un acento (`--signal`). El acento es siempre «señal»: lo que circula, lo activo, un enlace.
- **Letra:** IBM Plex Sans, una familia. Titulares en 300, texto en 400, datos destacados en 500 o 600.
- **3D con motivo:** si la figura no explica nada de la sección, no va.
- **Datos:** todos salen de `content/profile.ts`. `content/v2.ts` solo tiene titulares, el método y botones.

## Cómo está hecho

- `app/v2/`: layout raíz, página y CSS propios. `components/v2/`: cabecera, agente, vídeo de formatos y el lienzo (`Stage.tsx`).
- `components/v2/stops.ts`: las paradas, en el orden de los `[data-stop]` de la página. `track.ts` traduce el scroll a paradas.
- `components/v2/world/`: el motor. `engine.ts` (cámara y cambio de figura), `beads.ts` (9.600 bolas en escritorio y 3.600 en el móvil, cada una un cuadrado que se ilumina como esfera, con muelle y empuje del puntero), `solid.ts` (acero mecanizado), `studio.ts` (los reflejos del plató, calculados en cada píxel: sin mapa de reflejos que preparar), `post.ts` (oclusión, foco, brillo y curva de película), `stations.ts` (encuadres) y `figures/`.
- Sin dependencias nuevas: three.js ya estaba.

**Carga.** Primero sale una foto de la figura, que va en el HTML. El 3D (unos 165 KB comprimidos) se descarga después, cuando el navegador está libre. Arranca a trozos y con la gráfica al día antes de cada uno (`World.warm`): primero se compilan todos los programas a la vez y después se estrena cada uno donde no se ve, para que la página no se pare. Cada figura estrena los suyos antes de salir (`World.buildNext`). Se quedan las fotos, y no se descarga nada más, si no hay WebGL2, si la gráfica es por software, con ahorro de datos o con movimiento reducido. Si el equipo no llega, baja la resolución y después pasa a las fotos; si va a menos de 9 fotogramas por segundo, pasa directamente, en unos 3 segundos, y en esa visita no lo vuelve a intentar. Si el sistema le quita la gráfica a la página, el 3D se vuelve a montar una vez. Con los colores forzados del sistema no hay figuras. Bajo las secciones de papel el 3D se para.

**Para mirar:** `?foto` fuerza las fotos y `?3d` fuerza el directo (`?3d=alta` o `?3d=ligera`, también el nivel).

**Para revisar:** `node scripts/v2/check.mjs` pasa accesibilidad, contraste sobre los píxeles (también en móviles cortos, tumbados y con zoom del 200 % y del 400 %), desbordes, teclado y sistema en claro, en oscuro y con colores forzados; con `--directo`, además, el 3D por todas las paradas y todos los casos en los que tienen que quedar las fotos. `NAVEGADOR=firefox` (con `xvfb-run`) o `NAVEGADOR=webkit` lo repite en otro motor.

## Cambiar algo

- Un encuadre: `components/v2/world/stations.ts`. La paleta del 3D: `world/util.ts`. La de la página: arriba del todo en `app/v2/v2.css`.
- Después de tocar una figura, rehacer sus fotos: `node scripts/v2/render.mjs fotos <parada>`. El resto de comandos, en la cabecera del script.

## Muestras

En [`muestras/`](muestras/):

- `antes-despues-escritorio.jpg` y `antes-despues-movil.jpg`.
- `secciones.jpg` y `secciones-movil.jpg`: la página entera.
- `recorrido.mp4`: la página de verdad, con el 3D en directo, de arriba abajo. `portada.mp4` y `medida.mp4`: dos figuras sueltas.
- `opciones-acento.jpg`: el mismo diseño con tres acentos. Está puesto el A. Para cambiarlo: `HEX.signal` en `components/v2/world/util.ts`, `--signal` en `app/v2/v2.css` y rehacer las fotos.

![Tres acentos](muestras/opciones-acento.jpg)
