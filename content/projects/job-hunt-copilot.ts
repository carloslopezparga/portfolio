import type { Work } from "./types";

export const shortlist: Work = {
  id: "job-hunt-copilot",
  name: { es: "Shortlist", en: "Shortlist" },
  line: { es: "Lee ofertas de empleo públicas, las puntúa de 0 a 100 y prepara la candidatura.", en: "Reads public job postings, scores them from 0 to 100 and drafts the application." },
  place: "own",
  where: { es: "Proyecto propio, código abierto", en: "Own project, open source" },
  fields: ["automation", "ai"],
  state: "open",
  from: "2026-10",
  pain: { area: "repeat", es: "Hay que leer cientos de documentos para quedarse con unos pocos.", en: "Someone reads hundreds of documents to find the few that matter." },
  before: { es: "Decenas de tableros de empleo, mirados uno a uno.", en: "Dozens of job boards, checked one by one." },
  now: { es: "Más de 6.400 ofertas leídas y ordenadas. Postularme lo sigo haciendo yo.", en: "Over 6,400 postings read and ranked. I still do the applying." },
  problem: {
    es: "Encontrar las pocas ofertas que encajan entre miles, y preparar para cada una un CV y una carta que no parezcan de plantilla, es un trabajo lento y repetitivo.",
    en: "Finding the few postings that fit among thousands, and preparing a CV and a letter for each that do not read like a template, is slow, repetitive work.",
  },
  built: [
    {
      es: "Un programa de línea de comandos y un bot de Telegram que leen las APIs públicas de tres portales, puntúan cada oferta contra un perfil, explican la nota en una línea y preparan el CV, la carta y la nota de LinkedIn de las mejores.",
      en: "A command-line program and a Telegram bot that read the public APIs of three job boards, score each posting against a profile, explain the score in one line and prepare the CV, the letter and the LinkedIn note for the best ones.",
    },
  ],
  steps: [
    { name: { es: "Busca", en: "Find" }, text: { es: "En las APIs públicas de Greenhouse, Lever y Ashby.", en: "In the public APIs of Greenhouse, Lever and Ashby." } },
    { name: { es: "Puntúa", en: "Score" }, text: { es: "De 0 a 100, con siete criterios de peso conocido y límites duros.", en: "From 0 to 100, on seven criteria with known weights and hard limits." } },
    { name: { es: "Redacta", en: "Draft" }, text: { es: "CV en PDF, carta y nota, solo con lo que hay escrito en el perfil.", en: "PDF CV, letter and note, using only what the profile says." } },
    { name: { es: "Sigue", en: "Track" }, text: { es: "Guarda cada candidatura y avisa a los siete días.", en: "It stores every application and reminds you after seven days." } },
  ],
  choices: [
    {
      name: { es: "Nunca se postula por ti", en: "It never applies for you" },
      text: { es: "No rellena formularios, no escribe a nadie y no automatiza LinkedIn. Deja el material listo y decide la persona.", en: "It fills in no forms, writes to nobody and does not automate LinkedIn. It leaves the material ready and the person decides." },
    },
    {
      name: { es: "Un guardián contra los adornos", en: "A guard against embellishment" },
      text: { es: "Si la IA que pule el texto añade un número, un nombre o un enlace que no estaba en el perfil, se descarta su versión.", en: "If the AI polishing the text adds a number, a name or a link that was not in the profile, its version is thrown away." },
    },
    {
      name: { es: "Una nota que se puede discutir", en: "A score you can argue with" },
      text: { es: "Puesto, contrato y ubicación pesan 20 puntos cada uno; el resto, menos. Los pesos se cambian en un archivo.", en: "Role, contract and location weigh 20 points each; the rest, less. The weights live in a file you can edit." },
    },
  ],
  figures: [
    { value: 6400, suffix: "+", label: { es: "ofertas leídas", en: "postings read" } },
    { value: 3, label: { es: "portales de empleo", en: "job-board APIs" } },
    { value: 7, label: { es: "criterios con peso", en: "weighted criteria" } },
  ],
  stack: ["python", { label: "SQLite" }, { label: "Telegram" }, { label: "Typer" }, { label: "Jinja2" }, { label: "pytest" }, { label: "GitHub Actions" }, "claude-code"],
  links: [
    { kind: "demo", url: { es: "https://motionforge-gamma.vercel.app/taller/job-hunt-copilot#informe", en: "https://motionforge-gamma.vercel.app/workshop/job-hunt-copilot#informe" } },
    { kind: "code", url: "https://github.com/carloslopezparga/job-hunt-copilot" },
  ],
  shots: [
    { id: "lista", name: { es: "Ofertas y candidatura", en: "Postings and application" }, text: { es: "Las ofertas con su nota y, debajo, el CV y la carta que prepara para una de ellas. El candidato y las empresas son inventados.", en: "The postings with their scores and, below, the CV and the letter it prepares for one of them. The candidate and the companies are made up." } },
  ],
  figure: { es: "Cada bola es una oferta leída, 6.400 en total. Las que mejor encajan suben al centro.", en: "Each bead is a posting it has read, 6,400 in all. The best fits rise to the centre." },
  demo: "ranking",
};
