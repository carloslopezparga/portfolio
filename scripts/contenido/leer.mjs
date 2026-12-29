// Lee los textos de contenido/. Es Markdown corriente con cuatro costumbres:
//   - Debajo de cada texto en español va su inglés, en una cita (> …). También debajo de un título.
//   - Los datos van en una lista, «- Clave: valor». Si cambian con el idioma, «español | inglés».
//   - Los títulos dicen qué es cada cosa: «## Antes», «## Cómo funciona».
//   - Lo que va entre <!-- y --> no sale en ningún sitio.
// Perdona lo que se puede perdonar (mayúsculas, tildes, negritas, comillas rectas, espacios) y, cuando no, dice qué línea mirar.

/** Para comparar nombres: sin tildes, sin mayúsculas y sin adornos. */
export const llano = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[*_`«»"“”.:¿?¡!]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Cuántas letras hay que cambiar para ir de una palabra a otra. */
function lejos(a, b) {
  let fila = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const nueva = [i];
    for (let j = 1; j <= b.length; j++) nueva[j] = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    fila = nueva;
  }
  return fila[b.length];
}
/** La opción que más se parece a lo escrito, si alguna se parece. */
export function parecida(dicho, opciones) {
  const x = llano(dicho);
  /** Empiezan igual: «disponible» y «disponibilidad» */
  const raiz = (o) => {
    let n = 0;
    while (n < o.length && o[n] === x[n]) n++;
    return n > 3 && n >= 0.6 * Math.min(x.length, o.length);
  };
  const [d, o] = opciones.map((o) => [Math.min(lejos(x, llano(o)), raiz(llano(o)) ? 2 + Math.abs(o.length - x.length) / 100 : 99), o]).sort((a, b) => a[0] - b[0])[0] ?? [99];
  return d < 3 || d <= Math.round(x.length / 3) ? o : null;
}

/** Las comillas de cada idioma, el signo menos y el espacio que no deja partir una cifra de su unidad. */
export function pulir(s, idioma) {
  let t = s.replace(/&nbsp;/g, "\u00a0").replace(/[ \t]+/g, " ").trim();
  let abre = true;
  t = t.replace(/"/g, () => ((abre = !abre) ? (idioma === "es" ? "»" : "”") : idioma === "es" ? "«" : "“"));
  return t.replace(/(\d) (?=(?:%|M€|€|M(?![\p{L}])|°C|×))/gu, "$1\u00a0").replace(/× (?=\d)/g, "×\u00a0");
}

/** Los avisos de un archivo, con su línea. */
export class Avisos {
  constructor() {
    this.fallos = [];
    this.dudas = [];
  }
  falla(archivo, linea, texto) {
    this.fallos.push({ archivo, linea, texto });
  }
  duda(archivo, linea, texto) {
    this.dudas.push({ archivo, linea, texto });
  }
}

/** Una imagen en su línea: ![](dirección), ![](<dirección con espacios>) o <img src="dirección">, que es lo que escribe GitHub al arrastrarla. */
const IMAGEN = /^(?:!\[[^\]]*\]\(\s*(?:<([^>]+)>|([^)\s]+))[^)]*\)|<img\s[^>]*?src="([^"]+)"[^>]*>)$/i;

/** Un trozo de texto: «es» es un párrafo, «en» una cita, «li» un punto de una lista e «img» una imagen. */
function trozos(lineas) {
  const out = [];
  let ultimo = null;
  const suelta = () => (ultimo = null);
  for (const { t, n } of lineas) {
    const x = t.trim();
    if (!x || x === ">") {
      suelta();
      continue;
    }
    const cita = /^>\s?(.*)$/.exec(x);
    const punto = /^(?:[-*•]|\d+[.)])\s+(.*)$/.exec(x);
    const imagen = IMAGEN.exec(x);
    if (imagen) {
      out.push({ tipo: "img", texto: imagen[1] ?? imagen[2] ?? imagen[3], linea: n });
      suelta();
    } else if (cita) {
      if (ultimo?.tipo === "en") ultimo.texto += ` ${cita[1]}`;
      else out.push((ultimo = { tipo: "en", texto: cita[1], linea: n }));
    } else if (punto) out.push((ultimo = { tipo: "li", texto: punto[1], linea: n }));
    else if (ultimo && ultimo.tipo !== "en") ultimo.texto += ` ${x}`;
    else out.push((ultimo = { tipo: "es", texto: x, linea: n }));
  }
  return out;
}

/**
 * El documento: su título y sus apartados, uno dentro de otro según el número de almohadillas.
 * Cada uno: { nombre, en, linea, trozos, partes }.
 */
export function leer(texto) {
  // los comentarios se quitan sin mover las líneas
  const lineas = texto
    .replace(/\r\n?/g, "\n")
    .replace(/^\ufeff/, "")
    .replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ""))
    .split("\n")
    .map((t, i) => ({ t, n: i + 1 }));
  const raiz = { nivel: 1, nombre: "", en: null, linea: 1, cuerpo: [], partes: [] };
  const pila = [raiz];
  for (const l of lineas) {
    const h = /^(#{1,4})\s+(.*?)\s*#*$/.exec(l.t.trim());
    if (!h) {
      pila.at(-1).cuerpo.push(l);
      continue;
    }
    const nivel = h[1].length;
    if (nivel === 1) {
      Object.assign(raiz, { nombre: h[2], linea: l.n });
      continue;
    }
    while (pila.at(-1).nivel >= nivel) pila.pop();
    const nuevo = { nivel, nombre: h[2], en: null, linea: l.n, cuerpo: [], partes: [] };
    pila.at(-1).partes.push(nuevo);
    pila.push(nuevo);
  }
  (function cerrar(x) {
    let t = trozos(x.cuerpo);
    // la cita que sigue a un título es su inglés
    if (t[0]?.tipo === "en") x.en = t.shift().texto;
    x.trozos = t;
    delete x.cuerpo;
    x.partes.forEach(cerrar);
  })(raiz);
  return raiz;
}

/** Lo que se le puede pedir a un documento, apuntando en `avisos` lo que falte o sobre. */
export class Lector {
  constructor(archivo, texto, avisos) {
    this.archivo = archivo;
    this.avisos = avisos;
    this.doc = leer(texto);
  }
  falla(linea, texto) {
    this.avisos.falla(this.archivo, linea, texto);
  }
  duda(linea, texto) {
    this.avisos.duda(this.archivo, linea, texto);
  }

  /** Un título en los dos idiomas. Sin cita debajo, vale para los dos si `igual`. */
  titulo(x, igual = false) {
    if (!x.en && !igual) this.falla(x.linea, `Falta el inglés de «${x.nombre}»: va justo debajo, en una línea que empiece por >`);
    return { es: pulir(x.nombre, "es"), en: pulir(x.en ?? x.nombre, "en") };
  }

  /** Los párrafos, por parejas: español y, debajo, inglés. */
  parejas(x, trozos = x.trozos) {
    const [es, en] = ["es", "en"].map((k) => trozos.filter((t) => t.tipo === k));
    for (const t of [...es, ...en]) if (/<img\s|!\[[^\]]*\]\(/i.test(t.texto)) this.falla(t.linea, "La imagen va en una línea para ella sola, con una en blanco antes y otra después.");
    if (es.length !== en.length) {
      const [mas, menos] = es.length > en.length ? ["español", "inglés"] : ["inglés", "español"];
      this.falla((es.length > en.length ? es : en).at(-1)?.linea ?? x.linea, `En «${x.nombre}» hay ${Math.max(es.length, en.length)} párrafos en ${mas} y ${Math.min(es.length, en.length)} en ${menos}. Debajo de cada párrafo en español va el suyo en inglés, empezando por >`);
    }
    return es.slice(0, en.length).map((t, i) => ({ es: pulir(t.texto, "es"), en: pulir(en[i].texto, "en") }));
  }

  /** Un solo párrafo. */
  uno(x) {
    const p = this.parejas(x);
    if (!p.length) this.falla(x.linea, `«${x.nombre}» está vacío. Si no hay nada que decir, quita también el título.`);
    if (p.length > 1) this.falla(x.linea, `«${x.nombre}» lleva un solo párrafo, y tiene ${p.length}.`);
    return p[0] ?? { es: "", en: "" };
  }

  /** «español | inglés», o lo mismo para los dos. */
  doble(valor) {
    const [es, en] = valor.split(/\s+\|\s+/);
    return { es: pulir(es, "es"), en: pulir(en ?? es, "en") };
  }

  /** Los puntos «Clave: valor» con los que empieza un apartado. Los quita de `trozos`. */
  lista(x) {
    const out = [];
    while (x.trozos[0]?.tipo === "li") {
      const { texto, linea } = x.trozos.shift();
      const m = /^\**([^:|]+?)\**:\**(?:\s+(.*))?$/.exec(texto);
      if (m) out.push({ clave: m[1].trim(), valor: (m[2] ?? "").trim(), linea });
      else this.falla(linea, `No entiendo «${texto.slice(0, 60)}». Los datos van así: - Estado: en producción`);
    }
    return out;
  }

  /** Los datos de la lista de arriba. `claves`: { nombre: interno }. Avisa de los que no conoce y de los repetidos. */
  datos(x, claves) {
    const out = {};
    for (const d of this.lista(x)) {
      const nombre = Object.keys(claves).find((k) => llano(k) === llano(d.clave));
      if (!nombre) this.falla(d.linea, `No conozco el dato «${d.clave}». ${this.opciones(d.clave, Object.keys(claves))}`);
      else if (out[claves[nombre]]) this.falla(d.linea, `«${nombre}» está dos veces.`);
      else if (d.valor) out[claves[nombre]] = d;
    }
    return out;
  }

  /** Los apartados, por su título. */
  apartados(x, nombres) {
    const out = {};
    for (const p of x.partes) {
      const nombre = Object.keys(nombres).find((k) => llano(k) === llano(p.nombre));
      if (!nombre) this.falla(p.linea, `No conozco el apartado «${p.nombre}». ${this.opciones(p.nombre, Object.keys(nombres))}`);
      else if (out[nombres[nombre]]) this.falla(p.linea, `El apartado «${nombre}» está dos veces.`);
      else out[nombres[nombre]] = p;
    }
    return out;
  }

  /** Si lo que se nombra ya no está en la web (`fuera`), de aquí se quita, y se avisa: el texto de al lado puede seguir hablando de ello. */
  quitado(id, linea, fuera) {
    if (!fuera.includes(id)) return false;
    this.duda(linea, `«${id}» ya no está en la web y de aquí se quita solo. Mira si el texto de al lado todavía lo nombra.`);
    return true;
  }

  opciones(dicho, lista) {
    const p = parecida(dicho, lista);
    return p ? `¿Querías decir «${p}»?` : `Los que hay: ${lista.map((x) => `«${x}»`).join(", ")}.`;
  }

  /** Una de varias opciones, escrita como se lee en la web. `opciones`: { interno: { es, en } } o { interno: "nombre" }. */
  una(d, opciones) {
    const nombre = (k) => (typeof opciones[k] === "string" ? opciones[k] : opciones[k].es);
    const id = Object.keys(opciones).find((k) => llano(nombre(k)) === llano(d.valor) || k === d.valor.trim());
    if (!id) this.falla(d.linea, `«${d.valor}» no vale en «${d.clave}». ${this.opciones(d.valor, Object.keys(opciones).map(nombre))}`);
    return id;
  }
  varias(d, opciones) {
    return d.valor
      .split(/\s*,\s*/)
      .filter(Boolean)
      .map((valor) => this.una({ ...d, valor }, opciones))
      .filter(Boolean);
  }

  /** «noviembre de 2026» → 2026-11 */
  mes(d) {
    const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    const iso = /^(20\d\d)-(\d\d)(-\d\d)?$/.exec(d.valor);
    if (iso) return d.valor;
    const x = /^(?:(\d{1,2}) de )?([a-z]+)\.?(?: de)? (20\d\d)$/.exec(llano(d.valor));
    const m = x ? MESES.findIndex((n) => n === x[2] || (x[2].length >= 3 && n.startsWith(x[2]))) : -1;
    if (m < 0) {
      this.falla(d.linea, `No entiendo la fecha «${d.valor}». Escríbela así: noviembre de 2026.`);
      return undefined;
    }
    return `${x[3]}-${String(m + 1).padStart(2, "0")}${x[1] ? `-${x[1].padStart(2, "0")}` : ""}`;
  }

  /** «**−7,02 %** log loss | **−7.02%** log loss» → una cifra con su rótulo en los dos idiomas. */
  cifra(t) {
    const partes = t.texto.split(/\s+\|\s+/);
    const lados = ["es", "en"].map((idioma, i) => {
      const m = /^\*\*(.+?)\*\*\s*(.+)$/.exec(partes[i] ?? "");
      const c = m && /^([^\d]*)(\d[\d.,]*\d|\d)(.*)$/.exec(pulir(m[1], idioma));
      if (!c) return null;
      const [miles, coma] = idioma === "es" ? [".", ","] : [",", "."];
      const [entero, decimales = ""] = c[2].split(coma);
      return { prefix: c[1].replace(/^-/, "−"), value: Number(`${entero.replaceAll(miles, "")}.${decimales || 0}`), decimals: decimales.length, suffix: c[3], label: pulir(m[2], idioma) };
    });
    if (lados.some((x) => !x)) {
      this.falla(t.linea, `No entiendo esta cifra. Escríbela así: - **1.041** artículos leídos | **1,041** articles read`);
      return null;
    }
    const [es, en] = lados;
    if (es.value !== en.value || es.decimals !== en.decimals) this.falla(t.linea, `La cifra no es la misma en los dos idiomas: ${partes[0].match(/\*\*(.+?)\*\*/)[1]} y ${partes[1].match(/\*\*(.+?)\*\*/)[1]}.`);
    const junto = (k) => (es[k] === en[k] ? (es[k] ? { [k]: es[k] } : {}) : { [k]: { es: es[k], en: en[k] } });
    return { ...junto("prefix"), value: es.value, ...(es.decimals ? { decimals: es.decimals } : {}), ...junto("suffix"), label: { es: es.label, en: en.label } };
  }
}
