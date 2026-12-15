# Fotos y vídeos

Para añadir contenido basta con subir archivos a estas carpetas. En el siguiente despliegue la web los detecta y muestra una tira de miniaturas en la tarjeta correspondiente (en Proyectos, en el caso que se abre con «Ver el caso»). Si una carpeta está vacía, la tarjeta se queda como está.

Los logos no van aquí, sino en [`public/logos/`](../logos/README.md).

## Carpetas

Cada carpeta corresponde a una tarjeta:

| Carpeta | Tarjeta |
| --- | --- |
| `experience/prophero/` | PropHero |
| `experience/grupo-lalala/` | Grupo Lalala |
| `experience/induforum/` | Induforum 2027 |
| `experience/classy-night-society/` | Classy Night Society |
| `education/etsii/` | ETSII-UPM |
| `education/retamar/` | Colegio Retamar |
| `education/cs50/` | CS50 |
| `projects/motionforge/` | MotionForge (el destacado; sus clips van en `formats/`, ver abajo) |
| `projects/quant-vol-stack/` | Quant Vol Stack |
| `projects/oleacarb/` | OleaCarb |
| `projects/job-hunt-copilot/` | Shortlist |
| `projects/mail-autopilot/` | Correo en piloto automático |
| `projects/cooling-agent/` | CoolEvolve (refrigeración de centros de datos) |
| `projects/cs50-ai/` | Proyectos de IA (CS50) |
| `volunteering/dana/` | DANA de Valencia |
| `volunteering/food-bank/` | Banco de Alimentos |
| `volunteering/charity-events/` | Eventos benéficos (sin tarjeta desde el 15-12: no se muestra; la carpeta se conserva) |
| `volunteering/orphanage/` | Orfanato en Sudáfrica |

El nombre de cada carpeta es el `id` de la entrada en `content/profile.ts`. Si añades un puesto, proyecto o actividad nueva, crea su carpeta con ese mismo `id`. En Voluntariado, una entrada con foto pasa a ser una tarjeta de foto.

## Fondo de una sección (Formación y Voluntariado)

Lo que subas **directamente** a `education/` o a `volunteering/` (a la carpeta de la sección, no a la de una tarjeta) se ve detrás de toda la sección, muy tenue (10 % de opacidad) y en gris.

- **Vídeo** (`.mp4` o `.webm`; si subes el mismo nombre en los dos formatos, cuenta como uno): se reproduce en silencio y en bucle mientras la sección está en pantalla. Con varios, uno detrás de otro. Portada opcional: `nombre.poster.jpg`.
- **Fotos** (solo si no hay ningún vídeo): pasan una a una, fundiéndose cada 6 segundos.
- **Sin archivos, no hay fondo.**
- En Voluntariado, usa vídeos en los que no se vean caras: el fondo no pide permiso a nadie.
- Con las animaciones en pausa (o movimiento reducido) se ve la portada o el primer fotograma, quieto.

## La parte de arriba de cada proyecto

Proyectos es un escaparate: arriba, el proyecto destacado a todo el ancho; debajo, dos tarjetas grandes; después, una rejilla con el resto (`tier` en `content/profile.ts`). La parte de arriba de cada tarjeta es oscura en los dos temas y la decide `showcase`, en el perfil:

| `showcase.kind` | Archivos en `projects/<id>/` | Qué se ve |
| --- | --- | --- |
| `formats` | `formats/<formato>.mp4` y `formats/<formato>.poster.webp`, uno por formato | Un escenario 16:9 con el clip del formato elegido, su pie y una fila de portadas para cambiar de formato. |
| `loop` | `loop.mp4` y `loop.poster.jpg` | Un clip corto, mudo y en bucle. |
| `film` | `film.poster.webp` (el vídeo se sirve desde la web del proyecto: `src` en el perfil) | La portada y un botón «Ver el vídeo»; el vídeo, con sonido y los controles del navegador, solo se descarga al pulsarlo. |
| `stages`, `prompt` | ninguno | Un diagrama en HTML: las etapas de un proceso, o una pregunta al agente de esta web. |
| sin `showcase` | ninguno | La escena del proyecto dibujada en código, si tiene (ver abajo). |

- **Cuándo se reproducen:** en escritorio, los clips mudos (`formats` y `loop`) se ponen solos mientras están en pantalla y se paran al salir de ella. En el móvil, con las animaciones en pausa o con el ahorro de datos activado, se ve la portada hasta que se pulsa ▶. Una pausa a mano se respeta. Nada se descarga hasta que la tarjeta está cerca de la pantalla.
- **Pie del clip:** los clips no tienen voz ni texto propio, así que el `text` de cada uno en el perfil va debajo, como pie, y es también lo que oyen los lectores de pantalla.
- **Formato:** H.264, sin audio, con `-movflags +faststart`, de unos cientos de kB. Portadas en WebP (o JPG en `loop`).
- **Lo que hay ahora:**
  - `motionforge/formats/`: los seis formatos de MotionForge (sus vistas previas de `public/formatos/` en su repositorio, recodificadas a 960 × 540, 24 fps, CRF 29; 260–900 kB cada clip y 2,95 MB los seis), con portadas de 1280 × 720 (22–95 kB; 374 kB las seis).
  - `quant-vol-stack/loop.*`: el panel 3D de su tarjeta en mi perfil de GitHub, recortado a 800 × 236 (6 s, 145 kB; portada de 41 kB). Animación ilustrativa.
  - `oleacarb/film.poster.webp`: un fotograma del vídeo de presentación (74 kB). El vídeo (1:53, 720p) está en oleacarb.vercel.app.
- Los archivos cuyo nombre empieza por `loop` o `panel`, y los de la subcarpeta `formats/`, no salen en la tira de fotos y vídeos del caso.

### Escenas dibujadas en código

Shortlist, el correo, CoolEvolve y CS50 muestran una escena dibujada en directo en un canvas (`components/projects/loops/`, portadas de `scripts/loops/*.html`): en escritorio se mueve mientras está en pantalla; en el móvil y con las animaciones en pausa se queda en su primer fotograma.

| Proyecto (carpeta) | Escena | Qué se ve |
| --- | --- | --- |
| Shortlist (`job-hunt-copilot/`) | `shortlist.html` | El embudo de ofertas: una nube que cruza siete líneas y sale ordenada. |
| Correo en piloto automático (`mail-autopilot/`) | `mail-autopilot.html` | Del ruido al resumen: sobres que caen a un anillo y una hoja que se escribe debajo. |
| CoolEvolve (`cooling-agent/`) | `cooling-agent.html` | Aire entre una fila de racks; el único con dos colores, ámbar que pasa a cian. |
| Proyectos de IA (CS50) (`cs50-ai/`) | `cs50-ai.html` | Una red que aprende a ver: una señal se deshace en la capa de entrada y la onda baja por la red. |

- **Sus vídeos grabados** (`loop.*`, 600 × 900, y `panel-light.*` / `panel-dark.*`, 832 × 520, de la paleta anterior) siguen en estas cuatro carpetas, pero la web ya no los usa. `node scripts/loops/record.mjs <escena> <carpeta>` vuelve a grabar un `loop` (hacen falta Playwright y ffmpeg).
- **Las escenas toman sus colores de `app/globals.css`** (el fondo `--project-card`, la tinta del tema oscuro y el color de cada dominio).

## Nombres de archivo

- **Orden:** por nombre de archivo, así que numéralos: `01-equipo.jpg`, `02-oficina.jpg`, `03-demo.mp4`… El primero es la primera miniatura.
- **Fotos:** `.jpg`, `.png`, `.webp` o `.avif`.
- **Vídeos:** `.mp4` o `.webm`. La miniatura se reproduce en silencio y en bucle al pasar el ratón (en el móvil, al aparecer en pantalla). En el visor se ve con sonido y controles.
- **Portada de un vídeo (opcional):** una imagen con el mismo nombre que el vídeo terminada en `.poster.jpg`. Por ejemplo, `03-demo.mp4` lleva `03-demo.poster.jpg`. Sin portada, la miniatura muestra un fondo de color con el icono ▶ hasta que se reproduce.
- **Sin espacios ni tildes** en los nombres. Mejor `02-dia-final.jpg` que `02 Día final.JPG`.

## Pies de foto (opcional)

Se añaden en `content/profile.ts`, dentro de `media`, por nombre de archivo y en los dos idiomas:

```ts
media: {
  "experience/prophero": {
    captions: {
      "01-equipo.jpg": { en: "The Operations team", es: "El equipo de Operaciones" },
    },
  },
},
```

Una foto sin pie se abre igual, sin texto debajo.

## Cómo subir archivos desde la web de GitHub

1. Abre el repositorio en github.com y entra en `public/media/` y luego en la carpeta de la tarjeta (por ejemplo `experience/prophero`).
2. Pulsa **Add file → Upload files**.
3. Arrastra los archivos. La web de GitHub admite hasta 25 MB por archivo.
4. Abajo, en **Commit changes**, deja marcada la opción de hacer commit directamente en `main` y pulsa **Commit changes**.
5. Vercel vuelve a desplegar solo. En uno o dos minutos las miniaturas aparecen en la web.

Para crear una carpeta nueva, pulsa **Add file → Create new file**, escribe la ruta con una barra al final del nombre de la carpeta (por ejemplo `volunteering/nueva-actividad/.gitkeep`) y haz commit. Después sube los archivos dentro.

Para borrar o renombrar un archivo, ábrelo en GitHub y usa el menú **⋯** (borrar) o el lápiz (renombrar).

## Formatos recomendados

| Tipo | Recomendación |
| --- | --- |
| Fotos | JPG de unos 2000 px en el lado largo y calidad del 80–85 %, es decir, entre 300 KB y 1 MB. La web genera sola versiones AVIF y WebP más ligeras. |
| Vídeos | MP4 en H.264, 1080p, de 30 segundos como máximo y unos 10 MB como mucho. Si el sonido no aporta, quítalo. |
| Portadas de vídeo | JPG del mismo tamaño que el vídeo. |

**Antes de subir una foto del móvil, quítale la ubicación.** Las fotos guardan las coordenadas GPS en sus metadatos. La web sirve versiones optimizadas sin metadatos, pero el archivo original también es público en su URL. En el iPhone: al compartir la foto, toca **Opciones** y desactiva **Ubicación**. En Android: en la cámara, desactiva **Guardar ubicación**.

## Si un vídeo pesa más

1. **Comprímelo.** Con [HandBrake](https://handbrake.fr), que es gratis, usa el preset **Fast 1080p30**, ajusta la calidad a RF 26–28 y quita la pista de audio si no hace falta. Con ffmpeg:

   ```bash
   ffmpeg -i original.mov -vf "scale=-2:1080" -c:v libx264 -crf 26 -preset slow -an -movflags +faststart 03-demo.mp4
   ```

   Y para sacar la portada:

   ```bash
   ffmpeg -i 03-demo.mp4 -frames:v 1 -q:v 3 03-demo.poster.jpg
   ```

2. **Si sigue pesando más de unos 10 MB o dura más de 30 segundos, súbelo fuera del repositorio** y enlázalo en `content/profile.ts`, dentro de `media`, en `external`. Aparece después de los archivos de la carpeta y se abre en el mismo visor.

   - **YouTube** (como vídeo oculto): el id es lo que va después de `v=` en la URL.

     ```ts
     "projects/job-hunt-copilot": {
       external: [{ kind: "youtube", id: "dQw4w9WgXcQ", caption: { en: "Full demo", es: "Demo completa" } }],
     },
     ```

   - **Vimeo** (oculto): en un enlace como `vimeo.com/123456789/abcdef1234`, el id es `123456789` y el `hash` es `abcdef1234`. Vimeo no da la portada sin su API, así que puedes añadir una tuya (`poster`).

     ```ts
     external: [{ kind: "vimeo", id: "123456789", hash: "abcdef1234" }],
     ```

   - **Vercel Blob**: en Vercel, abre **Storage → Blob**, crea un almacén si no hay ninguno, sube el vídeo y copia su URL.

     ```ts
     external: [{ kind: "video", src: "https://xxxx.public.blob.vercel-storage.com/demo.mp4", poster: "https://xxxx.public.blob.vercel-storage.com/demo.jpg" }],
     ```

   Los vídeos de YouTube y Vimeo se reproducen en el visor con su propio reproductor, el de YouTube sin cookies (`youtube-nocookie.com`). Las miniaturas de estos vídeos no se reproducen al pasar el ratón.
