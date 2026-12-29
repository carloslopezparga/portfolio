/**
 * El traductor del navegador saca cada texto de la página y pone otra cosa en su sitio: el de Chrome y el de Edge, un <font>; el de Safari,
 * otro texto. React no se entera, y cuando va a cambiar o a quitar uno de los suyos, o escribe en el que ya no se ve o la página se cae
 * (github.com/facebook/react/issues/11538). Pasaba al marcar un problema con la web traducida.
 *
 * Aquí se apunta qué ha puesto en lugar de qué, y en cuanto React vuelve a por un texto, el suyo recupera el sitio. El traductor ve un texto
 * nuevo y lo traduce otra vez. Sin traductor no hace nada. Lo carga la cabecera, que está en todas las páginas.
 */
const stand = new WeakMap<Node, ChildNode>();

/** El texto de React, de vuelta a donde está su traducción. */
const back = (t: Node) => {
  const s = stand.get(t);
  if (!s) return;
  stand.delete(t);
  if (s.isConnected && !t.isConnected) s.replaceWith(t);
};

if (typeof window !== "undefined") {
  const P = Node.prototype;
  const { removeChild, insertBefore, appendChild } = P;
  P.removeChild = function <T extends Node>(this: Node, c: T): T {
    back(c);
    return c.parentNode === this ? (removeChild.call(this, c) as T) : c;
  };
  P.insertBefore = function <T extends Node>(this: Node, n: T, at: Node | null): T {
    back(n);
    if (at) back(at);
    return insertBefore.call(this, n, at?.parentNode === this ? at : null) as T;
  };
  P.appendChild = function <T extends Node>(this: Node, n: T): T {
    back(n);
    return appendChild.call(this, n) as T;
  };
  const value = Object.getOwnPropertyDescriptor(P, "nodeValue")!;
  Object.defineProperty(P, "nodeValue", {
    ...value,
    set(this: Node, v: string | null) {
      back(this);
      value.set!.call(this, v);
    },
  });

  new MutationObserver((list) => {
    const added = list.flatMap((m) => [...m.addedNodes].map((n) => ({ n: n as ChildNode, m })));
    if (!added.length) return;
    for (const m of list)
      for (const t of m.removedNodes) {
        if (t.nodeType !== Node.TEXT_NODE || t.isConnected) continue;
        // lo que ha entrado de una vez en su lugar, o justo antes o después de donde estaba
        const s = added.find((a) => a.m === m) ?? added.find((a) => a.m.target === m.target && (a.n === m.previousSibling || a.n === m.nextSibling || (a.m.previousSibling === m.previousSibling && a.m.nextSibling === m.nextSibling)));
        if (s && s.n !== t) stand.set(t, s.n);
      }
  }).observe(document.documentElement, { childList: true, subtree: true });
}

export {};
