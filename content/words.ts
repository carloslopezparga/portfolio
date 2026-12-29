const WORDS = {
  es: ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"],
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"],
};
/** Un número en letra, hasta doce. */
export const inWords = (n: number, lang: "en" | "es") => WORDS[lang][n] ?? String(n);
