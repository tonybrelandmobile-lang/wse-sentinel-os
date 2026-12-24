WSE Sentinel OS · Drift-Resistant Codebase, SSOT & Ongoing Upkeep Policy

PURPOSE: Guarantee that every locked business, compliance, and UI rule stays intact across Sprint 1 (CLI), Sprint 2 (Landing, Member Hub, Flip Cards, Arena & Profile), Sprint 3 (Admin Console & Digital Twin), and next year's Mobile APK (2027). One Single Source of Truth (config/wse_manifest.json) + one automated GitHub Actions Drift-Guard (cli/verify_drift.py) catches regressions before they ever reach live members.

Standard Operating Policy for Accurate Upkeep (MANDATORY)

Every time a sprint closes or a locked rule/feature is added, modified, or intentionally removed, follow this exact 4-Step Upkeep Cycle:

Step A — Update config/wse_manifest.json FIRST:

Bump manifest_version (e.g., 1.1.0 $\rightarrow$ 1.2.0) and web_version / service_version if changed.

Record the exact new contract (e.g., new posture name, new tier seat count, new Admin/Digital Twin module, or removed legacy UI card).

Step B — Promote Completed Sprint Checks to Fail-Closed in cli/verify_drift.py:

Move newly completed sprint markers out of advisory [WARN] and into hard [FAIL] gates (just as Sprint 2's 14 contracts are now fail-closed in v1.1.0).

Add a negative assertion whenever a feature is intentionally removed (e.g., Today's 3 Random Free L0 Tickers and #rbacBtn are explicitly blocked from ever creeping back into index.html).

Step C — Run python cli/verify_drift.py Before Merging / Advancing:

Require 0 FAILURES locally and via .github/workflows/wse_drift_guard.yml before moving to the next sprint.

Keep dynamic data (individual ticker symbols, live prices, HITM queues) out of the manifest so daily promotions/demotions never trigger false drift alerts.

Step D — Sync Blueprint Checklist & Change Log Below:

Check off completed milestones and log the manifest bump in the Upkeep Ledger at the bottom of this policy so the blueprints, code, and CI verifier stay 100% aligned.

Step 1: Single Source of Truth (config/wse_manifest.json) — ACTIVE (v1.1.0)

[x] 1.1 Locked Pricing & Seat Registry: 8 paid SKUs (copper through halleys), exact prices ($29.95–$249.95), zero-overlap seat counts, and Free (L0 · Mobile Ad-Supported) rules.

[x] 1.2 Web Landing Page Contract (Sprint 2 Locked):

Zero live paid tickers exposed on public view (D1–D10 coded sim with moving contrails + steady 90D holders D3/D7/D8).

Public Free L0 card removed (expose_free_l0_public_card: false).

Spiraling Crop-Circle Architecture: 6EQUJ5 pushes raw ether noise (incl. CNBC, Investment Firms, Short Interest) $\rightarrow$ SENTINEL OS sanitizes $\leftrightarrow$ 7 interactive WSE Services (zero services touching 6EQUJ5).

Zero public 👤 Profile, 🔔 Bell, or Admin hooks mounted in public DOM; LEGAL_v1.0.0 small print & 1-time enrollment ack locked.

[x] 1.3 Member Hub, Flip Cards, Arena & Profile Contract (Sprint 2 Locked):

Locked 8-column (2-row) header keys (tkr through est_90d) + left-pinned Tkr + ⓘ on all headers.

Compliant impersonal Action postures: STRIKE, 1-5D, HOLD, WATCH.

Tier-grouped holdings summary scoped strictly to login tier; Landing, Admin CFO, and #rbacBtn hidden for Member logins.

EZ ON (BULLISH / NEUTRAL / BEARISH next to Graham %) vs. EZ OFF (all 32 Secret Sauce indicators), plus single-Tkr Refresh (↻ refreshes 1 ticker only, never the whole playbook).

3-Sided Flip Card: 1D step-aligned market hours (9:30 ET–16:00 ET, exact 0.0% baseline), 9D/21D/200D MAs, static click-to-toggle ON/OFF peers on 2/3 Peers, and 30D/90D/1Yr 👑 Crown Winners on 3/3 Probability.

Member Profile: FREE TO ANY MEMBER 3-Tkr Curated News & Bullhorn fields (customTkrs), Follow the Agent, Bell/SMS/Email/Push matrix (all default OFF), Quiet Hours, Referral Link, Legal/Support, Stripe Cancellation Tie-Out, and tabbed 🔔 Bell / Admin Comms / Message Board.

Arena Paper Trade ($500–$25,000, 0% default, 🎊 sound) + "At WSE this app is for entertainment purposes only."

[x] 1.4 Admin Console & CFO Contract (Sprint 3 Target):

Official 11-agent hierarchy IDs (AGT-SNT-00, AGT-ORC-01, AGT-GRD-L0, AGT-TR1-COP through AGT-TR8-HAL), HITM_12H (max 5/day), Admin Bell severities, 4-year (1,460-day) compliance log retention, and CFO presets (5–250 + churn + step OPEX + mobile ads).

[x] 1.5 Digital Twin Contract (Sprint 3 Target):

Layer A (API Wiring) + Layer B (4-layer Agent Hierarchy & 4-Zone Shared Whiteboard) + 10-Slot DST Cron Heartbeat Rail (10m dead-man's switch).

[x] 1.6 Customer Acquisition Contract: Sole Free upgrade path (Free → L1 Copper $29.95/mo), zero-leak creatives, 30-day referral hold.

[x] 1.7 Mobile APK Contract (2027 Placeholder — Non-Blocking): "status": "PLACEHOLDER_NEXT_YEAR", "target_year": 2027, "enforced": false.

Step 2: Automated Drift-Guard (cli/verify_drift.py) & GitHub Actions — ACTIVE (v1.1.0)

[x] 2.1 Workflow YAML & CLI Flag Compatibility Gate: Validates .github/workflows/*.yml indentation and checks every flag in sentinel_cron.yml against cli/update_100_plays.py --help.

[x] 2.2 CLI Parity Gate: Enforces paid tier prices, CFO presets (5..250), 11-agent IDs, and HITM_DAILY_HARD_CAP = 5.

[x] 2.3 Web Sprint 2 Fail-Closed Gate: Enforces WEB v5.0.0-PROD, all 8 prices, zero-leak rules (no L0 public card, no #rbacBtn), and all 14 Sprint 2 feature contracts.

[x] 2.4 Sprint 3 Advisory Gate: Tracks Admin HITM Tray, Two-Layer Digital Twin, and 4-Year Compliance Log as non-blocking [WARN] until Sprint 3 closes (or fail-closed with --strict-ui).

[x] 2.5 GitHub Actions Automation (.github/workflows/wse_drift_guard.yml): Auto-runs python cli/verify_drift.py on every push/PR touching config/**, cli/**, index.html, or .github/workflows/**.

Step 3: Next Upkeep Milestones (Sprint 3 & Live Supabase Wiring)

[ ] 3.1 Sprint 3 Close-Out (Manifest v1.2.0): Once the Admin Console (HITM_12H Tray, Two-Layer Digital Twin, Member Profiles R/W, 4-Year Compliance Log, and upgraded CFO Modeler) is built in index.html, promote the 3 Sprint 3 markers in cli/verify_drift.py from [WARN] to fail-closed [FAIL].

[ ] 3.2 Live Runtime Hydration & Version Handshake: Wire index.html and cli/update_100_plays.py to stamp/compare manifest_sha256 inside the Admin Digital Twin Parity Tile (SYNCED vs. DRIFT_WARN).

[ ] 3.3 Numbered SQL Migrations (supabase/migrations/): Track Sprint 2/3 tables (custom_tkrs, pt_accounts, pt_trades, member_legal_acknowledgements, compliance_audit_logs, cron_heartbeats) with wse_schema_meta.

Upkeep Ledger

Date

Manifest

Web / CLI Version

What Was Locked

2026-12-22

v1.0.0

WEB v4.9.9 / SVC v3.5.0

Initial SSOT, Pricing, Cron-to-CLI flags, 11-Agent Hierarchy, CFO Presets, Mobile APK 2027 Placeholder

2026-12-23

v1.1.0

WEB v5.0.0-PROD / SVC v3.5.0

All 14 Sprint 2 Web contracts promoted to fail-closed + negative locks against L0 public card & #rbacBtn + 4-Step Upkeep Policy
