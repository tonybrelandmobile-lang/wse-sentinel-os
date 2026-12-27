const NO_CACHE = {
  "Cache-Control": "no-store, max-age=0",
  "Pragma": "no-cache",
};

const POLICY_VERSION = "LEGAL_v1.0.0";
const VALID_TIERS = new Set(["copper", "silver", "gold", "platinum", "apex", "e115", "halley", "apophis"]);
const VALID_STATUSES = new Set(["inactive", "trialing", "active", "past_due", "canceled"]);

function jsonNoCache(data, status = 200) {
  return Response.json(data, { status, headers: NO_CACHE });
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifyStripeSignature(payload, sigHeader, secret, toleranceSec = 300) {
  if (!sigHeader || !secret) return false;

  let timestamp = null;
  const signatures = [];
  for (const part of sigHeader.split(",")) {
    const [k, v] = part.split("=");
    if (k === "t") timestamp = Number(v);
    if (k === "v1" && v) signatures.push(v);
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!timestamp || !signatures.length || Math.abs(nowSec - timestamp) > toleranceSec) {
    return false;
  }

  const signedPayload = `${timestamp}.${payload}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signedPayload));
  const expected = [...new Uint8Array(sigBuf)].map((b) => b.toString(16).padStart(2, "0")).join("");

  return signatures.some((sig) => timingSafeEqual(expected, sig));
}

function getPriceToTierMap(env) {
  return {
    [env.STRIPE_PRICE_COPPER || "price_copper_monthly"]: "copper",
    [env.STRIPE_PRICE_SILVER || "price_silver_monthly"]: "silver",
    [env.STRIPE_PRICE_GOLD || "price_gold_monthly"]: "gold",
    [env.STRIPE_PRICE_PLATINUM || "price_platinum_monthly"]: "platinum",
    [env.STRIPE_PRICE_APEX || "price_apex_monthly"]: "apex",
    [env.STRIPE_PRICE_E115 || "price_e115_monthly"]: "e115",
    [env.STRIPE_PRICE_HALLEY || "price_halley_monthly"]: "halley",
    [env.STRIPE_PRICE_APOPHIS || "price_apophis_monthly"]: "apophis",
  };
}

function normalizeStatus(raw) {
  if (VALID_STATUSES.has(raw)) return raw;
  if (raw === "unpaid" || raw === "incomplete_expired") return "canceled";
  return "inactive";
}

export async function onRequestPost({ request, env }) {
  const rawBody = await request.text();
  const sigHeader = request.headers.get("Stripe-Signature") || "";

  const valid = await verifyStripeSignature(rawBody, sigHeader, env.STRIPE_WEBHOOK_SECRET);
  if (!valid) {
    return jsonNoCache({ error: "Invalid or expired Stripe signature" }, 400);
  }

  const event = JSON.parse(rawBody);
  const obj = event.data?.object || {};
  const secretKey = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;

  const sbHeaders = {
    Authorization: `Bearer ${secretKey}`,
    apikey: secretKey,
    "Content-Type": "application/json",
  };

  // 1. Idempotency guard via public.stripe_events (ignore duplicate Stripe retries)
  if (event.id) {
    const idempRes = await fetch(`${env.SUPABASE_URL}/rest/v1/stripe_events`, {
      method: "POST",
      headers: { ...sbHeaders, Prefer: "return=minimal" },
      body: JSON.stringify({
        stripe_event_id: event.id,
        event_type: event.type,
      }),
    });
    if (idempRes.status === 409) {
      return jsonNoCache({ received: true, duplicate: true });
    }
  }

  const priceToTier = getPriceToTierMap(env);

  // 2. Checkout Completed -> Activate paid tier
  if (event.type === "checkout.session.completed") {
    const userId = obj.client_reference_id;
    const customerId = obj.customer || null;
    const subId = obj.subscription || null;
    const metaTier = String(obj.metadata?.tier || "copper").toLowerCase();
    const tier = VALID_TIERS.has(metaTier) ? metaTier : "copper";

    if (userId) {
      await fetch(`${env.SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: sbHeaders,
        body: JSON.stringify({
          stripe_customer_id: customerId,
          stripe_subscription_id: subId,
          entitlement_source: "stripe",
          tier,
          subscription_status: "active",
          updated_at: new Date().toISOString(),
        }),
      });
    }
  }

  // 3. Subscription Updated or Deleted -> Sync tier, period end, or downgrade to visitor
  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const customerId = obj.customer;
    const priceId = obj.items?.data?.[0]?.price?.id;
    const isDeleted = event.type === "customer.subscription.deleted";
    const status = isDeleted ? "canceled" : normalizeStatus(obj.status);
    const metaTier = String(obj.metadata?.tier || "").toLowerCase();
    const resolvedTier = priceToTier[priceId] || (VALID_TIERS.has(metaTier) ? metaTier : "copper");
    const tier = status === "canceled" ? "visitor" : resolvedTier;
    const periodEnd = obj.current_period_end
      ? new Date(obj.current_period_end * 1000).toISOString()
      : null;

    if (customerId) {
      await fetch(`${env.SUPABASE_URL}/rest/v1/profiles?stripe_customer_id=eq.${encodeURIComponent(customerId)}`, {
        method: "PATCH",
        headers: sbHeaders,
        body: JSON.stringify({
          stripe_subscription_id: obj.id || null,
          entitlement_source: "stripe",
          tier,
          subscription_status: status,
          current_period_end: periodEnd,
          updated_at: new Date().toISOString(),
        }),
      });
    }

    if (status === "canceled") {
      await fetch(`${env.SUPABASE_URL}/rest/v1/audit_logs`, {
        method: "POST",
        headers: sbHeaders,
        body: JSON.stringify({
          category: "system_controls",
          summary: `Stripe subscription canceled (${customerId || "unknown"}) — downgraded to visitor`,
          metadata: {
            event_type: "CANCELLATION",
            policy_version: POLICY_VERSION,
            stripeCustomerId: customerId,
            subscriptionId: obj.id || null,
          },
        }),
      });
    }
  }

  return jsonNoCache({ received: true });
}
