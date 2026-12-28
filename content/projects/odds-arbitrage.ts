import type { Work } from "./types";

/** Todo sale de las dos líneas del CV (public/cv) y de la aritmética del arbitraje. Los resultados no constan: no se ponen. */
export const oddsArbitrage: Work = {
  id: "odds-arbitrage",
  name: { es: "Detector de arbitraje", en: "Arbitrage detector" },
  line: { es: "Lee cuotas en tiempo real y avisa cuando un buen reparto gana salga lo que salga.", en: "Reads live odds and sends an alert when the right split wins whatever happens." },
  place: "own",
  where: { es: "Proyecto propio", en: "Own project" },
  fields: ["data", "automation"],
  state: "prototype",
  before: { es: "Cada plataforma pone sus cuotas y las cambia sin parar. Compararlas a mano no da tiempo.", en: "Every platform sets its own odds and keeps changing them. There is no time to compare them by hand." },
  now: { es: "El programa las lee en directo, calcula el reparto y avisa por Telegram.", en: "The program reads them live, works out the split and sends an alert on Telegram." },
  problem: {
    es: "Una cuota de apuestas es una probabilidad con un margen encima. Por eso, en una sola plataforma, las de todos los resultados suman siempre más del 100\u00a0%. Pero si se coge la mejor de cada una, a veces suman menos: es un arbitraje, y dura lo que tarda alguien en corregir su precio.",
    en: "Betting odds are a probability with a margin on top. That is why, on any single platform, the odds of every outcome always add up to more than 100%. But if you take the best one from each, sometimes they add up to less: that is an arbitrage, and it lasts until somebody corrects their price.",
  },
  built: [
    {
      es: "Un programa en Python que abre varias plataformas con un navegador automático y lee sus cuotas en directo. Un motor de precios las convierte en probabilidades, detecta el arbitraje y calcula cuánto poner en cada resultado para asegurar el mismo margen en todos.",
      en: "A Python program that opens several platforms with an automated browser and reads their odds live. A pricing engine turns them into probabilities, detects the arbitrage and works out how much to put on each outcome to lock in the same margin on all of them.",
    },
  ],
  steps: [
    { name: { es: "Lee", en: "Read" }, text: { es: "Las cuotas de varias plataformas, en directo, con Playwright.", en: "The odds on several platforms, live, with Playwright." } },
    { name: { es: "Traduce", en: "Translate" }, text: { es: "Cada cuota es una probabilidad: 2,10 equivale a un 47,6\u00a0%.", en: "Every price is a probability: 2.10 means 47.6%." } },
    { name: { es: "Suma", en: "Add up" }, text: { es: "Las mejores de cada resultado. Si no llegan al 100\u00a0%, hay arbitraje.", en: "The best one for each outcome. Below 100%, there is an arbitrage." } },
    { name: { es: "Reparte", en: "Split" }, text: { es: "Cuánto poner en cada resultado para cobrar lo mismo en todos.", en: "How much to put on each outcome to be paid the same on all of them." } },
    { name: { es: "Avisa", en: "Alert" }, text: { es: "Con un bot de Telegram.", en: "With a Telegram bot." } },
  ],
  choices: [
    {
      name: { es: "Comparar probabilidades, no cuotas", en: "Compare probabilities, not odds" },
      text: { es: "Las cuotas de varias plataformas no se pueden sumar. Sus probabilidades sí, y basta con mirar si llegan al 100\u00a0%.", en: "Odds from different platforms cannot be added up. Their probabilities can, and all it takes is to see whether they reach 100%." },
    },
    {
      name: { es: "El mismo margen en todos los resultados", en: "The same margin on every outcome" },
      text: { es: "Cargar en el favorito ganaría más si acierta. Repartir para cobrar lo mismo en todos quita la única parte que habría que adivinar.", en: "Leaning on the favourite would make more when it wins. Splitting to be paid the same on all of them removes the only part you would have to guess." },
    },
  ],
  limits: {
    es: "Detectar un hueco no es cobrarlo: la cuota puede cambiar antes de llegar. No hay resultados publicados, y el código tampoco lo está.",
    en: "Spotting a gap is not cashing it in: the odds can change before you get there. No results have been published, and neither has the code.",
  },
  stack: ["python", { label: "Playwright" }, { label: "Telegram Bot API" }],
  figure: { es: "La probabilidad de cada resultado según su mejor cuota. Lo que falta para cerrar el anillo es la ganancia, aquí exagerada.", en: "The probability of each outcome at its best odds. What is missing to close the ring is the profit, exaggerated here." },
  demo: "arbitrage",
};
