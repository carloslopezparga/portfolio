# v2 · «Turno de noche»

El portfolio contado como una maqueta: una planta de noche en la que entra papel por un lado y salen sistemas por el otro. El nombre es el rótulo del tejado. Al bajar, la cámara recorre la línea, cada parada enseña un trabajo o un proyecto, y al llegar a Contacto amanece.

- **Verla:** `/v2` (inglés) y `/es/v2` (español). `?foto` fuerza las fotos y `?3d` la maqueta en directo.
- **Ponerla o quitarla de portada:** una palabra en `lib/site.ts`. Está en [VOLVER-ATRAS.md](VOLVER-ATRAS.md).
- **Muestras** (vídeos, GIF, antes y después): [`muestras/`](muestras/).

![Portada](muestras/portada.webp)

## Lo que enseña la maqueta es dato, no adorno

| Parada | Qué se cuenta |
| --- | --- |
| Lalala | 2.000 figuras: la media de asistentes de un evento |
| Induforum | 50 stands: las 50+ empresas de cada año |
| Classy | dos columnas, 100 y 20: el ciclo de pagos antes y después (−80 %) |
| PropHero | tres pantallas: una herramienta en producción (cian) y dos en revisión (ámbar) |
| Voluntariado | una figura por voluntario. **Lee la cifra de `content/profile.ts`:** si cambia allí, cambia aquí |
| Formación | una máquina de Galton y una recta de regresión: las dos asignaturas con Matrícula de Honor |
| Cómo trabajo | la tarea que elige la visita sale convertida en lo que pasó de verdad con ella |

La de Quant es ilustrativa y lo dice.

## Cómo está hecha

- **Todo es código.** No hay ningún modelo descargado: geometría, ladrillo, ventanas, asfalto mojado y cielo salen de `components/v2/world/`. Es three.js, que ya estaba; no hay dependencias nuevas.
- **Una malla por parada.** `kit.ts` junta cientos de piezas en una sola y `uber.ts` les da color, metal, luz y textura por vértice. Entre 40 y 70 llamadas de dibujo por fotograma, con reflejo y sombras incluidos.
- **Encuadre por huecos.** `shots.ts` dice qué objeto se enseña y qué parte de la pantalla deja libre el texto; la distancia sale sola para cada tamaño, también en vertical.
- **`look.ts`** cambia la hora y el color del rótulo de la portada.

## Carga y respaldo

1. En el HTML va una foto de la portada: es lo primero que se ve y no espera a JavaScript.
2. Con la página ya cargada y el navegador libre, se descarga el motor y la maqueta sustituye a la foto.
3. Las demás paradas se construyen de una en una, empezando por las cercanas.
4. Se quedan las fotos, una por parada, si no hay WebGL2, si el equipo pide menos movimiento o ahorro de datos, si dibuja por software o si ni bajando la resolución llega a unos 30 fps.
5. Sin gestos durante 12 segundos, la maqueta baja a la mitad de fotogramas. Con la pestaña oculta, se para.

## Rehacer las imágenes

Si cambias una escena, su foto de respaldo hay que volver a sacarla:

```bash
npm i --no-save esbuild playwright
node scripts/v2/render.mjs fotos lalala      # una parada, o todas sin argumento
node scripts/v2/render.mjs og                # la tarjeta social
```

El resto de órdenes (bucles, recorrido completo, probar otro ambiente) está en la cabecera del script.

## Textos

Los datos salen de `content/profile.ts`, igual que en la v1. `content/v2.ts` solo tiene lo editorial: titulares, botones y las frases que unen maqueta y dato.

El agente usa el mismo `/api/chat` que la v1. Sin `ANTHROPIC_API_KEY` siguen funcionando las cinco respuestas preparadas, que salen del perfil sin IA.
