# Quant Vol Stack

- **Estado:** en investigación
- **Dónde:** Proyecto propio, código abierto | Own project, open source
- **Hecho en:** por mi cuenta
- **Temas:** datos
- **Tipo de problema:** decidir con números
- **Empezó:** noviembre de 2026
- **En vez de «Antes»:** ¿Son buenas las probabilidades? | Are the probabilities good?
- **En vez de «Ahora»:** ¿Le ganan al precio de mercado? | Do they beat the market price?
- **Hecho con:** Python, Estadística y regresión, HAR, WebSockets, pytest
- **Demo:** probability

## En una frase

Calcula la probabilidad de que Bitcoin suba en 5 o 15 minutos y comprueba si eso le gana al mercado.

> Works out the probability that Bitcoin goes up in 5 or 15 minutes, and tests whether that beats the market.

## Lo que diría quien tiene el problema

El modelo sale ganador y no sabemos si es suerte.

> The model comes out ahead and we cannot tell whether it is luck.

## Antes

Sí: entre un 6 y un 7 % mejores que las del modelo de referencia, en 1,51 millones de decisiones fuera de muestra.

> Yes: 6 to 7% better than the reference model's, over 1.51 million out-of-sample decisions.

## Ahora

No. Con las reglas congeladas, la ventaja desapareció en siete días nuevos.

> No. With the rules frozen, the edge vanished over seven new days.

## El problema

En los mercados Up/Down de Polymarket se apuesta a si el precio cerrará por encima de un nivel en unos minutos. Para valorarlos hace falta una probabilidad bien calibrada, y para fiarse de ella hay que intentar que falle.

> Polymarket's Up/Down markets are bets on whether the price will close above a level within minutes. Pricing them takes a well-calibrated probability, and trusting it means trying to make it fail.

## Lo que construí

Un modelo HAR predice cuánto puede moverse el precio antes del cierre y una t de Student lo convierte en probabilidad, que se compara con el libro de órdenes después de comisiones. Encima hay un simulador con dinero ficticio, un panel en directo y un backtest que se reajusta cada mes solo con datos anteriores.

> A HAR model forecasts how far the price can move before the close and a Student-t turns that into a probability, compared with the order book after fees. On top there is a simulator with fake money, a live dashboard and a backtest refitted every month on earlier data only.

## Cómo funciona

### Mide la volatilidad
> Measure volatility

La del último minuto, la última hora y el último día, cada una con su peso.

> Over the last minute, hour and day, each with its own weight.

### La convierte en probabilidad
> Turn it into a probability

Con colas gordas, ajustadas para cada plazo de 1 a 14 minutos.

> With fat tails, fitted for each horizon from 1 to 14 minutes.

### Compara con el mercado
> Compare with the market

Contra el precio real del libro, comisión incluida.

> Against the actual price in the book, fee included.

### Simula
> Simulate

Con dinero ficticio. Solo lee datos públicos: nunca envía órdenes.

> With fake money. It only reads public data: it never sends orders.

### Intenta tumbarlo
> Try to break it

Reglas congeladas y días que el modelo no había visto.

> Frozen rules and days the model had never seen.

## Decisiones que lo explican

### Una prueba que podía salir mal
> A test that could go wrong

Un estudio de noviembre daba un 10,2 % de ventaja. Congelé las reglas y las probé en 10.752 mercados nuevos: 0,0 %. Está publicado tal cual.

> A November study showed a 10.2% edge. I froze the rules and tried them on 10,752 new markets: 0.0%. It is published as is.

### La forma pesa más que las variables
> Shape matters more than variables

Cambiar la normal por una t de Student mejora más que añadir memoria al modelo. Con la normal, el mismo modelo se queda en la mitad de la mejora.

> Replacing the normal with a Student-t helps more than giving the model a longer memory. With the normal, the same model gets about half of the gain.

### Días guardados sin mirar
> Days set aside, unseen

Queda un tramo reservado para la prueba final. Reajustar con datos ya vistos sería engañarse.

> One stretch is reserved for the final test. Refitting on data already seen would be fooling myself.

## En cifras

- **1,51 M** decisiones fuera de muestra | **1.51 M** out-of-sample decisions
- **−7,02 %** log loss frente a la referencia, a 5 min | **−7.02%** log loss vs. the reference, 5 min
- **−6,13 %** log loss frente a la referencia, a 15 min | **−6.13%** log loss vs. the reference, 15 min

Backtest de calibración con barras de 1 minuto de BTC/USD en Bitstamp, de abril de 2025 a noviembre de 2026. Menos log loss, mejores probabilidades.

> Calibration backtest on Bitstamp BTC/USD 1-minute bars, April 2025 to November 2026. Lower log loss means better probabilities.

## Lo que no hace

No demuestra beneficios, y el simulador es optimista: ejecuta al precio que acaba de leer, sin latencia ni cola. Nada de esto es asesoramiento financiero.

> It does not show profit, and the simulator is optimistic: it fills at the price it has just read, with no latency or queue. None of this is financial advice.

## Enlaces

- **Demo:** https://motionforge-gamma.vercel.app/taller/quant-vol-stack#panel | https://motionforge-gamma.vercel.app/workshop/quant-vol-stack#panel
- **Código:** https://github.com/carloslopezparga/quant-vol-stack

## Capturas

### El núcleo
> The core

![](../../public/v2/capturas/quant-vol-stack/nucleo.webp)

Qué entra en el modelo, qué probabilidad calcula y qué decide en cada mercado. En modo demo, con precios inventados.

> What goes into the model, the probability it works out and what it decides in each market. In demo mode, with made-up prices. The dashboard is in Spanish.

### El panel
> The dashboard

![](../../public/v2/capturas/quant-vol-stack/panel.webp)

El modelo frente al libro de órdenes. El saldo es ficticio y los precios son los de la demo: no son resultados.

> The model against the order book. The balance is fake money and the prices are the demo's: these are not results.

### ¿Suerte o ventaja?
> Luck or edge?

![](../../public/v2/capturas/quant-vol-stack/suerte.webp)

Las pruebas que dicen si una racha podría ser casualidad. También en modo demo.

> The tests that tell whether a streak could be chance. Also in demo mode.

## La figura

La probabilidad de cerrar al alza según el precio y el tiempo que queda. Ilustrativa, con un precio simulado.

> The probability of closing up, by price and time left. Illustrative, with a simulated price.
