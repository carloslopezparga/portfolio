# Una ventaja del 10,2 % que se quedó en cero
> A 10.2% edge that came to nothing

- **Dirección:** una-ventaja-que-se-quedo-en-cero | an-edge-that-came-to-nothing
- **En una frase:** Congelé las reglas, las probé en 10.752 mercados nuevos y publiqué lo que salió. | I froze the rules, tried them on 10,752 new markets and published what came out.
- **Fecha:** diciembre de 2026
- **Proyecto:** quant-vol-stack

## Lo que decía el estudio
> What the study said

Quant Vol Stack calcula la probabilidad de que una criptomoneda cierre al alza en 5 o 15 minutos y la compara con el precio de Polymarket. En noviembre usé dos semanas de mercados para decidir cuándo fiarse de esa comparación: solo si la diferencia pasa de un umbral, solo cerca del cierre, solo en cierto rango de precios. La mejor combinación ganaba un 10,2 % sobre lo apostado, siempre con dinero ficticio.

> Quant Vol Stack works out the probability that a cryptocurrency closes up within 5 or 15 minutes and compares it with Polymarket's price. In November I used two weeks of markets to decide when to trust that comparison: only if the gap passes a threshold, only near the close, only within a certain price range. The best combination made 10.2% on what it staked, always with fake money.

Elegir la mejor de varias reglas con los mismos datos que la miden es la forma más fácil de engañarse. Alguna tenía que salir bien.

> Picking the best of several rules with the same data that measures them is the easiest way to fool yourself. One of them was bound to look good.

## La prueba
> The test

Dejé escritas las reglas y los umbrales y no toqué nada más. Después las pasé por siete días que no habían servido para elegir nada: del 14 al 21 de diciembre, 10.752 mercados.

> I wrote down the rules and the thresholds and touched nothing else. Then I ran them through seven days that had played no part in choosing them: 14 to 21 December, 10,752 markets.

- **Demo:** edge

## Por qué
> Why

El mercado sabía más que el modelo. En esos días, el precio acertó las probabilidades algo mejor. Y cuando un modelo no añade información, una diferencia grande con el precio casi nunca es una oportunidad. Casi siempre es un error del modelo.

> The market knew more than the model. Over those days the price got the probabilities slightly better. And when a model adds no information, a large gap with the price is hardly ever an opportunity. It is nearly always the model's mistake.

También cuenta cómo se mide la duda. Las cuatro criptomonedas se mueven a la vez, así que 884 operaciones no son 884 pruebas independientes. El intervalo agrupa las que empiezan a la misma hora. Sale más ancho, y es el honesto.

> How you measure doubt matters too. The four cryptocurrencies move together, so 884 trades are not 884 independent tests. The interval groups the ones that start in the same hour. It comes out wider, and it is the honest one.

## Qué hago con esto
> What I do with this

No reajustar las reglas con esos siete días, porque ya los he mirado. Hay un tramo posterior reservado para la prueba final. El resultado está publicado en el repositorio, al lado del estudio que decía lo contrario.

> Not refit the rules on those seven days, because I have already looked at them. A later stretch is reserved for the final test. The result is published in the repository, next to the study that said otherwise.

Lo que sí aguanta es la calibración: en 1,51 millones de decisiones que el modelo no había visto, su error baja entre un 6 y un 7 % frente a la referencia. Acertar una probabilidad y ganar dinero con ella son dos cosas distintas.

> What does hold is the calibration: over 1.51 million decisions the model had not seen, its error drops by 6 to 7% against the reference. Getting a probability right and making money with it are two different things.
