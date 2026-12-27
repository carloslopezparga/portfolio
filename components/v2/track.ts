"use client";

/**
 * Traduce el scroll a una posición en el recorrido. Cada [data-stop] es una parada: mientras la sección llena la pantalla la
 * cámara se queda, y viaja en el tramo en que sale una y entra la siguiente.
 */
export class Track {
  private stops: { a: number; b: number }[] = [];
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
    this.stops = Array.from(document.querySelectorAll<HTMLElement>("[data-stop]")).map((el) => {
      const r = el.getBoundingClientRect();
      const top = r.top + y0;
      const a = top - vh * 0.06;
      return { a, b: Math.max(a + 1, top + r.height - vh * 0.94) };
    });
  }

  /** Posición en paradas (1,5 = a medio camino entre la segunda y la tercera). */
  at(y: number): number {
    const s = this.stops;
    if (!s.length || y <= s[0].b) return 0;
    for (let i = 0; i < s.length - 1; i++) {
      if (y <= s[i].b) return i;
      if (y < s[i + 1].a) return i + (y - s[i].b) / Math.max(1, s[i + 1].a - s[i].b);
    }
    return s.length - 1;
  }

  stop() {
    this.ro.disconnect();
  }
}
