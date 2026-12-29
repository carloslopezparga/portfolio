import { puestos } from "./generado/puestos";
import { figureOf, tool, type Work, work } from "./projects";
import type { L, StackRef } from "./types";

/** Una prueba: un proyecto y por qué cuenta para este puesto. */
export interface Proof {
  work: Work;
  /** Cuál de las cifras de su ficha encabeza la prueba. Sin ella, encabeza su estado. */
  figure?: number;
  /** Cuál de sus capturas sale. Sin ella, su portada. */
  shot?: string;
  text: L;
}

/**
 * Una página para cada tipo de puesto: /es/v2/para/<slug> y /v2/for/<slug>. Sirve para mandar, con cada candidatura, el enlace
 * que va al grano. No dice nada que no esté ya en una ficha o en el perfil: elige y ordena. Los textos, en contenido/puestos.
 */
export interface Role {
  id: string;
  /** Lo que va en la dirección. No se cambia después: puede estar en un correo. */
  slug: L;
  name: L;
  /** En la lista de la portada */
  line: L;
  /** Bajo el título, en su página */
  lead: L;
  /** Con qué nombres se anuncia este puesto en una oferta: quien selecciona busca el suyo */
  jobs: L;
  /** La figura que la abre: una parada de components/v2/threads/stations.ts, y qué representa */
  stop: string;
  figure: L;
  proof: Proof[];
  /** Qué más lo respalda: trabajos y estudios. `at`: a qué sección o proyecto lleva */
  back: { text: L; at?: string }[];
  stack: StackRef[];
  /** Las notas (contenido/notas) que le interesan a quien contrata para esto */
  read?: string[];
  more: Work[];
}

const w = (id: string): Work => {
  const x = work(id);
  if (!x) throw new Error(`contenido/puestos: no hay ningún proyecto «${id}»`);
  return x;
};

/** Como sale de contenido/puestos: los proyectos, por su id; las herramientas, por su nombre, y la figura, si es propia. */
export type RawRole = Omit<Role, "proof" | "more" | "stack" | "figure"> & { proof: (Omit<Proof, "work"> & { work: string })[]; more: string[]; stack: string[]; figure?: L };

export const roles: Role[] = puestos.map((r) => ({
  ...r,
  figure: r.figure ?? figureOf(r.stop),
  proof: r.proof.map((p) => ({ ...p, work: w(p.work) })),
  more: r.more.map(w),
  stack: r.stack.map(tool),
}));

export const roleBySlug = (lang: "en" | "es", slug: string) => roles.find((r) => r.slug[lang] === slug);
