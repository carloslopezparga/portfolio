# Los proyectos: lo que hay detrás de cada texto

**Para cambiar un proyecto o añadir otro no hace falta esta página: basta con [la guía de `contenido/`](../../contenido/README.md).** Cada proyecto es un archivo de texto, `contenido/proyectos/<id>.md`, y su sitio en la web lo da [la lista](../../contenido/proyectos/README.md). De ahí salen solas la página con todos, los filtros, el buscador, la vista en lista, su página en los dos idiomas, el enlace desde el trabajo en que se hizo, su sitio en la página de PropHero o de la ETSII, el «siguiente proyecto», lo que contesta el agente, su hoja del dossier, su sitio entre los problemas y las pruebas de «¿Encajo en tu oferta?».

Las imágenes tampoco se hacen a mano: al subir el archivo a una rama, [un robot](../../.github/workflows/imagenes.yml) hace las que falten y las añade a esa misma rama. Con la PR abierta, [otro](../../.github/workflows/comprobar.yml) repasa los textos, el código, lo que contesta el agente y la v2 entera en un navegador.

Con Claude Code, en este repositorio, es `/proyecto` y contar qué ha cambiado.

## Lo que lo mejora, y ya es código

- **Su figura.** Los hilos, en [`components/v2/threads/figures.ts`](../../components/v2/threads/figures.ts), con su nombre en `FIGURES`, y desde dónde se mira, en una línea `work(…)` de [`stations.ts`](../../components/v2/threads/stations.ts). Tiene que decir lo que pone en «La figura». `node scripts/v2/render.mjs encuadre <id>` da los números de esa línea, para que salga centrada y con aire. Si queda más apagada o más encendida que las demás, `l.gain` sube o baja toda su luz (1,45 si no se dice nada). Sin ella sale una de reserva. Los colores los pone el sitio donde se hizo el proyecto.
- **Sus capturas**, si tiene algo público que enseñar. Desde GitHub [se arrastran dentro de su archivo](../../contenido/README.md#poner-una-captura) y el robot las prepara. En local, `node scripts/v2/captura.mjs <id> <nombre> <dirección o imagen>`, y en su archivo el apartado `## Capturas`, con un título, la imagen (`![](../../public/v2/capturas/<id>/<nombre>.webp)`) y qué se ve. La primera es la que sale en su hoja del dossier. Valen más que cualquier adjetivo. Si los datos son de ejemplo, el pie lo dice.
- **Una demo**, si pide tocarse: un archivo en `components/v2/demos/`, su nombre en `DemoId` (`content/projects/types.ts`) y en `demos/index.tsx`, su título en `content/pieces.ts` (con eso sale también en la página de todas las demos), y `- **Demo:** <nombre>` en su archivo. Los mandos y las gráficas están en `demos/kit.tsx`.
- **Si es la mejor prueba de algo que piden las ofertas**, ponerlo el primero en ese tema de [`content/fit.ts`](../../content/fit.ts) (`works`). Las herramientas de «Hecho con» ya cuentan solas.

Si cambian el nombre o la frase, la imagen que sale al compartir el enlace se queda vieja: el robot lo nota y la rehace. La fecha del último cambio del código, en los de código abierto, la pone GitHub.

### Rehacer una imagen

Desde GitHub: *Actions → Imágenes → Run workflow*, con la rama y los nombres (`weekly-report,puesto-ai`). En local, `npm run proyecto weekly-report` (hace falta Chrome), o una sola cosa con `node scripts/v2/render.mjs portadas|og|papel <id>`.

## Qué hay que saber para escribir la ficha

Con esto basta para pedírsela a Claude:

- Qué hace, en una frase, y dónde se hizo.
- Qué pasaba antes y qué pasa ahora. Y cómo se quejaría de ello quien lo tiene.
- Cómo funciona, en tres a cinco pasos.
- Dos a cuatro decisiones que alguien podría discutir, y por qué se tomaron.
- En qué punto está de verdad, y qué no hace.
- Cifras, solo si se pueden comprobar, y de dónde salen.

## Reglas

Las de [la guía](../../contenido/README.md#las-reglas-de-la-casa), y una más: **las piezas, con datos inventados y dicho en la propia pieza.** Si usan un modelo de verdad (Quant Vol Stack, OleaCarb, Shortlist), es el mismo código o los mismos parámetros del repositorio.

## Cómo llega un texto a la web

`scripts/contenido` lee los Markdown, comprueba que esté todo y escribe `content/generado/`, que es lo que importa la web y no se sube al repositorio. Corre solo al instalar, antes de compilar y antes de cada comprobación. Con `npm run dev`, cada vez que se guarda un texto. Los nombres de los estados, los temas, los tramos y los tipos de problema están en `content/labels.mjs`: cambiar uno ahí lo cambia en la web y en lo que hay que escribir. Lo que dice cuando algo está mal se prueba en `scripts/check-contenido.mjs`.
