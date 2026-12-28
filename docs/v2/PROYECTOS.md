# Los proyectos: añadir uno o ponerlo al día

Cada proyecto es **un archivo**: `content/projects/<id>.ts`. De esa ficha salen solas la galería de la portada, los filtros, el buscador, la vista en lista, su página en los dos idiomas, el enlace desde el trabajo en que se hizo, el «siguiente proyecto», lo que contesta el agente, su hoja del dossier y las pruebas de «¿Encajo en tu oferta?». No hay que tocar ninguna página.

## Poner al día uno que ya está

Abrir su ficha y cambiar lo que haya cambiado. Lo normal son tres cosas:

- `state`: `building` → `review` → `ready` → `live` (o `open`, `research`, `prototype`, `done`).
- `now`: qué pasa ahora, en una frase.
- `limits` y `next`: quitar lo que ya no sea verdad.

## Añadir uno

1. Copiar [`content/projects/plantilla.ts`](../../content/projects/plantilla.ts) como `content/projects/<id>.ts` y rellenarla. El `id` es la dirección de su página y no se cambia después. Si todavía es un diseño, `plan: true`: la ficha dirá «Se hará con» y no contará como prueba de ninguna herramienta.
2. En [`content/projects/index.ts`](../../content/projects/index.ts), importarla y ponerla en la lista. El orden de la lista es el de la galería; los dos primeros salen en grande.
3. Si es de PropHero, `place: "prophero"` la pone en su filtro y en su puesto. El «6» de proyectos en marcha está en `content/v2.ts` (`jobs`): subirlo también.
4. La figura. En [`components/v2/world/stations.ts`](../../components/v2/world/stations.ts), una línea con el `id` y una de las figuras de `world/figures/`. Sin esa línea sale una de reserva, así que se puede dejar para luego.
5. Las imágenes: la foto de la página, la portada de la galería, su vídeo al pasar el ratón y la imagen que sale al compartir el enlace:
   ```bash
   node scripts/v2/render.mjs fotos <id>
   node scripts/v2/render.mjs portadas <id>
   node scripts/v2/render.mjs giros <id>
   node scripts/v2/render.mjs og <id>
   ```
6. Si pide tocarse, su pieza interactiva: un archivo en `components/v2/demos/`, su nombre en `DemoId` (`content/projects/types.ts`) y en `demos/index.tsx`, su título en `content/pieces.ts` (con eso sale también en la página de todas las demos), y `demo: "<nombre>"` en la ficha. Los mandos y las gráficas están en `demos/kit.tsx`. Es opcional.
7. Si tiene algo público que enseñar, sus capturas: `shots` en la ficha y la imagen con
   ```bash
   node scripts/v2/captura.mjs <id> <nombre> <dirección o imagen>
   node scripts/v2/render.mjs papel <id>     # la primera es la que sale en su hoja del dossier
   ```
   Valen más que cualquier adjetivo. Si los datos son de ejemplo, el pie lo dice.
8. Si es la mejor prueba de algo que piden las ofertas, ponerlo el primero en ese tema de [`content/fit.ts`](../../content/fit.ts) (`works`). Es opcional: las herramientas de `stack` ya cuentan solas.
9. Comprobarlo:
   ```bash
   npm run check:agent && npm run check:fit
   npm run build && npx next start -p 3100
   SOLO=ancho,galeria,proyectos,dossier,probar,capturas,piezas node scripts/v2/check.mjs
   ```

## Qué hay que saber para escribir la ficha

Con esto basta para pedírsela a Claude:

- Qué hace, en una frase, y dónde se hizo.
- Qué pasaba antes y qué pasa ahora.
- Cómo funciona, en tres a cinco pasos.
- Dos a cuatro decisiones que alguien podría discutir, y por qué se tomaron.
- En qué punto está de verdad, y qué no hace.
- Cifras, solo si se pueden comprobar, y de dónde salen.

## Reglas

- **Nada inventado.** Lo que no se sabe no se pone. Si algo no funciona todavía, va en `limits`.
- **Lo de una empresa, en genérico:** qué hace la herramienta y qué decisiones hay detrás. Sin nombres de personas, clientes ni sistemas internos, sin importes y sin capturas.
- **Las piezas, con datos inventados y dicho en la propia pieza.** Si usan un modelo de verdad (Quant Vol Stack, OleaCarb, Shortlist), es el mismo código o los mismos parámetros del repositorio.
- **Dos idiomas siempre.** Si falta uno, no compila.
- **Corto.** Las frases de la galería, por debajo de 90 caracteres.
