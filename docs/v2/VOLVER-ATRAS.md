# Volver a la versión anterior

El portfolio de siempre (v1, las partículas) **no se ha borrado ni movido**. Hay tres formas de volver a él, de menos a más drástica.

## 1. La portada sigue siendo la v1

Mientras `SITE_VERSION` valga `"v1"` en [`lib/site.ts`](../../lib/site.ts), `/` y `/es` enseñan la v1. La v2 solo se ve en `/v2` y `/es/v2`. No hay nada que deshacer.

## 2. Si la v2 ya es la portada: un paso

En `lib/site.ts`, cambia esta palabra y despliega:

```ts
export const SITE_VERSION: "v1" | "v2" = "v1";
```

La v1 vuelve a `/` y `/es`, y la v2 pasa a `/v2` y `/es/v2`. No se pierde nada de ninguna. Los enlaces a la ruta propia de la portada (`/v1` o `/v2`) redirigen solos a la portada, así que lo que se haya compartido sigue funcionando.

Sin tocar código, todavía más rápido: Vercel → Deployments → el despliegue anterior → **Instant Rollback**.

## 3. Volver al repositorio tal como estaba el 27-12-2026

La rama [`respaldo/portfolio-v1`](https://github.com/carloslopezparga/portfolio/tree/respaldo/portfolio-v1) es una copia exacta de `main` antes de fusionar #30, #31 y la v2 (commit `8a42e6b`). **No la borres ni trabajes sobre ella.**

Para dejar `main` con ese contenido, en una PR y sin reescribir el historial:

```bash
git fetch origin
git switch -c volver-a-v1 origin/main
git restore --source=origin/respaldo/portfolio-v1 --staged --worktree .
git commit -m "Vuelve al portfolio v1 (respaldo del 27-12-2026)"
git push -u origin volver-a-v1
```

### Volver a un punto intermedio

Antes de cada ronda se guarda `main` en una rama. Se vuelve igual que arriba, cambiando el nombre de la rama. Vercel no despliega estas ramas (`vercel.json`): son copias, y gastaban el tope de despliegues al día.

| Rama | Cómo estaba |
| --- | --- |
| `respaldo/portfolio-v1` | el portfolio de siempre, sin la v2 |
| `respaldo/portfolio-2026-12-27-tarde` | la v2 recién llegada, antes de la primera ronda de mejoras |
| `respaldo/portfolio-2026-12-27-noche` | antes de la ronda de la noche del 27 |
| `respaldo/portfolio-2026-12-28-madrugada` | antes de la ronda del arranque del 3D (#39) |
| `respaldo/portfolio-2026-12-28-noche` | con tres proyectos en la portada, antes de la galería y las páginas de proyecto (#40) |
| `respaldo/portfolio-2026-12-28-proyectos` | con las 19 páginas de proyecto, antes de las piezas interactivas (#41) |
| `respaldo/portfolio-2026-12-28-piezas` | con las piezas, antes de las capturas y del agente por proyecto (#42) |
| `respaldo/portfolio-2026-12-28-capturas` | con las capturas, antes de las páginas por puesto, las notas, el CV en una página, las cifras y «¿Encajo en tu oferta?» (#43) |
| `respaldo/portfolio-2026-12-28-encaje` | con todo eso, antes del dossier en PDF, de la página con todas las demos y de la tarjeta (#44) |
| `respaldo/portfolio-2026-12-28-dossier` | con el dossier, las demos y la tarjeta, antes del repaso de las transiciones y del móvil (#45) |
| `respaldo/portfolio-2026-12-28-repaso` | con ese repaso, antes de «En un minuto» y de los dos robots de GitHub, el que hace las imágenes y el que lo comprueba todo (#46) |
| `respaldo/portfolio-2026-12-28-minuto` | con todo eso, antes de las preguntas de entrevista (#47) |
| `respaldo/portfolio-2026-12-28-preguntas` | con las preguntas, antes de la página de los problemas (#48) |
| `respaldo/portfolio-2026-12-28-problemas` | con la galería entera en la portada, antes de repartirla en perfil, trayectoria, formación, método y una ventana de proyectos (#49) |
| `respaldo/portfolio-2026-12-28-estructura` | con la portada nueva, antes de los tres proyectos de PropHero que faltaban (#50) |
| `respaldo/portfolio-2026-12-28-prophero` | con los veintitrés proyectos, antes de rehacer «En un minuto» con un poco de todo (#51) |
| `respaldo/portfolio-2026-12-28-minuto-nuevo` | con «En un minuto» nuevo, antes de los cambios del lector de ofertas (#52) |
| `respaldo/portfolio-2026-12-28-ofertas` | con el lector de ofertas nuevo, antes del repaso de accesibilidad y móvil (#53) |
| `respaldo/portfolio-2026-12-28-dedo` | con lo que se toca más grande, antes de la prueba de los dos idiomas y del repaso de demos y textos (#54) |
| `respaldo/portfolio-2026-12-28-idiomas` | con todo eso, antes del repaso en los motores de Safari y Firefox (#55) |
| `respaldo/portfolio-2026-12-28-safari` | con ese repaso, antes de las páginas de PropHero y de la ETSII (#56) |
| `respaldo/portfolio-2026-12-28-etapas` | con esas dos páginas, antes de pasar los textos de los proyectos a Markdown (#57) |
| `respaldo/portfolio-2026-12-28-markdown` | con los proyectos en Markdown, antes de las preguntas, las notas, los puestos y «En un minuto» (#58) |
| `respaldo/portfolio-2026-12-28-textos` | con eso también, antes del perfil, los trabajos, los estudios y las páginas de PropHero y de la ETSII (#59) |
| `respaldo/portfolio-2026-12-28-perfil` | con todos los textos en Markdown, antes de la demo de eventos y del remate de móvil (#60) |
| `respaldo/portfolio-2026-12-28-remate` | con la demo de eventos y las direcciones recortadas, antes de que el dossier y la tarjeta se vean en Safari 26 (#62) |
| `respaldo/portfolio-2026-12-28-safari26` | con ese arreglo y la comprobación en el Safari de verdad, antes de que las capturas se puedan arrastrar (#61) |
| `respaldo/portfolio-2026-12-28-arrastrar` | con las capturas que se arrastran, antes de la demo de Induforum (#63) |
| `respaldo/portfolio-2026-12-28-induforum` | con esa demo y las fechas arregladas en Safari, antes de la guía de lo que se comprueba (#64) |
| `respaldo/portfolio-2026-12-28-comprobar` | con esa guía y el lanzamiento ensayado, antes de poner en la tarjeta el contacto a un tamaño que se pueda tocar (#65) |
| `respaldo/portfolio-2026-12-28-tarjeta` | con eso en la tarjeta, antes de que el pie de cada página lleve a «Contacto» (#66) |
| `respaldo/portfolio-2026-12-28-pie` | con eso en el pie, antes de escribir el acento en un solo sitio y de poner las láminas de muestra al día (#67) |
| `respaldo/portfolio-2026-12-28-acento` | con eso, antes de que una dirección que no existe conteste en su idioma y con salida (#68) |
| `respaldo/portfolio-2026-12-28-perdido` | con eso, antes de que la web aguante que una demo no se descargue o que el navegador la traduzca (#69) |
| `respaldo/portfolio-2026-12-28-traducida` | con eso, antes de que los meses de PropHero se cuenten solos, de que copiar funcione también dentro de otras aplicaciones y de que la página de una dirección que no existe salga entera del servidor (#70) |
| `respaldo/portfolio-2026-12-28-nombres` | con eso, y con los mandos de las demos diciendo su nombre a un lector de pantalla, antes de que un proyecto se pueda quitar borrando su archivo (#71) |
| `respaldo/portfolio-2026-12-28-completa` | con eso, y con cada página bien repartida al imprimirla, antes de poner al día las cifras de dos fichas (#72) |
| `respaldo/portfolio-2026-12-28-al-dia` | con eso, antes de explicar en la guía qué hacer cuando Vercel no publica (#73) |
| `respaldo/portfolio-2026-12-28-guia` | la v2 de las bolas de acero, entera: antes del scroll normal, los hilos finos y los dos colores por etapa (#74) |
| `respaldo/portfolio-2026-12-29-hilos` | con eso, antes de que las imágenes de recambio salgan con el texto en un equipo sin gráfica o con menos movimiento (#75) |
| `respaldo/portfolio-2026-12-29-recambio` | con eso, antes de que «Parar las animaciones» deje las imágenes a la vista (#76) |

## Qué toca la v2 de lo que ya había

| Archivo | Cambio |
| --- | --- |
| `lib/site.ts` | `SITE_VERSION` y `versionPath` |
| `lib/agent/`, `app/api/chat/` y `lib/ui-bus.ts` | el agente sabe en qué versión está quien pregunta; a la v1 le dice lo mismo que antes |
| `next.config.ts` | las rutas de cada versión, la redirección de la ruta propia de la portada y el `noindex` de la que no lo es |
| `content/profile.ts` | MotionForge tiene siete formatos, no seis (se añade «Paso a paso») |
| `public/media/projects/motionforge/formats/` | el clip de ese formato |

Todo lo demás es nuevo y vive aparte: `app/v2/`, `components/v2/`, `contenido/`, `content/v2.ts`, `content/projects/`, `content/roles.ts`, `content/notes.ts`, `content/fit.ts`, `content/pieces.ts`, `lib/works.ts`, `lib/fit.ts`, `lib/evidence.ts`, `lib/qr.ts`, `lib/search.ts`, `public/v2/`, `scripts/v2/` y `docs/v2/`.

## Y la propuesta anterior de v2

«Turno de noche», la maqueta industrial que Carlos descartó, no llegó a `main`. Está entera, con sus muestras, en la rama [`claude/v2-turno-de-noche`](https://github.com/carloslopezparga/portfolio/tree/claude/v2-turno-de-noche).
