import type { Work } from "./types";

export const thisSite: Work = {
  id: "portfolio",
  name: { es: "Esta web y su agente", en: "This site and its agent" },
  line: { es: "Todo su 3D son las mismas bolas de acero, y un agente contesta por mí.", en: "Every figure is made with the same steel beads, and an agent answers for me." },
  place: "own",
  where: { es: "Proyecto propio, código abierto", en: "Own project, open source" },
  fields: ["web", "ai"],
  state: "building",
  from: "2026-10",
  pain: { area: "explain", es: "Quien entra en nuestra web se va con las mismas preguntas.", en: "People leave our website with the same questions they came with." },
  before: { es: "Un CV no contesta preguntas, y abrir repositorios lleva tiempo.", en: "A CV answers no questions, and opening repositories takes time." },
  now: { es: "Se puede preguntar, tocar cada proyecto y ver cómo funciona.", en: "You can ask, try every project and see how it works." },
  problem: {
    es: "Quien contrata tiene unos minutos. Hay que enseñar deprisa qué sé hacer, sin que la página pese, falle en un móvil o deje fuera a quien usa el teclado o un lector de pantalla.",
    en: "People who hire have a few minutes. The site has to show quickly what I can do, without being heavy, breaking on a phone or leaving out anyone who uses a keyboard or a screen reader.",
  },
  built: [
    {
      es: "Una web en dos idiomas con un solo objeto 3D: 9.600 bolas de acero que se reorganizan en una figura distinta para cada sección y cada proyecto. El motor es propio, sobre three.js, con su luz, sus reflejos y su cámara.",
      en: "A site in two languages with a single 3D object: 9,600 steel beads that rearrange into a different figure for every section and every project. The engine is my own, on top of three.js, with its own light, reflections and camera.",
    },
    {
      es: "El agente contesta con los datos de esta página y lleva a quien pregunta al sitio del que habla. Tiene una lista cerrada de acciones y límites por persona y por día.",
      en: "The agent answers from the data on this page and can take whoever asks to the place it is talking about. It only has a closed list of actions, with limits per person and per day.",
    },
    {
      es: "Añadir un proyecto es escribir una ficha. De ella salen su página, su hoja del PDF y lo que contesta el agente; un robot hace las imágenes y pasa las pruebas.",
      en: "Adding a project means writing one card. Its page, its PDF sheet and the agent's answers come from it; a robot makes the images and runs the tests.",
    },
  ],
  steps: [
    { name: { es: "Primero, una foto", en: "First, a photo" }, text: { es: "La página se lee desde el primer instante: la figura está ahí como imagen.", en: "The page is readable from the first moment: the figure is there as an image." } },
    { name: { es: "Luego, el 3D", en: "Then, the 3D" }, text: { es: "Se prepara a trozos cuando el navegador está libre, para no parar la lectura.", en: "It gets ready in pieces while the browser is idle, so reading never stops." } },
    { name: { es: "Se mide a sí mismo", en: "It measures itself" }, text: { es: "Si el equipo no llega, baja de calidad y, si hace falta, vuelve a las fotos.", en: "If the device cannot keep up, it lowers the quality and, if need be, goes back to photos." } },
    { name: { es: "Y se comprueba", en: "And it is checked" }, text: { es: "Un programa repasa el contraste, el teclado y tres navegadores.", en: "A program goes over contrast, keyboard use and three browsers." } },
  ],
  choices: [
    {
      name: { es: "Un objeto, no un catálogo de efectos", en: "One object, not a catalogue of effects" },
      text: { es: "Las bolas no aparecen ni desaparecen: vuelan de una figura a la siguiente. Es la misma idea que cuenta la web, poner orden en lo que ya hay.", en: "The beads never appear or vanish: they fly from one figure to the next. It is the idea the site is about: putting order into what is already there." },
    },
    {
      name: { es: "Reflejos calculados, no fotografiados", en: "Reflections computed, not photographed" },
      text: { es: "Preparar los reflejos como lo hace la librería paraba la página. Cada píxel los calcula ahora con una fórmula ajustada contra la integral exacta.", en: "Preparing reflections the way the library does it stalled the page. Every pixel now works them out with a formula fitted against the exact integral." },
    },
    {
      name: { es: "Siempre se puede volver", en: "There is always a way back" },
      text: { es: "La versión anterior sigue entera. Cambiar de una a otra es cambiar una palabra.", en: "The previous version is still there, complete. Switching between them means changing one word." },
    },
  ],
  figures: [
    { value: 9600, label: { es: "bolas de acero, las mismas en todas las figuras", en: "steel beads, the same ones in every figure" } },
    { value: 300, suffix: "+", label: { es: "pruebas en tres navegadores antes de cada cambio", en: "tests in three browsers before every change" } },
  ],
  source: { es: "En un ordenador; en el móvil son 3.600 bolas. Pruebas a diciembre de 2026.", en: "On a computer; on a phone there are 3,600 beads. Tests as of December 2026." },
  stack: ["nextjs", { label: "TypeScript" }, { label: "three.js" }, { label: "GLSL" }, "llm-apis", { label: "Playwright" }, { label: "GitHub Actions" }, "claude-code"],
  links: [{ kind: "code", url: "https://github.com/carloslopezparga/portfolio" }],
  figure: { es: "Una página despiezada: el texto delante, la interfaz en medio y el 3D detrás.", en: "A page taken apart: text in front, interface in the middle and 3D behind." },
  demo: "beads",
};
