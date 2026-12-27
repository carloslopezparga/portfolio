"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/prefs";
import { stageAct, stageLive } from "./stage-bus";
import { TASK } from "./world/task";

export interface TaskView {
  id: string;
  label: string;
  where: string;
  steps: [string, string, string];
}

/** Elige una tarea manual, entra en la cinta y los tres puestos cuentan qué pasó con ella. Los tiempos son los de la escena. */
export function Tasks({ tasks, steps, legend }: { tasks: TaskView[]; steps: [string, string, string]; legend: string }) {
  const [i, setI] = useState(0);
  const [done, setDone] = useState(3);
  const timers = useRef<number[]>([]);
  const gap = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const clear = () => timers.current.forEach((t) => window.clearTimeout(t));
  useEffect(() => clear, []);

  const send = (n: number) => {
    clear();
    setI(n);
    // en el móvil los botones tapan la cinta: baja hasta que se vea
    if (window.innerWidth / window.innerHeight < 0.95) gap.current?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    if (reduced || !stageLive()) return setDone(3);
    setDone(0);
    stageAct("linea", "task", n);
    timers.current = [TASK.detect, TASK.automate + 0.5, TASK.measure + 0.3].map((s, k) => window.setTimeout(() => setDone(k + 1), s * 1000));
  };
  const t = tasks[i];
  return (
    <>
      <fieldset className="tasks">
        <legend>{legend}</legend>
        <div>
          {tasks.map((x, n) => (
            <button key={x.id} type="button" aria-pressed={n === i} onClick={() => send(n)}>
              {x.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="line-gap" aria-hidden="true" ref={gap} />
      <div className="steps">
        <p className="where">{t.where}</p>
        <ol>
        {steps.map((s, k) => (
          <li key={s} data-on={done > k ? "" : undefined}>
            <h3>{s}</h3>
            <p>{t.steps[k]}</p>
          </li>
        ))}
        </ol>
      </div>
      <p className="sr-only" aria-live="polite">
        {done === 3 ? `${t.label}. ${steps.map((s, k) => `${s}: ${t.steps[k]}`).join(" ")}` : ""}
      </p>
    </>
  );
}
