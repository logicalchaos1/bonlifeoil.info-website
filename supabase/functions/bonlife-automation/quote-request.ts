// Emails a supplier a quote request from jeffrey@bonlifeoil.info (Resend). The request is
// written first to public.bonlife_quote_request; public.bonlife_send_quote_request(id)
// then calls this route with the cron secret, so every request is logged with its status.
import { db, env, json, verifyCron } from "../_shared/channels.ts";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const FROM = "Jeffrey | Bonlife Oil <jeffrey@bonlifeoil.info>";
const COPY = "jeffrey@bonlifeoil.info";

export default async function handle(req: Request): Promise<Response> {
  if (!(await verifyCron(req))) return json({ error: "unauthorized" }, 401);
  const { id } = await req.json().catch(() => ({}));
  if (!id) return json({ error: "missing id" }, 400);

  const supabase = db();
  const { data: q, error } = await supabase.from("bonlife_quote_request").select("*").eq("id", id).single();
  if (error || !q) return json({ error: `quote request ${id} not found` }, 404);
  if (q.status === "sent") return json({ ok: true, already: true });

  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.55;color:#111;max-width:620px;white-space:pre-line">${esc(q.body_text)}</div>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [q.to_email],
      bcc: [COPY],
      reply_to: COPY,
      subject: q.subject,
      text: q.body_text,
      html,
    }),
  });
  const out = await res.json().catch(() => ({}));
  await supabase
    .from("bonlife_quote_request")
    .update(res.ok
      ? { status: "sent", resend_id: out.id ?? null, sent_at: new Date().toISOString(), error: null }
      : { status: "failed", error: `Resend ${res.status}: ${JSON.stringify(out)}` })
    .eq("id", id);
  return res.ok ? json({ ok: true, resend_id: out.id }) : json({ error: out }, 502);
}
