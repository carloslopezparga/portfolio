import { notFound } from "next/navigation";

/** Cualquier otra dirección bajo la v2: la página de «no existe», con la cabecera y la letra de la v2. */
export function generateStaticParams() {
  return [{ rest: ["404"] }];
}
export default function Rest() {
  notFound();
}
