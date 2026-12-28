"use client";

import { inPage } from "./dom";

/**
 * Traduce el scroll a una posición en el recorrido. Cada [data-stop] es una parada: mientras la sección llena la pantalla la
 * cámara se queda, y viaja en el tramo en que sale una y entra la siguiente. Si entre dos paradas hay una sección de papel
 * ([data-cover]), el viaje se hace detrás de ella: cuando el papel se va, la figura nueva ya está puesta.
 */
export class Track {
  /** a, b: la parada llena la pantalla · go: el tramo en que se viaja a la siguiente */
  private stops: { a: number; b: number; go: [number, number] }[] = [];
  /** el nombre de cada parada de la página, en orden */
  ids: string[] = [];
  private ro: ResizeObserver;

  constructor(private onMeasure: () => void) {
    this.ro = new ResizeObserver(() => {
      this.measure();
      this.onMeasure();
    });
    this.ro.observe(document.body);
    this.measure();
  }

  measure() {
    const vh = window.innerHeight;
    const y0 = window.scrollY;
    const box = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + y0, end: r.bottom + y0 };
    };
    const all = (q: string) => inPage(q).map(box);
    const covers = all("[data-cover]");
    this.ids = inPage("[data-stop]").map((el) => el.dataset.stop!);
    const s = all("[data-stop]").map(({ top, end }) => {
      const a = top - vh * 0.06;
      return { a, b: Math.max(a + 1, end - vh * 0.94), top };
    });
    this.stops = s.map((x, i) => {
      const next = s[i + 1];
      const paper = next && covers.find((c) => c.top >= x.top && c.end <= next.top + 1);
      if (!paper) return { a: x.a, b: x.b, go: [x.b, next?.a ?? x.b] };
      // el momento en que el papel tapa más pantalla
      const mid = (paper.top + paper.end - vh) / 2;
      return { a: x.a, b: x.b, go: [mid - vh * 0.22, mid + vh * 0.22] };
    });
  }

  /** Posición en paradas (1,5 = a medio camino entre la segunda y la tercera). */
  at(y: number): number {
    const s = this.stops;
    for (let i = 0; i < s.length - 1; i++) {
      const [from, to] = s[i].go;
      if (y <= from) return i;
      if (y < to) return i + (y - from) / Math.max(1, to - from);
    }
    return Math.max(0, s.length - 1);
  }

  /** Cuánto se ha pasado de una parada, en pantallas. */
  past(y: number, i: number): number {
    const s = this.stops[i];
    return s ? (y - s.a) / window.innerHeight : 0;
  }

  stop() {
    this.ro.disconnect();
  }
}
