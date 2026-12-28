// functions/api/health/modules.js
// Server-side readiness probe for Lightning Round, HITM Queue, and Paper Trade (Arena Bowl).

const TABLES = {
  quotes: "playbook_tickers",
  outcomes: "signal_outcomes",
  lightningPicks: "lightning_picks",
  screened: "recently_screened_tickers",
};

const MAX_INTRADAY_STALE_MIN = 20;
const MAX_CLOSED_STALE_HOURS = 96;

function getEasternMarketState(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const day = map.weekday;
  const mins = parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10);

  const isWeekday = !["Sat", "Sun"].includes(day);
  const isRegularHours = isWeekday && mins >= 9 * 60 + 30 && mins < 16 * 60;
  return { isRegularHours, label: `${day} ${map.hour}:${map.minute} ET` };
}

async function queryLatestTimestamp(env, table, col) {
  const secretKey = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env.SUPABASE_URL || !secretKey) {
    return { ok: false, missingEnv: true, error: "Missing SUPABASE_URL or service key" };
  }

  try {
    const url = `${env.SUPABASE_URL}/rest/v1/${table}?select=${col}&order=${col}.desc&limit=1`;
    const res = await fetch(url, {
      headers: {
        apikey: secretKey,
        Authorization: `Bearer ${secretKey}`,
      },
    });

    if (!res.ok) {
      const txt = await res.text();
      return {
        ok: false,
        status: res.status,
        error:
          res.status === 404 || txt.includes("does not exist")
            ? `Table "${table}" not found (run v5.1 SQL migration)`
            : `Supabase HTTP ${res.status}`,
      };
    }

    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0 || !rows[0][col]) {
      return { ok: true, count: 0, timestamp: null };
    }
    return { ok: true, count: rows.length, timestamp: rows[0][col] };
  } catch (err) {
    return { ok: false, error: err?.message || "Supabase fetch failed" };
  }
}

async function probeTable(env, table) {
  const secretKey = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env.SUPABASE_URL || !secretKey) {
    return { ok: false, missingEnv: true, error: "Missing SUPABASE_URL or service key" };
  }

  try {
    const url = `${env.SUPABASE_URL}/rest/v1/${table}?select=*&limit=1`;
    const res = await fetch(url, {
      headers: {
        apikey: secretKey,
        Authorization: `Bearer ${secretKey}`,
        Prefer: "count=exact",
      },
    });

    if (!res.ok) {
      const txt = await res.text();
      return {
        ok: false,
        status: res.status,
        error:
          res.status === 404 || txt.includes("does not exist")
            ? `Table "${table}" not found`
            : `Supabase HTTP ${res.status}`,
      };
    }

    const contentRange = res.headers.get("content-range") || "";
    const totalMatch = contentRange.match(/\/(\d+)$/);
    const rows = await res.json();
    const count = totalMatch ? parseInt(totalMatch[1], 10) : Array.isArray(rows) ? rows.length : 0;
    return { ok: true, count };
  } catch (err) {
    return { ok: false, error: err?.message || "Supabase fetch failed" };
  }
}

function ageMinutes(iso) {
  if (!iso) return Infinity;
  return Math.max(0, (Date.now() - new Date(iso).getTime()) / 60000);
}

export async function onRequestGet({ env }) {
  const market = getEasternMarketState();
  const [quotes, outcomes, hitmQueue, repeatLock] = await Promise.all([
    queryLatestTimestamp(env, TABLES.quotes, "updated_at"),
    queryLatestTimestamp(env, TABLES.outcomes, "last_graded_at"),
    probeTable(env, TABLES.lightningPicks),
    probeTable(env, TABLES.screened),
  ]);

  const staleLimitMin = market.isRegularHours
    ? MAX_INTRADAY_STALE_MIN
    : MAX_CLOSED_STALE_HOURS * 60;

  const quoteAge = ageMinutes(quotes.timestamp);
  const feedOk = Boolean(quotes.ok && quotes.timestamp && quoteAge <= staleLimitMin);
  const feedDetail = !quotes.ok
    ? quotes.error
    : !quotes.timestamp
      ? `0 rows in "${TABLES.quotes}" — awaiting live Worker sync`
      : quoteAge > staleLimitMin
        ? `Stale quotes (${Math.round(quoteAge)}m old; last sync ${quotes.timestamp})`
        : `Fresh real print (${Math.round(quoteAge)}m ago)`;

  const graderOk = Boolean(outcomes.ok && outcomes.timestamp);
  const graderDetail = !outcomes.ok
    ? outcomes.error
    : !outcomes.timestamp
      ? "EOD grader cron has not stamped signal_outcomes yet"
      : `Last EOD grade ${outcomes.timestamp}`;

  const hitmOk = Boolean(hitmQueue.ok);
  const hitmDetail = hitmOk
    ? `Live HITM queue active (${hitmQueue.count} row${hitmQueue.count === 1 ? "" : "s"})`
    : hitmQueue.error;

  const lockOk = Boolean(repeatLock.ok);
  const lockDetail = lockOk
    ? `30-day repeat lock active (${repeatLock.count} tracked)`
    : repeatLock.error;

  const dbOk = !hitmQueue.missingEnv && (hitmQueue.ok || quotes.ok);
  const dbDetail = dbOk
    ? "Supabase service link active"
    : hitmQueue.error || quotes.error || "Supabase unreachable";

  const lrReady = hitmOk && lockOk && dbOk;
  const ptReady = feedOk && graderOk && dbOk;

  const resolveMarketStatus = (allChecksPass) => {
    if (!allChecksPass) return "NOT_READY";
    return market.isRegularHours ? "READY" : "STANDBY";
  };

  const payload = {
    checked_at: new Date().toISOString(),
    market_open: market.isRegularHours,
    market_clock: market.label,
    lightning_round: {
      status: lrReady ? "READY" : "NOT_READY",
      can_submit: lrReady, // 24/7 member submissions; swap to `lrReady && market.isRegularHours` to restrict to market hours
      checks: [
        { id: "hitm_queue", label: "HITM Admin Queue", ok: hitmOk, detail: hitmDetail },
        { id: "repeat_lock", label: "30-Day Repeat Lock", ok: lockOk, detail: lockDetail },
        { id: "db_write", label: "Supabase Persistence", ok: dbOk, detail: dbDetail },
      ],
    },
    paper_trade: {
      status: resolveMarketStatus(ptReady),
      can_trade: ptReady && market.isRegularHours,
      checks: [
        { id: "live_quotes", label: "Live Quote Anchor", ok: feedOk, detail: feedDetail },
        { id: "eod_grader", label: "EOD Outcome Grader", ok: graderOk, detail: graderDetail },
        { id: "ledger_write", label: "Arena Bowl Ledger", ok: dbOk, detail: dbDetail },
      ],
    },
  };

  return new Response(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
} 
