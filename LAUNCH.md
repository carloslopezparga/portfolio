# Lanzamiento

La web **no está lanzada**: `LAUNCHED = false` en [`lib/site.ts`](lib/site.ts) y nada es indexable. Lanzar es cambiar esa línea a `true`, y nada más en el código. Este documento dice qué hace ese interruptor, qué falta antes de tocarlo, en qué orden y cómo deshacerlo.

## 1. El interruptor

Un solo booleano, `LAUNCHED` en `lib/site.ts`, controla cuatro cosas. Se lee al compilar, así que cada cambio necesita un despliegue nuevo.

| Qué | Dónde | Con `false` (hoy) | Con `true` |
| --- | --- | --- | --- |
| `robots.txt` | `app/robots.ts` | `User-Agent: *` · `Disallow: /` | `Allow: /` · `Disallow: /api/` · `Sitemap: <SITE_URL>/sitemap.xml` |
| `<meta name="robots">` | `robotsMeta` en `lib/site.ts`, usado en `app/[lang]/layout.tsx` | `noindex, nofollow, nocache` | `index, follow` (salvo `/paletas`, que lleva siempre `noindex`) |
| Cabecera `X-Robots-Tag` | `headers()` en `next.config.ts` | `noindex, nofollow` en todas las respuestas | solo en `/paletas` (muestras internas) |
| `/sitemap.xml` | `app/sitemap.xml/route.ts` | 404 (ver nota) | XML con `/` y `/es` y, si la portada es la v2, con todas sus páginas (94 en total), cada una con sus `hreflang` (`en`, `es`, `x-default`) |

No dependen del interruptor y ya están bien en los dos estados: `canonical` (`/` y `/es`), `hreflang`, `og:*` y `twitter:*` (título, descripción, `og:url`, `og:locale`), la tarjeta social de cada idioma (`app/[lang]/opengraph-image.tsx`, PNG de 1200 × 630 con su `alt` en el idioma de la página), el favicon (`app/icon.svg`) y el JSON-LD `Person`.

Todas las URL absolutas (canonical, `og:url`, `og:image`, el sitemap y la línea `Sitemap:` de `robots.txt`) salen de `SITE_URL`: `NEXT_PUBLIC_SITE_URL` si existe; si no, el dominio de producción que pone Vercel (`VERCEL_PROJECT_PRODUCTION_URL`); si no, `http://localhost:3000`.

### Comprobado el 15-12-2026

- **Producción hoy** (`portfolio-hazel-sigma-49.vercel.app`): `robots.txt` = `Disallow: /`; `X-Robots-Tag: noindex, nofollow` en `/`, `/robots.txt` y `/sitemap.xml`; `<meta name="robots" content="noindex, nofollow, nocache">`; canonical, `og:url` y `og:image` apuntan a `https://portfolio-hazel-sigma-49.vercel.app`.
- **Build local con `false`:** lo mismo, y `/sitemap.xml` da 404; `/en/opengraph-image/card` y `/es/opengraph-image/card` dan `200 image/png`; `/icon.svg` da `200 image/svg+xml`.
- **Build local de ensayo con `true`** (no se subió; `lib/site.ts` se restauró al momento) y `NEXT_PUBLIC_SITE_URL=https://dominio-de-prueba.example`: sin `X-Robots-Tag`; meta `index, follow`; `robots.txt` con `Allow: /`, `Disallow: /api/` y `Sitemap: https://dominio-de-prueba.example/sitemap.xml`; `/sitemap.xml` da `200 application/xml` con las dos URL; canonical y `og:*` con el dominio de prueba.

### Ensayado el 29-12-2026, con cada portada

En local, sin subirlo y con un dominio de prueba: `LAUNCHED = true` con la v1 y con la v2. Con la v2 de portada se indexan sus 94 páginas, cada una dice bien su dirección y la de su otro idioma y tiene imagen para compartir, y `/v1`, `/es/v1` y `/paletas` siguen con su `noindex`. Lo comprueba `scripts/v2/lanzada.mjs`, que es también el paso 5 de abajo.

**Nota sobre el sitemap en Vercel:** en local, `/sitemap.xml` da 404 mientras `LAUNCHED = false`. En Vercel la misma ruta se sirve como estática y responde **200** con el texto `Not found` (y `Content-Type: application/xml`). No tiene efecto: `robots.txt` bloquea todo y la respuesta lleva `X-Robots-Tag: noindex`. Al lanzar desaparece, porque la ruta pasa a devolver el XML real. No se ha cambiado.

## 2. Bloqueos antes de lanzar

Ninguno se resuelve en código ni sin Carlos.

- [ ] **Qué versión sale en la portada:** la v1 (hoy) o la v2. Es `SITE_VERSION` en `lib/site.ts`; la [PR #34](https://github.com/carloslopezparga/portfolio/pull/34), en borrador, pone la v2. El interruptor de lanzamiento vale para las dos: la que no es portada conserva siempre su `noindex` (`next.config.ts`).
- [ ] **Media del hero y fotos (solo v1; la v2 no las usa):** no existen. No hay vídeo ni foto para el hero (hoy es la nube de puntos, dibujada en código). Tampoco está el retrato `public/photos/carlos.jpg` (`public/photos/` solo tiene su README; en Contacto sale el globo de puntos en su lugar). Y las carpetas de experiencia, formación y voluntariado de `public/media/` solo tienen `.gitkeep`. Decide Carlos qué se sube, o si se lanza sin ellas: sin archivo, la web lo omite.
- [ ] **Clave del agente en producción:** hoy `POST /api/chat` en producción responde `503 {"error":"offline"}`, que es lo que devuelve la ruta cuando falta `ANTHROPIC_API_KEY`. Se comprobó con una petición sin mensajes, que no llega al modelo. Confirmar la variable en Vercel → Settings → Environment Variables, entorno **Production**, y volver a desplegar. Límites del agente (`lib/ratelimit.ts`): 12 preguntas en 10 min y 60 al día por IP, y un tope global de `AGENT_DAILY_CAP` preguntas por día UTC (300 si no se define; al llegar, responde «desconectado» con el correo). Funcionan con y sin Upstash: sin `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` (o `KV_REST_API_URL` y `KV_REST_API_TOKEN`) se cuentan **solo en memoria, por instancia**: cada instancia de Vercel lleva su propia cuenta y empieza de cero al arrancar, así que el tope real puede ser varias veces 300. Es un respaldo; para un límite exacto, Upstash.
- [ ] **Analytics y Speed Insights:** el código ya los carga (sin claves). Hay que activarlos en Vercel → proyecto → pestañas Analytics y Speed Insights → Enable; hasta entonces no miden nada.
- [ ] **Textos en primera persona (v2):** las notas (`contenido/notas`), las páginas por puesto (`contenido/puestos`), las preguntas de entrevista (`contenido/preguntas.md`), los problemas (`pain`, en cada ficha) y «En un minuto» (`contenido/minuto.md`) van con el nombre de Carlos. Que los haya leído antes.
- [ ] **Diez minutos con un iPhone en la mano (v2):** lo que ninguna máquina comprueba, en [`docs/v2/COMPROBAR.md`](docs/v2/COMPROBAR.md).
- [ ] **Papel (v2):** el código de las tarjetas y los enlaces del dossier llevan la dirección que tenga la web al imprimirlos. Mejor después del dominio.
- [ ] **Dominio definitivo:** sin confirmar. Hasta entonces, canonical, `og:url` y el sitemap usan el dominio de producción de Vercel.

## 3. Pasos, en este orden

1. **Dominio** (cuando esté decidido): añadirlo en Vercel → Settings → Domains y marcarlo como principal. Poner `NEXT_PUBLIC_SITE_URL=https://<dominio>` (sin barra final) en Environment Variables, entorno Production.
2. **Agente:** confirmar `ANTHROPIC_API_KEY` y las variables de Upstash/KV en Production. Como las `NEXT_PUBLIC_*` se fijan al compilar, hay que **volver a desplegar** (Deployments → último de `main` → Redeploy) para que el paso 1 tenga efecto.
3. **Comprobar antes de lanzar**, sobre ese despliegue: canonical y `og:url` con el dominio bueno, y el agente contestando.
   ```bash
   curl -s https://<dominio>/ | grep -oE '<link rel="canonical"[^>]*>|<meta property="og:url"[^>]*>'
   ```
4. **Lanzar:** en una rama, cambiar en `lib/site.ts`
   ```ts
   export const LAUNCHED = false;
   ```
   por
   ```ts
   export const LAUNCHED = true;
   ```
   Abrir PR, esperar los checks (incluido Vercel) y fusionar en `main`. Vercel despliega producción solo.
5. **Verificar en producción.** De una vez, y sin prisa para que Vercel no corte (unos diez minutos con la v2, uno con la v1):
   ```bash
   node scripts/v2/lanzada.mjs https://<dominio>
   ```
   O a mano:
   ```bash
   curl -sI https://<dominio>/ | grep -i x-robots-tag
   ```
   No debe salir nada.
   ```bash
   curl -s https://<dominio>/robots.txt
   ```
   Debe decir `Allow: /`, `Disallow: /api/` y `Sitemap: https://<dominio>/sitemap.xml`.
   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" https://<dominio>/sitemap.xml
   ```
   Debe dar `200`.
   ```bash
   curl -s https://<dominio>/ | grep -oE '<meta name="robots"[^>]*>'
   ```
   Debe decir `index, follow`.
6. **LinkedIn:** mientras la web está cerrada, `robots.txt` no le deja leerla, y un enlace compartido allí sale sin imagen. Después de lanzar, pasar la dirección de cada idioma por su [Post Inspector](https://www.linkedin.com/post-inspector/), que la lee otra vez y enseña cómo queda.
7. **Después, opcional y decisión de Carlos:** dar de alta el dominio en Google Search Console y enviar `https://<dominio>/sitemap.xml`.

## 4. Cómo revertir

- **Rápido:** Vercel → Deployments → el despliegue anterior al lanzamiento → **Instant Rollback**. Vuelve en segundos al estado con `noindex`.
- **En el código:** revertir el commit que puso `LAUNCHED = true` (o volver a poner `false`), en PR a `main`, y desplegar. Así el siguiente despliegue no relanza la web por accidente.
- **Si Google ya indexó algo:** con `noindex` de vuelta, `robots.txt` vuelve a decir `Disallow: /`, y eso impide que Google vuelva a pasar y vea el `noindex`. Para sacar páginas del índice deprisa, usar Search Console → Retirada de URLs.
