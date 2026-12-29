# OleaCarb

- **Estado:** terminado
- **Dónde:** Proyecto de equipo que dirigí, ETSII-UPM | Team project I led, ETSII-UPM
- **Hecho en:** la universidad
- **Temas:** ingeniería, web y 3D
- **Tramo:** diseñar una planta
- **Tipo de problema:** decidir con números
- **Empezó:** septiembre de 2026
- **Terminó:** diciembre de 2026
- **Hecho con:** Astro, Svelte, three.js, d3, GSAP, Playwright
- **Demo:** plant

## En una frase

Una planta que convierte hueso de aceituna en material para baterías de sodio.

> A plant that turns olive pits into material for sodium batteries.

## Lo que diría quien tiene el problema

Tenemos un residuo y no sabemos si aprovecharlo saldría a cuenta.

> We have a waste stream and do not know whether using it would pay off.

## Antes

Una memoria de ingeniería que solo se podía leer.

> An engineering report you could only read.

## Ahora

Una web en la que se puede recorrer la planta y mover sus cuentas.

> A website where you can walk through the plant and move its numbers.

## El problema

Las baterías de sodio necesitan hard carbon, y el coco, del que sale una parte importante, escasea. El hueso de aceituna es otra materia prima dura y limpia, y Jaén la tiene a mano. El proyecto diseña la planta que une las dos cosas. Lo difícil en un trabajo así es que alguien lo pueda comprobar.

> Sodium batteries need hard carbon, and coconut, where much of it comes from, is running short. Olive pits are another hard, clean raw material, and Jaén has them at hand. The project designs the plant that connects the two. The hard part of a project like this is letting anyone check it.

## Lo que construí

La web interactiva del proyecto, con las cifras de la memoria final: diagrama de proceso vivo, plano y maqueta 3D de la planta, balances de materia y energía, calendario y un simulador económico con Monte Carlo.

> The project's interactive site, with the figures of the final report: a live process diagram, a plan and a 3D model of the plant, mass and energy balances, a schedule and an economic simulator with Monte Carlo.

## Mi parte

Fui el director de proyecto de un equipo de ocho. El diseño de la planta es de todos; esta web está en mi GitHub.

> I was project director for a team of eight. The plant design belongs to all of us; this website lives on my GitHub.

## Cómo funciona

### Entra el hueso
> Pits come in

24.157 toneladas al año, en una parcela de 200 × 200 metros en Mancha Real (Jaén).

> 24,157 tonnes a year, on a 200 × 200 metre plot in Mancha Real (Jaén).

### Se convierte en carbono
> They become carbon

Siete etapas, con tres hornos de pirólisis.

> Seven stages, with three pyrolysis furnaces.

### Sale hard carbon
> Hard carbon comes out

4.071 toneladas al año para el ánodo de baterías de ion-sodio.

> 4,071 tonnes a year for the anode of sodium-ion batteries.

### Se comprueba si sale a cuenta
> We check whether it pays off

Un simulador con los mismos números que la memoria.

> A simulator with the same numbers as the report.

## Decisiones que lo explican

### La web no puede decir otra cosa que la memoria
> The site cannot contradict the report

Su modelo económico reproduce los 11 casos de prueba de la memoria con una tolerancia de una millonésima.

> Its economic model reproduces the report's 11 test cases to within one part in a million.

### Las dudas, dentro
> Doubts included

Una sola cifra engaña. El Monte Carlo enseña con qué probabilidad sale a cuenta: un 79 % con lo que se sabe hoy.

> A single figure misleads. The Monte Carlo shows how likely it is to pay off: 79% with what is known today.

### El 3D, solo si lo pides
> 3D only on request

La maqueta se descarga al pulsar un botón. La página carga ligera también en el móvil.

> The model downloads when you press a button, so the page stays light on a phone too.

## En cifras

- **4.071** t/año de hard carbon | **4,071** t/yr of hard carbon
- **71,24 M€** inversión en la planta (±30 %) | **€71.24M** plant investment (±30%)
- **13,59 %** TIR real del proyecto | **13.59%** real project IRR

Caso realista de la memoria final (ingeniería básica, diciembre de 2026), en euros constantes de 2026: cifras de estudio, no de una planta en marcha.

> Realistic case of the final report (basic engineering, December 2026), in constant 2026 euros: study figures, not a plant in operation.

## Enlaces

- **Web:** https://oleacarb.vercel.app
- **Vídeo:** https://oleacarb.vercel.app/video
- **Código:** https://github.com/carloslopezparga/oleacarb-project

## Capturas

### Portada
> Front page

![](../../public/v2/capturas/oleacarb/portada.webp)

La portada, con las cifras de la memoria final.

> The front page, with the figures from the final report. The site is in Spanish.

### Una tonelada
> One tonne

![](../../public/v2/capturas/oleacarb/viaje.webp)

El viaje de una tonelada de hueso por la planta. Aquí, la carbonización a 1.300 °C, con lo que pasa dentro del material.

> One tonne of pits on its way through the plant. Here, carbonisation at 1,300 °C, with what happens inside the material.

### Proceso
> Process

![](../../public/v2/capturas/oleacarb/proceso.webp)

El diagrama de proceso, con sus 16 corrientes. Cada una abre su ficha.

> The process diagram, with its 16 streams. Each one opens its details.

### Planta en 3D
> Plant in 3D

![](../../public/v2/capturas/oleacarb/planta.webp)

La maqueta de la planta, en el navegador. Cada edificio explica qué hace y qué equipos lleva.

> The plant model, in the browser. Each building explains what it does and what equipment it holds.

### Balances
> Balances

![](../../public/v2/capturas/oleacarb/balances.webp)

Adónde va cada tonelada de hueso al cabo del año. El mismo diagrama enseña la energía.

> Where every tonne of pits goes over a year. The same diagram shows the energy.

### Simulador
> Simulator

![](../../public/v2/capturas/oleacarb/simulador.webp)

El simulador económico: se mueve un supuesto y cambian el VAN, la TIR y el año en que se recupera la inversión.

> The economic simulator: move an assumption and the NPV, the IRR and the payback year change.

## La figura

El hard carbon por dentro: láminas de carbono mal apiladas y el sodio que entra entre ellas.

> Hard carbon from the inside: loosely stacked carbon sheets, with sodium moving in between.
