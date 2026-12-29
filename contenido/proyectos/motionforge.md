# MotionForge

- **Estado:** publicado
- **Dónde:** Proyecto propio, código abierto | Own project, open source
- **Hecho en:** por mi cuenta
- **Temas:** web y 3D
- **Tipo de problema:** que se entienda
- **Empezó:** diciembre de 2026
- **Hecho con:** Next.js, React Three Fiber, three.js, GSAP, Remotion, Qwen3-TTS, Whisper, Claude Code
- **Demo:** formats

## En una frase

Animas una escena 3D una vez y salen la web y el vídeo.

> Animate a 3D scene once and get both the web page and the video.

## Lo que diría quien tiene el problema

Lo que hacemos no se entiende con un párrafo y una foto.

> What we do does not come across in a paragraph and a photo.

## Antes

La misma animación se hacía dos veces, en dos herramientas.

> The same animation was made twice, in two different tools.

## Ahora

Una sola línea de tiempo mueve la web y renderiza el vídeo.

> A single timeline drives the web page and renders the video.

## El problema

Un producto necesita movimiento en su web y en sus vídeos. Lo normal es animarlo dos veces: una en código para la web y otra en un programa de edición. Dos trabajos, y nunca quedan iguales.

> A product needs motion on its website and in its videos. The usual way is to animate it twice: once in code for the web, once in an editing program. Two jobs that never quite match.

## Lo que construí

Una plantilla en la que cada escena es un componente 3D más una línea de tiempo. Next.js la reproduce en directo, sola o al ritmo del scroll, y Remotion recorre la misma línea fotograma a fotograma para sacar un reel vertical o un vídeo 16:9.

> A template where each scene is a 3D component plus one timeline. Next.js plays it live, on its own or tied to the scroll, and Remotion walks the same timeline frame by frame to render a vertical reel or a 16:9 video.

Lleva también el camino de la voz: del guion a la locución con IA, y de ahí a los subtítulos, sincronizados palabra a palabra.

> It also covers the voice: from script to AI narration, and from there to captions timed word by word.

## Cómo funciona

### Se elige un formato
> Pick a format

Siete escenas completas, cada una con su objeto, su cámara y su luz.

> Seven complete scenes, each with its own object, camera and light.

### Se cambian los datos
> Change the data

Textos, colores y parámetros. El código no se toca.

> Texts, colours and parameters. No code involved.

### Se añade la voz
> Add the voice

El guion se narra solo y la animación se ajusta a las palabras.

> The script narrates itself and the animation follows the words.

### Salen los dos
> Get both

La escena en la web y el vídeo en 4K, desde el mismo sitio.

> The scene on the web and the video in 4K, from the same place.

## Decisiones que lo explican

### Nada se mueve por su cuenta
> Nothing moves on its own

Sin azar ni relojes: lo que se ve en el segundo 3 depende solo del segundo 3. Por eso el vídeo se puede renderizar en cualquier orden y sale idéntico.

> No randomness, no clocks: what you see at second 3 depends only on second 3. That is why the video can be rendered in any order and comes out identical.

### Los formatos son datos
> Formats are data

Un formato nuevo son cuatro archivos pequeños. La galería, los controles y las plantillas salen de ahí.

> A new format is four small files. The gallery, the controls and the templates come from there.

### Rehacer lo que fallaba
> Rebuild what failed

Los efectos de imagen de la librería salían en negro en el vídeo, porque se montan en varios pasos y el vídeo solo dibuja uno. Escribí una versión que se monta de una vez.

> The library's image effects came out black in the video, because they assemble over several steps and the video draws only one. I wrote a version that assembles at once.

## En cifras

- **7** formatos | **7** formats
- **20** plantillas listas para usar | **20** ready-to-use templates
- **2** salidas de una sola escena | **2** outputs from a single scene

## Enlaces

- **Web:** https://motionforge-gamma.vercel.app
- **Código:** https://github.com/carloslopezparga/motionforge

## Capturas

### Portada
> Front page

![](../../public/v2/capturas/motionforge/portada.webp)

La portada de la web. La escena se dibuja en directo en el navegador; abajo, su línea de tiempo.

> The site's front page, in Spanish. The scene is drawn live in the browser; below it, its timeline.

### Galería de formatos
> Format gallery

![](../../public/v2/capturas/motionforge/galeria.webp)

Los siete formatos, cada uno con sus plantillas. Las marcas de los ejemplos son inventadas.

> The seven formats, each with its templates. The brands in the examples are made up.

## La figura

El mismo objeto en siete instantes: cada marco es un fotograma.

> The same object at seven moments: each frame is a film frame.
