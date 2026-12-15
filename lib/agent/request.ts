/**
 * Limits on what a visitor can send to the agent, shared by the console
 * (browser) and POST /api/chat (server), which enforces them again.
 * No server-only imports, so scripts/check-agent.mjs can test it.
 */

/** Longest question, in characters (the input's maxLength). */
export const MAX_QUESTION = 500;
/** Most messages in one request: the question plus the recent history. */
export const MAX_MESSAGES = 12;
/** Earlier answers sent back as history are cut to this length. */
const MAX_ASSISTANT = 3000;

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** Valid history: user/assistant in strict turns, starting and ending with the visitor; anything else is null. */
export function parseMessages(body: unknown): ChatMessage[] | null {
  const msgs = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(msgs) || msgs.length === 0 || msgs.length > MAX_MESSAGES) return null;
  const out: ChatMessage[] = [];
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i] as Partial<ChatMessage>;
    const expected = i % 2 === 0 ? "user" : "assistant";
    if (m?.role !== expected || typeof m.content !== "string") return null;
    const content = m.content.trim();
    if (!content) return null;
    if (m.role === "user" && content.length > MAX_QUESTION) return null;
    out.push({ role: m.role, content: content.slice(0, MAX_ASSISTANT) });
  }
  return out[out.length - 1].role === "user" ? out : null;
}
