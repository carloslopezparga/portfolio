import type { Work } from "./types";

export const oleacarb: Work = {
  id: "oleacarb",
  name: { es: "OleaCarb", en: "OleaCarb" },
  line: { es: "Una planta que convierte hueso de aceituna en material para baterías de sodio.", en: "A plant that turns olive pits into material for sodium batteries." },
  place: "university",
  where: { es: "Proyecto de equipo que dirigí, ETSII-UPM", en: "Team project I led, ETSII-UPM" },
  fields: ["engineering", "web"],
  leg: "plant",
  state: "done",
  from: "2026-09",
  to: "2026-12",
  pain: { area: "decide", es: "Tenemos un residuo y no sabemos si aprovecharlo saldría a cuenta.", en: "We have a waste stream and do not know whether using it would pay off." },
  before: { es: "Una memoria de ingeniería que solo se podía leer.", en: "An engineering report you could only read." },
  now: { es: "Una web en la que se puede recorrer la planta y mover sus cuentas.", en: "A website where you can walk through the plant and move its numbers." },
  problem: {
    es: "Las baterías de sodio necesitan hard carbon, y el coco, del que sale una parte importante, escasea. El hueso de aceituna es otra materia prima dura y limpia, y Jaén la tiene a mano. El proyecto diseña la planta que une las dos cosas. Lo difícil en un trabajo así es que alguien lo pueda comprobar.",
    en: "Sodium batteries need hard carbon, and coconut, where much of it comes from, is running short. Olive pits are another hard, clean raw material, and Jaén has them at hand. The project designs the plant that connects the two. The hard part of a project like this is letting anyone check it.",
  },
  built: [
    {
      es: "La web interactiva del proyecto, con las cifras de la memoria final: diagrama de proceso vivo, plano y maqueta 3D de la planta, balances de materia y energía, calendario y un simulador económico con Monte Carlo.",
      en: "The project's interactive site, with the figures of the final report: a live process diagram, a plan and a 3D model of the plant, mass and energy balances, a schedule and an economic simulator with Monte Carlo.",
    },
  ],
  role: { es: "Fui el director de proyecto de un equipo de ocho. El diseño de la planta es de todos; esta web está en mi GitHub.", en: "I was project director for a team of eight. The plant design belongs to all of us; this website lives on my GitHub." },
  steps: [
    { name: { es: "Entra el hueso", en: "Pits come in" }, text: { es: "24.157 toneladas al año, en una parcela de 200\u00a0×\u00a0200 metros en Mancha Real (Jaén).", en: "24,157 tonnes a year, on a 200\u00a0×\u00a0200 metre plot in Mancha Real (Jaén)." } },
    { name: { es: "Se convierte en carbono", en: "They become carbon" }, text: { es: "Siete etapas, con tres hornos de pirólisis.", en: "Seven stages, with three pyrolysis furnaces." } },
    { name: { es: "Sale hard carbon", en: "Hard carbon comes out" }, text: { es: "4.071 toneladas al año para el ánodo de baterías de ion-sodio.", en: "4,071 tonnes a year for the anode of sodium-ion batteries." } },
    { name: { es: "Se comprueba si sale a cuenta", en: "We check whether it pays off" }, text: { es: "Un simulador con los mismos números que la memoria.", en: "A simulator with the same numbers as the report." } },
  ],
  choices: [
    {
      name: { es: "La web no puede decir otra cosa que la memoria", en: "The site cannot contradict the report" },
      text: { es: "Su modelo económico reproduce los 11 casos de prueba de la memoria con una tolerancia de una millonésima.", en: "Its economic model reproduces the report's 11 test cases to within one part in a million." },
    },
    {
      name: { es: "Las dudas, dentro", en: "Doubts included" },
      text: { es: "Una sola cifra engaña. El Monte Carlo enseña con qué probabilidad sale a cuenta: un 79\u00a0% con lo que se sabe hoy.", en: "A single figure misleads. The Monte Carlo shows how likely it is to pay off: 79% with what is known today." },
    },
    {
      name: { es: "El 3D, solo si lo pides", en: "3D only on request" },
      text: { es: "La maqueta se descarga al pulsar un botón. La página carga ligera también en el móvil.", en: "The model downloads when you press a button, so the page stays light on a phone too." },
    },
  ],
  figures: [
    { value: 4071, label: { es: "t/año de hard carbon", en: "t/yr of hard carbon" } },
    { prefix: { es: "", en: "€" }, value: 71.24, decimals: 2, suffix: { es: "\u00a0M€", en: "M" }, label: { es: "inversión en la planta (±30\u00a0%)", en: "plant investment (±30%)" } },
    { value: 13.59, decimals: 2, suffix: { en: "%", es: "\u00a0%" }, label: { es: "TIR real del proyecto", en: "real project IRR" } },
  ],
  source: {
    es: "Caso realista de la memoria final (ingeniería básica, diciembre de 2026), en euros constantes de 2026: cifras de estudio, no de una planta en marcha.",
    en: "Realistic case of the final report (basic engineering, December 2026), in constant 2026 euros: study figures, not a plant in operation.",
  },
  stack: [{ label: "Astro" }, { label: "Svelte" }, { label: "three.js" }, { label: "d3" }, { label: "GSAP" }, { label: "Playwright" }],
  links: [
    { kind: "site", url: "https://oleacarb.vercel.app" },
    { kind: "film", url: "https://oleacarb.vercel.app/video" },
    { kind: "code", url: "https://github.com/carloslopezparga/oleacarb-project" },
  ],
  shots: [
    { id: "portada", name: { es: "Portada", en: "Front page" }, text: { es: "La portada, con las cifras de la memoria final.", en: "The front page, with the figures from the final report. The site is in Spanish." } },
    { id: "viaje", name: { es: "Una tonelada", en: "One tonne" }, text: { es: "El viaje de una tonelada de hueso por la planta. Aquí, la carbonización a 1.300\u00a0°C, con lo que pasa dentro del material.", en: "One tonne of pits on its way through the plant. Here, carbonisation at 1,300\u00a0°C, with what happens inside the material." } },
    { id: "proceso", name: { es: "Proceso", en: "Process" }, text: { es: "El diagrama de proceso, con sus 16 corrientes. Cada una abre su ficha.", en: "The process diagram, with its 16 streams. Each one opens its details." } },
    { id: "planta", name: { es: "Planta en 3D", en: "Plant in 3D" }, text: { es: "La maqueta de la planta, en el navegador. Cada edificio explica qué hace y qué equipos lleva.", en: "The plant model, in the browser. Each building explains what it does and what equipment it holds." } },
    { id: "balances", name: { es: "Balances", en: "Balances" }, text: { es: "Adónde va cada tonelada de hueso al cabo del año. El mismo diagrama enseña la energía.", en: "Where every tonne of pits goes over a year. The same diagram shows the energy." } },
    { id: "simulador", name: { es: "Simulador", en: "Simulator" }, text: { es: "El simulador económico: se mueve un supuesto y cambian el VAN, la TIR y el año en que se recupera la inversión.", en: "The economic simulator: move an assumption and the NPV, the IRR and the payback year change." } },
  ],
  figure: { es: "El hard carbon por dentro: láminas de carbono mal apiladas y el sodio que entra entre ellas.", en: "Hard carbon from the inside: loosely stacked carbon sheets, with sodium moving in between." },
  demo: "plant",
};
