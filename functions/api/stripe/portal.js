const NO_CACHE = {
  "Cache-Control": "no-store, max-age=0",
  "Pragma": "no-cache",
};

function jsonNoCache(data, status = 200) {
  return Response.json(data, { status, headers: NO_CACHE });
}

export async function onRequestPost({ request, env }) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return jsonNoCache({ error: "Unauthorized" }, 401);

  const pubKey = env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY;
  const secretKey = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env.SUPABASE_URL || !pubKey || !secretKey || !env.STRIPE_SECRET_KEY) {
    return jsonNoCache({ error: "Server billing configuration incomplete" }, 500);
  }

  const userRes = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${token}`, apikey: pubKey },
  });
  if (!userRes.ok) return jsonNoCache({ error: "Invalid session" }, 401);
  const user = await userRes.json();

  const profRes = await fetch(
    `${env.SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=stripe_customer_id`,
    {
      headers: {
        Authorization: `Bearer ${secretKey}`,
        apikey: secretKey,
      },
    }
  );
  if (!profRes.ok) return jsonNoCache({ error: "Failed to load billing profile" }, 500);

  const [profile] = await profRes.json();
  if (!profile?.stripe_customer_id) {
    return jsonNoCache({ error: "No active Stripe customer found" }, 404);
  }

  const form = new URLSearchParams({
    customer: profile.stripe_customer_id,
    return_url: new URL(request.url).origin,
  });

  const portalRes = await fetch("https://api.stripe.com/v1/billing_portal/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  const session = await portalRes.json();
  if (!portalRes.ok) {
    return jsonNoCache({ error: session.error?.message || "Stripe portal error" }, 400);
  }

  return jsonNoCache({ url: session.url });
}
