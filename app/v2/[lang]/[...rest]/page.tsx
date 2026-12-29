import { lang } from "next/root-params";
import { Suspense } from "react";
import { lost } from "@/components/v2/lost";
import { Says404 } from "@/components/v2/Says404";
import NotFound from "../not-found";

/**
 * Cualquier otra dirección bajo la v2: la página de «no existe», con la cabecera y la letra de la v2. Las que no son de nadie llegan
 * todas a /v2/<idioma>/404 (LOST, en next.config.ts), que se compone una vez. Con `notFound()` a secas saldría en blanco hasta que
 * llegase el JavaScript: por eso la página va aparte, entera en el HTML, y el 404 lo pone Says404.
 */
export function generateStaticParams() {
  return [{ rest: ["404"] }];
}

export async function generateMetadata() {
  return lost(await lang());
}

export default function Rest() {
  return (
    <>
      <NotFound />
      <Suspense>
        <Says404 />
      </Suspense>
    </>
  );
}
