// functions/api/admin/hitm-decision.js
// 2-Level HITM Decision Endpoint (Schema-Aligned)

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function getCookie(cookieHeader, name) {
  const match = (cookieHeader || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function isAuthorizedAdmin(request, env) {
  const bypassKey = env.ADMIN_BYPASS_KEY;
  if (!bypassKey) return false;
  const headerKey = request.headers.get("x-admin-key");
  if (headerKey && timingSafeEqual(headerKey, bypassKey)) return true;
  const adminCookie = getCookie(request.headers.get("Cookie") || "", "wse_admin_gate");
  return Boolean(adminCookie && timingSafeEqual(adminCookie, bypassKey));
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
    throw new Error(body?.message || body?.details || `Supabase HTTP ${res.status}`);
  }
  return body;
}

export async function onRequestPost({ request, env }) {
  if (!isAuthorizedAdmin(request, env)) {
    return json({ ok: false, error: "Unauthorized admin request" }, 401);
  }

  try {
    const { pick_id, level = "L1", decision, screened_by = "ADMIN" } = await request.json();
    const lvl = String(level).toUpperCase();
    const act = String(decision || "").toUpperCase();

    if (!pick_id) return json({ ok: false, error: "pick_id is required" }, 400);
    if (!["L1", "L2"].includes(lvl)) return json({ ok: false, error: "level must be L1 or L2" }, 400);
    if (!["APPROVE", "WATCH", "DECLINE", "REJECT", "SECURITY_FLAG"].includes(act)) {
      return json({ ok: false, error: "decision must be APPROVE, WATCH, DECLINE, or SECURITY_FLAG" }, 400);
    }

    const rows = await sbFetch(
      env,
      `lightning_picks?select=*&id=eq.${encodeURIComponent(pick_id)}&limit=1`
    );
    const pick = rows?.[0];
    if (!pick) return json({ ok: false, error: "Pick not found" }, 404);

    let nextStatus = pick.status;
    let pointsAwarded = Number(pick.points_awarded || 0);
    let l1Points = Number(pick.l1_points_awarded || 0);
    let pendingPoints = Number(pick.pending_points || 0);
    let pointsDelta = 0;
    let txType = null;

    if (act === "SECURITY_FLAG") {
      nextStatus = "SECURITY_FLAG";
      pendingPoints = 0;
    } else if (act === "WATCH") {
      nextStatus = "WATCH";
      pointsDelta = 25;
      pointsAwarded = Math.min(100, pointsAwarded + 25);
      pendingPoints = 0;
      txType = "WATCH";
    } else if (act === "DECLINE" || act === "REJECT") {
      nextStatus = "DECLINE";
      pendingPoints = 0;
      if (pointsAwarded >= 50) {
        pointsDelta = -50;
        pointsAwarded = Math.max(0, pointsAwarded - 50);
        txType = "HITM_DECLINE_REVERSAL";
      }
    } else if (act === "APPROVE" && lvl === "L1") {
      nextStatus = "HITM_RECOMMENDED";
      pointsDelta = 25;
      l1Points = 25;
      pointsAwarded = 25;
      pendingPoints = Math.max(0, pendingPoints - 25);
      txType = "L1_HITM";
    } else if (act === "APPROVE" && lvl === "L2") {
      nextStatus = "HITM_RECOMMENDED";
      pointsDelta = pendingPoints >= 50 ? 50 : 25;
      pointsAwarded = Math.min(100, pointsAwarded + pointsDelta);
      pendingPoints = 0;
      txType = "L2_PROMOTE";
    }

    // Snap points_awarded to allowed CHECK values: 0, 25, 50, 100
    if (![0, 25, 50, 100].includes(pointsAwarded)) {
      pointsAwarded = pointsAwarded > 50 ? 100 : pointsAwarded > 25 ? 50 : pointsAwarded > 0 ? 25 : 0;
    }

    // 1. Update lightning_picks
    const updated = await sbFetch(env, `lightning_picks?id=eq.${encodeURIComponent(pick_id)}`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        status: nextStatus,
        points_awarded: pointsAwarded,
        l1_points_awarded: l1Points,
        pending_points: pendingPoints,
      }),
    });

    // 2. Credit or reverse member_points_ledger when delta is valid (-50, 25, 50)
    if (txType && [-50, 25, 50].includes(pointsDelta)) {
      const ledgerRow = {
        pick_id: pick.id,
        ticker: pick.ticker,
        tx_type: txType,
        points_delta: pointsDelta,
      };
      if (pick.user_id) ledgerRow.user_id = pick.user_id;

      await sbFetch(env, "member_points_ledger", {
        method: "POST",
        body: JSON.stringify(ledgerRow),
      });
    }

    // 3. Log declines into recently_screened_tickers
    if (act === "DECLINE" || act === "REJECT") {
      await sbFetch(env, "recently_screened_tickers", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify({
          ticker: pick.ticker,
          disposition: `${lvl}_DECLINE`,
          screened_by: String(screened_by),
          screened_at: new Date().toISOString(),
        }),
      }).catch(() => {});
    }

    return json({
      ok: true,
      pick: updated?.[0] || null,
      ledger_tx: txType ? { tx_type: txType, points_delta: pointsDelta } : null,
    });
  } catch (err) {
    return json({ ok: false, error: err?.message || "HITM decision failed" }, 500);
  }
} 
