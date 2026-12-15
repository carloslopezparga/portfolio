"use client";

import { createStore } from "@/lib/ui-bus";

/** Whether the console is open, and a question waiting to be sent when it mounts. */
export const agentUI = createStore<{ open: boolean; pending: string | null; seq: number }>({ open: false, pending: null, seq: 0 });

/** What had focus when the console was asked for (the hero bar, the ⌘K launcher…): focus goes back there on close. */
let opener: HTMLElement | null = null;

export function askAgent(question?: string) {
  const el = document.activeElement;
  if (el instanceof HTMLElement && el !== document.body && !el.closest(".agent-console")) opener = el;
  agentUI.set((s) => ({ open: true, pending: question?.trim() || null, seq: s.seq + 1 }));
}

export function takeOpener(): HTMLElement | null {
  const el = opener;
  opener = null;
  return el?.isConnected ? el : null;
}

export const preloadConsole = () => import("@/components/agent/AgentConsole");
