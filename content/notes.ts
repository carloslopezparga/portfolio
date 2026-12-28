import type { DemoId } from "./projects/types";
import type { DateISO, L } from "./types";

/** Un trozo de una nota: un apartado con su título (o sin él, el primero), sus párrafos y, si la tiene, una pieza para tocar debajo. */
export interface Part {
  title?: L;
  text: L[];
  demo?: DemoId;
}

/**
 * Notas: una decisión de un proyecto, contada entera. Cortas, con sus datos a la vista y sin nada que no esté ya en el
 * repositorio o en la ficha del proyecto. Su página es /es/v2/notas/<slug> y /v2/notes/<slug>.
 */
export interface Note {
  id: string;
  /** Lo que va en la dirección. No se cambia después. */
  slug: L;
  title: L;
  line: L;
  date: DateISO;
  /** De qué proyecto habla: de ahí salen la figura y el enlace. La nota sale también en su página. */
  work: string;
  /** La figura de otro proyecto, si cuenta mejor de qué va */
  figure?: string;
  parts: Part[];
}

export const notes: Note[] = [
  {
    id: "edge",
    slug: { es: "una-ventaja-que-se-quedo-en-cero", en: "an-edge-that-came-to-nothing" },
    title: { es: "Una ventaja del 10,2\u00a0% que se quedó en cero", en: "A 10.2% edge that came to nothing" },
    line: { es: "Congelé las reglas, las probé en 10.752 mercados nuevos y publiqué lo que salió.", en: "I froze the rules, tried them on 10,752 new markets and published what came out." },
    date: "2026-12",
    work: "quant-vol-stack",
    parts: [
      {
        title: { es: "Lo que decía el estudio", en: "What the study said" },
        text: [
          {
            es: "Quant Vol Stack calcula la probabilidad de que una criptomoneda cierre al alza en 5 o 15 minutos y la compara con el precio de Polymarket. En noviembre usé dos semanas de mercados para decidir cuándo fiarse de esa comparación: solo si la diferencia pasa de un umbral, solo cerca del cierre, solo en cierto rango de precios. La mejor combinación ganaba un 10,2\u00a0% sobre lo apostado, siempre con dinero ficticio.",
            en: "Quant Vol Stack works out the probability that a cryptocurrency closes up within 5 or 15 minutes and compares it with Polymarket's price. In November I used two weeks of markets to decide when to trust that comparison: only if the gap passes a threshold, only near the close, only within a certain price range. The best combination made 10.2% on what it staked, always with fake money.",
          },
          {
            es: "Elegir la mejor de varias reglas con los mismos datos que la miden es la forma más fácil de engañarse. Alguna tenía que salir bien.",
            en: "Picking the best of several rules with the same data that measures them is the easiest way to fool yourself. One of them was bound to look good.",
          },
        ],
      },
      {
        title: { es: "La prueba", en: "The test" },
        text: [
          {
            es: "Dejé escritas las reglas y los umbrales y no toqué nada más. Después las pasé por siete días que no habían servido para elegir nada: del 14 al 21 de diciembre, 10.752 mercados.",
            en: "I wrote down the rules and the thresholds and touched nothing else. Then I ran them through seven days that had played no part in choosing them: 14 to 21 December, 10,752 markets.",
          },
        ],
        demo: "edge",
      },
      {
        title: { es: "Por qué", en: "Why" },
        text: [
          {
            es: "El mercado sabía más que el modelo. En esos días, el precio acertó las probabilidades algo mejor. Y cuando un modelo no añade información, una diferencia grande con el precio casi nunca es una oportunidad. Casi siempre es un error del modelo.",
            en: "The market knew more than the model. Over those days the price got the probabilities slightly better. And when a model adds no information, a large gap with the price is hardly ever an opportunity. It is nearly always the model's mistake.",
          },
          {
            es: "También cuenta cómo se mide la duda. Las cuatro criptomonedas se mueven a la vez, así que 884 operaciones no son 884 pruebas independientes. El intervalo agrupa las que empiezan a la misma hora. Sale más ancho, y es el honesto.",
            en: "How you measure doubt matters too. The four cryptocurrencies move together, so 884 trades are not 884 independent tests. The interval groups the ones that start in the same hour. It comes out wider, and it is the honest one.",
          },
        ],
      },
      {
        title: { es: "Qué hago con esto", en: "What I do with this" },
        text: [
          {
            es: "No reajustar las reglas con esos siete días, porque ya los he mirado. Hay un tramo posterior reservado para la prueba final. El resultado está publicado en el repositorio, al lado del estudio que decía lo contrario.",
            en: "Not refit the rules on those seven days, because I have already looked at them. A later stretch is reserved for the final test. The result is published in the repository, next to the study that said otherwise.",
          },
          {
            es: "Lo que sí aguanta es la calibración: en 1,51 millones de decisiones que el modelo no había visto, su error baja entre un 6 y un 7\u00a0% frente a la referencia. Acertar una probabilidad y ganar dinero con ella son dos cosas distintas.",
            en: "What does hold is the calibration: over 1.51 million decisions the model had not seen, its error drops by 6 to 7% against the reference. Getting a probability right and making money with it are two different things.",
          },
        ],
      },
    ],
  },
  {
    id: "monday",
    slug: { es: "que-una-ia-escriba-el-correo-del-lunes", en: "letting-ai-write-the-monday-email" },
    title: { es: "Dejar que una IA escriba el correo del lunes", en: "Letting AI write the Monday email" },
    line: { es: "Lo difícil no es el resumen. Es decidir qué pasa el día que algo falla.", en: "The summary is not the hard part. Deciding what happens the day something fails is." },
    date: "2026-12",
    work: "weekly-report",
    parts: [
      {
        text: [
          {
            es: "En PropHero hay un informe semanal que cuenta cómo va cada proyecto. Antes alguien leía todas las notas, las resumía y montaba el correo a mano. Ahora lo redacta un modelo de lenguaje y sale solo cada lunes. Estas son las cuatro decisiones que lo hacen posible.",
            en: "PropHero has a weekly report on how every project is going. Someone used to read all the notes, sum them up and put the email together by hand. Now a language model drafts it and it goes out by itself every Monday. These are the four decisions that make it possible.",
          },
        ],
        demo: "paths",
      },
      {
        title: { es: "El correo no depende de la IA", en: "The email does not depend on AI" },
        text: [
          {
            es: "Si el modelo falla, o si alguien cambia su nota después del resumen, sale la nota original. El informe puede llegar menos pulido, pero llega siempre, y con lo último que escribió quien lleva el proyecto.",
            en: "If the model fails, or if someone changes their note after the summary, the original note goes out. The report may arrive less polished, but it always arrives, and with the last thing the project's owner wrote.",
          },
        ],
      },
      {
        title: { es: "El resumen no puede inventar", en: "The summary cannot make things up" },
        text: [
          {
            es: "Solo usa lo que dice la nota, con sus fechas y sus matices. Los primeros se compararon uno a uno con el original.",
            en: "It only uses what the note says, with its dates and its nuances. The first ones were compared with the original, one by one.",
          },
        ],
      },
      {
        title: { es: "Las reglas eligen, la IA redacta", en: "Rules choose, AI writes" },
        text: [
          {
            es: "En el resumen para dirección, además, hay que elegir: de una tabla larga salen unas pocas líneas. Qué es importante no lo decide el modelo. Lo deciden unas reglas escritas, que se pueden leer y discutir, y antes de enseñar el borrador se comprueba cada cifra y cada fecha contra la hoja.",
            en: "The leadership brief also has to choose: a long table becomes a few lines. The model does not decide what matters. Written rules do, and anyone can read them and argue with them. Before the draft is shown, every figure and every date is checked against the sheet.",
          },
        ],
      },
      {
        title: { es: "Una persona tiene la última palabra", en: "A person has the last word" },
        text: [
          {
            es: "Quien firma el correo puede corregirlo, adelantarlo o pararlo hasta el último momento. Y una pausa general corta los avisos y los envíos sin tocar el código.",
            en: "Whoever signs the email can edit it, send it early or stop it until the last moment. And one general pause cuts off reminders and emails without touching the code.",
          },
          {
            es: "Un modelo de lenguaje es una pieza que a veces falla, como cualquier otra. La pregunta útil es qué ve quien lee el correo el día que falla.",
            en: "A language model is a part that sometimes fails, like any other. The useful question is what the reader sees on the day it does.",
          },
        ],
      },
    ],
  },
  {
    id: "agent",
    slug: { es: "un-agente-escribe-el-codigo", en: "an-agent-writes-the-code" },
    title: { es: "Un agente escribe el código. Las reglas las pongo yo", en: "An agent writes the code. I set the rules" },
    line: { es: "Cómo está hecha esta web: pruebas que deciden, una copia antes de cada cambio y una lista corta de lo que no puede hacer solo.", en: "How this site is made: tests that decide, a copy before every change and a short list of what it cannot do alone." },
    date: "2026-12",
    work: "portfolio",
    figure: "office-3d",
    parts: [
      {
        text: [
          {
            es: "Esta web está hecha con Claude Code, un agente que programa: lee el repositorio, escribe, prueba y propone. Con eso, lo difícil deja de ser escribir el código. Pasa a ser decidir qué puede hacer sin preguntar, y enterarse cuando se equivoca.",
            en: "This site is built with Claude Code, an agent that programs: it reads the repository, writes, tests and proposes. With that, writing the code stops being the hard part. The hard part is deciding what it may do without asking, and finding out when it gets something wrong.",
          },
        ],
        demo: "merge",
      },
      {
        title: { es: "Lo que no puede hacer solo", en: "What it cannot do alone" },
        text: [
          {
            es: "Puede abrir una rama, escribir, probar y fusionar un cambio si todo sale en verde. No puede lanzar la web, enseñarla a los buscadores, comprar un dominio ni publicar un dato mío que no fuera ya público. La lista es corta a propósito: así se recuerda.",
            en: "It may open a branch, write, test and merge a change if everything comes out green. It may not launch the site, show it to search engines, buy a domain or publish anything about me that was not public already. The list is short on purpose: that way it gets remembered.",
          },
        ],
      },
      {
        title: { es: "Siempre hay vuelta atrás", en: "There is always a way back" },
        text: [
          {
            es: "Antes de cada cambio grande se guarda la web entera en una rama con la fecha. Volver a cualquiera de esos puntos es un comando, y el portfolio anterior sigue ahí, completo: cambiar de uno a otro es cambiar una palabra. Cuando deshacer es barato, se puede dejar correr.",
            en: "Before every big change the whole site is saved in a branch with the date on it. Going back to any of those points is one command, and the previous portfolio is still there, complete: switching between them means changing one word. When undoing is cheap, you can let it run.",
          },
        ],
      },
      {
        title: { es: "Un «ya está» no cuenta", en: "“Done” does not count" },
        text: [
          {
            es: "Lo que decide es un programa. Abre todas las páginas en los motores de Chrome, Firefox y Safari y mira el contraste, el teclado, lo que se sale por los lados, los enlaces y hasta cuántas hojas ocupan al imprimirlas. Si algo sale en rojo, no entra.",
            en: "What decides is a program. It opens every page on the engines of Chrome, Firefox and Safari and checks contrast, the keyboard, anything that spills over the sides, the links and even how many sheets each page takes when printed. If anything comes out red, it does not go in.",
          },
          {
            es: "Las pruebas también se equivocan. Una cortaba más descargas de la cuenta y daba por roto algo que funcionaba: hubo que arreglar la prueba. Otra encontró un fallo que solo salía en el motor de Safari: al girar el móvil, un rótulo se salía de la pantalla.",
            en: "Tests get it wrong too. One was blocking more downloads than it should and called broken something that worked: the test had to be fixed. Another found a fault that only showed on Safari's engine: when the phone was turned, a label ran off the screen.",
          },
        ],
      },
      {
        title: { es: "Lo que no se delega", en: "What does not get delegated" },
        text: [
          {
            es: "Qué proyectos van, qué se cuenta de cada uno, qué no se dice y cuándo se publica. El agente propone, y va rápido. Pero la web lleva mi nombre, y eso lo firmo yo.",
            en: "Which projects go in, what is said about each one, what is left unsaid and when it goes public. The agent proposes, and it is fast. But the site has my name on it, and I sign it.",
          },
        ],
      },
    ],
  },
  {
    id: "guard",
    slug: { es: "un-cv-con-ia-que-no-puede-adornarse", en: "an-ai-cv-that-cannot-embellish" },
    title: { es: "Un CV pulido con IA que no puede adornarse", en: "An AI-polished CV that cannot embellish" },
    line: { es: "Un programa corto, sin IA, revisa cada número, cada enlace y cada nombre propio.", en: "A short program with no AI in it checks every number, every link and every proper name." },
    date: "2026-12",
    work: "job-hunt-copilot",
    parts: [
      {
        text: [
          {
            es: "Shortlist prepara el CV y la carta para una oferta. La primera versión sale de una plantilla con los datos del perfil: correcta y algo rígida. Un modelo de lenguaje puede pulirla, y ahí está el riesgo, porque pulir y adornar se parecen mucho.",
            en: "Shortlist prepares the CV and the letter for a posting. The first version comes from a template filled in from the profile: correct, and a little stiff. A language model can polish it, and there lies the risk, because polishing and embellishing look very much alike.",
          },
          {
            es: "Las instrucciones le prohíben añadir nada. Pero una instrucción no es una garantía, así que la garantía está fuera del modelo.",
            en: "The instructions forbid it to add anything. But an instruction is not a guarantee, so the guarantee sits outside the model.",
          },
        ],
      },
      {
        title: { es: "El guardián", en: "The guard" },
        text: [
          {
            es: "Compara el texto pulido con todo lo que sí se puede decir: la plantilla, el perfil y la oferta. Si aparece un número, un enlace o un nombre propio que no estaba, la versión pulida se descarta y se queda la de la plantilla.",
            en: "It compares the polished text with everything that may be said: the template, the profile and the posting. If a number, a link or a proper name appears that was not there, the polished version is thrown away and the template stays.",
          },
        ],
        demo: "guard",
      },
      {
        title: { es: "Lo que no caza", en: "What it does not catch" },
        text: [
          {
            es: "Un adjetivo. «Amplia experiencia» no lleva números ni nombres propios, y pasa. Para eso están las instrucciones y, sobre todo, la persona que lee la carta antes de mandarla. El programa nunca se postula por nadie.",
            en: "An adjective. “Extensive experience” has no numbers and no proper names, so it goes through. That is what the instructions are for and, above all, the person who reads the letter before sending it. The program never applies on anyone's behalf.",
          },
        ],
      },
      {
        title: { es: "Por qué así", en: "Why this way" },
        text: [
          {
            es: "Porque una regla que cabe en una página se puede leer, probar y discutir. Y porque el peor caso es aceptable: si el guardián se equivoca, la carta sale algo más rígida, pero sigue siendo verdad.",
            en: "Because a rule that fits on one page can be read, tested and argued with. And because the worst case is acceptable: if the guard is wrong, the letter comes out a little stiffer, but it is still true.",
          },
        ],
      },
    ],
  },
  {
    id: "stall",
    slug: { es: "3d-que-no-para-la-pagina", en: "3d-that-does-not-stall-the-page" },
    title: { es: "3D que no para la página", en: "3D that does not stall the page" },
    line: { es: "Primero una foto, después el 3D a trozos, y unos reflejos que se calculan en vez de fotografiarse.", en: "A photo first, then the 3D in slices, and reflections that are computed instead of photographed." },
    date: "2026-12",
    work: "portfolio",
    parts: [
      {
        text: [
          {
            es: "Esta web mueve miles de bolas de acero, y tiene una regla: que nadie lo pague con una página que se atasca.",
            en: "This site moves thousands of steel beads, and it has one rule: nobody should pay for them with a page that gets stuck.",
          },
        ],
      },
      {
        title: { es: "Primero, una foto", en: "A photo first" },
        text: [
          {
            es: "La figura llega como una imagen, junto con el texto. El 3D se descarga después, cuando el navegador está libre, y ocupa su sitio. Si el equipo no puede con él, o si se ha pedido ahorrar datos o reducir el movimiento, se queda la foto y no se descarga nada más.",
            en: "The figure arrives as an image, together with the text. The 3D downloads afterwards, when the browser is idle, and takes its place. If the device cannot handle it, or if data saving or reduced motion is on, the photo stays and nothing else downloads.",
          },
        ],
      },
      {
        title: { es: "El parón", en: "The stall" },
        text: [
          {
            es: "Aun así, al arrancar el 3D la página se quedaba quieta más de medio segundo en Safari. La culpa era de los reflejos. La librería fotografía el plató en todas direcciones y desenfoca esa foto por niveles, todo de golpe, antes del primer fotograma.",
            en: "Even so, when the 3D started the page froze for more than half a second in Safari. The reflections were to blame. The library photographs the studio in every direction and blurs that photo level by level, all at once, before the first frame.",
          },
          {
            es: "La solución fue no hacer la foto. El plató de esta web son unas pocas luces, siempre las mismas, así que cada píxel calcula lo que refleja con una fórmula, ajustada contra la integral exacta.",
            en: "The fix was not to take the photo. This site's studio is a handful of lights, always the same ones, so every pixel works out what it reflects with a formula, fitted against the exact integral.",
          },
        ],
        demo: "stall",
      },
      {
        title: { es: "Se mide a sí mismo", en: "It measures itself" },
        text: [
          {
            es: "El 3D cuenta sus propios fotogramas. Si el equipo no llega, baja la resolución. Si sigue sin llegar, vuelve a la foto en unos segundos y no lo intenta más en esa visita.",
            en: "The 3D counts its own frames. If the device falls behind, it lowers the resolution. If that is not enough, it goes back to the photo within seconds and does not try again on that visit.",
          },
        ],
      },
    ],
  },
];

export const note = (id: string) => notes.find((n) => n.id === id);
export const noteBySlug = (lang: "en" | "es", slug: string) => notes.find((n) => n.slug[lang] === slug);
export const nextNote = (n: Note) => notes[(notes.indexOf(n) + 1) % notes.length];
/** Minutos de lectura, a 180 palabras por minuto y con uno para la pieza. */
export const minutes = (n: Note, lang: "en" | "es") => 1 + Math.round(n.parts.flatMap((p) => p.text.map((x) => x[lang])).join(" ").split(/\s+/).length / 180);
