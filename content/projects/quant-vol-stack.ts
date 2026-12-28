import type { Work } from "./types";

export const quantVolStack: Work = {
  id: "quant-vol-stack",
  name: { es: "Quant Vol Stack", en: "Quant Vol Stack" },
  line: { es: "Calcula la probabilidad de que Bitcoin suba en 5 o 15 minutos y comprueba si eso le gana al mercado.", en: "Works out the probability that Bitcoin goes up in 5 or 15 minutes, and tests whether that beats the market." },
  place: "own",
  where: { es: "Proyecto propio, código abierto", en: "Own project, open source" },
  fields: ["data"],
  state: "research",
  from: "2026-11",
  ask: [
    { es: "¿Son buenas las probabilidades?", en: "Are the probabilities good?" },
    { es: "¿Le ganan al precio de mercado?", en: "Do they beat the market price?" },
  ],
  pain: { area: "decide", es: "El modelo sale ganador y no sabemos si es suerte.", en: "The model comes out ahead and we cannot tell whether it is luck." },
  before: { es: "Sí: entre un 6 y un 7\u00a0% mejores que las del modelo de referencia, en 1,51 millones de decisiones fuera de muestra.", en: "Yes: 6 to 7% better than the reference model's, over 1.51 million out-of-sample decisions." },
  now: { es: "No. Con las reglas congeladas, la ventaja desapareció en siete días nuevos.", en: "No. With the rules frozen, the edge vanished over seven new days." },
  problem: {
    es: "En los mercados Up/Down de Polymarket se apuesta a si el precio cerrará por encima de un nivel en unos minutos. Para valorarlos hace falta una probabilidad bien calibrada, y para fiarse de ella hay que intentar que falle.",
    en: "Polymarket's Up/Down markets are bets on whether the price will close above a level within minutes. Pricing them takes a well-calibrated probability, and trusting it means trying to make it fail.",
  },
  built: [
    {
      es: "Un modelo HAR predice cuánto puede moverse el precio antes del cierre y una t de Student lo convierte en probabilidad, que se compara con el libro de órdenes después de comisiones. Encima hay un simulador con dinero ficticio, un panel en directo y un backtest que se reajusta cada mes solo con datos anteriores.",
      en: "A HAR model forecasts how far the price can move before the close and a Student-t turns that into a probability, compared with the order book after fees. On top there is a simulator with fake money, a live dashboard and a backtest refitted every month on earlier data only.",
    },
  ],
  steps: [
    { name: { es: "Mide la volatilidad", en: "Measure volatility" }, text: { es: "La del último minuto, la última hora y el último día, cada una con su peso.", en: "Over the last minute, hour and day, each with its own weight." } },
    { name: { es: "La convierte en probabilidad", en: "Turn it into a probability" }, text: { es: "Con colas gordas, ajustadas para cada plazo de 1 a 14 minutos.", en: "With fat tails, fitted for each horizon from 1 to 14 minutes." } },
    { name: { es: "Compara con el mercado", en: "Compare with the market" }, text: { es: "Contra el precio real del libro, comisión incluida.", en: "Against the actual price in the book, fee included." } },
    { name: { es: "Simula", en: "Simulate" }, text: { es: "Con dinero ficticio. Solo lee datos públicos: nunca envía órdenes.", en: "With fake money. It only reads public data: it never sends orders." } },
    { name: { es: "Intenta tumbarlo", en: "Try to break it" }, text: { es: "Reglas congeladas y días que el modelo no había visto.", en: "Frozen rules and days the model had never seen." } },
  ],
  choices: [
    {
      name: { es: "Una prueba que podía salir mal", en: "A test that could go wrong" },
      text: { es: "Un estudio de noviembre daba un 10,2\u00a0% de ventaja. Congelé las reglas y las probé en 10.752 mercados nuevos: 0,0\u00a0%. Está publicado tal cual.", en: "A November study showed a 10.2% edge. I froze the rules and tried them on 10,752 new markets: 0.0%. It is published as is." },
    },
    {
      name: { es: "La forma pesa más que las variables", en: "Shape matters more than variables" },
      text: { es: "Cambiar la normal por una t de Student mejora más que añadir memoria al modelo. Con la normal, el mismo modelo se queda en la mitad de la mejora.", en: "Replacing the normal with a Student-t helps more than giving the model a longer memory. With the normal, the same model gets about half of the gain." },
    },
    {
      name: { es: "Días guardados sin mirar", en: "Days set aside, unseen" },
      text: { es: "Queda un tramo reservado para la prueba final. Reajustar con datos ya vistos sería engañarse.", en: "One stretch is reserved for the final test. Refitting on data already seen would be fooling myself." },
    },
  ],
  figures: [
    { value: 1.51, decimals: 2, suffix: "\u00a0M", label: { es: "decisiones fuera de muestra", en: "out-of-sample decisions" } },
    { prefix: "−", value: 7.02, decimals: 2, suffix: { en: "%", es: "\u00a0%" }, label: { es: "log loss frente a la referencia, a 5 min", en: "log loss vs. the reference, 5 min" } },
    { prefix: "−", value: 6.13, decimals: 2, suffix: { en: "%", es: "\u00a0%" }, label: { es: "log loss frente a la referencia, a 15 min", en: "log loss vs. the reference, 15 min" } },
  ],
  source: {
    es: "Backtest de calibración con barras de 1 minuto de BTC/USD en Bitstamp, de abril de 2025 a noviembre de 2026. Menos log loss, mejores probabilidades.",
    en: "Calibration backtest on Bitstamp BTC/USD 1-minute bars, April 2025 to November 2026. Lower log loss means better probabilities.",
  },
  limits: {
    es: "No demuestra beneficios, y el simulador es optimista: ejecuta al precio que acaba de leer, sin latencia ni cola. Nada de esto es asesoramiento financiero.",
    en: "It does not show profit, and the simulator is optimistic: it fills at the price it has just read, with no latency or queue. None of this is financial advice.",
  },
  stack: ["python", "stats", { label: "HAR" }, { label: "WebSockets" }, { label: "pytest" }],
  links: [
    { kind: "demo", url: { es: "https://motionforge-gamma.vercel.app/taller/quant-vol-stack#panel", en: "https://motionforge-gamma.vercel.app/workshop/quant-vol-stack#panel" } },
    { kind: "code", url: "https://github.com/carloslopezparga/quant-vol-stack" },
  ],
  shots: [
    { id: "nucleo", name: { es: "El núcleo", en: "The core" }, text: { es: "Qué entra en el modelo, qué probabilidad calcula y qué decide en cada mercado. En modo demo, con precios inventados.", en: "What goes into the model, the probability it works out and what it decides in each market. In demo mode, with made-up prices. The dashboard is in Spanish." } },
    { id: "panel", name: { es: "El panel", en: "The dashboard" }, text: { es: "El modelo frente al libro de órdenes. El saldo es ficticio y los precios son los de la demo: no son resultados.", en: "The model against the order book. The balance is fake money and the prices are the demo's: these are not results." } },
    { id: "suerte", name: { es: "¿Suerte o ventaja?", en: "Luck or edge?" }, text: { es: "Las pruebas que dicen si una racha podría ser casualidad. También en modo demo.", en: "The tests that tell whether a streak could be chance. Also in demo mode." } },
  ],
  figure: { es: "La probabilidad de cerrar al alza según el precio y el tiempo que queda. Ilustrativa, con un precio simulado.", en: "The probability of closing up, by price and time left. Illustrative, with a simulated price." },
  demo: "probability",
};
