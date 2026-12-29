import { getUser, type User } from "@/lib/auth";
import { q, one, id } from "@/lib/db";
import { json, bad, body, rateLimit } from "@/lib/http";
import { entitlements } from "@/lib/plans";
import { CapError, getMeter } from "@/lib/gateway";
import { screenIdea } from "@/lib/build/safety";
import {
  getProto, patchIdea, draftPrototype, saveVersion, playground, generateInputs, replaceInputs,
  startRun, resumeRun, runJudge, draftJudge, estimateRun, type Version, type Input, type Run,
} from "@/lib/build/engine";

type Ctx = { params: Promise<{ id: string }> };

async function gate(ctx: Ctx): Promise<{ u: User; p: NonNullable<Awaited<ReturnType<typeof getProto>>> } | Response> {
  const u = await getUser();
  if (!u || u.is_guest) return bad("Sign in first.", 401);
  if (!entitlements(u.plan).buildStudio && u.role === "learner") return bad("Build Studio is part of Pro.", 402, { upgrade: "/pricing" });
  const { id: pid } = await ctx.params;
  const p = await getProto(u, pid);
  if (!p) return bad("Prototype not found.", 404);
  return { u, p };
}

export async function GET(req: Request, ctx: Ctx) {
  const g = await gate(ctx);
  if (g instanceof Response) return g;
  const sp = new URL(req.url).searchParams;
  const oid = sp.get("outputs");
  if (oid) {
    const outs = await q(`select o.*, i.text, i.dims from run_outputs o join proto_inputs i on i.id=o.input_id join runs r on r.id=o.run_id where o.run_id=$1 and r.prototype_id=$2 order by i.position`, [oid, g.p.id]);
    return json({ outputs: outs });
  }
  const rid = sp.get("run");
  if (!rid) return bad("run required");
  const run = await one<Run>(`select * from runs where id=$1 and prototype_id=$2`, [rid, g.p.id]);
  if (!run) return bad("Run not found.", 404);
  return json({ run, meter: await getMeter(g.u.id) });
}

export async function POST(req: Request, ctx: Ctx) {
  const g = await gate(ctx);
  if (g instanceof Response) return g;
  const { u, p } = g;
  const b = await body<any>(req);
  const owner = p.user_id === u.id;
  const writes = !["estimate"].includes(b.action);
  if (writes && !owner) return bad("Only the owner can change this prototype.", 403);
  try {
    switch (b.action) {
      case "idea": {
        const idea = b.idea ?? {};
        const text = Object.values(idea).filter((x) => typeof x === "string").join(" ");
        const s = screenIdea(text);
        if (s.blocked) return bad(`This touches a blocked topic (${s.blocked}).`, 422);
        const clean: Record<string, string> = {};
        for (const k of ["name", "description", "users", "worstHarm", "neverDo", "firstCheck", "typical", "languages"]) if (typeof idea[k] === "string") clean[k] = idea[k].slice(0, 1500);
        await patchIdea(p.id, { ...clean, risk: s.risk });
        if (clean.name) await q(`update prototypes set name=$2 where id=$1`, [p.id, clean.name.slice(0, 80)]);
        return json({ ok: true, risk: s.risk });
      }
      case "draft": {
        if (!(await rateLimit(`draft:${u.id}`, 30, 3600))) return bad("Slow down a little.", 429);
        return json(await draftPrototype(u, p));
      }
      case "version": {
        const sp = String(b.systemPrompt ?? "").trim();
        if (sp.length < 20) return bad("The system prompt is too short.");
        const model = ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"].includes(b.model) ? b.model : "claude-haiku-5-5";
        const vid = await saveVersion(p, sp.slice(0, 20000), String(b.schema ?? "").slice(0, 8000), model, String(b.note ?? "").slice(0, 300));
        return json({ id: vid });
      }
      case "playground": {
        const text = String(b.text ?? "").trim().slice(0, 4000);
        if (!text) return bad("Type a test input.");
        return json(await playground(u, p, String(b.systemPrompt ?? ""), String(b.schema ?? ""), b.model ?? "claude-haiku-5-5", text));
      }
      case "generate": {
        const n = Math.max(10, Math.min(200, Number(b.n) || 60));
        const dims = (Array.isArray(b.dims) ? b.dims : [])
          .map((d: any) => ({ name: String(d.name ?? "").slice(0, 40), values: (Array.isArray(d.values) ? d.values : []).map((v: any) => String(v).slice(0, 60)).filter(Boolean).slice(0, 8) }))
          .filter((d: any) => d.name && d.values.length).slice(0, 4);
        return json(await generateInputs(u, p, dims, n));
      }
      case "inputs": {
        const list = (Array.isArray(b.list) ? b.list : []).filter((x: any) => x && typeof x.text === "string" && x.text.trim()).slice(0, 200);
        if (!list.length) return bad("No inputs found. The CSV needs a column named 'input'.");
        await replaceInputs(p.id, list.map((x: any) => ({ text: x.text.trim(), dims: x.dims ?? {} })));
        return json({ ok: true, count: list.length });
      }
      case "editInput": {
        await q(`update proto_inputs set text=$3 where id=$2 and prototype_id=$1`, [p.id, b.inputId, String(b.text ?? "").slice(0, 4000)]);
        return json({ ok: true });
      }
      case "deleteInput": {
        const used = await one<{ n: number }>(`select count(*)::int n from run_outputs where input_id=$1`, [b.inputId]);
        if (used?.n) return bad("This input was already run; keep it so versions stay comparable.");
        await q(`delete from proto_inputs where id=$2 and prototype_id=$1`, [p.id, b.inputId]);
        return json({ ok: true });
      }
      case "estimate": {
        const v = await one<Version>(`select * from prototype_versions where id=$1 and prototype_id=$2`, [b.versionId, p.id]);
        const inputs = await q<Input>(`select * from proto_inputs where prototype_id=$1`, [p.id]);
        if (!v) return bad("Save a version first.");
        return json({ credits: await estimateRun(p, v, inputs), n: inputs.length, meter: await getMeter(u.id) });
      }
      case "run": {
        const running = await one(`select id from runs where prototype_id=$1 and status='running'`, [p.id]);
        if (running) return bad("A run is already in progress.", 409);
        const v = await one<Version>(`select * from prototype_versions where id=$1 and prototype_id=$2`, [b.versionId, p.id]);
        const inputs = await q<Input>(`select * from proto_inputs where prototype_id=$1`, [p.id]);
        if (!v) return bad("Save a version first.");
        const est = await estimateRun(p, v, inputs);
        const meter = await getMeter(u.id);
        if (meter.left < Math.min(est, 50)) return bad("Not enough tokens left for this run.", 402, { meter, need: est });
        return json({ runId: await startRun(u, p, b.versionId) });
      }
      case "resume": {
        await resumeRun(u, p, b.runId);
        return json({ ok: true });
      }
      case "label": {
        const verdict = b.verdict === "pass" || b.verdict === "fail" ? b.verdict : null;
        await q(
          `update run_outputs o set verdict=$2, failure_type=$3, note=$4 from runs r where o.id=$1 and r.id=o.run_id and r.prototype_id=$5`,
          [b.outputId, verdict, verdict === "fail" ? String(b.failureType ?? "").slice(0, 80) || null : null, String(b.note ?? "").slice(0, 1000) || null, p.id],
        );
        return json({ ok: true });
      }
      case "copyLabels": {
        // carry labels forward where the output text is identical to an already-labeled output of the same input
        const r = await q(
          `update run_outputs o set verdict=src.verdict, failure_type=src.failure_type, note=src.note
             from run_outputs src join runs rs on rs.id=src.run_id
            where o.run_id=$1 and rs.prototype_id=$2 and src.run_id<>o.run_id and src.input_id=o.input_id
              and src.output=o.output and src.verdict is not null and o.verdict is null returning o.id`,
          [b.runId, p.id],
        );
        return json({ copied: r.length });
      }
      case "taxonomy": {
        const list = (Array.isArray(b.taxonomy) ? b.taxonomy : []).map((s: any) => String(s).trim().slice(0, 60)).filter(Boolean).slice(0, 15);
        await patchIdea(p.id, { taxonomy: list });
        return json({ ok: true });
      }
      case "coding": {
        await patchIdea(p.id, { codingNotes: b.codingNotes ?? {} });
        // apply axial coding: notes mapped to a failure type set the failure_type of matching outputs
        for (const [note, type] of Object.entries<string>(b.codingNotes ?? {})) {
          if (!type) continue;
          await q(`update run_outputs o set failure_type=$3 from runs r where r.id=o.run_id and r.prototype_id=$1 and o.note=$2 and o.verdict='fail'`, [p.id, note, type]);
        }
        return json({ ok: true });
      }
      case "setJudge": {
        const prompt = String(b.prompt ?? "").slice(0, 8000);
        if (prompt.length < 40) return bad("Judge prompt is empty.");
        await patchIdea(p.id, { judgePrompt: prompt });
        return json({ ok: true });
      }
      case "judgeDraft":
        return json({ prompt: draftJudge(p) });
      case "judge": {
        const prompt = String(b.prompt ?? "").trim();
        if (prompt.length < 40) return bad("Write a judge prompt first (at least a few lines).");
        return json(await runJudge(u, p, b.runId, prompt.slice(0, 8000)));
      }
      case "share": {
        if (b.on) {
          const slug = p.share_slug ?? id("").slice(0, 10);
          await q(`update prototypes set share_slug=$2 where id=$1`, [p.id, slug]);
          return json({ slug });
        }
        await q(`update prototypes set share_slug=null where id=$1`, [p.id]);
        return json({ slug: null });
      }
      case "capstone": {
        const labeled = await one<{ n: number }>(`select count(*)::int n from run_outputs o join runs r on r.id=o.run_id where r.prototype_id=$1 and o.verdict is not null`, [p.id]);
        if ((labeled?.n ?? 0) < 30) return bad("Label at least 30 outputs before submitting your capstone.");
        const r = await one(`update prototypes set capstone_status='submitted', updated_at=now() where id=$1 and coalesce(capstone_status,'') not in ('passed','submitted') returning id`, [p.id]);
        if (!r) return bad("Already submitted or passed.");
        return json({ ok: true });
      }
      case "report": {
        await patchIdea(p.id, { report: { summary: String(b.summary ?? "").slice(0, 4000) } });
        return json({ ok: true });
      }
      case "delete": {
        await q(`delete from prototypes where id=$1`, [p.id]);
        return json({ ok: true });
      }
      default:
        return bad("Unknown action.");
    }
  } catch (e) {
    if (e instanceof CapError) return bad("Your token allowance is used up. Add a top-up or wait for the reset.", 402, { meter: e.meter, need: e.need });
    return bad((e as Error).message || "Something went wrong.", 500);
  }
}
