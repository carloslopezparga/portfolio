# De dónde sale el diseño

Lo que se miró el 29 de diciembre de 2026 antes de rehacer la portada, qué se sacó de ello y qué se ha aplicado. Las webs se vieron enteras, a 1440 × 900.

## Las webs

| Web | Qué hace | Qué se toma |
| --- | --- | --- |
| [Bending Spoons](https://bendingspoons.com) | Scroll del navegador, sin efectos que lo frenen. Todo en blanco y negro con un solo acento; el color lo pone cada producto. Tres cifras enormes, una frase larga que cuenta la idea y, de cada producto, fecha y tres datos. Un solo botón, repetido | El color es de cada etapa, no de la interfaz. La cifra, delante. Un botón principal, siempre el mismo |
| [Bending Spoons, empleo](https://bendingspoons.com/careers) | «La experiencia no lo es todo»: cuatro personas con la edad a la que entraron y lo que han hecho. Frases de cinco a doce palabras | Lo que vende a alguien de 20 años es lo rápido que avanza, y detrás de cada afirmación va la prueba |
| [Anthropic](https://www.anthropic.com) | Página corta. Un párrafo de entrada, tarjetas con categoría, fecha y pocas líneas | Decir qué es cada cosa y de cuándo antes que adornarla |
| [OpenAI](https://openai.com) | Interfaz sin color, botones redondeados, y el color solo en las ilustraciones, hechas de puntos muy finos | La interfaz no compite con las figuras |
| [Citadel](https://www.citadel.com) | Cada cifra lleva su fecha y su fuente en pequeño | Toda cifra lleva a donde se explica |
| [JPMorganChase](https://www.jpmorganchase.com) | Un titular, una o dos frases y un enlace por apartado. Bloques blancos y de color alternos, nada más | Cada apartado se entiende solo y mide lo que su contenido |
| Goldman Sachs | Su web no se abre desde el navegador con el que se hizo esto, así que solo hay fuentes de terceros sobre su marca: letra propia para textos densos y cifras, y un azul que se usa poco | Nada que no estuviera ya: letra clara y cifras tabulares |

## Los estudios

- **El scroll no se toca.** Cuando una página cambia la velocidad o la dirección del scroll, la gente se pierde, cree que se le ha roto el ratón o se va ([Nielsen Norman Group](https://www.nngroup.com/articles/scrolljacking-101/)).
- **El texto no aparece poco a poco.** Si tarda más de medio segundo, se salta; y los huecos grandes hacen creer que la página ha terminado ([Nielsen Norman Group](https://www.nngroup.com/articles/scroll-fading-101/)).
- **Lo primero pesa más.** Tres cuartas partes del tiempo se van en las dos primeras pantallas ([Nielsen Norman Group](https://www.nngroup.com/articles/scrolling-and-attention/)).
- **Sencillo y reconocible gusta más.** El juicio se hace en 50 milésimas de segundo, y lo complejo pierde aunque sea familiar ([Google Research](https://research.google/blog/users-love-simple-and-familiar-designs-why-websites-need-to-make-a-great-first-impression/)).
- **Un portfolio se abre después del CV,** cuando ya se está en la lista corta: primera pantalla concreta, de tres a cinco proyectos y los mismos cargos y fechas que en el CV y en LinkedIn ([Grigora](https://www.grigora.co/blog/do-recruiters-look-at-portfolio-websites/), que además explica qué cifras que circulan sobre esto no tienen fuente).

## Qué se ha hecho con ello

1. **Scroll normal.** Es el del navegador, sin suavizado por JavaScript. Nada se queda fijo mientras se baja, el texto no aparece ni desaparece y cada figura está en su sitio de la página, como una imagen.
2. **Cada apartado mide lo que su contenido.** Las etapas eran una pantalla cada una; ahora son filas, y se ven dos a la vez.
3. **Bolitas finas en hilos.** Como en la primera versión, de uno a tres píxeles y siempre en movimiento, pero ensartadas en hilos.
4. **El color, uno por etapa.** La interfaz va en blanco y negro. Cada etapa tiene dos colores y los llevan su figura y sus proyectos: se sabe dónde se hizo cada cosa sin leerlo.
5. **Las figuras cuentan algo.** Un aro por proyecto en marcha, una cuenta por evento del año, un hilo por empresa. Si cambia la cifra, cambia la figura.
6. **Menos peso.** Al entrar se descarga la mitad que antes (284 KB en vez de 591, en un ordenador). El motor de las figuras son 10 KB; el anterior, 170.

## Lo que se ha supuesto

- Que «las bolitas de antes» son las de la primera versión (`/es`): puntos de uno a tres píxeles en una red que se mueve. Las de la v2 fueron esferas de acero desde el primer día, más grandes y más quietas.
- Que quien mira es alguien que contrata, con poco tiempo y muchas veces desde el móvil.
- Que seguir siendo sobrio pesa más que llamar la atención: el color no pasa a los textos ni a los botones.
