import type { Work } from "./types";

export const githubProfile: Work = {
  id: "github-profile",
  name: { es: "Un taller 3D en Python", en: "A 3D workshop in Python" },
  line: { es: "Máquinas en 3D escritas en código y renderizadas en la nube para mi perfil de GitHub.", en: "3D machines written in code and rendered in the cloud for my GitHub profile." },
  place: "own",
  where: { es: "Proyecto propio, código abierto", en: "Own project, open source" },
  fields: ["web"],
  state: "open",
  from: "2026-12",
  before: { es: "Las imágenes del perfil pesaban 20,7 MB.", en: "The profile's images weighed 20.7 MB." },
  now: { es: "Pesan 2,4 MB, se mueven y siguen el tema claro u oscuro.", en: "They weigh 2.4 MB, they move and they follow the light or dark theme." },
  problem: {
    es: "Un perfil de GitHub no admite 3D ni código: solo imágenes. Para que enseñe algo hay que fabricarlas, y para que no pese hay que fabricarlas muy bien.",
    en: "A GitHub profile takes no 3D and no code: only images. To show something you have to manufacture them, and to keep it light you have to manufacture them very well.",
  },
  built: [
    {
      es: "Un estudio de fotografía en Python: una paleta, una luz, una lente y las piezas con las que se monta todo. Cada proyecto tiene su máquina, que hace lo que hace el proyecto. Blender las renderiza y GitHub Actions pone los ordenadores.",
      en: "A photo studio in Python: one palette, one light, one lens and the parts everything is built from. Each project has its machine, which does what the project does. Blender renders them and GitHub Actions provides the computers.",
    },
    {
      es: "Cinco de las máquinas se abren también en el navegador: se giran, se para el tiempo y cada pieza cuenta qué hace.",
      en: "Five of the machines also open in the browser: turn them, stop time, and each part says what it does.",
    },
  ],
  steps: [
    { name: { es: "Se escribe la máquina", en: "Write the machine" }, text: { es: "Un archivo por escena, sin modelar a mano ni descargar nada.", en: "One file per scene, with no hand modelling and no downloads." } },
    { name: { es: "Se reparte el trabajo", en: "Split the work" }, text: { es: "Cada escena se renderiza en 16 trozos a la vez.", en: "Each scene renders in 16 slices at once." } },
    { name: { es: "Se empaqueta", en: "Pack it" }, text: { es: "Un bucle en AVIF y una imagen fija, para cada tema.", en: "A loop in AVIF and a still image, for each theme." } },
    { name: { es: "Se comprueba", en: "Check it" }, text: { es: "Un programa revisa peso, enlaces y textos alternativos de los siete repositorios.", en: "A program checks weight, links and alternative texts across the seven repositories." } },
  ],
  choices: [
    {
      name: { es: "Se mueve la máquina, no la cámara", en: "The machine moves, not the camera" },
      text: { es: "Lo que se queda quieto no pesa en el archivo. Por eso un bucle ocupa menos que muchas fotos.", en: "What stays still weighs nothing in the file. That is why a loop takes less than many photos." },
    },
    {
      name: { es: "Si dibuja datos, son de verdad", en: "If it draws data, the data is real" },
      text: { es: "La escultura de Quant Vol Stack son las curvas ajustadas del modelo, no un adorno.", en: "The Quant Vol Stack sculpture is the model's fitted curves, not decoration." },
    },
  ],
  figures: [
    { prefix: "−", value: 88, suffix: { en: "%", es: "\u00a0%" }, label: { es: "de peso en el perfil", en: "profile weight" } },
    { value: 10, label: { es: "escenas en Python", en: "scenes in Python" } },
    { value: 16, label: { es: "trozos por escena, a la vez", en: "slices per scene, at once" } },
  ],
  stack: ["python", { label: "Blender" }, { label: "GitHub Actions" }, { label: "AVIF" }, "claude-code"],
  links: [
    { kind: "demo", url: { es: "https://motionforge-gamma.vercel.app/taller", en: "https://motionforge-gamma.vercel.app/workshop" } },
    { kind: "site", url: "https://github.com/carloslopezparga" },
    { kind: "code", url: "https://github.com/carloslopezparga/carloslopezparga/tree/main/scripts/blender" },
  ],
  shots: [
    { id: "linea", name: { es: "La cabecera", en: "The header" }, text: { es: "La línea que abre el perfil: entra trabajo desordenado y sale en bloques iguales. Escrita en Python y renderizada con Blender.", en: "The line that opens the profile: messy work goes in and even blocks come out. Written in Python and rendered with Blender." } },
    { id: "maquinas", name: { es: "Las máquinas", en: "The machines" }, text: { es: "Una por proyecto. Arriba, Quant Vol Stack y OleaCarb; en medio, MotionForge y CoolEvolve; abajo, Shortlist y el handover de viviendas.", en: "One per project. At the top, Quant Vol Stack and OleaCarb; in the middle, MotionForge and CoolEvolve; at the bottom, Shortlist and the home handover." } },
  ],
  figure: { es: "Una imagen que pasa del ruido a la forma, casilla a casilla.", en: "An image going from noise to shape, tile by tile." },
  demo: "noise",
};
