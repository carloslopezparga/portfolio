# DESIGN.md: reglas de uso del sistema visual

Cómo usar los tokens del sitio al tocar la interfaz. Todo lo que hay aquí sale del código:

- **Fuente de verdad:** `app/globals.css` (tokens y componentes), `lib/fonts.ts` (familias), `lib/motion.ts` (motion en JS) y `lib/brand.ts` (colores de marca).
- **Copia para leer desde una herramienta:** `.design/tokens.json`, que genera un script, nunca se escribe a mano. Cómo funciona y cómo regenerarlo está en [`.design/README.md`](.design/README.md).
- **Dirección aprobada:** «Apple × Evolve» ([`DECISIONS.md`](DECISIONS.md), Fase 2).

Si una regla de aquí y el código no coinciden, manda el código. Corrige este archivo y regenera `tokens.json`.

## 0. Lo que se pidió y no está en el código

En la Fase 0 se pidieron estos valores. No están en ningún archivo del repositorio, ni en ninguna rama ni en el historial de git (`git log --all -S`). El script vuelve a buscarlos cada vez que se ejecuta (`audit` en `tokens.json`):

| Pedido | ¿En el código? | Lo que hay de verdad |
|---|---|---|
| Color `#0b0b0b` | No | El fondo oscuro es `#000000` (`--bg` en `[data-theme="dark"]`). El valor más cercano es `#0a0a0b` (`--bg-alt` en oscuro, a 1,41 de distancia RGB), pero no es el mismo. |
| Tipografía Syne | No | Los titulares van en **Plus Jakarta Sans** 600/700. |
| Tipografía Instrument Sans | No | El texto va en **Inter**, y el terminal en **Geist Mono**. |
| Escala de radios | No | Solo hay un token, `--radius-card: 24px`. El resto son valores sueltos (§3). |
| Escala de espaciado propia | No | Se usa la unidad de Tailwind v4 sin cambiarla (`--spacing: 0.25rem`), más cuatro medidas de maquetación con nombre (§4). |
| Escala tipográfica con nombre | No | Los tamaños son valores sueltos de Tailwind (`text-[14px]`, `text-[clamp(…)]`) (§2). |

Usar `#0b0b0b`, Syne o Instrument Sans sería un cambio de diseño, de otra fase, no algo que se documenta aquí.

## 1. Color

**Usa siempre un token:** `var(--…)` en CSS, o las utilidades que define `@theme inline`: `bg-bg`, `bg-bg-alt`, `bg-card`, `bg-surface`, `bg-surface-2`, `text-fg`, `text-muted`, `text-dim`, `text-subtle`, `text-accent`, `text-on-accent`, `border-line` y `border-line-strong`. Hay colores escritos a mano fuera de los tokens (por ejemplo, los colores ANSI de `components/demos/TerminalReplay.tsx`). No añadas más: usa un token que ya exista o crea uno en `globals.css`.

**Temas.** El claro es el de siempre. El oscuro solo aparece si se elige con el botón; no sigue `prefers-color-scheme`. Lo aplica `data-theme` en `<html>`, que `lib/head-script.ts` pone antes de pintar.

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--bg` | `#ffffff` | `#000000` | Fondo de página |
| `--bg-alt` | `#f5f5f7` | `#0a0a0b` | Secciones alternas (`.section-alt`) |
| `--card` | `#f5f5f7` | `#1c1c1e` | Tarjetas; dentro de `.section-alt` pasa a `--card-2` (blanco) |
| `--surface` / `--surface-2` | `#ffffff` / `#f5f5f7` | `#1c1c1e` / `#2c2c2e` | Superficies de UI |
| `--fg` | `#1d1d1f` | `#f5f5f7` | Texto principal |
| `--muted` | `#6e6e73` | `#a1a1a6` | Texto secundario (AA: 5,1:1 sobre blanco y 4,6:1 sobre `#f5f5f7`; 6,6:1 sobre `#1c1c1e`) |
| `--subtle` | `#86868b` | `#6e6e73` | **Solo decorativo, nunca para texto** |
| `--line` / `--line-strong` | `#e8e8ed` / `#d2d2d7` | blanco al 10 % / al 18 % | Separadores y bordes |
| `--accent` | `#0066cc` | `#2997ff` | Enlaces y foco |
| `--btn` / `--btn-fg` | `#1d1d1f` / `#ffffff` | `#f5f5f7` / `#000000` | Botón principal |

**Colores de sistema de Apple** (`--blue`, `--indigo`, `--purple`, `--pink`, `--orange`, `--green` y `--cyan`). Cada uno tiene tres variantes:

- el valor tal cual, para rellenos, iconos y líneas;
- `-text`, para texto, con contraste AA (4,5:1 o más);
- `-rgb`, un triplete para transparencias: `rgb(var(--blue-rgb) / 0.1)`.

**De dónde sale el color** (DECISIONS, Fase 2):

- de los logos;
- de los acentos de Apple por dominio, en dosis pequeñas;
- del degradado de Apple Intelligence (`--ai-fill`, el mismo en los dos temas), que hoy solo está en el borde de la barra del agente.

El resto de la página es neutro.

**El acento de cada elemento** se lee siempre de `--d` / `--d-rgb`, nunca de un color fijo. Se elige con un atributo o una clase:

- Por dominio, con `data-domain`: `ai` es morado, `automation` azul, `data` cian, `ops` naranja y `software` verde.
- Por color, con `data-accent`: `purple`, `blue`, `cyan`, `orange`, `green`, `pink` o `indigo`.
- Por marca, con `.brand` y las variables que calcula `lib/brand.ts`. Cada marca tiene dos tonos del mismo matiz, con 4,7:1 de contraste sobre `#1c1c1e` y sobre `#f5f5f7`. Grupo Lalala es una excepción y usa un naranja fijo, `#FF9F0A`.

**Fondos.** Las secciones van alternas, y las tarjetas siempre contrastan con su fondo:

- en una sección blanca, la tarjeta es gris;
- en una `.section-alt` gris, la tarjeta es blanca.

Usa `--card`, que cambia solo, y nunca escribas el color a mano. Lo mismo pasa con `--btn-2` (el botón gris), que `.card` y `.section-alt` cambian para que siga viéndose.

**Oscuro en los dos temas:**

- `.band-dark` (Contacto): `#1d1d1f`, o `#1c1c1e` en el tema oscuro.
- `--project-card: #1d1d1f` (tarjetas de proyecto). Los vídeos de `scripts/loops/` se dibujan sobre ese color: si lo cambias, hay que volver a grabarlos.

**Logos:** van siempre sobre la baldosa blanca `.logo-mark`, con un borde fino, en los dos temas.

**`theme-color`:** `#000000` en oscuro y `#ffffff` en claro (`app/[lang]/layout.tsx`).

## 2. Tipografía

| Familia | Variable | Pesos | Dónde |
|---|---|---|---|
| Plus Jakarta Sans | `--font-jakarta` → `--font-heading` → `font-display` | 600, 700 | `h1`–`h3` y `.font-display` |
| Inter | `--font-inter` → `--font-body` → `font-sans` | variable | Todo el texto (`html`) |
| Geist Mono | `--font-geist-mono` → `font-mono` | variable, `preload: false` | **Solo** dentro de la demo de terminal |

Las tres se cargan con `next/font/google` en `lib/fonts.ts`.

**La imagen para compartir (OG)** usa las mismas familias, en TrueType, guardadas en `assets/og/`: Jakarta 600/700 e Inter 400/500. Si cambias una familia, cambia también esos archivos.

**Titulares.** `h1`, `h2` y `h3` ya llevan la familia, el peso y el espaciado por defecto: no los repitas.

- `h1` y `h2`: peso 700 y `letter-spacing: -0.03em`.
- `h3`: peso 600 y `-0.02em`.
- Los títulos se parten en líneas equilibradas (`text-wrap: balance`), y los párrafos evitan una palabra sola en la última línea (`pretty`).

**Etiquetas.**

- `.eyebrow`: 15 px, peso 600, en `--muted`. Es la etiqueta gris sobre cada título de sección.
- `.mono-label`: 12 px, peso 600, para etiquetas dentro de tarjetas y de la UI. Pese al nombre, va en Inter, no en monoespaciada.
- Las cifras llevan `.tabular`.

**Tamaños.** No hay una escala con nombre. Estos son los que se usan:

| Elemento | Tamaño |
|---|---|
| Nombre del hero | `clamp(2.75rem, min(10.5vw, 10.5vh), 6rem)`: hasta 96 px, con `tracking -0.045em` |
| `h2` de sección | `clamp(2.25rem, 5.2vw, 3.9rem)`, con `leading 1.04` y `max-width 18ch` |
| Entradilla de sección | 17 px, y 19 px desde `md` |
| Texto corriente | Sobre todo 13–16 px: 14 px es el más usado, seguido de 16, 15 y 13 |

Antes de usar un tamaño nuevo, busca uno parecido en `typography` de `tokens.json`, que lista cuáles se usan y en qué archivos.

## 3. Forma (radios)

| Valor | Dónde |
|---|---|
| `var(--radius-card)` = **24 px** (en Tailwind, `rounded-card`) | Tarjetas: `.card`, `.project-card`, `.project-panel`, `.photo-card` y `.how-step` (por debajo de `lg`); también la foto de Contacto y la hoja de detalle de Habilidades en móvil (`rounded-card` / `rounded-t-card`) |
| `999px` / `rounded-full` | Botones, insignias, píldoras, puntos y botones del carrusel |
| 20 px | Paneles flotantes: ⌘K (`CommandPalette`) y la consola del agente |
| 18 px | Panel de ajuste (`.tune`, `?tune=1`) |
| 16 px | `.panel-clip` |
| 15 px | `.chip` |
| 14 px | Ventana del terminal (`.mac-window`), visor, menú móvil y lo que se ve mientras cargan las demos |
| 12 px | Miniaturas (`.media-thumb`) y la captura del flujo real en los proyectos (`ProjectsRow`) |
| 10 px | `.how-step` desde `lg` |
| 8 px | Anillo de foco (`:focus-visible`) |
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
  - El principal es negro, `.btn-primary`: `--btn` sobre `--btn-fg`.
  - El secundario es gris, `.btn-secondary` o `.btn-ghost`: `--btn-2`.
- **`.badge`:** 26 px de alto, con texto de 12,5 px y peso 600. Va en el color `--d`, sobre un fondo de `--d-rgb` al 10 %.
- **`.chip`:** como mínimo 30 px de alto, con texto de 13 px y peso 500 y un radio de 15 px. Si el texto es largo, pasa a dos líneas en vez de salirse.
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
