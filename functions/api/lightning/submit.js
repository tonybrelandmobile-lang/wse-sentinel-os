 // functions/api/lightning/submit.js
// Lightning Round 3-State / 2-Level HITM Submission Endpoint (Schema-Aligned)

const DAILY_LIMIT = 3;
const REPEAT_LOCK_DAYS = 30;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function getEasternDateString(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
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
  try {
    const payload = await request.json();
    const rawUserId = String(payload.user_id || "").trim();
    const userId = UUID_RE.test(rawUserId) ? rawUserId : null;
    const memberHandle = String(payload.member_handle || payload.member_id || "").trim();
    const rawInput = String(payload.raw_input || payload.rationale || payload.ticker || "").trim().slice(0, 500);
    const ticker = String(payload.ticker || "").trim().toUpperCase().replace(/[^A-Z0-9.-]/g, "");

    if (!userId && !memberHandle) {
      return json({ ok: false, error: "user_id (UUID) or member_handle is required" }, 400);
    }
    if (!ticker || ticker.length > 8) {
      return json({ ok: false, error: "Valid ticker is required" }, 400);
    }

    const ownerFilter = userId
      ? `user_id=eq.${encodeURIComponent(userId)}`
      : `member_handle=eq.${encodeURIComponent(memberHandle)}`;

    // 1. Enforce 3 daily picks per member (ET calendar day)
    const pickDateEt = getEasternDateString();
    const todaysPicks = await sbFetch(
      env,
      `lightning_picks?select=id&${ownerFilter}&pick_date_et=eq.${encodeURIComponent(pickDateEt)}`
    );
    if (todaysPicks.length >= DAILY_LIMIT) {
      return json({ ok: false, error: `Daily limit reached (${DAILY_LIMIT} picks per day)` }, 429);
    }

    // 2. Enforce 30-day repeat lock per member + ticker
    const lockCutoff = new Date(Date.now() - REPEAT_LOCK_DAYS * 86400000).toISOString();
    const recentSame = await sbFetch(
      env,
      `lightning_picks?select=id,created_at&${ownerFilter}&ticker=eq.${encodeURIComponent(ticker)}&created_at=gte.${encodeURIComponent(lockCutoff)}&limit=1`
    );
    if (recentSame.length > 0) {
      const lockedUntil = new Date(new Date(recentSame[0].created_at).getTime() + REPEAT_LOCK_DAYS * 86400000).toISOString();
      return json({
        ok: false,
        error: `${ticker} is under 30-day repeat lock for this member`,
        locked_until: lockedUntil,
      }, 409);
    }

    // 3. Evaluate 3-State Routing (Active Playbook -> Recently Screened -> Net-New HITM)
    const [activePlay, recentlyScreened] = await Promise.all([
      sbFetch(env, `playbook_tickers?select=ticker&ticker=eq.${encodeURIComponent(ticker)}&limit=1`),
      sbFetch(env, `recently_screened_tickers?select=ticker,disposition&ticker=eq.${encodeURIComponent(ticker)}&limit=1`),
    ]);

    const lockUntilDate = new Date(Date.now() + REPEAT_LOCK_DAYS * 86400000).toISOString().slice(0, 10);
    let status = "HITM_PENDING";
    let routingState = "NET_NEW_DISCOVERY";
    let pendingPoints = 50;
    let lockInfo = `30-day repeat lock until ${lockUntilDate}`;

    if (activePlay.length > 0) {
      status = "DECLINE";
      routingState = "ALREADY_ON_PLAYBOOK";
      pendingPoints = 0;
      lockInfo = `Auto-declined: active on Playbook (locked until ${lockUntilDate})`;
    } else if (recentlyScreened.length > 0) {
      status = "HITM_PENDING";
      routingState = "RECENTLY_SCREENED";
      pendingPoints = 25;
      lockInfo = `Recently screened (${recentlyScreened[0].disposition || "prior review"}); locked until ${lockUntilDate}`;
    }

    // 4. Persist pick in lightning_picks
    const row = {
      member_handle: memberHandle || "member",
      ticker,
      raw_input: rawInput,
      pick_date_et: pickDateEt,
      status,
      points_awarded: 0,
      l1_points_awarded: 0,
      pending_points: pendingPoints,
      lock_info: lockInfo,
    };
    if (userId) row.user_id = userId;

    const inserted = await sbFetch(env, "lightning_picks", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(row),
    });

    return json({
      ok: true,
      routing_state: routingState,
      pick: inserted?.[0] || null,
      daily_remaining: Math.max(0, DAILY_LIMIT - (todaysPicks.length + 1)),
    }, 201);
  } catch (err) {
    return json({ ok: false, error: err?.message || "Submission failed" }, 500);
  }
}
