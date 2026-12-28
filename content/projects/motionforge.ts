import type { Work } from "./types";

export const motionforge: Work = {
  id: "motionforge",
  name: { es: "MotionForge", en: "MotionForge" },
  line: { es: "Animas una escena 3D una vez y salen la web y el vídeo.", en: "Animate a 3D scene once and get both the web page and the video." },
  place: "own",
  where: { es: "Proyecto propio, código abierto", en: "Own project, open source" },
  fields: ["web"],
  state: "open",
  from: "2026-12",
  pain: { area: "explain", es: "Lo que hacemos no se entiende con un párrafo y una foto.", en: "What we do does not come across in a paragraph and a photo." },
  before: { es: "La misma animación se hacía dos veces, en dos herramientas.", en: "The same animation was made twice, in two different tools." },
  now: { es: "Una sola línea de tiempo mueve la web y renderiza el vídeo.", en: "A single timeline drives the web page and renders the video." },
  problem: {
    es: "Un producto necesita movimiento en su web y en sus vídeos. Lo normal es animarlo dos veces: una en código para la web y otra en un programa de edición. Dos trabajos, y nunca quedan iguales.",
    en: "A product needs motion on its website and in its videos. The usual way is to animate it twice: once in code for the web, once in an editing program. Two jobs that never quite match.",
  },
  built: [
    {
      es: "Una plantilla en la que cada escena es un componente 3D más una línea de tiempo. Next.js la reproduce en directo, sola o al ritmo del scroll, y Remotion recorre la misma línea fotograma a fotograma para sacar un reel vertical o un vídeo 16:9.",
      en: "A template where each scene is a 3D component plus one timeline. Next.js plays it live, on its own or tied to the scroll, and Remotion walks the same timeline frame by frame to render a vertical reel or a 16:9 video.",
    },
    {
      es: "Lleva también el camino de la voz: del guion a la locución con IA, y de ahí a los subtítulos, sincronizados palabra a palabra.",
      en: "It also covers the voice: from script to AI narration, and from there to captions timed word by word.",
    },
  ],
  steps: [
    { name: { es: "Se elige un formato", en: "Pick a format" }, text: { es: "Siete escenas completas, cada una con su objeto, su cámara y su luz.", en: "Seven complete scenes, each with its own object, camera and light." } },
    { name: { es: "Se cambian los datos", en: "Change the data" }, text: { es: "Textos, colores y parámetros. El código no se toca.", en: "Texts, colours and parameters. No code involved." } },
    { name: { es: "Se añade la voz", en: "Add the voice" }, text: { es: "El guion se narra solo y la animación se ajusta a las palabras.", en: "The script narrates itself and the animation follows the words." } },
    { name: { es: "Salen los dos", en: "Get both" }, text: { es: "La escena en la web y el vídeo en 4K, desde el mismo sitio.", en: "The scene on the web and the video in 4K, from the same place." } },
  ],
  choices: [
    {
      name: { es: "Nada se mueve por su cuenta", en: "Nothing moves on its own" },
      text: { es: "Sin azar ni relojes: lo que se ve en el segundo 3 depende solo del segundo 3. Por eso el vídeo se puede renderizar en cualquier orden y sale idéntico.", en: "No randomness, no clocks: what you see at second 3 depends only on second 3. That is why the video can be rendered in any order and comes out identical." },
    },
    {
      name: { es: "Los formatos son datos", en: "Formats are data" },
      text: { es: "Un formato nuevo son cuatro archivos pequeños. La galería, los controles y las plantillas salen de ahí.", en: "A new format is four small files. The gallery, the controls and the templates come from there." },
    },
    {
      name: { es: "Rehacer lo que fallaba", en: "Rebuild what failed" },
      text: { es: "Los efectos de imagen de la librería salían en negro en el vídeo, porque se montan en varios pasos y el vídeo solo dibuja uno. Escribí una versión que se monta de una vez.", en: "The library's image effects came out black in the video, because they assemble over several steps and the video draws only one. I wrote a version that assembles at once." },
    },
  ],
  figures: [
    { value: 7, label: { es: "formatos", en: "formats" } },
    { value: 20, label: { es: "plantillas listas para usar", en: "ready-to-use templates" } },
    { value: 2, label: { es: "salidas de una sola escena", en: "outputs from a single scene" } },
  ],
  stack: ["nextjs", { label: "React Three Fiber" }, { label: "three.js" }, { label: "GSAP" }, { label: "Remotion" }, { label: "Qwen3-TTS" }, { label: "Whisper" }, "claude-code"],
  links: [
    { kind: "site", url: "https://motionforge-gamma.vercel.app" },
    { kind: "code", url: "https://github.com/carloslopezparga/motionforge" },
  ],
  shots: [
    { id: "portada", name: { es: "Portada", en: "Front page" }, text: { es: "La portada de la web. La escena se dibuja en directo en el navegador; abajo, su línea de tiempo.", en: "The site's front page, in Spanish. The scene is drawn live in the browser; below it, its timeline." } },
    { id: "galeria", name: { es: "Galería de formatos", en: "Format gallery" }, text: { es: "Los siete formatos, cada uno con sus plantillas. Las marcas de los ejemplos son inventadas.", en: "The seven formats, each with its templates. The brands in the examples are made up." } },
  ],
  figure: { es: "El mismo objeto en siete instantes: cada marco es un fotograma.", en: "The same object at seven moments: each frame is a film frame." },
  demo: "formats",
};
