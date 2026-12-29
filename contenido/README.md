# Cambiar lo que dice la web, sin tocar código

Aquí están los textos del portfolio: todos los de la versión nueva (`/es/v2` y `/v2`) y, de la de siempre, los datos de Carlos. Se cambian desde GitHub, también desde el móvil. Lo demás (páginas, filtros, buscador, imágenes, PDF, lo que contesta el agente) sale solo de aquí.

## Cómo se cambia algo

1. Abre el archivo ([¿cuál?](#qué-archivo-es)) y pulsa el lápiz.
2. Cambia el texto. Pestaña **Preview** para ver cómo queda.
3. **Commit changes…** → **Create a new branch… and start a pull request** → **Propose changes** → **Create pull request**.
4. Espera a que la lista de comprobaciones esté en verde. Tarda unos siete minutos. En la misma página, Vercel deja un enlace para ver la web con tu cambio.
5. **Merge pull request**. En dos o tres minutos está publicado.

Si algo no se entiende, la primera comprobación («Código, agente y fichas») se pone en rojo y dice el archivo, la línea y cómo arreglarlo: *«en validasión» no vale en «Estado». ¿Querías decir «En validación»?* Mientras tanto no cambia nada en la web.

Si lo único en rojo es **Vercel**, con el aviso *Deployment rate limited*, tu cambio está bien: el plan gratuito publica como mucho 100 veces al día, contando todos tus proyectos, y cada cambio gasta dos. Los huecos vuelven a las 24 horas de usarlos. Antes de fusionar, espera unas horas y toca algo más en la misma pull request, para que lo vuelva a intentar. Si pasa al fusionar, el cambio ya está guardado y la web sigue como estaba: sale con el siguiente, o en Vercel, en el proyecto, **Deployments → Create Deployment** y escribiendo `main`.

Para deshacer un cambio ya publicado: en esa pull request, botón **Revert**.

## Qué archivo es

| Quiero cambiar… | Archivo |
| --- | --- |
| el correo, los idiomas, el titular, el resumen o la disponibilidad | [`perfil.md`](perfil.md) |
| las demás frases de la portada: las cuatro cifras, «Cómo trabajo», «Contacto» | [`portada.md`](portada.md) |
| un trabajo: el puesto, las fechas o lo que hago | [`trabajos.md`](trabajos.md) |
| los estudios, un curso o el intercambio | [`estudios.md`](estudios.md) |
| el voluntariado | [`voluntariado.md`](voluntariado.md) |
| un proyecto: su estado, sus textos, sus fechas | su archivo, en [`proyectos/`](proyectos/) |
| qué proyectos salen primero | [la lista de `proyectos/`](proyectos/README.md) |
| la página de PropHero o la de la ETSII | [`trayectoria/`](trayectoria/) |
| lo que contesto en una entrevista | [`preguntas.md`](preguntas.md) |
| una nota, o el orden de las notas | [`notas/`](notas/) |
| lo que dicen de mí quienes han trabajado conmigo | [`citas.md`](citas.md) |
| la página para un tipo de puesto (`/es/v2/para/…`) | [`puestos/`](puestos/) |
| las escenas de «En un minuto» | [`minuto.md`](minuto.md) |

Cada archivo explica al principio lo que tiene de particular. Los nombres de los proyectos (`weekly-report`), de las notas (`agent`) y de los puestos son los de sus archivos.

## Las cuatro costumbres

**El inglés va debajo del español**, en una línea que empieza por `>`. Vale para los párrafos y para los títulos:

```markdown
## Ahora

Sale solo cada lunes.

> It goes out by itself every Monday.
```

**Los datos van en la lista de arriba**, como `- **Estado:** en producción`. Si cambian con el idioma, `español | inglés`.

**Los títulos no se cambian.** `## Antes` o `## Cómo funciona` dicen qué es cada cosa, y son los mismos que se leen en la web. Los que llevan tres almohadillas (`###`) sí: son los nombres de los pasos, de las decisiones y de las capturas.

**Lo que no se sabe, no se pone.** Un apartado que sobra se quita entero, con su título.

Las comillas, el signo menos y el espacio entre una cifra y su `%` se arreglan solos. Lo que escribas entre `<!--` y `-->` no sale en ningún sitio.

## Lo más habitual

### Un proyecto ha avanzado

En su archivo, tres cosas:

- **Estado**, uno de estos: `en construcción`, `en validación`, `listo para activar`, `en producción`, `publicado`, `en investigación`, `prototipo` o `terminado`. El número de proyectos en marcha de la portada se cuenta solo, y en cuántos meses, también.
- **Ahora**: qué pasa hoy, en una frase.
- **Lo que no hace** y **Lo siguiente**: quitar lo que ya no sea verdad.

### Un trabajo termina, o cambia un idioma

En [`trabajos.md`](trabajos.md), debajo de «Empezó», añade `- **Terminó:** febrero de 2027`. En [`perfil.md`](perfil.md), cada idioma tiene su «Nivel». Estos cuatro archivos (perfil, trabajos, estudios y voluntariado) los usan las dos versiones, el CV en una página y el agente: se cambia una vez y cambia en todas partes. El CV en PDF, no: es un archivo aparte (`public/cv/`).

### Cambia lo que buscas, o cuándo

Está en varios sitios, porque se dice en varias partes de la web:

- [`perfil.md`](perfil.md): «Busco», «Disponibilidad» y «Disponibilidad en la versión anterior».
- [`portada.md`](portada.md): «Contacto».
- [`preguntas.md`](preguntas.md): «¿Qué buscas, y cuándo?», en una línea y entera.
- [`estudios.md`](estudios.md): «Después», que es lo que sabe el agente.

### Añadir un proyecto

1. En [`proyectos/`](proyectos/), **Add file → Create new file**. El nombre es la dirección de su página: `mi-proyecto.md`. No se cambia después.
2. Copia dentro [la plantilla](proyectos/_plantilla.md) y rellénala.
3. Ponlo en [la lista](proyectos/README.md), en el sitio que merezca. Si se te olvida, sale el último.
4. Propón el cambio, como arriba. Un robot hace sus imágenes y las añade a la misma pull request.

### Poner una captura

Solo de lo que ya es público: la web y el repositorio los ve cualquiera. Lo hecho en una empresa va sin capturas.

1. En el archivo del proyecto, con el lápiz, busca `## Capturas` (o añádelo antes de `## La figura`) y escribe esto:

   ```markdown
   ### Qué se ve
   > What it shows

   (aquí, arrastra la imagen)

   Una frase que lo cuente.

   > One sentence about it.
   ```

2. **Arrastra la imagen** a esa línea. GitHub la sube y escribe un `<img …>`: se deja como está, en una línea para ella sola.
3. Propón el cambio. En un par de minutos, un robot la recorta, la guarda con las demás y cambia esa línea en la misma pull request. Espera a que lo haga antes de fusionar.

La mejor es apaisada, de 1.600 × 1.000 o más. La de un móvil sale entera, con márgenes a los lados. La primera es la que va también en el PDF.

### Poner tu foto

**Add file → Upload files** en [`public/photos/`](../public/photos/), con el nombre `carlos.jpg`, y proponer el cambio. Sale sola en la presentación y en el CV en una página. Vertical, de unos 1.000 × 1.250. Antes de subirla, quítale la ubicación: una foto del móvil lleva dentro dónde se hizo, y el repositorio es público (en el iPhone, **Compartir → Opciones → Ubicación**, apagada).

### Quitar un proyecto

**Borra su archivo**, o cámbiale el nombre para que empiece por un guion bajo (`_mi-proyecto.md`) si es posible que vuelva. No hace falta nada más: desaparece de la portada, de la galería, de las páginas de puesto, de la de PropHero o la ETSII, de las cifras, de las demos, del PDF y de lo que contesta el agente. Se van con él las notas y las escenas de «En un minuto» que iban sobre él, y su dirección pasa a decir que no existe.

Quedan dos cosas para ti:

- **Las frases que lo cuentan con otras palabras.** La comprobación deja un aviso amarillo en cada sitio donde había algo suyo, por si el texto de al lado lo nombra. Si alguna daba una cifra que solo estaba en su ficha, se pone en rojo y dice cuál.
- **El historial.** El repositorio es público y lo borrado se puede seguir viendo en los cambios de antes. El archivo con guion bajo, también.

Una nota o una página de puesto se quitan igual, con el guion bajo.

### Los datos de un proyecto

| Dato | Qué admite |
| --- | --- |
| **Estado** | los de arriba |
| **Dónde** | lo que se lee en la web: `PropHero`, o `Proyecto propio \| Own project` |
| **Hecho en** | `PropHero`, `otra empresa`, `por mi cuenta` o `la universidad` |
| **Temas** | uno o varios, con comas: `IA`, `automatización`, `datos`, `web y 3D`, `ingeniería` |
| **Tramo** | en qué parte de la página de PropHero sale: `captar`, `reformar`, `vender`, `facturar y cobrar` o `dirigir`. En la de la ETSII: `diseñar una planta`, `investigar` o `fabricar una pieza` |
| **Tipo de problema** | `trabajo que se repite`, `cuentas y pagos`, `saber cómo va`, `que se entienda` o `decidir con números` |
| **Empezó**, **Terminó** | `noviembre de 2026`. Si solo se sabe más o menos, **Cuándo**: `Entre 2024 y 2025 \| Between 2024 and 2025` |
| **Hecho con** | herramientas, con comas. Si todavía es un diseño, **Se hará con**: así no cuenta como experiencia |
| **Demo** | el nombre de su pieza interactiva, si la tiene |

## Las reglas de la casa

- **Nada inventado.** Cifras, solo si se pueden comprobar, y diciendo de dónde salen.
- **Las preguntas, las notas y las citas llevan nombre.** Las dos primeras, el de Carlos: no se publica ninguna que él no haya leído. Las citas, el de otra persona: solo tal cual las dijo y con su permiso.
- **Lo de una empresa, en genérico.** Qué hace la herramienta y qué decisiones hay detrás. Sin nombres de personas, de clientes ni de sistemas internos, sin importes y sin capturas.
- **Corto.** La frase de un proyecto, por debajo de 90 caracteres.
- **El repositorio es público.** Lo que se escribe aquí lo puede leer cualquiera, aunque la web no se haya lanzado.

## Lo que no se cambia aquí

La portada (v1 o v2), el lanzamiento, el dominio y el `noindex` están en [`lib/site.ts`](../lib/site.ts) y los decide Carlos. Las figuras, sus colores, las demos y el diseño son código: con Claude Code, `/proyecto` y contarle qué ha cambiado.

Un botón para reservar una llamada de quince minutos ya está hecho, y apagado. Se enciende en Vercel (**Settings → Environment Variables**), con la dirección de tu página de citas en `NEXT_PUBLIC_BOOKING_URL`, y desplegando otra vez. Sale en «Contacto», en las dos versiones, y lo ofrece el agente.

<!-- Quien toque el código: scripts/contenido lee estos archivos y escribe content/generado/, que es lo que importa la web. Un dato o un apartado nuevo se añade en scripts/contenido y en su tipo, y se prueba en scripts/check-contenido.mjs. -->
