---
name: proyecto
description: Añade un proyecto al portfolio, pone al día uno que ya está (estado, fechas, textos, capturas) o lo quita. Úsala cuando Carlos diga «añade este proyecto al portfolio», «esto ya está en producción», «cambia lo que pone en…», «quita este proyecto» o «el portfolio está desactualizado».
---

# Añadir un proyecto o ponerlo al día

Cada proyecto es un archivo de texto, `contenido/proyectos/<id>.md`. La guía entera, con las reglas, está en `contenido/README.md`, y lo que ya es código (figura, capturas, demo), en `docs/v2/PROYECTOS.md`: léelas antes de escribir.

1. **¿Nuevo o ya está?** Mira la lista de `contenido/proyectos/README.md`. Si ya tiene archivo, cambia solo lo que haya cambiado (casi siempre «Estado», «Ahora», «Lo que no hace» y «Lo siguiente»).
2. **Reúne los datos.** Primero de lo que ya hay: el repositorio, la web del proyecto y lo que Carlos haya contado. Pregunta solo lo que falte, todo de una vez y con opciones para elegir:
   - qué hace, en una frase, y dónde se hizo;
   - qué pasaba antes y qué pasa ahora, y cómo lo contaría quien tiene ese problema;
   - los pasos, de tres a cinco;
   - dos o más decisiones discutibles y por qué se tomaron;
   - en qué punto está de verdad y qué no hace;
   - cifras, solo si se pueden comprobar.
3. **Escribe el archivo** en los dos idiomas a partir de `contenido/proyectos/_plantilla.md`, y ponlo en la lista. `npm run contenido` dice si falta algo, con su línea. Si quieres figura propia, sus hilos en `components/v2/threads/figures.ts` y su línea en `stations.ts`.
4. **Súbelo a una rama** (`claude/proyecto-<id>`) y abre una PR. GitHub hace las imágenes que falten y las añade a la rama (`imagenes.yml`), y repasa los textos, el código y la v2 entera en un navegador (`comprobar.yml`). En local es lo mismo: `npm run proyecto` y `npm run check`.
5. **Mira la página** en la vista previa, en los dos idiomas y en un móvil, antes de dar la PR por buena.

**Para quitarlo**, borra su archivo (o ponle un guion bajo delante si puede volver) y ejecuta `npm run contenido`: todo lo suyo desaparece solo y te dice en qué sitios estaba. Léelos, y busca su nombre en `contenido/`, por si una frase lo sigue contando. Sus imágenes se pueden quedar: no dicen de qué son.

No se inventa nada: lo que no se sabe no se pone. Lo de una empresa va en genérico, sin nombres de personas ni clientes, sin importes y sin capturas. Publicar la web, quitar `noindex`, cambiar la portada o los datos de contacto lo decide Carlos.
