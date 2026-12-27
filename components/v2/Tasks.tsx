"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/prefs";
import { hearStage, stageAct, stageLive } from "./stage-bus";

export interface TaskView {
  id: string;
  label: string;
  where: string;
  steps: [string, string, string];
}

/** Elige una tarea manual, entra en la cinta y los tres puestos cuentan qué pasó con ella. Los rótulos esperan a la escena; sin 3D, salen de golpe. */
export function Tasks({ tasks, steps, legend }: { tasks: TaskView[]; steps: [string, string, string]; legend: string }) {
  const [i, setI] = useState(0);
  const [done, setDone] = useState(3);
  const reduced = useReducedMotion();
  useEffect(() => hearStage((name, v) => name === "task" && setDone(v)), []);

  const send = (n: number) => {
    setI(n);
    if (reduced || !stageLive()) return setDone(3);
    setDone(0);
    stageAct("linea", "task", n);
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
      <div className="line-gap" aria-hidden="true" />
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
