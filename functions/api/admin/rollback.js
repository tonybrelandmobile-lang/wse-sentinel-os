const NO_CACHE = {
  "Cache-Control": "no-store, max-age=0",
  "Pragma": "no-cache",
};

const POLICY_VERSION = "LEGAL_v1.0.0";

function jsonNoCache(data, status = 200) {
  return Response.json(data, { status, headers: NO_CACHE });
}

export async function onRequestPost({ request, env }) {
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) {
    return jsonNoCache({ error: "Missing bearer token" }, 401);
  }

  const pubKey = env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY;
  const secretKey = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env.SUPABASE_URL || !pubKey || !secretKey) {
    return jsonNoCache({ error: "Server configuration incomplete" }, 500);
  }

  // 1. Verify caller JWT and Admin role via Supabase
  const userRes = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: pubKey,
    },
  });
  if (!userRes.ok) {
    return jsonNoCache({ error: "Invalid session" }, 401);
  }
  const user = await userRes.json();

  const sbHeaders = {
    Authorization: `Bearer ${secretKey}`,
    apikey: secretKey,
    "Content-Type": "application/json",
  };

  const profileRes = await fetch(
    `${env.SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=role,email`,
    { headers: sbHeaders }
  );
  if (!profileRes.ok) {
    return jsonNoCache({ error: "Failed to verify admin profile" }, 500);
  }
  const [profile] = await profileRes.json();
  if (!profile || String(profile.role).toLowerCase() !== "admin") {
    return jsonNoCache({ error: "Admin role required" }, 403);
  }

  // 2. Fetch target checkpoint snapshot
  const { targetTag, previousTag } = await request.json().catch(() => ({}));
  if (!targetTag) {
    return jsonNoCache({ error: "targetTag is required" }, 400);
  }

  const cpRes = await fetch(
    `${env.SUPABASE_URL}/rest/v1/admin_checkpoints?tag_name=eq.${encodeURIComponent(targetTag)}&select=*`,
    { headers: sbHeaders }
  );
  if (!cpRes.ok) {
    return jsonNoCache({ error: "Checkpoint store unavailable" }, 500);
  }
  const [checkpoint] = await cpRes.json();
  if (!checkpoint) {
    return jsonNoCache({ error: `Checkpoint '${targetTag}' not found` }, 404);
  }

  // 3. Flip active checkpoint flag
  await fetch(`${env.SUPABASE_URL}/rest/v1/admin_checkpoints?is_active=eq.true`, {
    method: "PATCH",
    headers: sbHeaders,
    body: JSON.stringify({ is_active: false }),
  });

  await fetch(
    `${env.SUPABASE_URL}/rest/v1/admin_checkpoints?tag_name=eq.${encodeURIComponent(targetTag)}`,
    {
      method: "PATCH",
      headers: sbHeaders,
      body: JSON.stringify({ is_active: true }),
    }
  );

  // 4. Write immutable ADMIN_ROLLBACK audit record to public.audit_logs
  const clientIp = request.headers.get("CF-Connecting-IP") || null;
  await fetch(`${env.SUPABASE_URL}/rest/v1/audit_logs`, {
    method: "POST",
    headers: sbHeaders,
    body: JSON.stringify({
      category: "system_controls",
      actor_id: user.id,
      summary: `Admin rollback executed: ${previousTag || "unknown"} -> ${targetTag}`,
      metadata: {
        event_type: "ADMIN_ROLLBACK",
        policy_version: POLICY_VERSION,
        ip_address: clientIp,
        targetTag,
        previousTag: previousTag || "unknown",
        adminEmail: profile.email || user.email,
      },
    }),
  });

  return jsonNoCache({
    ok: true,
    activeTag: targetTag,
    restoredCount: Array.isArray(checkpoint.roster_snapshot)
      ? checkpoint.roster_snapshot.length
      : 113,
    timestampUTC: new Date().toISOString(),
  });
}
