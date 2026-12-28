# Los proyectos: añadir uno o ponerlo al día

Cada proyecto es **un archivo**: `content/projects/<id>.ts`. De esa ficha salen solas la página con todos, los filtros, el buscador, la vista en lista, su página en los dos idiomas, el enlace desde el trabajo en que se hizo, el «siguiente proyecto», lo que contesta el agente, su hoja del dossier, su sitio entre los problemas y las pruebas de «¿Encajo en tu oferta?». No hay que tocar ninguna página.

Las imágenes tampoco se hacen a mano: al subir la ficha a una rama, [un robot](../../.github/workflows/imagenes.yml) hace las que falten y las añade a esa misma rama. Con la PR abierta, [otro](../../.github/workflows/comprobar.yml) repasa el código, lo que contesta el agente y la v2 entera en un navegador.

Con Claude Code, en este repositorio, es `/proyecto` y contar qué ha cambiado.

## Poner al día uno que ya está

Abrir su ficha y cambiar lo que haya cambiado. Lo normal son tres cosas:

- `state`: `building` → `review` → `ready` → `live` (o `open`, `research`, `prototype`, `done`).
- `now`: qué pasa ahora, en una frase.
- `limits` y `next`: quitar lo que ya no sea verdad.

Si cambian el nombre o la frase (`name`, `line`), la imagen que sale al compartir el enlace se queda vieja: el robot lo nota y la rehace. La fecha del último cambio del código, en los de código abierto, la pone GitHub.

## Añadir uno

1. Copiar [`content/projects/plantilla.ts`](../../content/projects/plantilla.ts) como `content/projects/<id>.ts` y rellenarla. El `id` es la dirección de su página y no se cambia después. Si todavía es un diseño, `plan: true`: la ficha dirá «Se hará con» y no contará como prueba de ninguna herramienta.
2. En [`content/projects/index.ts`](../../content/projects/index.ts), importarla y ponerla en la lista. El orden de la lista es el peso: los seis primeros salen en la portada, los dos primeros en grande, y los demás en la página con todos. Para que uno gane o pierda sitio, se mueve su línea. Conviene que entre los seis haya de todo: empresa, código abierto, datos y universidad.
3. Subirlo a una rama y abrir la PR. Con eso ya está.

En local, lo mismo es `npm run proyecto` (las imágenes; hace falta Chrome y ffmpeg) y, con la web en marcha, `npm run check`.

### Lo que lo mejora, si toca

- **El problema que quita**, si lo tiene más gente: `pain`, en una frase y en boca de quien lo sufre («Nuestra hoja dice una cosa y la de Finanzas, otra»), con el grupo al que va. Habla de quien lee, no de la empresa en la que se hizo. Con eso sale en la [página de los problemas](README.md#los-proyectos-por-el-problema-que-resuelven).
- **Su figura.** En [`components/v2/world/stations.ts`](../../components/v2/world/stations.ts), una línea con el `id` y una de las figuras de `world/figures/`. Sin esa línea sale una de reserva.
- **Si es de PropHero**, `place: "prophero"` la pone en su filtro y en su puesto, y `leg` en su tramo de [la página de PropHero](README.md#una-etapa-entera): `find` (captar), `renovate` (reformar), `sell` (vender), `collect` (facturar y cobrar) o `run` (dirigir). El número de proyectos en marcha se cuenta solo, por su `state` (los pilotos no cuentan).
- **Sus capturas**, si tiene algo público que enseñar: `shots` en la ficha y `node scripts/v2/captura.mjs <id> <nombre> <dirección o imagen>`. La primera es la que sale en su hoja del dossier. Valen más que cualquier adjetivo. Si los datos son de ejemplo, el pie lo dice.
- **Una demo**, si pide tocarse: un archivo en `components/v2/demos/`, su nombre en `DemoId` (`content/projects/types.ts`) y en `demos/index.tsx`, su título en `content/pieces.ts` (con eso sale también en la página de todas las demos), y `demo: "<nombre>"` en la ficha. Los mandos y las gráficas están en `demos/kit.tsx`.
- **Si es la mejor prueba de algo que piden las ofertas**, ponerlo el primero en ese tema de [`content/fit.ts`](../../content/fit.ts) (`works`). Las herramientas de `stack` ya cuentan solas.

### Rehacer una imagen

Desde GitHub: *Actions → Imágenes → Run workflow*, con la rama y los nombres (`weekly-report,puesto-ai`). En local, `npm run proyecto weekly-report`, o una sola cosa con `node scripts/v2/render.mjs fotos|portadas|giros|og|papel <id>`.

## Qué hay que saber para escribir la ficha

Con esto basta para pedírsela a Claude:

- Qué hace, en una frase, y dónde se hizo.
- Qué pasaba antes y qué pasa ahora. Y cómo se quejaría de ello quien lo tiene.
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
