# DESIGN.md: reglas de uso del sistema visual

Cómo usar los tokens del sitio al tocar la interfaz. Todo lo que hay aquí sale del código:

- **Fuente de verdad:** `app/globals.css` (tokens y componentes), `lib/fonts.ts` (familias), `lib/motion.ts` (motion en JS) y `lib/brand.ts` (colores de marca).
- **Copia para leer desde una herramienta:** `.design/tokens.json`, que genera un script, nunca se escribe a mano. Cómo funciona y cómo regenerarlo está en [`.design/README.md`](.design/README.md).
- **Dirección vigente:** la identidad del perfil de GitHub (Bloque 3), sobre la estructura de «Apple × Evolve» ([`DECISIONS.md`](DECISIONS.md), Fase 2).

Si una regla de aquí y el código no coinciden, manda el código. Corrige este archivo y regenera `tokens.json`.

## 0. De dónde sale la identidad (Bloque 3)

Del perfil de GitHub, `carloslopezparga/carloslopezparga`, comprobado en su código el 15-12-2026: `scripts/svgkit.py` (paleta y tipografías de las tarjetas) y `scripts/motion.py` (tema claro y la etiqueta «fig. 01 — forward pass, rendered in 3D»). Los valores pedidos coinciden con los reales:

| Pedido | En el perfil | En la web |
|---|---|---|
| Fondo `#070B12` | `BG` | `--bg` en oscuro |
| Naranja `#FF6A2B` | `ORANGE` («heat») | `--orange`, botón principal, cuadrado de las etiquetas y del nombre |
| Cian `#3FD0E0` | `CYAN` («signal») | `--cyan`, `--accent` (enlaces y foco) en oscuro |
| Sus tipografías | Chakra Petch 600/700, IBM Plex Sans 400–600, IBM Plex Mono 400/500 | Las mismas, con `next/font/google` |
| Etiquetas «fig. 01» | IBM Plex Mono, gris `DIM` | No se usan: las figuras van sin etiqueta (retiradas el 15-12-2026). La mono queda en `.eyebrow` (cuadrado naranja + mono) |

**Aviso:** el mismo repositorio del perfil tiene un `.design/DESIGN.md` que describe otro sistema (`#0b0b0b`, ámbar `#d9a441`, Syne e Instrument Sans) y dice que las tarjetas del perfil son anteriores a él y aún no se han regenerado. Lo que se ve hoy en el perfil es la paleta de `svgkit.py`, y es la que se aplica aquí. `#0b0b0b`, Syne e Instrument Sans siguen sin estar en el código (`audit` en `tokens.json`).

## 1. Color

**Usa siempre un token:** `var(--…)` en CSS, o las utilidades que define `@theme inline`: `bg-bg`, `bg-bg-alt`, `bg-card`, `bg-surface`, `bg-surface-2`, `text-fg`, `text-muted`, `text-dim`, `text-subtle`, `text-accent`, `text-on-accent`, `border-line` y `border-line-strong`. Hay colores escritos a mano fuera de los tokens (por ejemplo, los colores ANSI de `components/demos/TerminalReplay.tsx`). No añadas más: usa un token que ya exista o crea uno en `globals.css`.

**Paletas alternativas.** [`lib/paletas.ts`](lib/paletas.ts) define seis paletas completas (los mismos tokens, en los dos temas) que se comparan en `/paletas`, una página interna y sin indexar. La web usa hoy la **D · Azul noche** (`SITE_PALETTE = "noche"`): el layout inyecta su CSS sobre los valores de esta tabla, el primer tema es su oscuro y su claro queda para el interruptor; lo que se dibuja en JS (figuras 3D, escenas de los proyectos e imagen OG) lee la misma paleta. Con `SITE_PALETTE = null` la web vuelve a los valores de esta tabla. `npm run check:palettes` comprueba sus tokens y su contraste AA.

**Temas.** El oscuro es el de por defecto (el del perfil). El claro aparece si se elige con el botón; no sigue `prefers-color-scheme`. Lo aplica `data-theme` en `<html>`, que `lib/head-script.ts` pone antes de pintar (y el layout lo sirve como `dark`, también sin JavaScript). `:root` lleva los valores del oscuro.

| Token | Oscuro (defecto) | Claro | Uso |
|---|---|---|---|
| `--bg` | `#070b12` | `#ffffff` | Fondo de página |
| `--bg-alt` | `#0a1019` | `#f6f8fa` | Secciones alternas (`.section-alt`) |
| `--card` | `#0c131d` (+ filete `--line`) | `#f6f8fa` | Tarjetas; dentro de `.section-alt` pasa a `--card-2` |
| `--surface` / `--surface-2` | `#0c131d` / `#122030` | `#ffffff` / `#f6f8fa` | Superficies de UI |
| `--fg` | `#e8eef4` | `#1f2328` | Texto principal (16,9:1 y 15,8:1) |
| `--muted` | `#a7b4c2` | `#424a53` | Texto secundario (9,3:1 sobre `#070b12`; 8,4:1 sobre `#f6f8fa`) |
| `--dim` | `#7f8e9e` | `#656d77` | Texto terciario (placeholders, iconos de búsqueda y de la consola); AA (≥ 4,6:1) sobre fondos y tarjetas. En claro, el `#6E7781` del perfil oscurecido |
| `--subtle` | `#3e4c5c` | `#8c959f` | **Solo decorativo, nunca para texto** |
| `--line` / `--line-strong` | `#1b2735` / `#2a3a4d` | `#e1e6eb` / `#d0d7de` | Filetes y bordes (en oscuro sustituyen a la sombra de las tarjetas) |
| `--accent` | `#3fd0e0` (10,6:1) | `#0b7783` (5,3:1) | Enlaces y foco. En claro, el `#0E97A6` del perfil oscurecido a AA |
| `--btn` / `--btn-fg` | `#ff6a2b` / `#070b12` (6,9:1) | `#e4521b` / `#070b12` (5,2:1) | Botón principal (naranja) |

**Colores con nombre** (`--cyan`, `--orange`, `--blue`, `--indigo`, `--purple`, `--pink` y `--green`). Son los del perfil: cian y naranja de la identidad, y los acentos de proyecto de `motion.py` (`#4F8BFF`, `#A08CFF`, `#3FB950`, `#FF5FA2`, `#69C9FF`). Cada uno tiene tres variantes:

- el valor tal cual, para rellenos, iconos y líneas;
- `-text`, para texto, con contraste AA (4,5:1 o más sobre blanco, `#f6f8fa` y `#eef1f4` en claro; en oscuro todos pasan de 5,7:1 sobre `#0c131d`);
- `-rgb`, un triplete para transparencias: `rgb(var(--cyan-rgb) / 0.1)`.

**De dónde sale el color:**

- de los logos (sin cambios);
- del perfil: cian (señal) y naranja (calor), en dosis pequeñas;
- del degradado `--ai-fill`, cian → naranja (un *forward pass*), en el borde de la barra del agente.

El resto de la página es neutro (tinta sobre azul noche, o sobre blanco).

**El acento de cada elemento** se lee siempre de `--d` / `--d-rgb`, nunca de un color fijo. Se elige con un atributo o una clase:

- Por dominio, con `data-domain`: `ai` es naranja (donde acaba el *forward pass* del perfil), `automation` cian, `data` azul, `ops` violeta y `software` verde.
- Por color, con `data-accent`: `orange`, `cyan`, `blue`, `purple`, `green`, `pink` o `indigo`.
- Por marca, con `.brand` y las variables que calcula `lib/brand.ts` (sin cambios).

**Fondos.** Las secciones van alternas, y las tarjetas siempre contrastan con su fondo. Usa `--card`, que cambia solo, y nunca escribas el color a mano. Lo mismo pasa con `--btn-2` (el botón secundario).

**Oscuro en los dos temas:**

- `.band-dark` (Contacto): `#070b12` en el tema claro y `#0c131d` con filetes en el oscuro, con los tokens oscuros del perfil dentro.
- `--project-card: #0c131d` (la parte de arriba de las tarjetas de proyecto y el escenario del destacado, oscuros en los dos temas; el panel del perfil). Las tarjetas son `.card` normales con esa franja oscura a sangre arriba (clases `.pj-*`): un clip, la portada de un vídeo, un diagrama en HTML o la escena del proyecto dibujada en código, en un canvas 2D (`components/projects/ProjectScene.tsx` y `components/projects/loops/`, portadas tal cual de `scripts/loops/*.html`), con la tinta oscura del perfil y un acento por proyecto: cian (Shortlist, CoolEvolve) o naranja (correo, CS50). En escritorio se mueve solo mientras la tarjeta está en pantalla; en el móvil y con movimiento reducido se queda en su primer fotograma. Al pasar el ratón, la tarjeta sube 3 px con la sombra (`--shadow`); con movimiento reducido no se mueve.

**Logos:** van siempre sobre la baldosa blanca `.logo-mark`, con un borde fino, en los dos temas.

**`theme-color`:** `#070B12` en oscuro y `#ffffff` en claro (`app/[lang]/layout.tsx`).

**Figuras (WebGL y pósters):** la tinta de los puntos es `--fg` de cada tema (`components/figures/scene.ts`, `INK`); los puntos de color salen de `AI` (oscuro) y `AI_LIGHT` (claro) en `lib/chip-cloud.ts`: cian y naranja con un segundo tono cada uno.

**Hero, la red «forward pass»:** la red del perfil en 3D, dibujada con la misma nube de puntos y la misma física que el chip al que sustituye (`lib/chip-cloud.ts`, `NODES`): entradas (4), dos capas ocultas (5 y 5) y salidas (3), todas unidas. Las capas se encienden por turnos (cian; las salidas, naranja), los paquetes recorren un camino de entrada a salida, una onda de luz la cruza cada 4 s y, al pasar el ratón, las capas se separan a lo largo de x. Mismo contexto WebGL, misma máscara bajo la barra y misma versión ligera en el móvil (2.500 puntos, solo el hero).

## 2. Tipografía

| Familia | Variable | Pesos | Dónde |
|---|---|---|---|
| Chakra Petch | `--font-chakra` → `--font-heading` → `font-display` | 600, 700 | `h1`–`h3` y `.font-display` |
| IBM Plex Sans | `--font-plex-sans` → `--font-body` → `font-sans` | variable (un solo archivo) | Todo el texto (`html`) |
| IBM Plex Mono | `--font-plex-mono` → `--font-label` → `font-mono` | 400, 500, `preload: false` | Etiquetas: `.eyebrow`, `.mono-label`, `.chip`, `.badge`; y el terminal |

Las tres se cargan con `next/font/google` en `lib/fonts.ts`, con `display: swap`.

**La imagen para compartir (OG)** usa las mismas familias, en WOFF, guardadas en `assets/og/`: Chakra Petch 600/700 e IBM Plex Sans 400/500, sobre el fondo oscuro del perfil. Si cambias una familia, cambia también esos archivos.

**Titulares.** `h1`, `h2` y `h3` ya llevan la familia, el peso y el espaciado por defecto: no los repitas.

- `h1` y `h2`: peso 700 y `letter-spacing: -0.03em`.
- `h3`: peso 600 y `-0.02em`.
- El nombre del hero termina en el cuadrado naranja del perfil (`.name-mark`, decorativo).
- Los títulos se parten en líneas equilibradas (`text-wrap: balance`), y los párrafos evitan una palabra sola en la última línea (`pretty`).

**Etiquetas.**

- `.eyebrow`: la cabecera de sección del perfil. Un cuadrado naranja de 8 px y el texto en IBM Plex Mono 14 px, peso 500, en `--muted`, en minúsculas tal como está escrito (sin versalitas ni espaciado).
- Las figuras (hero, Experiencia, Formación, «Cómo trabajo», Contacto y la imagen para compartir) **no llevan etiqueta** «fig. 0N» ni otra equivalente (retiradas el 15-12-2026; no añadir otra en su lugar). Su descripción accesible sigue en el `aria-label` del hero.
- `.mono-label`: 12 px, peso 500, en IBM Plex Mono.
- `.chip` y `.badge`: IBM Plex Mono, radio de 6 px (las píldoras rectangulares del perfil).
- Las cifras llevan `.tabular`.

**Tamaños.** No hay una escala con nombre. Estos son los que se usan:

| Elemento | Tamaño |
|---|---|
| Nombre del hero | `clamp(2.75rem, min(10.5vw, 10.5vh), 6rem)`: hasta 96 px, con `tracking -0.03em` |
| `h2` de sección | `clamp(2.25rem, 5.2vw, 3.9rem)`, con `leading 1.04` y `max-width 18ch` |
| Entradilla de sección | 17 px, y 19 px desde `md` |
| Texto corriente | Sobre todo 13–16 px: 14 px es el más usado, seguido de 16, 15 y 13 |

Antes de usar un tamaño nuevo, busca uno parecido en `typography` de `tokens.json`, que lista cuáles se usan y en qué archivos.

## 3. Forma (radios)

| Valor | Dónde |
|---|---|
| `var(--radius-card)` = **24 px** (en Tailwind, `rounded-card`) | Tarjetas: `.card` (también las de proyecto, `.pj-card` y `.pj-featured`, y el caso, `.pj-case-sheet`), `.photo-card` y `.how-step` (por debajo de `lg`); también la foto de Contacto y la hoja de detalle de Habilidades en móvil (`rounded-card` / `rounded-t-card`) |
| `999px` / `rounded-full` | Botones, insignias, píldoras, puntos y botones del carrusel |
| 20 px | Paneles flotantes: ⌘K (`CommandPalette`) y la consola del agente |
| 18 px | Panel de ajuste (`.tune`, `?tune=1`) |
| 16 px | El marco de la demo en el caso de un proyecto (`.pj-case-demo`) |
| 6 px | `.chip` y `.badge` (desde el Bloque 3) |
| 14 px | Ventana del terminal (`.mac-window`), visor, menú móvil y lo que se ve mientras cargan las demos |
| 12 px | Miniaturas (`.media-thumb`) y la captura del flujo real en el caso del correo (`ProjectCase`) |
| 10 px | `.how-step` desde `lg` |
| 8 px | Anillo de foco (`:focus-visible`) y portadas del selector de formatos del destacado (`.pj-format-thumb`) |
| `calc(var(--logo) * 0.3)` | Baldosas de logo del timeline |

**No metas un panel redondeado dentro de una tarjeta de 24 px.** La ilustración de un proyecto va a sangre en lo alto de la tarjeta (DECISIONS, «Pulido estético»).

Si una pieza nueva es una tarjeta, usa `--radius-card`. Si es otra cosa, usa uno de los valores de esta tabla. El inventario completo está en `radius` de `tokens.json`.

## 4. Espaciado y maquetación

- **Contenedor `.wrap`:** 1200 px de ancho máximo y un margen lateral (`--gutter`) de 20 px, o de 32 px desde 640 px. Todo el contenido va dentro de un `.wrap`.
- **Sección `.section`:** 88 px de relleno arriba y abajo, o 128 px desde 768 px.
- **Saltos a una sección** (menú, ⌘K, agente, `#enlaces`): el destino queda a `--nav-offset` (84 px, o 92 px desde 640 px) del borde de arriba, debajo de la píldora de navegación. `.section` ya lo tiene en cuenta; para otros destinos usa `.scroll-mt-nav`.
- **Dentro de los componentes:** utilidades de Tailwind sobre la unidad por defecto, `--spacing: 0.25rem` (4 px), que no se cambia.
- **Breakpoints:** los de Tailwind, sin cambiar: `sm` 640, `md` 768, `lg` 1024, `xl` 1280 y `2xl` 1536. El último no se usa. Las `@media` de `globals.css` usan los mismos valores: no metas otros.

## 5. Materiales y sombras

- **`.material`:** fondo translúcido con un borde interior de 1 px y `--shadow`. Según `globals.css`, los materiales son para la píldora de navegación, la consola del agente, la paleta y los menús.
- **`.material-blur`:** lo mismo, con `--shadow-lg` y `backdrop-filter: blur(24px) saturate(180%)`.
- **`.panel-blur`:** con `blur(20px)`.
- **Sombras:** `--shadow` es la de una tarjeta al pasar el ratón (`.card-hover`), y `--shadow-lg` la de lo que flota. Las dos son suaves, y más fuertes en el tema oscuro.

## 6. Componentes base

- **Botones** (`.btn`): píldoras de 48 px de alto, con texto de 15 px y peso 500. `.btn-sm` mide 38 px, con texto de 14 px.
  - El principal es naranja, `.btn-primary`: `--btn` con `--btn-fg` (azul noche); al pasar el ratón, `--btn-hover`.
  - El secundario es discreto, `.btn-secondary` o `.btn-ghost`: `--btn-2`.
- **`.badge`:** 26 px de alto, IBM Plex Mono 12 px, peso 500, radio de 6 px. Va en el color `--d`, sobre un fondo de `--d-rgb` al 10 %.
- **`.chip`:** como mínimo 30 px de alto, IBM Plex Mono 12,5 px, radio de 6 px y un filete `--line`. Si el texto es largo, pasa a dos líneas en vez de salirse.
- **Foco:** contorno de 2 px en `--accent`, separado 3 px y con radio de 8 px, en todo el sitio. No lo quites; si un componente necesita otra forma, cámbiala manteniendo un contorno visible.

## 7. Motion

Hay una sola física para todo el sitio. Está en `lib/motion.ts`, y `globals.css` (`--ease-*`, `--dur-*`) y `lib/gsap.ts` (`site.out`, `site.inOut` y `site.in`) la repiten.

**Curvas:**

- `--ease-out`, `cubic-bezier(0.22, 1, 0.36, 1)`: para entrar y para hover.
- `--ease-in-out`, `(0.65, 0, 0.35, 1)`: para pasar de un estado a otro.
- `EASE.in`, `(0.55, 0, 1, 0.45)`: para salir. Solo existe en JS.

**Duraciones:**

| Momento | Duración |
|---|---|
| Al pulsar (press) | 120 ms |
| Hover | 250 ms |
| Base | 450 ms |
| Reveal | 700 ms en CSS, 800 ms en JS |
| Lenta (`DUR.slow`) | 1,2 s, solo en JS |

**Desajuste que ya existe:** `--dur-reveal` vale 700 ms, pero `DUR.reveal` vale 0,8 s, igual que la duración por defecto que fija `lib/gsap.ts` (`gsap.defaults`). No se ha corregido en la Fase 0; el script lo marca en `motion.cssVsTs`.

**Reveals:**

- Los títulos de sección suben 24 px y aparecen (`.reveal-rise`).
- Las tarjetas y todo lo demás solo aparecen (`.reveal`).
- Si el JS falla, todo se ve igualmente a los 3 s.

**Movimiento reducido.** Toda animación nueva necesita su versión sin movimiento, con la variante `reduced:` o con `[data-motion="reduce"]`. Esa preferencia no se lee directamente de `prefers-reduced-motion`: la pone `lib/head-script.ts`.

**Lo que sigue al cursor** usa los muelles de `SPRING` (`pointer`, `magnetic` y `tilt`).

## 8. Variantes y accesibilidad

**Variantes propias** (`@custom-variant`): `dark:`, `light:`, `touch:`, `fine:` y `reduced:`.

- Dependen de los atributos `data-*` de `<html>`, no de las media queries.
- `dark:` es el tema elegido con el botón, no el `prefers-color-scheme` del sistema.

**Contraste.**

- El texto debe tener 4,5:1 como mínimo. Para eso existen las variantes `-text` y los tonos de marca.
- Las últimas comprobaciones con axe, en `DECISIONS.md` §3, dieron 0 incidencias.

**Alto contraste:** los pósteres del chip y de las figuras, que son imágenes de fondo, tienen reglas `@media (forced-colors: active)`.

## 9. Cambiar un token

1. Cambia el valor en `app/globals.css`. Si es de motion, cámbialo también en `lib/motion.ts`.
2. Ejecuta `node .design/extract-tokens.mjs`.
3. Incluye `.design/tokens.json` en el mismo commit.

`node .design/extract-tokens.mjs --check` falla si `tokens.json` no coincide con el código.
