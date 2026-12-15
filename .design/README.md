# .design/: el sistema de diseño, tal como está en el código

Esta carpeta describe el sistema visual de la web, pero no lo define. Los valores reales viven en el código, y aquí solo hay una copia generada que se puede leer desde una herramienta, más la explicación.

| Archivo | Qué es |
|---|---|
| `tokens.json` | Copia generada de los tokens. **No se edita a mano.** |
| `extract-tokens.mjs` | El script que genera `tokens.json` leyendo el código |
| `README.md` | Este archivo: qué hay en el sistema y cómo regenerarlo |
| [`../DESIGN.md`](../DESIGN.md) | Las reglas de uso: qué token va en cada sitio, y qué no hacer |

## De dónde sale cada valor

| Fuente | Qué aporta |
|---|---|
| `app/globals.css` | Colores de los dos temas, acentos (`--d`), radios, maquetación, motion en CSS, el puente con Tailwind (`@theme inline`) y las recetas de componentes (`.btn`, `.card`, `.chip`…) |
| `lib/fonts.ts` | Las familias de `next/font/google`: Chakra Petch, IBM Plex Sans e IBM Plex Mono (las del perfil de GitHub) |
| `lib/motion.ts` | Curvas, duraciones, retardos entre elementos (stagger) y muelles en JS |
| `app/[lang]/layout.tsx` | `theme-color` de cada tema |
| `app/**` y `components/**` (`.tsx`) | Qué clases de radio (`rounded-*`), de tamaño de texto (`text-*`) y de breakpoint (`sm:`, `md:`…) se usan, y cuántas veces |
| `node_modules/tailwindcss/theme.css` | Los valores por defecto de Tailwind que el sitio usa sin cambiarlos: la unidad de espaciado y los breakpoints |

## Qué hay en `tokens.json`

- **`color.light` / `color.dark`:** todas las variables de cada tema, con la nota de contraste del CSS cuando la tiene. Por ejemplo, `--muted`: «5.1:1 on white».
- **`color.themeColorMeta`:** los colores de la barra del navegador.
- **`root`:** las variables globales: acentos por defecto, `--project-card`, motion, pilas de fuentes, `--radius-card` y `--nav-offset`.
- **`tailwindTheme`:** qué utilidades de Tailwind corresponden a cada token (`bg-card` es `var(--card)`, y así con el resto).
- **`scopedOverrides`:** las variables que cambian dentro de un selector. Por ejemplo, `.section-alt` cambia `--card`, `.band-dark` cambia el texto y `[data-domain="ai"]` cambia `--d`.
- **`typography`:** las familias, las reglas base de los titulares y todos los tamaños en uso, con los archivos donde aparecen.
- **`radius`:** el único token (`--radius-card`) y todos los radios sueltos que hay en el CSS y en los `.tsx`.
- **`spacing`:** la unidad de Tailwind (y si se ha cambiado), y las medidas de `.wrap`, `.section` y `--nav-offset`.
- **`breakpoints`:** los de Tailwind (y si se han cambiado), y las `@media` y prefijos que se usan.
- **`motion`:** los valores en CSS y en JS, y en `cssVsTs` cuáles coinciden y cuáles no.
- **`components`:** las declaraciones de las piezas base: botones, insignias, chips, tarjetas, materiales, foco y etiquetas.
- **`audit`:** los valores pedidos (en la Fase 0 y en el Bloque 3) y si el código los usa, buscados de nuevo en cada ejecución. Los del Bloque 3 (`#070B12`, `#FF6A2B`, `#3FD0E0`, Chakra Petch, IBM Plex Sans e IBM Plex Mono) dan `inCode: true`.

### Lo que no está (y no se ha inventado)

Según `audit`, los valores **`#0b0b0b`**, **Syne** e **Instrument Sans** (Fase 0) no aparecen en ningún archivo del repositorio. Desde el Bloque 3 la identidad es la del perfil de GitHub: fondo oscuro `#070B12`, naranja `#FF6A2B`, cian `#3FD0E0`, Chakra Petch (titulares), IBM Plex Sans (texto) e IBM Plex Mono (etiquetas). Ver [`../DESIGN.md`](../DESIGN.md) §0.

El sistema tampoco tiene:

- una escala de radios, solo el token `--radius-card: 24px`;
- una escala de espaciado propia, porque usa la de Tailwind sin cambiarla;
- una escala tipográfica con nombre.

`tokens.json` lo dice tal cual: `tailwindSpacingOverridden: false`, `tailwindBreakpointsOverridden: false` y los inventarios de valores sueltos.

**Desajuste que ya existe:** `--dur-reveal` vale 700 ms en CSS, y `DUR.reveal` vale 800 ms en JS (`motion.cssVsTs`, `match: false`). No se ha tocado.

## Cómo regenerarlo

Hace falta tener instaladas las dependencias (`npm ci`), porque el script lee los valores por defecto de Tailwind desde `node_modules`. No necesita nada más.

```bash
node .design/extract-tokens.mjs
```

Esto reescribe `.design/tokens.json` y avisa de cualquier valor de `audit` que siga sin estar en el código.

```bash
node .design/extract-tokens.mjs --check
```

Esto no escribe nada: sale con código 1 si `tokens.json` no coincide con el código. Úsalo antes de un commit que toque `app/globals.css`, `lib/fonts.ts` o `lib/motion.ts`.

La salida es determinista: no lleva fechas ni rutas absolutas, así que si el código no cambia, el JSON tampoco. Cada grupo de reglas lleva su `source` (`app/globals.css:línea`), así que al cambiar líneas en el CSS también cambian esas referencias: regenéralo en el mismo commit.

### Cambiar un token

1. Cambia el valor en `app/globals.css`. Si es de motion, cámbialo también en `lib/motion.ts`, porque `lib/gsap.ts` lee de ahí.
2. Ejecuta `node .design/extract-tokens.mjs`.
3. Incluye `app/globals.css` y `.design/tokens.json` en el mismo commit.

### Añadir un valor a la auditoría

Añade una entrada a `REQUESTED`, al principio de `extract-tokens.mjs`, con su texto y los patrones que hay que buscar. Si es un color, puedes añadir también `nearestColour` para que busque el token más parecido. El script no mira dentro de `.design/` ni de `DESIGN.md`, porque esos archivos nombran los valores a propósito.
