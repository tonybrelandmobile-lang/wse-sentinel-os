// functions/api/admin/hitm-decision.js
// 2-Level HITM Decision Endpoint (L1 Screening -> L2 Admin Final Promotion)

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function isAuthorizedAdmin(request, env) {
  const bypassKey = env.ADMIN_BYPASS_KEY;
  if (!bypassKey) return false;
  const headerKey = request.headers.get("x-admin-key");
  const cookie = request.headers.get("cookie") || "";
  const hasCookie = cookie.split(";").some((c) => c.trim() === `wse_admin_gate=${bypassKey}`);
  return headerKey === bypassKey || hasCookie;
}

async function sbFetch(env, path, options = {}) {
  const key = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env.SUPABASE_URL || !key) {
    throw new Error("Missing SUPABASE_URL or service key");
  }
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new Error(body?.message || `Supabase HTTP ${res.status}`);
  }
  return body;
}

export async function onRequestPost({ request, env }) {
  if (!isAuthorizedAdmin(request, env)) {
    return json({ ok: false, error: "Unauthorized admin request" }, 401);
  }

  try {
    const { pick_id, level, decision, notes = "" } = await request.json();
    const lvl = String(level || "").toUpperCase();
    const act = String(decision || "").toUpperCase();

    if (!pick_id) return json({ ok: false, error: "pick_id is required" }, 400);
    if (!["L1", "L2"].includes(lvl)) return json({ ok: false, error: "level must be L1 or L2" }, 400);
    if (!["APPROVE", "REJECT"].includes(act)) return json({ ok: false, error: "decision must be APPROVE or REJECT" }, 400);

    const rows = await sbFetch(
      env,
      `lightning_picks?select=*&id=eq.${encodeURIComponent(pick_id)}&limit=1`
    );
    const pick = rows?.[0];
    if (!pick) return json({ ok: false, error: "Pick not found" }, 404);

    let nextStatus = pick.status;
    let l1Points = Number(pick.l1_points_awarded || 0);
    let pendingPoints = Number(pick.pending_points || 0);
    let pointsDelta = 0;
    let ledgerReason = "";

    if (lvl === "L1") {
      if (act === "APPROVE") {
        pointsDelta = 25;
        l1Points = 25;
        pendingPoints = Math.max(0, pendingPoints - 25);
        nextStatus = "PENDING_L2_ADMIN";
        ledgerReason = `HITM L1 Approved (${pick.ticker})`;
      } else {
        nextStatus = "REJECTED_L1";
        pendingPoints = 0;
      }
    } else if (lvl === "L2") {
      if (act === "APPROVE") {
        pointsDelta = pendingPoints > 0 ? pendingPoints : 25;
        pendingPoints = 0;
        nextStatus = "APPROVED_L2_PROMOTED";
        ledgerReason = `HITM L2 Admin Promoted (${pick.ticker})`;
      } else {
        nextStatus = "REJECTED_L2";
        pendingPoints = 0;
      }
    }

    // 1. Update lightning_picks
    const updated = await sbFetch(env, `lightning_picks?id=eq.${encodeURIComponent(pick_id)}`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        status: nextStatus,
        l1_points_awarded: l1Points,
        pending_points: pendingPoints,
      }),
    });

    // 2. Credit member_points_ledger when points are awarded
    if (pointsDelta > 0) {
      await sbFetch(env, "member_points_ledger", {
        method: "POST",
        body: JSON.stringify({
          member_id: pick.member_id,
          pick_id: pick.id,
          points: pointsDelta,
          reason: notes ? `${ledgerReason}: ${notes}` : ledgerReason,
        }),
      });
    }

    // 3. Log L1 rejections into recently_screened_tickers so repeat submissions route at 25 pts
    if (lvl === "L1" && act === "REJECT") {
      await sbFetch(env, "recently_screened_tickers", {
        method: "POST",
        headers: { Prefer: "resolution=ignore-duplicates" },
        body: JSON.stringify({ ticker: pick.ticker }),
      }).catch(() => {});
    }

    return json({
      ok: true,
      pick: updated?.[0] || null,
      points_awarded_now: pointsDelta,
    });
  } catch (err) {
    return json({ ok: false, error: err?.message || "HITM decision failed" }, 500);
  }
}
