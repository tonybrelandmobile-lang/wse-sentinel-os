// functions/api/health/modules.js
// Server-side readiness probe for Lightning Round, Paper Trade (Arena Bowl), and Digital Twin.

const TABLES = {
  quotes: "playbook_tickers",
  snapshots: "signal_snapshots",
  outcomes: "signal_outcomes",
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
        error: res.status === 404 || txt.includes("does not exist")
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

function ageMinutes(iso) {
  if (!iso) return Infinity;
  return Math.max(0, (Date.now() - new Date(iso).getTime()) / 60000);
}

export async function onRequestGet({ env }) {
  const market = getEasternMarketState();
  const [quotes, snapshots, outcomes] = await Promise.all([
    queryLatestTimestamp(env, TABLES.quotes, "updated_at"),
    queryLatestTimestamp(env, TABLES.snapshots, "captured_at"),
    queryLatestTimestamp(env, TABLES.outcomes, "last_graded_at"),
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

  const agentOk = Boolean(snapshots.ok && snapshots.timestamp);
  const agentDetail = !snapshots.ok
    ? snapshots.error
    : !snapshots.timestamp
      ? "0 L0-L4 signal snapshots logged yet"
      : `Last snapshot captured ${snapshots.timestamp}`;

  const graderOk = Boolean(outcomes.ok && outcomes.timestamp);
  const graderDetail = !outcomes.ok
    ? outcomes.error
    : !outcomes.timestamp
      ? "EOD grader cron has not stamped signal_outcomes yet"
      : `Last EOD grade ${outcomes.timestamp}`;

  const dbOk = !quotes.missingEnv && (quotes.ok || snapshots.ok);
  const dbDetail = dbOk
    ? "Supabase service link active"
    : quotes.error || "Supabase unreachable";

  const lrReady = feedOk && agentOk && dbOk;
  const ptReady = feedOk && graderOk && dbOk;

  const resolveStatus = (allChecksPass) => {
    if (!allChecksPass) return "NOT_READY";
    return market.isRegularHours ? "READY" : "STANDBY";
  };

  const payload = {
    checked_at: new Date().toISOString(),
    market_open: market.isRegularHours,
    market_clock: market.label,
    lightning_round: {
      status: resolveStatus(lrReady),
      can_submit: lrReady && market.isRegularHours,
      checks: [
        { id: "live_feed", label: "Live Quote Feed", ok: feedOk, detail: feedDetail },
        { id: "agent_heartbeat", label: "Agent L0-L4 Heartbeat", ok: agentOk, detail: agentDetail },
        { id: "db_write", label: "Supabase Persistence", ok: dbOk, detail: dbDetail },
      ],
    },
    paper_trade: {
      status: resolveStatus(ptReady),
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
