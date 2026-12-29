"use client";

import { useCopy } from "./copied";

/** Copia el correo. Si no se puede de ninguna manera, abre el programa de correo. */
export function CopyEmail({ email, copy, copied }: { email: string; copy: string; copied: string }) {
  const [ok, put] = useCopy();
  return (
    <button
      type="button"
      className="btn"
      onClick={async () => {
        if (!(await put(email))) window.location.href = `mailto:${email}`;
      }}
    >
      <span aria-live="polite">{ok ? copied : copy}</span>
    </button>
  );
}
