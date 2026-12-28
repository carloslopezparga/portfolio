import Anthropic from "@anthropic-ai/sdk";
import { parseMessages, type ChatMessage } from "@/lib/agent/request";
import { asPage, asRole, asSite, type Site } from "@/lib/agent/site";
import { agentTools, validateAction } from "@/lib/agent/tools";
import { systemPrompt } from "@/lib/agent/system-prompt";
import { checkRateLimit } from "@/lib/ratelimit";

/**
 * POST /api/chat — streams the agent's answer as NDJSON lines:
 *   {"t":"text","v":"…"}       text delta
 *   {"t":"action","a":{…}}     a UI action for the browser to run (whitelisted)
 *   {"t":"error","code":"…"}   refusal | busy | server
 *   {"t":"done","actions":n}
 */

const MODEL = "claude-haiku-5-5";
const MAX_ACTIONS = 3;
const MAX_TURNS = MAX_ACTIONS + 1;

const json = (status: number, error: string) =>
  new Response(JSON.stringify({ error }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return json(503, "offline");

  let messages: ChatMessage[] | null = null;
  let site: Site = "v1";
  let page: string | null = null;
  let role: ReturnType<typeof asRole> = null;
  try {
    const body: unknown = await req.json();
    messages = parseMessages(body);
    const at = body as { site?: unknown; page?: unknown; role?: unknown } | null;
    site = asSite(at?.site);
    page = asPage(site, at?.page);
    role = asRole(site, at?.role);
  } catch {
    messages = null;
  }
  if (!messages) return json(400, "invalid");

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "anon";
  const rl = await checkRateLimit(ip);
  if (!rl.ok) {
    // per IP: 429 (the console says "try again in a few minutes"); the daily cap for everyone: 503, so it says offline and gives the email
    const res = rl.reason === "cap" ? json(503, "cap") : json(429, "rate");
    res.headers.set("Retry-After", String(Math.max(1, Math.ceil((rl.reset - Date.now()) / 1000))));
    return res;
  }

  const client = new Anthropic();
  const tools = agentTools(site);
  const system: Anthropic.TextBlockParam[] = [{ type: "text", text: systemPrompt(site), cache_control: { type: "ephemeral" } }];
  // apart from the cached text, so that it stays the same for everyone
  if (page) system.push({ type: "text", text: `The visitor is on the page of project [${page}] right now: "it" or "this project" means that one, and there is no need to open it.` });
  if (role) system.push({ type: "text", text: `The visitor is on the page for people hiring for: ${role.name.en} (${role.jobs.en}). Lead with what matters for that, and use these projects first: ${[...role.proof.map((p) => p.work.id), ...role.more.map((w) => w.id)].join(", ")}. Do not claim anything beyond the facts above.` });
  const convo: Anthropic.MessageParam[] = messages.map((m) => ({ role: m.role, content: m.content }));
  const encoder = new TextEncoder();

  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (obj: unknown) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      let actions = 0;
      let jsonRetries = 0;
      try {
        for (let turn = 0; turn < MAX_TURNS; turn++) {
          const stream = client.messages.stream(
            {
              model: MODEL,
              max_tokens: 400,
              system,
              tools,
              tool_choice: actions >= MAX_ACTIONS ? { type: "none" } : { type: "auto" },
              output_config: { effort: "low" },
              messages: convo,
            },
            { signal: req.signal },
          );
          stream.on("text", (delta) => send({ t: "text", v: delta }));

          let message: Anthropic.Message;
          try {
            message = await stream.finalMessage();
            jsonRetries = 0;
          } catch (err) {
            // Only an unparseable tool input is retried (eager input streaming); API errors propagate.
            if (err instanceof Anthropic.APIError || req.signal.aborted || jsonRetries++ >= 1) throw err;
            continue;
          }

          if (message.stop_reason === "refusal") {
            send({ t: "error", code: "refusal" });
            break;
          }
          const uses = message.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
          if (uses.length === 0) break;
          // A tool input cut off at max_tokens can still look valid: never run it.
          if (message.stop_reason === "max_tokens") break;

          convo.push({ role: "assistant", content: message.content });
          const results: Anthropic.ToolResultBlockParam[] = uses.map((use) => {
            if (actions >= MAX_ACTIONS) {
              return { type: "tool_result", tool_use_id: use.id, is_error: true, content: "Action limit reached for this answer." };
            }
            const v = validateAction(use.name, use.input, site);
            if (!v.ok) return { type: "tool_result", tool_use_id: use.id, is_error: true, content: v.error };
            actions++;
            send({ t: "action", a: v.action });
            return { type: "tool_result", tool_use_id: use.id, content: "Done: the page shows it now." };
          });
          convo.push({ role: "user", content: results });
        }
        send({ t: "done", actions });
      } catch (err) {
        if (!req.signal.aborted) {
          send({ t: "error", code: err instanceof Anthropic.RateLimitError || err instanceof Anthropic.InternalServerError ? "busy" : "server" });
          if (!(err instanceof Anthropic.APIError)) console.error("chat stream failed", err);
        }
      } finally {
        try {
          controller.close();
        } catch {}
      }
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
