// functions/api/lightning/submit.js
// Lightning Round 3-State / 2-Level HITM Submission Endpoint

const DAILY_LIMIT = 3;
const REPEAT_LOCK_DAYS = 30;

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function getEasternDayStartIso(now = new Date()) {
  const etDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return new Date(`${etDate}T00:00:00-05:00`).toISOString();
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
  try {
    const payload = await request.json();
    const memberId = String(payload.member_id || "").trim();
    const ticker = String(payload.ticker || "").trim().toUpperCase().replace(/[^A-Z0-9.-]/g, "");
    const rationale = String(payload.rationale || "").trim().slice(0, 500);

    if (!memberId) return json({ ok: false, error: "member_id is required" }, 400);
    if (!ticker || ticker.length > 8) return json({ ok: false, error: "Valid ticker is required" }, 400);

    // 1. Enforce 3 daily picks per member (ET calendar day)
    const dayStart = getEasternDayStartIso();
    const todaysPicks = await sbFetch(
      env,
      `lightning_picks?select=id&member_id=eq.${encodeURIComponent(memberId)}&created_at=gte.${encodeURIComponent(dayStart)}`
    );
    if (todaysPicks.length >= DAILY_LIMIT) {
      return json({ ok: false, error: `Daily limit reached (${DAILY_LIMIT} picks per day)` }, 429);
    }

    // 2. Enforce 30-day repeat lock per member + ticker
    const lockCutoff = new Date(Date.now() - REPEAT_LOCK_DAYS * 86400000).toISOString();
    const recentSame = await sbFetch(
      env,
      `lightning_picks?select=id,created_at&member_id=eq.${encodeURIComponent(memberId)}&ticker=eq.${encodeURIComponent(ticker)}&created_at=gte.${encodeURIComponent(lockCutoff)}&limit=1`
    );
    if (recentSame.length > 0) {
      return json({
        ok: false,
        error: `${ticker} is under 30-day repeat lock for this member`,
        locked_until: new Date(new Date(recentSame[0].created_at).getTime() + REPEAT_LOCK_DAYS * 86400000).toISOString(),
      }, 409);
    }

    // 3. Evaluate 3-State Routing (Playbook Active -> Recently Screened -> Net-New HITM)
    const [activePlay, recentlyScreened] = await Promise.all([
      sbFetch(env, `playbook_tickers?select=ticker&ticker=eq.${encodeURIComponent(ticker)}&limit=1`),
      sbFetch(env, `recently_screened_tickers?select=ticker&ticker=eq.${encodeURIComponent(ticker)}&limit=1`),
    ]);

    let status = "PENDING_L1_HITM";
    let routingState = "NET_NEW_DISCOVERY";
    let l1PointsAwarded = 0;
    let pendingPoints = 50;

    if (activePlay.length > 0) {
      status = "REJECTED_ACTIVE_PLAYBOOK";
      routingState = "ALREADY_ON_PLAYBOOK";
      l1PointsAwarded = 0;
      pendingPoints = 0;
    } else if (recentlyScreened.length > 0) {
      status = "PENDING_L1_HITM";
      routingState = "RECENTLY_SCREENED";
      l1PointsAwarded = 0;
      pendingPoints = 25;
    }

    // 4. Persist pick in lightning_picks
    const inserted = await sbFetch(env, "lightning_picks", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        member_id: memberId,
        ticker,
        rationale,
        status,
        l1_points_awarded: l1PointsAwarded,
        pending_points: pendingPoints,
      }),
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
