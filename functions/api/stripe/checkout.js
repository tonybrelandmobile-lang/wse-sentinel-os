const NO_CACHE = {
  "Cache-Control": "no-store, max-age=0",
  "Pragma": "no-cache",
};

const POLICY_VERSION = "LEGAL_v1.0.0";

function jsonNoCache(data, status = 200) {
  return Response.json(data, { status, headers: NO_CACHE });
}

// 8-Tier Sentinel OS v5.0 SKU Map (overrides via Cloudflare env vars supported)
function getTierToPriceMap(env) {
  return {
    copper: env.STRIPE_PRICE_COPPER || "price_copper_monthly",
    silver: env.STRIPE_PRICE_SILVER || "price_silver_monthly",
    gold: env.STRIPE_PRICE_GOLD || "price_gold_monthly",
    platinum: env.STRIPE_PRICE_PLATINUM || "price_platinum_monthly",
    apex: env.STRIPE_PRICE_APEX || "price_apex_monthly",
    e115: env.STRIPE_PRICE_E115 || "price_e115_monthly",
    halley: env.STRIPE_PRICE_HALLEY || "price_halley_monthly",
    apophis: env.STRIPE_PRICE_APOPHIS || "price_apophis_monthly",
  };
}

export async function onRequestPost({ request, env }) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return jsonNoCache({ error: "Unauthorized" }, 401);

  const pubKey = env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY;
  if (!env.SUPABASE_URL || !pubKey || !env.STRIPE_SECRET_KEY) {
    return jsonNoCache({ error: "Server billing configuration incomplete" }, 500);
  }

  // 1. Verify Supabase session
  const userRes = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${token}`, apikey: pubKey },
  });
  if (!userRes.ok) return jsonNoCache({ error: "Invalid session" }, 401);
  const user = await userRes.json();

  // 2. Resolve requested v5.0 tier to Stripe Price ID
  const body = await request.json().catch(() => ({}));
  const tier = String(body.tier || "copper").toLowerCase().trim();
  const priceMap = getTierToPriceMap(env);
  const priceId = priceMap[tier];
  if (!priceId) {
    return jsonNoCache({ error: `Invalid tier '${tier}'. Allowed: ${Object.keys(priceMap).join(", ")}` }, 400);
  }

  // 3. Optional ROSCA / Exempt Publisher consent record before checkout redirect
  const secretKey = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (secretKey && body.roscaConsentChecked === true && body.publisherExclusionAck === true) {
    await fetch(`${env.SUPABASE_URL}/rest/v1/consent_records`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        apikey: secretKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: user.id,
        email: user.email,
        tier_selected: tier,
        tos_version: POLICY_VERSION,
        rosca_consent_checked: true,
        publisher_exclusion_ack: true,
        ip_address: request.headers.get("CF-Connecting-IP") || null,
        user_agent: request.headers.get("User-Agent") || null,
      }),
    });
  }

  const origin = new URL(request.url).origin;

  // 4. Create Stripe Checkout Session (100%-off beta promo codes supported; no card for $0)
  const form = new URLSearchParams({
    mode: "subscription",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": "1",
    allow_promotion_codes: "true",
    payment_method_collection: "if_required",
    client_reference_id: user.id,
    customer_email: user.email,
    "metadata[tier]": tier,
    "metadata[tos_version]": POLICY_VERSION,
    "subscription_data[metadata][tier]": tier,
    "subscription_data[metadata][tos_version]": POLICY_VERSION,
    success_url: `${origin}/?checkout=success&tier=${encodeURIComponent(tier)}`,
    cancel_url: `${origin}/?checkout=canceled`,
  });

  const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  const session = await stripeRes.json();
  if (!stripeRes.ok) {
    return jsonNoCache({ error: session.error?.message || "Stripe checkout error" }, 400);
  }

  return jsonNoCache({ url: session.url, tier, tosVersion: POLICY_VERSION });
}
