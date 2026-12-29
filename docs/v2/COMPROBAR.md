# Qué se comprueba solo y qué hay que mirar a mano

## Se comprueba solo

| Dónde | Cuándo | Qué mira |
| --- | --- | --- |
| Sin navegador | en cada pull request ([`comprobar.yml`](../../.github/workflows/comprobar.yml)) | los textos de `contenido/`, el código, lo que contesta el agente, cómo se lee una oferta, que los dos idiomas digan lo mismo y que cada cifra de un resumen esté en una ficha |
| Chrome, en Linux | en cada pull request, en unos seis minutos | todo lo de [`scripts/v2/check.mjs`](../../scripts/v2/check.mjs): accesibilidad, contraste sobre los píxeles, teclado, anchos de 320 a 1.920 px, enlaces, las demos mando a mando, cómo queda cada página en papel, el código de la tarjeta, un tope de peso y qué se ve cuando algo va mal: una dirección que no existe, una parte que no se descarga o la web traducida por el navegador |
| El motor de Safari y el de Firefox, en Linux | después de fusionar | lo mismo |
| El Safari de un Mac | después de fusionar, si GitHub tiene uno libre ([`safari.yml`](../../.github/workflows/safari.yml)) | cada página, a 1.280 y a 390 px: que nada se salga, que no haya errores, que carguen las imágenes y las letras, que se lea y que las hojas y las tarjetas caigan en su sitio. Es una máquina virtual y no pinta la pantalla, así que no dice cómo se ve |
| El Safari de un iPhone simulado | igual | lo mismo a su tamaño, que arranque el 3D y fotos de la pantalla, en *Artifacts* |

Si una de Safari sale cancelada es que no había ningún Mac libre. Se repite desde *Actions → Safari de verdad → Run workflow*, y ahí se puede elegir otro aparato (`iPad Air 11-inch (M3)`, `iPhone SE (3rd generation)`).

El día del lanzamiento hay una más: `node scripts/v2/lanzada.mjs https://<dominio>` mira que la web se deje indexar, que cada página diga bien su dirección y que lo que no es portada siga sin salir ([`LAUNCH.md`](../../LAUNCH.md)). Está ensayada en local con las dos portadas.

## A mano: diez minutos con un iPhone y, si se puede, un Mac

Un simulador no tiene la gráfica ni la pantalla de un teléfono, y no deja imprimir. Esto solo se sabe con el aparato en la mano:

1. **La portada** (`/es/v2`), hasta el final y a ritmo normal. La página baja como cualquier otra y las figuras se mueven sin tirones. Si va a tirones, apunta en qué figura y con qué móvil: se arregla bajando los hilos o la resolución en `components/v2/threads/live.ts`.
2. **Girar el móvil** a mitad de la página y volver a ponerlo de pie. No se pierde el sitio y nada se sale por un lado.
3. **El dossier** (`/es/v2/dossier`), «Guardar en PDF». Sale el diálogo de imprimir con ocho páginas y, ya guardado, los enlaces se pueden tocar.
4. **La tarjeta** (`/es/v2/tarjeta`), «Guardar contacto». Se abre la ficha del contacto. Y otro móvil lee el código con la cámara.
5. **«En un minuto»** (`/es/v2/minuto`). Pasa solo y se para con el botón. A pantalla completa, si el móvil la tiene, vuelve a empezar al acabar.
6. **Una demo con el dedo** (`/es/v2/probar`). Los mandos siguen al dedo sin que la página se mueva.
7. **Con la letra al 200 %** (en Safari, el menú de la barra de direcciones). Se sigue leyendo y no se tapa nada.
8. **El menú y «Pregunta por Carlos»**. Se abren, el teclado no tapa lo que se escribe y se cierran.
