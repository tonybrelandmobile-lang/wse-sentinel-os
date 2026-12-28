// functions/api/admin/hitm-queue.js
// Admin HITM Queue Read Endpoint (Schema-Aligned)

const ALLOWED_STATUSES = new Set([
  "HITM_PENDING",
  "HITM_RECOMMENDED",
  "WATCH",
  "DECLINE",
  "SECURITY_FLAG",
]);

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

async function sbFetch(env, path) {
  const key = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env.SUPABASE_URL || !key) {
    throw new Error("Missing SUPABASE_URL or service key");
  }
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new Error(body?.message || body?.details || `Supabase HTTP ${res.status}`);
  }
  return body;
}

export async function onRequestGet({ request, env }) {
  if (!isAuthorizedAdmin(request, env)) {
    return json({ ok: false, error: "Unauthorized admin request" }, 401);
  }

  try {
    const url = new URL(request.url);
    const statusParam = String(url.searchParams.get("status") || "OPEN").toUpperCase();
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit") || 100)));

    let filter = "";
    if (statusParam === "OPEN") {
      filter = "&status=in.(HITM_PENDING,HITM_RECOMMENDED)";
    } else if (ALLOWED_STATUSES.has(statusParam)) {
      filter = `&status=eq.${encodeURIComponent(statusParam)}`;
    }

    const cols =
      "id,user_id,member_handle,ticker,raw_input,pick_date_et,status,points_awarded,l1_points_awarded,pending_points,lock_info,created_at";
    const picks = await sbFetch(
      env,
      `lightning_picks?select=${cols}${filter}&order=created_at.desc&limit=${limit}`
    );

    return json({
      ok: true,
      filter: statusParam,
      count: picks.length,
      picks,
    });
  } catch (err) {
    return json({ ok: false, error: err?.message || "Failed to load HITM queue" }, 500);
  }
}
