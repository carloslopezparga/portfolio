# CoolEvolve

- **Estado:** en investigación
- **Dónde:** Trabajo de Fin de Grado en la ETSII-UPM | Final-year project at ETSII-UPM
- **Hecho en:** la universidad
- **Temas:** IA, ingeniería
- **Tramo:** investigar
- **Empezó:** noviembre de 2026
- **En vez de «Antes»:** La pregunta | The question
- **En vez de «Ahora»:** En qué punto está | Where it stands
- **Se hará con:** Python, APIs de LLMs, Sinergym, EnergyPlus
- **Demo:** evolve

## En una frase

Un agente de IA que escribe, prueba y mejora el código que enfría un centro de datos.

> An AI agent that writes, tests and improves the code that cools a data centre.

## Antes

¿Puede una IA encontrar un control mejor que el estándar, y que un ingeniero lo pueda leer?

> Can an AI find better control than the standard one, and keep it readable for an engineer?

## Ahora

Fase F0: el diseño y su web están hechos. El motor viene ahora, y todavía no hay resultados.

> Phase F0: the design and its site are done. The engine comes next, and there are no results yet.

## El problema

Enfriar un centro de datos se lleva buena parte de su electricidad. El control estándar es sencillo y mejorable; el que aprende solo suele ser una caja negra en la que un operador no confía.

> Cooling takes a good share of a data centre's electricity. Standard control is simple and could be better; control that learns by itself tends to be a black box no operator trusts.

## Lo que construí

Por ahora, el documento del proyecto (el problema, el bucle, las métricas, los riesgos y las fuentes) y su web. El motor evolutivo es la fase F1.

> So far, the project document (the problem, the loop, the metrics, the risks and the sources) and its website. The evolutionary engine is phase F1.

## Cómo funciona

### Propone
> Propose

Un modelo de lenguaje escribe una variante del controlador en Python.

> A language model writes a variant of the controller in Python.

### Simula
> Simulate

Un simulador de edificios la pone a trabajar en un centro de datos virtual.

> A building simulator puts it to work in a virtual data centre.

### Puntúa
> Score

Menos energía, y la temperatura siempre dentro de sus límites.

> Less energy, with the temperature always within limits.

### Selecciona
> Select

Los mejores sobreviven y dan pie a la siguiente generación.

> The best survive and seed the next generation.

## Decisiones que lo explican

### Código, no una caja negra
> Code, not a black box

Lo que evoluciona es un programa de pocas líneas. Un ingeniero puede leerlo, discutirlo y firmarlo.

> What evolves is a program a few lines long. An engineer can read it, argue with it and sign it off.

### Exámenes que no ha visto
> Exams it has not seen

Los finalistas se validan en semanas que no se usaron para seleccionarlos.

> The finalists are validated on weeks that were not used to select them.

### Los objetivos no son logros
> Goals are not achievements

El documento lo dice en la primera página: las cifras describen el problema, no lo conseguido.

> The document says it on its first page: the figures describe the problem, not what has been achieved.

## Lo que no hace

Aún no hay resultados. La simulación de esta página es un juguete para explicar la idea.

> There are no results yet. The simulation on this page is a toy that explains the idea.

## Lo siguiente

Escribir el motor y compararlo con el control por defecto y con aprendizaje por refuerzo.

> Write the engine and compare it with the default control and with reinforcement learning.

## Enlaces

- **Demo:** https://motionforge-gamma.vercel.app/taller/coolevolve#evoluciona | https://motionforge-gamma.vercel.app/workshop/coolevolve#evoluciona
- **Código:** https://github.com/carloslopezparga/coolevolve

## Capturas

### La web
> The website

![](../../public/v2/capturas/cooling-agent/portada.webp)

La portada de la web del proyecto. El muro de racks es una ilustración, y ahí mismo lo dice.

> The front page of the project's website, in Spanish. The rack wall is an illustration, and says so right there.

### El bucle
> The loop

![](../../public/v2/capturas/cooling-agent/bucle.webp)

El bucle evolutivo, contado paso a paso según se baja por la página.

> The evolutionary loop, told step by step as you scroll.

### La arquitectura
> The architecture

![](../../public/v2/capturas/cooling-agent/arquitectura.webp)

Las piezas del sistema. Cada una explica su papel al señalarla.

> The parts of the system. Each explains its role when you point at it.

## La figura

Dos filas de servidores y el aire frío que pasa entre ellas.

> Two rows of servers and the cold air running between them.
