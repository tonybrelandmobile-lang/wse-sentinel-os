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

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);

  // Always allow Stripe webhooks and Admin API routes through
  if (url.pathname.startsWith("/api/stripe/webhook") || url.pathname.startsWith("/api/admin/")) {
    return next();
  }

  // 1. Admin bypass via URL (?admin_key=...) -> sets 24h HttpOnly cookie
  const adminParam = url.searchParams.get("admin_key");
  if (adminParam && env.ADMIN_BYPASS_KEY && timingSafeEqual(adminParam, env.ADMIN_BYPASS_KEY)) {
    const cleanUrl = new URL(request.url);
    cleanUrl.searchParams.delete("admin_key");
    return new Response(null, {
      status: 302,
      headers: {
        Location: cleanUrl.toString(),
        "Cache-Control": "no-store, max-age=0",
        "Set-Cookie": `wse_admin_gate=${encodeURIComponent(env.ADMIN_BYPASS_KEY)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400`,
      },
    });
  }

  // 2. Beta tester bypass via URL (?beta_key=...) -> sets 7-day HttpOnly cookie
  const betaParam = url.searchParams.get("beta_key");
  if (betaParam && env.BETA_ACCESS_CODE && timingSafeEqual(betaParam, env.BETA_ACCESS_CODE)) {
    const cleanUrl = new URL(request.url);
    cleanUrl.searchParams.delete("beta_key");
    return new Response(null, {
      status: 302,
      headers: {
        Location: cleanUrl.toString(),
        "Cache-Control": "no-store, max-age=0",
        "Set-Cookie": `wse_beta_gate=${encodeURIComponent(env.BETA_ACCESS_CODE)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`,
      },
    });
  }

  // 3. Always allow valid Admin cookie through regardless of access_mode
  const cookies = request.headers.get("Cookie") || "";
  const adminCookie = getCookie(cookies, "wse_admin_gate");
  if (env.ADMIN_BYPASS_KEY && adminCookie && timingSafeEqual(adminCookie, env.ADMIN_BYPASS_KEY)) {
    return next();
  }

  // 4. Query live access_mode via server-side secret key (preserves zero-anon RLS lockdown)
  let cfg = { access_mode: (env.ACCESS_MODE || "LOCKED").toUpperCase(), maintenance_message: null };
  const secretKey = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (env.SUPABASE_URL && secretKey) {
    try {
      const cfgRes = await fetch(
        `${env.SUPABASE_URL}/rest/v1/site_config?id=eq.1&select=access_mode,maintenance_message`,
        {
          headers: {
            apikey: secretKey,
            Authorization: `Bearer ${secretKey}`,
          },
        }
      );
      if (cfgRes.ok) {
        const rows = await cfgRes.json();
        if (Array.isArray(rows) && rows[0]?.access_mode) {
          cfg = rows[0];
        }
      }
    } catch (_) {
      // Fail closed to env.ACCESS_MODE or LOCKED
    }
  }

  if (cfg.access_mode === "LIVE") {
    return next();
  }

  // 5. Allow verified Beta testers through when access_mode is BETA
  const betaCookie = getCookie(cookies, "wse_beta_gate");
  if (
    cfg.access_mode === "BETA" &&
    env.BETA_ACCESS_CODE &&
    betaCookie &&
    timingSafeEqual(betaCookie, env.BETA_ACCESS_CODE)
  ) {
    return next();
  }

  // 6. Block public traffic cleanly when LOCKED or unauthenticated in BETA
  const msg = cfg.maintenance_message || "The Wall St Equalizer is currently in private pre-launch.";
  return new Response(
    `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Wall St Equalizer — Private Access</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#070b14;color:#e2e8f0;font-family:system-ui,sans-serif;text-align:center;padding:24px;}
.box{max-width:440px;padding:32px;border:1px solid #d4af3744;border-radius:16px;background:#0d1424;}
h1{color:#f5c84c;font-size:20px;letter-spacing:.08em;margin:0 0 12px;}p{color:#94a3b8;font-size:14px;line-height:1.6;margin:0;}</style></head>
<body><div class="box"><h1>THE WALL ST EQUALIZER</h1><p>${msg}</p></div></body></html>`,
    {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store, max-age=0",
        "Pragma": "no-cache",
        "Retry-After": "3600",
      },
    }
  );
}
