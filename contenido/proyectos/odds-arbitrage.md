# Detector de arbitraje
> Arbitrage detector

- **Estado:** prototipo
- **Dónde:** Proyecto propio | Own project
- **Hecho en:** por mi cuenta
- **Temas:** datos, automatización
- **Hecho con:** Python, Playwright, Telegram Bot API
- **Demo:** arbitrage

## En una frase

Lee cuotas en tiempo real y avisa cuando un buen reparto gana salga lo que salga.

> Reads live odds and sends an alert when the right split wins whatever happens.

## Antes

Cada plataforma pone sus cuotas y las cambia sin parar. Compararlas a mano no da tiempo.

> Every platform sets its own odds and keeps changing them. There is no time to compare them by hand.

## Ahora

El programa las lee en directo, calcula el reparto y avisa por Telegram.

> The program reads them live, works out the split and sends an alert on Telegram.

## El problema

Una cuota de apuestas es una probabilidad con un margen encima. Por eso, en una sola plataforma, las de todos los resultados suman siempre más del 100 %. Pero si se coge la mejor de cada una, a veces suman menos: es un arbitraje, y dura lo que tarda alguien en corregir su precio.

> Betting odds are a probability with a margin on top. That is why, on any single platform, the odds of every outcome always add up to more than 100%. But if you take the best one from each, sometimes they add up to less: that is an arbitrage, and it lasts until somebody corrects their price.

## Lo que construí

Un programa en Python que abre varias plataformas con un navegador automático y lee sus cuotas en directo. Un motor de precios las convierte en probabilidades, detecta el arbitraje y calcula cuánto poner en cada resultado para asegurar el mismo margen en todos.

> A Python program that opens several platforms with an automated browser and reads their odds live. A pricing engine turns them into probabilities, detects the arbitrage and works out how much to put on each outcome to lock in the same margin on all of them.

## Cómo funciona

### Lee
> Read

Las cuotas de varias plataformas, en directo, con Playwright.

> The odds on several platforms, live, with Playwright.

### Traduce
> Translate

Cada cuota es una probabilidad: 2,10 equivale a un 47,6 %.

> Every price is a probability: 2.10 means 47.6%.

### Suma
> Add up

Las mejores de cada resultado. Si no llegan al 100 %, hay arbitraje.

> The best one for each outcome. Below 100%, there is an arbitrage.

### Reparte
> Split

Cuánto poner en cada resultado para cobrar lo mismo en todos.

> How much to put on each outcome to be paid the same on all of them.

### Avisa
> Alert

Con un bot de Telegram.

> With a Telegram bot.

## Decisiones que lo explican

### Comparar probabilidades, no cuotas
> Compare probabilities, not odds

Las cuotas de varias plataformas no se pueden sumar. Sus probabilidades sí, y basta con mirar si llegan al 100 %.

> Odds from different platforms cannot be added up. Their probabilities can, and all it takes is to see whether they reach 100%.

### El mismo margen en todos los resultados
> The same margin on every outcome

Cargar en el favorito ganaría más si acierta. Repartir para cobrar lo mismo en todos quita la única parte que habría que adivinar.

> Leaning on the favourite would make more when it wins. Splitting to be paid the same on all of them removes the only part you would have to guess.

## Lo que no hace

Detectar un hueco no es cobrarlo: la cuota puede cambiar antes de llegar. No hay resultados publicados, y el código tampoco lo está.

> Spotting a gap is not cashing it in: the odds can change before you get there. No results have been published, and neither has the code.

## La figura

La probabilidad de cada resultado según su mejor cuota. Lo que falta para cerrar el anillo es la ganancia, aquí exagerada.

> The probability of each outcome at its best odds. What is missing to close the ring is the profit, exaggerated here.
