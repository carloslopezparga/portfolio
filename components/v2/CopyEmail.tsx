"use client";

import { useEffect, useRef, useState } from "react";

export function CopyEmail({ email, copy, copied }: { email: string; copy: string; copied: string }) {
  const [ok, setOk] = useState(false);
  const t = useRef(0);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return (
    <button
      type="button"
      className="btn"
      onClick={() =>
        navigator.clipboard.writeText(email).then(
          () => {
            setOk(true);
            window.clearTimeout(t.current);
            t.current = window.setTimeout(() => setOk(false), 2200);
          },
          () => (window.location.href = `mailto:${email}`),
        )
      }
    >
      <span aria-live="polite">{ok ? copied : copy}</span>
    </button>
  );
}
