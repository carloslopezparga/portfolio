import "server-only";
import { cacheLife } from "next/cache";

/**
 * El día del último cambio de un repositorio público, según GitHub. Se mira una vez al día y desde el servidor, así que la
 * fecha se pone al día sola. Si GitHub no contesta, no se dice nada y se vuelve a probar al cabo de una hora.
 */
export async function lastChange(url: string): Promise<string | null> {
  "use cache";
  const repo = url.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)/)?.[1];
  try {
    const r = repo ? await fetch(`https://github.com/${repo}/commits.atom`, { signal: AbortSignal.timeout(4000) }) : null;
    const at = r?.ok ? (await r.text()).match(/<entry>[\s\S]*?<updated>(\d{4}-\d\d-\d\dT[\d:]+Z)/)?.[1] : null;
    if (at) {
      cacheLife("days");
      return at;
    }
  } catch {}
  cacheLife("hours");
  return null;
}
