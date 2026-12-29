# v2: versión ejecutiva

La misma idea de la v1, llevada más lejos y contada para quien tiene poco tiempo: un responsable de selección o un cliente. Se ve en `/v2` (inglés) y `/es/v2` (español). La portada sigue siendo la v1 hasta que Carlos decida (`SITE_VERSION` en `lib/site.ts`). Cómo deshacerlo: [VOLVER-ATRAS.md](VOLVER-ATRAS.md). Qué webs y qué estudios hay detrás del diseño: [REFERENCIAS.md](REFERENCIAS.md).

![Antes y después en escritorio](muestras/antes-despues-escritorio.jpg)

## La idea

El hero de la v1 era una red de puntos finos que se movía. Aquí esa red es el centro de un proceso completo: a la izquierda entran hilos enredados; la red los lee; a la derecha salen ordenados y con color. Es el titular («Convierto operaciones manuales en sistemas automatizados») en una imagen.

Todas las figuras son lo mismo: **miles de bolitas de uno a tres píxeles que hacen hilos, y unas pocas cuentas más grandes que corren por ellos.** No adornan: cada una dice o cuenta algo de lo que tiene al lado.

| Sección | Figura | Qué cuenta |
| --- | --- | --- |
| Portada | el proceso: enredo, red e hilos en orden | del desorden al sistema |
| PropHero | una esfera de aros | un aro por proyecto en marcha |
| Grupo Lalala | un ovillo con cuentas | una cuenta por evento del año |
| Induforum | una esfera de meridianos | un hilo por empresa de la feria |
| Classy Night Society | aros cruzados | encendido, lo que quedó del ciclo de pagos |
| Formación | la curva de una clase | encendido, el 5 % de arriba, que es a cuánta gente se le da, como mucho, una Matrícula de Honor |
| Contacto | el mundo | una luz en Madrid y un hilo a París, a donde va de intercambio |
| Cada proyecto | la suya | lo que hace ese proyecto. La de Quant Vol Stack es una t de Student de verdad; la de OleaCarb, el hard carbon por dentro; la de Shortlist tiene un punto por oferta leída |

Las cifras de las cuatro esferas salen del perfil: si cambia el número, cambia el dibujo.

**La página se baja con el scroll del navegador.** No hay suavizado por JavaScript, nada se queda fijo, el texto no aparece ni desaparece y cada figura está en su sitio, como una imagen. Desde el menú se llega a cada parte con su título entero debajo de la cabecera. `SOLO=portada node scripts/v2/check.mjs` lo comprueba.

Lo que se lee como un informe (el perfil, las herramientas, el voluntariado, las notas y el cuerpo de cada proyecto) va sobre papel claro.

## La portada

Es un portfolio entero, no un catálogo. Va en el orden en que se conoce a alguien:

1. **Portada:** qué hace y cuatro cifras.
2. **Perfil** (`Profile.tsx`): quién es, en una frase; el trabajo y los estudios de ahora, uno al lado del otro y con el mismo peso; y lo que se pregunta primero (dónde vive, qué busca, idiomas, con qué trabaja).
3. **Trayectoria:** la línea de años y los cuatro trabajos, uno por fila: su figura, qué hace en él, y las cifras y los proyectos que lo prueban.
4. **Formación** (`Studies.tsx`): la ETSII-UPM, el curso de HarvardX y el colegio.
5. **Cómo trabajo** (`Method.tsx`): tres pasos, en tres frases.
6. **Proyectos:** una ventana con los seis primeros de la lista y un botón a [todos](#los-proyectos). Debajo, «Si buscas a alguien para».
7. **Herramientas e idiomas, voluntariado y notas.**
8. **Contacto.**

`SOLO=portada node scripts/v2/check.mjs` comprueba ese orden y que los proyectos no se lleven más de una quinta parte de la página.

## Una etapa, entera

`/es/v2/trayectoria/prophero` y `/es/v2/trayectoria/etsii-upm` (`/v2/background/…`): lo que la portada resume de un trabajo o de unos estudios, con todo lo que hay detrás. La de PropHero reparte sus nueve proyectos por la parte del trabajo en la que entra cada uno, de captar a dirigir, con la pregunta que contesta; después, las decisiones que se repiten y en qué ficha se ve cada una, lo que falta y con qué están hechos. La de la ETSII va de la asignatura al proyecto. En papel son dos hojas y una.

Los textos de la etapa están en [`contenido/trayectoria/`](../../contenido/trayectoria/README.md). Lo demás sale de las fichas: un proyecto entra en su tramo con el dato «Tramo», y con él llegan su estado, su antes y su ahora, sus límites y sus herramientas. `npm run check:data` avisa si un proyecto de PropHero no tiene tramo o si una etapa cita una decisión que ya no está en su ficha. Una etapa solo tiene página si hay con qué llenarla: Grupo Lalala, Induforum y Classy se quedan en la portada mientras no haya más que contar en público.

## Los proyectos

`/es/v2/proyectos` y `/v2/projects` los tienen todos, con filtros, buscador y vista en lista, y cada uno tiene su página: `/es/v2/proyectos/<id>` y `/v2/projects/<id>`. Con `?tema=prophero` o `?con=Supabase` se abre ya filtrada. Todo sale de un archivo de texto por proyecto, en [`contenido/proyectos/`](../../contenido/proyectos/README.md).

Las páginas de lo que es público enseñan **capturas de verdad** (`Shots.tsx`, imágenes en `public/v2/capturas/`), que se abren a pantalla completa. Y cada página tiene **una pieza para tocar** (`components/v2/demos/`): una semana del informe, un embudo en el que cada bola es un contacto, el modelo económico de OleaCarb o la probabilidad de Quant Vol Stack con sus parámetros de verdad. Los datos inventados lo dicen en la propia pieza. Al final de la página, la ficha se puede guardar en PDF: sale en una hoja, con las reglas de impresión de `v2.css`.

El agente sabe en qué página está quien pregunta: en la de un proyecto, sus respuestas preparadas son sobre ese proyecto.

Sin la IA (sin `ANTHROPIC_API_KEY`, pasado el tope del día o sin red) no se queda mudo: busca la respuesta en los datos de la web (`lib/agent/local.ts`). Conoce los proyectos y las empresas por su nombre, las herramientas y los temas de `content/fit.ts`, los idiomas, los estudios y las preguntas típicas de una entrevista, y dice siempre que contesta sin IA. Lo que no sabe, no lo adivina.

**Cómo añadir uno o ponerlo al día: [la guía de `contenido/`](../../contenido/README.md).** Lo que además es código (figura, capturas, demo): [PROYECTOS.md](PROYECTOS.md).

## En un minuto

`/es/v2/minuto` y `/v2/minute`: la portada en nueve escenas que pasan solas, cada una con su figura y una frase. Lleva un poco de todo: quién es, cada trabajo con un ejemplo de lo que hizo en él, los estudios con otro, el método y el contacto. Es para quien no va a leer más, y para dejarlo puesto en una feria: a pantalla completa se quitan de en medio la cabecera y los mandos, y al acabar vuelve a empezar.

![Ocho de las nueve escenas](muestras/minuto.jpg)

Se para en cuanto alguien mueve la página. Con la barra de abajo o las flechas se va a cualquier escena. Por debajo es una página normal: con menos movimiento no arranca sola, y sin JavaScript se lee con el scroll.

Las escenas están en [`contenido/minuto.md`](../../contenido/minuto.md) y no dicen nada que no esté ya en una ficha o en el perfil. Cada una se queda lo que se tarda en leerla, así que una frase más larga alarga el minuto.

También sale en vídeo, para una red o para una pantalla sin conexión: `node scripts/v2/pelicula.mjs <es|en> <h|v> <salida.mp4>`, tumbado (1920 × 1080) o de pie (1080 × 1920). Se vuelve a grabar cuando cambien los textos. No lleva sonido.

## Una página para cada tipo de puesto

`/es/v2/para/<puesto>` y `/v2/for/<puesto>`: producto y automatización, IA aplicada, datos y mercados, negocio, ingeniería y web y 3D. Es el enlace que conviene mandar con una candidatura: tres pruebas elegidas para ese puesto, qué más lo respalda, con qué trabajo y el contacto. Se guarda en una hoja en PDF. En la portada y en la página de los proyectos salen en «Si buscas a alguien para».

Todo está en [`contenido/puestos/`](../../contenido/puestos/README.md): no dice nada nuevo, elige y ordena lo que ya está en las fichas y en el perfil. Para cambiar una prueba, se cambia el nombre del proyecto y la frase. Al tocar un nombre o una línea, la imagen que sale al compartir el enlace se rehace sola en la rama (o `npm run proyecto`).

## Lo que me preguntarías en una entrevista

`/es/v2/preguntas` y `/v2/questions`: las preguntas de una entrevista, contestadas en primera persona. Arriba, cada una en una línea; debajo, la respuesta entera, con enlaces a donde se ve. Cada una tiene su dirección (`#errores`, `#ia`), para mandar solo esa.

Están en [`contenido/preguntas.md`](../../contenido/preguntas.md). Como las notas, van con el nombre de Carlos: **no se publica ninguna que él no haya leído**, y no cuentan nada que no esté ya en una ficha, en una nota o en el perfil. El agente usa las mismas: con la IA apagada contesta con la respuesta corta, dice que es de Carlos y enlaza a la entera.

## Los proyectos, por el problema que resuelven

`/es/v2/problemas` y `/v2/problems`: los mismos proyectos, contados por quien tiene el problema («Cada semana alguien pierde una mañana escribiendo el informe»). Quien lee marca los que le suenan y la barra de abajo le escribe el correo con ellos o le lleva a sus fichas en PDF. Lo marcado va en la dirección (`?tengo=weekly-report.payout-system`), así que se puede mandar ya marcado.

La frase de cada uno es «Lo que diría quien tiene el problema», en el archivo del proyecto: sin ella, no sale. Los rótulos de la página están en `content/problems.ts`, y los grupos, en `content/labels.mjs`. Con la IA apagada, el agente también tira de ahí: a quien le cuenta un problema suyo le enseña el proyecto que resuelve uno parecido (`TROUBLE`, en `lib/agent/local.ts`).

## ¿Encajo en tu oferta?

`/es/v2/encaje` y `/v2/fit`: quien contrata pega su oferta y ve qué pide, dónde lo ha hecho Carlos (con enlaces a cada prueba) y qué no aparece en la web. Es una búsqueda de palabras, sin IA: corre en el navegador de quien la usa y no envía ni guarda nada. Se llega desde la portada, las páginas por puesto, la pieza de Shortlist y el agente.

**Para una candidatura:** pegar la oferta, pulsar «Copiar el enlace» y ponerlo en el correo. Quien lo abra verá el resultado para esa oferta. El enlace lleva los temas, no el texto. «Imprimir o guardar» lo deja en una hoja.

Todo lo que reconoce está en `content/fit.ts`: por cada tema, con qué palabras lo piden las ofertas y dónde se ve. Las pruebas salen de las fichas: al añadir un proyecto que nombre Python, sale solo en Python. Lo que no está en la web también se busca, para que salga como ausente; si un día deja de faltar (Power BI, por ejemplo), basta con ponerle su prueba. Cómo lee (títulos de la oferta, valorables, beneficios, listas en las que basta con una), en `lib/fit.ts`. Después de tocar cualquiera de los dos, `npm run check:fit`.

## El dossier: los proyectos en un PDF

`/es/v2/dossier` y `/v2/dossier`: se elige para qué puesto es, o se marcan los proyectos uno a uno, y sale un PDF con una portada, una hoja A4 por proyecto y una última con la trayectoria. Se guarda desde el diálogo de imprimir del navegador. Pesa alrededor de 1 MB.

![Cuatro páginas del dossier](muestras/dossier.jpg)

**Para una candidatura:** en «Para quién es» se escribe el nombre de la empresa y sale en la portada. No va en el enlace ni se guarda. Desde «¿Encajo en tu oferta?» hay un enlace al dossier con los proyectos que mejor encajan con esa oferta.

Lo elegido va en la dirección, así que se puede mandar ya montado: `?puesto=<nombre de su archivo en contenido/puestos>` o `?fichas=<id>.<id>`, en el orden en que tienen que salir.

Las hojas (`components/v2/Leaf.tsx`) salen de las fichas y del perfil, sin textos propios. Todo en ellas se mide en milímetros de papel, y por eso en pantalla se ven a escala. La cabecera crece o encoge con lo que ocupe el texto, pero una ficha muy larga podría no caber: lo dice `SOLO=dossier node scripts/v2/check.mjs`, que las mide todas en los dos idiomas.

## Todas las demos, en un sitio

`/es/v2/probar` y `/v2/try`: todas las piezas interactivas de la web, las de los proyectos y las de las notas, de una en una. A la izquierda se eligen y a la derecha se tocan. `?pieza=<id>` abre una, para mandar el enlace: `/es/v2/probar?pieza=plant` va directo al simulador de OleaCarb. Solo se descarga la que se mira.

Los títulos y el orden están en `content/pieces.ts`; de qué proyecto o de qué nota es cada una lo dicen sus fichas.

## La tarjeta

`/es/v2/tarjeta` y `/v2/card`: guardar el contacto en la agenda (`contacto.vcf`, solo con lo que ya es público), un código QR que abre la página que se elija y diez tarjetas de 85 × 55 mm por hoja, a doble cara y con marcas de corte. En el móvil el código sale grande y la pantalla no se apaga, para enseñarlo en una feria o en un evento.

![Las dos caras de la tarjeta](muestras/tarjeta.jpg)

El código lo dibuja `lib/qr.ts`, sin dependencias. Lleva la dirección de la web en ese momento: **antes de imprimir tarjetas en papel, que esté decidido el dominio.**

La portada para el perfil de LinkedIn sale de la misma figura: `node scripts/v2/render.mjs banner <carpeta>`, en los dos idiomas. Deja libre la esquina de abajo, que es donde va la foto.

## El CV en una página

`/es/v2/cv` y `/v2/cv`: experiencia, proyectos escogidos, formación, herramientas, idiomas y voluntariado, seguidos y sin figuras ni 3D. Es para quien solo quiere el CV, y es la versión en español: el PDF que se descarga, el de Carlos, está en inglés. Se imprime en dos hojas.

No tiene textos propios. Sale de [`contenido/`](../../contenido/README.md) (`perfil.md`, `trabajos.md`, `estudios.md`, `voluntariado.md` y las fichas); los proyectos que lleva se eligen en `content/v2.ts` (`cv.works`).

## Las cifras, con su fuente

`/es/v2/cifras` y `/v2/figures`: todas las cifras de la web en un sitio, con de dónde sale cada una. Se llega desde el tercer paso de «Cómo trabajo». Las de los proyectos se leen de `figures` y `source` en sus fichas; las del trabajo, del perfil, con su fuente en `content/v2.ts` (`figures`). Sirve también para repasarlas de una vez antes de enseñar la web: si una cambia, se cambia en su ficha y aquí sale sola.

## Las notas

`/es/v2/notas/<nota>` y `/v2/notes/<nota>`: una decisión de un proyecto, contada entera, con sus datos y una pieza para tocar. Salen en la portada, en la página de su proyecto y en la de los puestos a los que les interesan (`read` en `contenido/puestos`).

Están en [`contenido/notas/`](../../contenido/notas/README.md). Van en primera persona y con el nombre de Carlos: **no se publica ninguna que él no haya leído**. Solo cuentan lo que ya está en el repositorio o en la ficha del proyecto. Para añadir una: un elemento más en la lista, su pieza si la tiene (`components/v2/demos/`) y su imagen para compartir, que se hace como las demás (`npm run proyecto`). Si la figura de otro proyecto cuenta mejor de qué va, `figure`.

## Reglas

- **Color:** la interfaz va en blanco y negro. El color es de cada etapa, dos por etapa, y solo lo llevan su figura, la de sus proyectos, la raya que abre su fila y el punto de «en producción». [Cómo se cambia](#el-color).
- **Letra:** IBM Plex Sans, una familia. Titulares en 300, texto en 400, datos destacados en 500 o 600.
- **Figuras con motivo:** si no explica nada de lo que tiene al lado, no va.
- **Datos:** todo lo que se dice de Carlos y de cada proyecto está en [`contenido/`](../../contenido/README.md), en Markdown. `content/v2.ts` tiene los rótulos y los botones, y `content/profile.ts`, lo que no es texto (logos, colores, herramientas) y las tarjetas de la v1.

## Cómo está hecho

- `app/v2/`: layout raíz, portada, páginas de dentro y CSS propios. `components/v2/`: cabecera, agente, galería y las figuras.
- Una figura se pone con `<Fig id="…" lang={lang} />` (`Fig.tsx`): su sitio en la página, sus colores (`colorsOf`), la cifra que cuenta (`countOf`), sus rótulos y su imagen de repuesto. `OpenFig` es la que abre una página, con su pie.
- `components/v2/threads/`: el dibujo. `stations.ts` (qué dibuja cada figura y desde dónde se mira), `forms.ts` (las que son una fórmula: el proceso, las esferas y la campana), `figures.ts` (las que se tejen hilo a hilo: los proyectos y el mundo), `loom.ts` (el telar: rectas, curvas, aros, cajas, nubes), `gl.ts` (quien dibuja, en WebGL2 y sin librería: dónde cae cada bolita lo calcula la gráfica) `live.ts` (cuándo se enciende y se apaga cada una) y `mount.ts` y `gpu.ts` (si en este equipo se pueden poner en marcha).
- Next deja la página anterior montada y oculta para que «atrás» la encuentre igual. Por eso `components/v2/dom.ts` busca solo en lo que se ve.
- **Cuando algo va mal:** `app/v2/[lang]/not-found.tsx` (una dirección que no existe: `next.config.ts` cuenta las que sí, y manda las demás a una sola página, `app/v2/[lang]/[...rest]`, que sale entera del servidor y con un 404), `components/v2/failed.tsx` (una demo o una página que no llega a descargarse) y `components/v2/translated.ts` (la web traducida por el navegador: el traductor cambia los textos sin avisar a React, y sin esto la página se caía o se quedaba en la cifra de antes).
- Sin dependencias nuevas, y con dos menos en esta versión: three.js y Lenis solo los usa ya la v1.

**Carga.** Lo primero es el texto, que va en el HTML. El motor (10 KB comprimidos) se descarga aparte, una vez, y los hilos de los proyectos (otros 9 KB), solo si hace falta. Cada figura se enciende cuando le falta media pantalla para verse, se dibuja mientras se ve y se suelta al alejarse. Sin nadie moviendo la página, va a la mitad de fotogramas.

Si el equipo no llega, dibuja con menos detalle; si ni así, pasa a las imágenes y en esa visita no lo vuelve a intentar (`html[data-figs]`). Las imágenes (`public/v2/figuras`) solo se descargan entonces, o si no hay WebGL2, si la gráfica es por software, con ahorro de datos, con movimiento reducido, con los colores del sistema o sin JavaScript. Están siempre en el HTML, ocultas; quién las ve lo decide un script de la cabecera (`HEAD`, en `layout.tsx`), que lo apunta en `<html>`, y el CSS las enseña: salen con el texto, sin esperar a nada más, y entonces el motor ni se descarga. Si el sistema le quita la gráfica a una figura, se vuelve a montar una vez.

**En papel:** cualquier página se puede guardar en PDF con el navegador. Sale sin figuras ni mandos y con el correo y su dirección arriba (`Printed.tsx`; los estilos, en `@media print`, al final de `v2.css`). La portada ocupa cinco hojas; cada proyecto, cada nota y cada página de puesto, una; las preguntas y los problemas, dos. La comprobación mira que ninguna deje una hoja a medias.

**Para mirar:** `?foto` deja las figuras en imágenes y `?3d` las pone en marcha en cualquier equipo.

**Para revisar:** `node scripts/v2/check.mjs` pasa accesibilidad, el orden de la portada, contraste sobre los píxeles (también en móviles cortos, tumbados y con zoom del 200 % y del 400 %), desbordes, teclado, sistema en claro, en oscuro y con colores forzados, la galería, el CV, el dossier, la tarjeta (leyendo su código), las demos, las cifras, «¿Encajo en tu oferta?», las páginas por puesto, las notas, las páginas de todos los proyectos, sus capturas y todos los mandos de sus piezas; con `--directo`, además, todas las figuras en marcha, un paseo por todos los proyectos y todos los casos en los que tienen que salir las imágenes. `SOLO=galeria,proyectos` repasa solo esas partes. `NAVEGADOR=firefox` (con `xvfb-run`) o `NAVEGADOR=webkit` lo repite en otro motor.

En GitHub va repartido en siete máquinas y tarda unos seis minutos ([`comprobar.yml`](../../.github/workflows/comprobar.yml)). Después de fusionar se repite solo en los motores de Safari y Firefox; a mano, *Actions → Comprobar → Run workflow*. Lo que falla se lee en la propia página de la comprobación.

**En el Safari de verdad:** ese motor de Safari corre en Linux y no es igual que el de un Mac o un iPhone. En Safari 26 las hojas del dossier salían en blanco y allí se veían bien. Por eso, después de fusionar, [`safari.yml`](../../.github/workflows/safari.yml) abre las páginas de la v2 en el Safari de un Mac y en el de un iPhone simulado (`scripts/v2/safari.mjs`) y deja las fotos del iPhone en *Artifacts*. Va aparte porque GitHub tiene pocos Mac: si no encuentra uno libre lo cancela, y eso no es un fallo de la web.

**Qué mira cada una, y qué hay que probar a mano** con un iPhone y un Mac: [`COMPROBAR.md`](COMPROBAR.md).

**Las comprobaciones no dependen de lo que ponga hoy en los textos.** Las del lector usan textos inventados ([`scripts/contenido/pruebas`](../../scripts/contenido/pruebas/README.md)), y las del agente comparan con lo que haya en `contenido/`. Se ha probado con dieciocho cambios de los que se harán de verdad (acabar un trabajo, el nivel de inglés, la disponibilidad, una cifra, el orden, una cita, quitar un proyecto…), de uno en uno y todos a la vez. Si se añade una comprobación, que no cite una frase de `contenido/`.

**Peso:** la parte `peso` pone un tope a lo que se descarga al llegar y después de leer la página entera, en el peor caso, que es con todas las imágenes. Si una mejora de verdad pide más, se sube el tope en `scripts/v2/check.mjs` y se dice por qué en la PR.

## Cambiar algo

- **Lo que dicen de ti:** dos o tres frases de gente con la que hayas trabajado, en [`contenido/citas.md`](../../contenido/citas.md). Tal cual las dijeron y con su permiso. Con la primera sale la sección en la portada, antes de las herramientas; mientras no haya, no se nota que falta.
- **El retrato:** subir la foto como `public/photos/carlos.jpg` (vertical, 4:5) y desplegar. Sale sola en la portada (en el ordenador, junto a la presentación), en el perfil y en la página del CV. Al imprimir el CV no sale. Mientras no esté, no se nota que falta.
- **Una figura:** qué dibuja y desde dónde se mira, en `components/v2/threads/stations.ts`; sus hilos, en `figures.ts`. Para una nueva: una función que recibe el telar, su nombre en `FIGURES` y una línea `work(…)` en `stations.ts`. En `npm run dev` se ve al guardar.
- **Los colores:** [más abajo](#el-color). Los de la página, arriba del todo en `app/v2/v2.css`.
- Después de tocar una figura, rehacer sus imágenes: `npm run proyecto <proyecto>`, o `node scripts/v2/render.mjs figuras <figura>` si es de la portada. Todas son un minuto: `npm run proyecto todo`. El resto de comandos, en la cabecera del script.
- El código dice qué imágenes faltan y cuáles se han quedado viejas porque ha cambiado su texto, sus colores o la cifra que cuentan (`node scripts/v2/render.mjs faltan`, con las huellas en `scripts/v2/og.json`). En una rama las hace [`imagenes.yml`](../../.github/workflows/imagenes.yml). Que haya cambiado el dibujo no lo nota: esas se piden a mano.
- La fecha del último cambio que sale en los proyectos de código abierto se lee de GitHub una vez al día (`lib/repo.ts`), desde el servidor.

## Muestras

En [`muestras/`](muestras/):

- `antes-despues-escritorio.jpg` y `antes-despues-movil.jpg`: la v2 del 28 y la del 29 de diciembre, lado a lado.
- `v1-v2.jpg`: la v1 y la v2.
- `secciones.jpg` y `secciones-movil.jpg`: la portada entera. `trayectoria.jpg`: las páginas de PropHero y de la ETSII, las dos demos de los trabajos y la galería. `paginas.jpg`: una página de puesto, dos de proyecto, una nota, el CV, «¿Encajo en tu oferta?», las demos, el dossier, la tarjeta, las preguntas de entrevista, los proyectos por problema y «En un minuto».
- `figuras.jpg`: las veintitrés de los proyectos. `portada.mp4`: la de la portada, en movimiento.
- `minuto.jpg`: ocho de las nueve escenas de «En un minuto».
- `dossier.jpg` y `tarjeta.jpg`: cuatro páginas del PDF y las dos caras de la tarjeta.
- `opciones-color.jpg`: el mismo diseño con tres maneras de usar el color.

## El color

Está puesta la A. Las otras dos están hechas, por si gustan más:

![Tres maneras de usar el color](muestras/opciones-color.jpg)

- **A, dos colores por etapa.** Se sabe dónde se hizo cada proyecto sin leerlo. La interfaz, en blanco y negro.
- **B, dos colores para todo.** Los de la portada, en todas las figuras.
- **C, sin color.** Solo plata.

Están en un solo sitio, `PAIRS` (`components/v2/threads/colors.ts`), y de ahí los leen las figuras, sus imágenes, las rayas y los puntos. Para la B, se pone en todas la pareja de `prophero`; para la C, `["#dfe4ec", "#ffffff"]`. Los de `prophero` son también los de las páginas que no son de ninguna etapa: van repetidos en `--a` y `--b`, arriba de `app/v2/v2.css` (`npm run check:data` avisa si no coinciden). Después, en una rama, *Actions → Imágenes → Run workflow* con `todo` rehace las imágenes, el dossier, la tarjeta y lo que sale al compartir un enlace. En un ordenador, `npm run proyecto todo`: alrededor de un minuto.
