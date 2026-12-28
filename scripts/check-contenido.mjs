// Lo que dice el lector de contenido/ cuando un texto lleva un fallo: que lo encuentra, que señala la línea y que propone el arreglo.
// Sin red ni navegador.
//   npm run check:contenido
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compilar } from "./contenido/index.mjs";
import { Avisos } from "./contenido/leer.mjs";
import { orden, proyecto } from "./contenido/proyectos.mjs";

let pasan = 0;
const check = (nombre, prueba) => {
  prueba();
  pasan++;
  console.log(`ok  ${nombre}`);
};
const BASE = readFileSync(new URL("../contenido/proyectos/quant-vol-stack.md", import.meta.url), "utf8");
const lee = (texto, id = "quant-vol-stack") => {
  const avisos = new Avisos();
  const w = proyecto("prueba.md", id, texto, avisos, { demos: ["probability", "report"] });
  return { w, ...avisos };
};
/** Cambia algo de una ficha que está bien y mira qué dice. */
const con = (de, a) => {
  assert.ok(BASE.includes(de), `la ficha de prueba ya no lleva «${de}»`);
  return lee(BASE.replace(de, a));
};
/** La línea, contada en el texto ya cambiado. */
const linea = (texto, trozo) => texto.slice(0, texto.indexOf(trozo)).split("\n").length;
const dice = (r, re, donde) => {
  const f = r.fallos.find((x) => re.test(x.texto));
  assert.ok(f, `esperaba ${re} y dice: ${r.fallos.map((x) => x.texto).join(" / ") || "nada"}`);
  if (donde) assert.equal(f.linea, donde, `señala la línea ${f.linea} y es la ${donde}`);
};

check("los textos que hay se leen enteros y sin avisos", () => {
  const { avisos } = compilar();
  assert.deepEqual([...avisos.fallos, ...avisos.dudas], []);
});

check("una ficha bien escrita no da ningún aviso, y la plantilla tampoco", () => {
  assert.deepEqual(lee(BASE).fallos, []);
  assert.deepEqual(lee(readFileSync(new URL("../contenido/proyectos/_plantilla.md", import.meta.url), "utf8"), "mi-proyecto").fallos, []);
});

check("perdona mayúsculas, tildes, negritas y asteriscos en vez de guiones", () => {
  const r = lee(BASE.replace("- **Estado:** en investigación", "* estado: En Investigacion").replace("## Lo que construí", "## LO QUE CONSTRUI").replace("- **Temas:** datos", "- Temas: Datos, ia"));
  assert.deepEqual(r.fallos, []);
  assert.equal(r.w.state, "research");
  assert.deepEqual(r.w.fields, ["data", "ai"]);
});

check("perdona un párrafo partido en varias líneas y lo que va en un comentario", () => {
  const r = con("El modelo sale ganador y no sabemos si es suerte.", "<!-- mirar\nesto -->\nEl modelo sale ganador\ny no sabemos si es suerte.");
  assert.deepEqual(r.fallos, []);
  assert.equal(r.w.pain.es, "El modelo sale ganador y no sabemos si es suerte.");
});

check("pone las comillas de cada idioma y no deja partir una cifra de su unidad", () => {
  const { w } = lee(BASE.replace("El modelo sale ganador", 'El "modelo" sale ganador un 7 %').replace("> The model comes", '> The "model" comes'));
  assert.equal(w.pain.es, "El «modelo» sale ganador un 7\u00a0% y no sabemos si es suerte.");
  assert.ok(w.pain.en.startsWith("The “model” comes"));
});

check("lee las cifras de cada idioma, con sus signos", () => {
  const { w } = lee(BASE);
  assert.deepEqual(w.figures[0], { value: 1.51, decimals: 2, suffix: "\u00a0M", label: { es: "decisiones fuera de muestra", en: "out-of-sample decisions" } });
  assert.deepEqual([w.figures[1].prefix, w.figures[1].value, w.figures[1].suffix], ["−", 7.02, { es: "\u00a0%", en: "%" }]);
});

check("un estado que no existe: dice cuál se parece, en su línea", () => {
  const mal = BASE.replace("en investigación", "en investigasion");
  dice(lee(mal), /«en investigasion» no vale en «Estado».*¿Querías decir «En investigación»\?/, linea(mal, "en investigasion"));
});

check("un dato o un apartado con otro nombre: dice cuál se parece", () => {
  dice(con("- **Temas:**", "- **Tema:**"), /No conozco el dato «Tema».*«Temas»/);
  const mal = BASE.replace("## Lo que no hace", "## Lo que no ase");
  dice(lee(mal), /No conozco el apartado «Lo que no ase».*«Lo que no hace»/, linea(mal, "## Lo que no ase"));
});

check("falta el inglés de un párrafo o de un título", () => {
  dice(con("\n> The model comes out ahead and we cannot tell whether it is luck.\n", "\n"), /1 párrafos en español y 0 en inglés|hay 1 párrafos/);
  const mal = BASE.replace("### Simula\n> Simulate", "### Simula");
  dice(lee(mal), /Falta el inglés de «Simula»/, linea(mal, "### Simula"));
});

check("falta algo sin lo que no hay ficha", () => {
  dice(con("- **Estado:** en investigación\n", ""), /Falta el dato «Estado»/);
  dice(con("## La figura", "## La figura <!-- -->\n\n## Ahora"), /dos veces/);
  dice(lee("# Nada\n"), /Falta el apartado «En una frase»/);
});

check("una cifra distinta en cada idioma, o que no se entiende", () => {
  dice(con("**−7.02%**", "**−7.20%**"), /no es la misma en los dos idiomas: −7,02 % y −7.20%/);
  dice(con("- **1,51 M** decisiones", "- 1,51 M decisiones"), /No entiendo esta cifra/);
});

check("una fecha, una dirección o una demo que no valen", () => {
  dice(con("noviembre de 2026", "nobiembre de 2026"), /No entiendo la fecha/);
  dice(con("https://github.com/carloslopezparga/quant-vol-stack", "github.com/x"), /empieza por https/);
  dice(con("- **Demo:** probability", "- **Demo:** probabilit"), /¿Querías decir «probability»\?/);
});

check("un nombre de archivo que no sirve de dirección", () => dice(lee(BASE, "Mi Proyecto"), /solo minúsculas, números y guiones/));

check("la lista del orden: uno que no está, uno repetido y uno que falta", () => {
  const mira = (texto) => {
    const avisos = new Avisos();
    return { ids: orden("README.md", texto, avisos, ["a", "b", "c"]), ...avisos };
  };
  assert.deepEqual(mira("# Orden\n\n1. [B](b.md): x\n2. [A](a.md)\n3. [C](c.md)\n").ids, ["b", "a", "c"]);
  dice(mira("# Orden\n\n1. [Z](z.md)\n"), /z\.md, que no está/, 3);
  dice(mira("# Orden\n\n1. [A](a.md)\n2. [A](a.md)\n"), /dos veces/, 4);
  const r = mira("# Orden\n\n1. [C](c.md)\n");
  assert.deepEqual(r.ids, ["c", "a", "b"]);
  assert.match(r.dudas[0].texto, /a\.md y b\.md no están en la lista/);
});

console.log(`\n${pasan} pruebas, todas bien.`);
