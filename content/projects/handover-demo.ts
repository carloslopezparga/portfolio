import type { Work } from "./types";

export const handover: Work = {
  id: "handover-demo",
  name: { es: "Handover de viviendas", en: "Property handover" },
  line: { es: "Una ficha que no deja firmar mientras falte un dato, y que al firmar crea el traspaso.", en: "A record that cannot be signed while a field is missing, and that writes the handover when it is." },
  place: "own",
  where: { es: "Prototipo propio, datos ficticios", en: "Own prototype, fictional data" },
  fields: ["automation"],
  state: "prototype",
  from: "2026-10",
  before: { es: "Una vivienda firmada con datos que faltan hay que perseguirla a mano.", en: "A signed home with missing data has to be chased by hand." },
  now: { es: "Si falta un dato, no se puede firmar, y la ficha dice cuál.", en: "If a field is missing it cannot be signed, and the record says which." },
  problem: {
    es: "Cuando un equipo pasa el trabajo a otro con la información a medias, el segundo pierde tiempo preguntando y el primero pierde tiempo contestando.",
    en: "When one team hands work to another with half the information, the second wastes time asking and the first wastes time answering.",
  },
  built: [
    {
      es: "Una ficha única con campos obligatorios en cada etapa, del primer contacto a la firma. Al firmar, genera sola el traspaso con una copia completa. El equipo que lo recibe lo acepta o lo devuelve con un motivo.",
      en: "A single record with required fields at every stage, from first contact to signing. On signing it writes the handover by itself, with a full copy. The receiving team accepts it or sends it back with a reason.",
    },
  ],
  steps: [
    { name: { es: "Se rellena por etapas", en: "Filled in by stage" }, text: { es: "Cada una pide lo suyo y no deja avanzar si falta algo.", en: "Each one asks for its own fields and will not move on if any is missing." } },
    { name: { es: "Se firma", en: "Signed" }, text: { es: "El traspaso se crea en ese momento, sin copiar nada.", en: "The handover is created on the spot, with nothing to copy." } },
    { name: { es: "Se revisa", en: "Reviewed" }, text: { es: "Quien lo recibe acepta, o señala el campo y el motivo.", en: "The receiver accepts it, or points at the field and says why." } },
    { name: { es: "Se mide", en: "Measured" }, text: { es: "Cuántos salen completos a la primera y cuántos vuelven.", en: "How many are complete first time, and how many come back." } },
  ],
  choices: [
    {
      name: { es: "Un modo piloto que solo avisa", en: "A pilot mode that only warns" },
      text: { es: "Para que un equipo la pruebe sin frenar su trabajo: con el interruptor puesto, la ficha avisa y lo apunta, pero deja seguir.", en: "So that a team can try it without slowing down: with the switch on, the record warns and logs it, but lets you carry on." },
    },
    {
      name: { es: "Sin servidor a propósito", en: "No server, on purpose" },
      text: { es: "Es una demo para enseñar la idea: los datos viven en el navegador y se reinician con un botón.", en: "It is a demo to show the idea: the data lives in the browser and resets with one button." },
    },
  ],
  limits: { es: "Es un prototipo: no tiene usuarios ni base de datos, y todos los nombres y direcciones son inventados.", en: "It is a prototype: no users, no database, and every name and address is made up." },
  stack: ["nextjs", { label: "TypeScript" }, { label: "Tailwind CSS" }],
  links: [
    { kind: "demo", url: "https://handover-demo.vercel.app" },
    { kind: "code", url: "https://github.com/carloslopezparga/handover-demo" },
  ],
  shots: [
    { id: "embudo", name: { es: "El embudo", en: "The pipeline" }, text: { es: "Cada vivienda en su etapa, con lo que le falta a la vista. Direcciones y precios inventados.", en: "Every home at its stage, with what it lacks in plain sight. Made-up addresses and prices. The demo is in Spanish." } },
    { id: "ficha", name: { es: "La ficha", en: "The record" }, text: { es: "Faltan dos campos y el botón de avanzar está cerrado. La lista lleva a cada uno.", en: "Two fields are missing and the button to move on is locked. The list takes you to each one." } },
    { id: "traspaso", name: { es: "El traspaso", en: "The handover" }, text: { es: "Lo que recibe el equipo de obra. Este se firmó en modo piloto sin un dato y volvió, con el motivo.", en: "What the works team receives. This one was signed in pilot mode with a field missing and came back, with the reason." } },
  ],
  figure: { es: "Un arco por el que solo pasan los cubos completos.", en: "A gate that only lets complete cubes through." },
  demo: "gate",
};
