// Lo que dice el lector de contenido/ cuando un texto lleva un fallo: que lo encuentra, que señala la línea y que propone el arreglo.
// Sin red ni navegador.
//   npm run check:contenido
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { prepara } from "./contenido/capturas.mjs";
import { compilar } from "./contenido/index.mjs";
import { Avisos } from "./contenido/leer.mjs";
import { etapa } from "./contenido/etapas.mjs";
import { citas, minuto, nota, preguntas, puesto } from "./contenido/otros.mjs";
import { estudios, perfil, trabajos } from "./contenido/perfil.mjs";
import { portada } from "./contenido/portada.mjs";
import { orden, proyecto } from "./contenido/proyectos.mjs";

let pasan = 0;
const check = (nombre, prueba) => {
  prueba();
  pasan++;
  console.log(`ok  ${nombre}`);
};
/** Un texto inventado, de scripts/contenido/pruebas: con uno de verdad, cambiarlo en la web rompería la prueba. */
const prueba = (f) => readFileSync(new URL(`contenido/pruebas/${f}.md`, import.meta.url), "utf8");
const BASE = prueba("proyecto");
const lee = (texto, id = "modelo") => {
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
  // una captura recién arrastrada no es un fallo: el robot la prepara en un par de minutos. Ni un proyecto que se ha quitado
  assert.deepEqual([...avisos.fallos, ...avisos.dudas.filter((x) => !/la prepara un robot|ya no está en la web|sigue en la web: esta/.test(x.texto))], []);
});

check("se puede quitar cualquier proyecto, o todos los de PropHero: basta con su archivo, y no queda nada suyo a medias", () => {
  const { sale } = compilar({ sin: [] });
  const nombra = (x, id) => JSON.stringify(x, (k, v) => (["figure", "stop"].includes(k) && typeof v === "string" ? undefined : v)).includes(`"${id}"`);
  for (const ids of [...sale.proyectos.map((w) => [w.id]), sale.proyectos.filter((w) => w.place === "prophero").map((w) => w.id)]) {
    const r = compilar({ sin: ids });
    assert.deepEqual(r.avisos.fallos, [], ids.join(", "));
    assert.equal(r.sale.proyectos.length, sale.proyectos.length - ids.length);
    for (const id of ids) for (const [archivo, x] of Object.entries(r.sale)) assert.ok(!nombra(x, id), `${archivo} sigue nombrando ${id}`);
    // ni una página vacía: el puesto que se queda sin pruebas y la etapa que se queda sin proyectos tampoco salen
    for (const p of r.sale.puestos) assert.ok(p.proof.length, p.id);
    for (const c of r.sale.etapas) assert.ok(r.sale.proyectos.some((w) => c.path.legs.some((l) => l.id === w.leg)), c.id);
  }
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
  dice(con("https://github.com/ejemplo/modelo", "github.com/x"), /empieza por https/);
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

const SABEN = { fuera: { proyectos: [], notas: [] }, proyectos: ["weekly-report", "oleacarb"], notas: ["agent"], demos: ["edge"], fichas: { oleacarb: { figures: [{ label: { es: "TIR real del proyecto" } }], shots: [{ id: "planta" }] } } };
const con2 = (leer, texto) => {
  const avisos = new Avisos();
  return { x: leer(avisos, texto), ...avisos };
};

check("una pregunta: a dónde lleva, y un proyecto que no existe", () => {
  const texto = "# Preguntas\n\nEsto es para quien edita.\n\n## ¿Qué?\n> What?\n\n- **Dirección:** que\n- **En una línea:** Esto. | This.\n- **Se ve en:** proyecto oleacarb, nota agent, página cifras, portada trayectoria\n\nAsí.\n\n> Like so.\n";
  const r = con2((a, t) => preguntas("preguntas.md", t, a, SABEN), texto);
  assert.deepEqual(r.fallos, []);
  assert.deepEqual(r.x[0].see, [{ work: "oleacarb" }, { note: "agent" }, { page: "figures" }, { home: "experience" }]);
  dice(con2((a, t) => preguntas("preguntas.md", t, a, SABEN), texto.replace("oleacarb", "oleocarb")), /No hay ningún proyecto «oleocarb»\. ¿Querías decir «oleacarb»\?/, 10);
  dice(con2((a, t) => preguntas("preguntas.md", t, a, SABEN), texto.replace("nota agent", "agent")), /Se escribe así: proyecto weekly-report/);
});

check("una nota: su pieza, y lo que le falta", () => {
  const texto = "# Título\n> Title\n\n- **Dirección:** una | one\n- **En una frase:** Una. | One.\n- **Fecha:** diciembre de 2026\n- **Proyecto:** oleacarb\n\nEntrada.\n\n> Opening.\n\n## Parte\n> Part\n\nTexto.\n\n> Text.\n\n- **Demo:** edge\n";
  const lee1 = (t) => con2((a, x) => nota("n.md", "una", x, a, SABEN), t);
  const r = lee1(texto);
  assert.deepEqual(r.fallos, []);
  assert.deepEqual([r.x.date, r.x.parts.length, r.x.parts[0].title, r.x.parts[1].demo], ["2026-12", 2, undefined, "edge"]);
  dice(lee1(texto.replace("**Demo:** edge", "**Demo:** hedge")), /¿Querías decir «edge»\?/);
  dice(lee1(texto.replace("- **Proyecto:** oleacarb\n", "")), /Falta el dato «Proyecto»/);
  dice(lee1(texto.replace("una | one", "Una Nota | one")), /no sirve de dirección/);
});

check("un puesto: la cifra se nombra por su rótulo", () => {
  const texto = "# Puesto\n> Job\n\n- **Dirección:** a | b\n- **En la lista:** A. | B.\n- **Se anuncia como:** X\n- **Figura:** oleacarb\n- **Con qué:** Python\n- **Más proyectos:** weekly-report\n\n## Bajo el título\n\nUno.\n\n> One.\n\n## Pruebas\n\n### oleacarb\n\n- **Cifra:** TIR real del proyecto\n- **Captura:** planta\n\nDos.\n\n> Two.\n\n## Qué más lo respalda\n\n### formación\n\nTres.\n\n> Three.\n";
  const lee1 = (t) => con2((a, x) => puesto("p.md", "puesto", x, a, SABEN), t);
  const r = lee1(texto);
  assert.deepEqual(r.fallos, []);
  assert.deepEqual([r.x.proof[0].figure, r.x.proof[0].shot, r.x.back[0].at], [0, "planta", "education"]);
  dice(lee1(texto.replace("TIR real", "TIR rial")), /¿Querías decir «TIR real del proyecto»\?/);
});

check("una escena que lleva a la portada necesita su botón; una cita, permiso para su idioma", () => {
  const escena = "# Minuto\n\n## Uno\n> One\n\n- **Figura:** portada\n- **Lleva a:** portada formación\n\nTexto.\n\n> Text.\n";
  dice(con2((a, t) => minuto("minuto.md", t, a, SABEN), escena), /le falta «Botón»/);
  const cita = "# Citas\n\n## Ana Pérez\n\n- **Puesto:** Directora, Empresa | Director, Company\n- **La dijo en:** español\n\nTal cual.\n\n> As is.\n";
  const r = con2((a, t) => citas("citas.md", t, a), cita);
  assert.deepEqual([r.fallos.length, r.x[0].who, r.x[0].said], [0, "Ana Pérez", "es"]);
  dice(con2((a, t) => citas("citas.md", t, a), cita.replace("español", "francés")), /no vale en «La dijo en»/);
});

check("una etapa: cita decisiones que siguen en sus proyectos, y dice cuál ha cambiado de nombre", () => {
  const bien = prueba("etapa");
  const decide = (...nombres) => ({ leg: "renovate", choices: nombres.map((es) => ({ name: { es } })) });
  const saben = { ...SABEN, proyectos: ["cola", "resumen"], preguntas: ["camino", "ia"], fichas: { cola: decide("Lee, y no toca"), resumen: decide("Nunca escribe") } };
  const lee1 = (t, mas) => con2((a, x) => etapa("etapa.md", "empresa", x, a, { ...saben, ...mas }), t);
  assert.deepEqual(lee1(bien).fallos, []);
  dice(lee1(bien.replace("«Lee, y no toca»", "«Lee y no toca»")), /¿Querías decir «Lee, y no toca»\?/);
  dice(lee1(bien.replace("camino, ia", "camino, iaa")), /ninguna pregunta «iaa»/);
  // quitado un proyecto, lo que se repite se queda con los demás; y lo que solo se veía en él, fuera
  const r = lee1(bien, { proyectos: ["cola"], fuera: { proyectos: ["resumen"], notas: [] } });
  assert.deepEqual([r.fallos.length, r.x.habits.list.map((x) => x.seen.length), r.dudas.length], [0, [1], 2]);
  assert.equal(lee1(bien, { proyectos: [], fichas: {}, fuera: { proyectos: ["cola", "resumen"], notas: [] } }).x, null);
});
check("el perfil: un correo mal escrito, un idioma sin nivel y un apartado que falta", () => {
  const bien = prueba("perfil");
  const lee1 = (t) => con2((a, x) => perfil("perfil.md", x, a), t);
  assert.deepEqual(lee1(bien).fallos, []);
  dice(lee1(bien.replace(/(\*\*Correo:\*\*) \S+/, "$1 ana.ejemplo.es")), /no parece un correo/);
  dice(lee1(bien.replace(/- \*\*Nivel:\*\*.*\n/, "")), /Falta el dato «Nivel»/);
  dice(lee1(bien.replace("## Disponibilidad\n", "## Disponible\n")), /¿Querías decir «Disponibilidad»\?/);
});

check("un trabajo: el que sigue no lleva fin, y uno nuevo avisa de lo que falta en el código", () => {
  const bien = prueba("trabajos");
  const saben = { trabajos: ["uno", "dos"], demos: ["margin", "reach"] };
  const lee1 = (t) => con2((a, x) => trabajos("trabajos.md", x, a, saben), t);
  const r = lee1(bien);
  assert.deepEqual(r.fallos, []);
  assert.equal(r.x[0].end, null);
  const fin = lee1(bien.replace("- **Empezó:** 3 de noviembre de 2026", "- **Empezó:** 3 de noviembre de 2026\n- **Terminó:** febrero de 2027"));
  assert.deepEqual([fin.fallos.length, fin.x[0].start, fin.x[0].end], [0, "2026-11-03", "2027-02"]);
  dice(lee1(bien.replace("**Demo:** margin", "**Demo:** margen")), /¿Querías decir «margin»\?/);
  dice(lee1(bien.replace("**Nombre interno:** dos", "**Nombre interno:** otra-empresa")), /necesita su logo y su color/);
});

check("los estudios: las menciones y las asignaturas, las mismas en los dos idiomas", () => {
  const bien = prueba("estudios");
  const lee1 = (t) => con2((a, x) => estudios("estudios.md", x, a, { centros: ["upm", "retamar"], cursos: ["cs50"] }), t);
  assert.deepEqual(lee1(bien).fallos, []);
  dice(lee1(bien.replace("Programación, Estadística |", "Programación, Estadística, Termodinámica |")), /En «Asignaturas» hay 3 en español y 2 en inglés/);
});

check("la portada: están todas sus frases y los tres pasos", () => {
  const bien = prueba("portada");
  const lee1 = (t) => con2((a, x) => portada("portada.md", x, a), t);
  assert.deepEqual(lee1(bien).fallos, []);
  dice(lee1(bien.replace("### Intercambio\n", "### Intercanvio\n")), /¿Querías decir «Intercambio»\?/);
  dice(lee1(bien.replace(/### Mido[\s\S]*?(?=\n## )/, "")), /son tres pasos.*hay 2/);
});

check("una captura recién arrastrada, escrita como la escribe GitHub: avisa, y mientras no sale", () => {
  const img = /!\[\]\(\S+nucleo\.webp\)/;
  assert.ok(img.test(BASE));
  const r = lee(BASE.replace(img, '<img width="1280" height="800" alt="image" src="https://github.com/user-attachments/assets/0f1e2d3c-22" />'));
  assert.deepEqual(r.fallos, []);
  assert.match(r.dudas[0].texto, /la prepara un robot/);
  assert.equal(r.w.shots.length, lee(BASE).w.shots.length - 1);
  dice(lee(BASE.replace(img, "")), /le falta la imagen: arrástrala/);
  dice(lee(BASE.replace(/(!\[\]\(\S+nucleo\.webp\))\n\n/, "$1 ")), /La imagen va en una línea para ella sola/);
});

check("lo hecho en una empresa va sin capturas", () => {
  dice(lee(BASE.replace("- **Hecho en:** por mi cuenta", "- **Hecho en:** PropHero")), /va sin capturas/);
});

await (async () => {
  const raiz = mkdtempSync(path.join(tmpdir(), "capturas-"));
  const fichas = path.join(raiz, "contenido/proyectos");
  mkdirSync(fichas, { recursive: true });
  const foto = (width, height) => sharp({ create: { width, height, channels: 3, background: "#8accec" } }).png().toBuffer();
  const ficha = (hecho, imagenes) => `# Mío\n\n- **Hecho en:** ${hecho}\n\n## Capturas\n\n${imagenes.map(([t, i]) => `### ${t}\n> In English\n\n${i}\n\nQué se ve.\n\n> What it shows.`).join("\n\n")}\n`;
  writeFileSync(path.join(fichas, "Captura de pantalla.png"), await foto(900, 1950));
  writeFileSync(
    path.join(fichas, "mio.md"),
    ficha("por mi cuenta", [
      ["La lista, de lejos", '<img width="2880" alt="image" src="https://github.com/user-attachments/assets/aa-11" />'],
      ["La lista, de lejos", "![](<Captura de pantalla.png>)"],
      ["De otra web", "![](https://example.com/foto.png)"],
      ["Ya estaba", "![](../../public/v2/capturas/mio/portada.webp)"],
    ]),
  );
  const deEmpresa = ficha("PropHero", [["Una", "![](https://github.com/user-attachments/assets/bb-22)"]]);
  writeFileSync(path.join(fichas, "suyo.md"), deEmpresa);
  const pedidas = [];
  const { hechos, avisos } = await prepara(raiz, { bajar: async (u) => (pedidas.push(u), foto(2880, 1800)) });
  const texto = readFileSync(path.join(fichas, "mio.md"), "utf8");
  const mide = async (f) => { const { width, height } = await sharp(path.join(raiz, "public/v2/capturas/mio", f)).metadata(); return [width, height]; };
  const medidas = await Promise.all(["la-lista-de-lejos.webp", "la-lista-de-lejos-800.webp", "la-lista-de-lejos-2.webp"].map(mide));
  check("el robot prepara las capturas arrastradas y las subidas, y cambia sus enlaces", () => {
    assert.deepEqual(hechos, ["mio"]);
    assert.deepEqual(pedidas, ["https://github.com/user-attachments/assets/aa-11"]);
    assert.deepEqual(medidas, [[1600, 1000], [800, 500], [1600, 1000]]);
    assert.deepEqual([...texto.matchAll(/^!\[\]\((.*)\)$/gm)].map((m) => m[1]), ["../../public/v2/capturas/mio/la-lista-de-lejos.webp", "../../public/v2/capturas/mio/la-lista-de-lejos-2.webp", "https://example.com/foto.png", "../../public/v2/capturas/mio/portada.webp"]);
    assert.ok(!existsSync(path.join(fichas, "Captura de pantalla.png")), "deja la original suelta en contenido/");
    assert.deepEqual(avisos.map((x) => x.nivel), ["warning", "notice", "error"]);
    assert.match(avisos[2].texto, /«De otra web» no se ha podido preparar: solo cojo/);
    // de lo de una empresa no baja ni guarda nada
    assert.equal(readFileSync(path.join(fichas, "suyo.md"), "utf8"), deEmpresa);
  });
  rmSync(raiz, { recursive: true, force: true });
})();

console.log(`\n${pasan} pruebas, todas bien.`);
