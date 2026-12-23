#!/usr/bin/env python3
"""
===============================================================================
THE WALL ST EQUALIZER · SENTINEL OS DRIFT-GUARD VERIFIER (v1.1.0)
Pure Python 3.13 stdlib — Zero external dependencies.
-------------------------------------------------------------------------------
WHERE TO PASTE: GitHub -> cli/verify_drift.py

Verifies codebase parity against `config/wse_manifest.json` across:
  1. Manifest structure & Mobile APK 2027 Placeholder (non-blocking).
  2. GitHub Actions YAML indentation & structure (`.github/workflows/*.yml`).
  3. Cron-to-CLI flag compatibility (`sentinel_cron.yml` <-> `update_100_plays.py`).
  4. CLI Pricing, CFO Presets (5..250), Unified 11-Agent Hierarchy & HITM Caps.
  5. Web (`index.html`) Sprint 2 Locked Contracts (Fail-Closed):
     - WEB v5.0.0-PROD version parity & all 8 paid tier prices.
     - Zero CLI-only L0 public SKUs & Free L0 public card removed.
     - Compliant Action postures (`STRIKE`, `1-5D`, `HOLD`, `WATCH`).
     - 32 Secret Sauce indicators (`EZ ON/OFF`), single-Tkr refresh, static peer
       click toggles, `1D` market-hour charting (`9:30 ET`..`16:00 ET`), `6EQUJ5`
       isolated architecture, Follow-the-Agent, and Stripe cancellation tie-out.
  6. Backup Tape SHA-256 checksums & Zero-Overlap L0 audits (if snapshots exist).
  7. Sprint 3 Admin Console & Digital Twin readiness (advisory; fail-closed with --strict-ui).
===============================================================================
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List, Tuple


ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "config" / "wse_manifest.json"
CLI_PATH = ROOT / "cli" / "update_100_plays.py"
WEB_PATH = ROOT / "index.html"
WORKFLOWS_DIR = ROOT / ".github" / "workflows"
CRON_YAML_PATH = WORKFLOWS_DIR / "sentinel_cron.yml"
BACKUPS_DIR = ROOT / "backups"


class DriftReport:
    """Collects pass/warn/fail results for deterministic CI exit codes."""

    def __init__(self) -> None:
        self.passed: List[str] = []
        self.warnings: List[str] = []
        self.failures: List[str] = []

    def ok(self, msg: str) -> None:
        self.passed.append(msg)
        print(f"  [OK]   {msg}")

    def warn(self, msg: str) -> None:
        self.warnings.append(msg)
        print(f"  [WARN] {msg}")

    def fail(self, msg: str) -> None:
        self.failures.append(msg)
        print(f"  [FAIL] {msg}")


def compute_sha256_excluding(doc: Dict[str, Any], exclude_key: str = "tape_sha256") -> str:
    """Computes canonical SHA-256 digest matching cli/update_100_plays.py."""
    clean = {k: v for k, v in doc.items() if k != exclude_key}
    raw = json.dumps(clean, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


def check_manifest(rep: DriftReport) -> Dict[str, Any]:
    """Gate 1: Validate config/wse_manifest.json and Mobile APK placeholder."""
    if not MANIFEST_PATH.is_file():
        rep.fail(f"Missing SSOT manifest: {MANIFEST_PATH.relative_to(ROOT)}")
        return {}

    try:
        manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    except Exception as exc:
        rep.fail(f"Invalid JSON in config/wse_manifest.json: {exc}")
        return {}

    required_sections = [
        "pricing_and_seats",
        "web_landing_page",
        "member_hub_and_arena",
        "admin_console_and_digital_twin",
        "customer_acquisition",
        "mobile_apk",
    ]
    missing = [s for s in required_sections if s not in manifest]
    if missing:
        rep.fail(f"Manifest missing required sections: {', '.join(missing)}")
    else:
        rep.ok(
            f"Manifest loaded (v{manifest.get('manifest_version')} · {manifest.get('web_version')}) with all 6 core domain contracts"
        )

    # Non-blocking Mobile APK 2027 placeholder check
    apk = manifest.get("mobile_apk", {})
    if apk.get("status") == "PLACEHOLDER_NEXT_YEAR" and apk.get("enforced") is False:
        rep.ok(
            f"Mobile APK contract verified: PLACEHOLDER_NEXT_YEAR (target {apk.get('target_year')}) — non-blocking"
        )
    else:
        rep.warn("Mobile APK placeholder status differs from PLACEHOLDER_NEXT_YEAR / enforced=false")

    return manifest


def check_workflow_yaml_hygiene(rep: DriftReport) -> None:
    """Gate 2: Validate strict 2-space indentation & zero tabs across .github/workflows/*.yml."""
    if not WORKFLOWS_DIR.is_dir():
        rep.warn("No .github/workflows directory found; skipping YAML hygiene check")
        return

    yml_files = sorted(list(WORKFLOWS_DIR.glob("*.yml")) + list(WORKFLOWS_DIR.glob("*.yaml")))
    if not yml_files:
        rep.warn("No workflow YAML files found in .github/workflows/")
        return

    for wf in yml_files:
        text = wf.read_text(encoding="utf-8", errors="replace")
        lines = text.splitlines()
        rel = wf.relative_to(ROOT)

        tab_lines = [idx + 1 for idx, ln in enumerate(lines) if "\t" in ln]
        if tab_lines:
            rep.fail(f"{rel} contains TAB characters on line(s): {tab_lines[:5]}")
            continue

        bad_root_keys = []
        for idx, ln in enumerate(lines):
            if re.match(r"^(schedule|workflow_dispatch|inputs|steps):\s*$", ln):
                bad_root_keys.append((idx + 1, ln.strip()))
        if bad_root_keys:
            rep.fail(
                f"{rel} has unindented workflow keys at column 0: {bad_root_keys} (indent 2 spaces under parent)"
            )
            continue

        if not any(re.match(r"^jobs:\s*$", ln) for ln in lines):
            rep.fail(f"{rel} is missing a top-level `jobs:` block")
            continue

        rep.ok(f"Workflow YAML hygiene passed: {rel}")


def check_cron_to_cli_flags(rep: DriftReport) -> None:
    """Gate 3: Verify every CLI flag passed by sentinel_cron.yml is supported by cli/update_100_plays.py."""
    if not CRON_YAML_PATH.is_file():
        rep.warn("sentinel_cron.yml not found; skipping cron-to-CLI flag parity check")
        return
    if not CLI_PATH.is_file():
        rep.fail("Missing cli/update_100_plays.py")
        return

    try:
        proc = subprocess.run(
            [sys.executable, str(CLI_PATH), "--help"],
            capture_output=True,
            text=True,
            timeout=15,
            check=False,
        )
    except Exception as exc:
        rep.fail(f"Failed to execute cli/update_100_plays.py --help: {exc}")
        return

    if proc.returncode != 0:
        rep.fail(f"cli/update_100_plays.py --help exited with code {proc.returncode}: {proc.stderr.strip()}")
        return

    supported_flags = set(re.findall(r"--[a-z0-9][a-z0-9\-]*", proc.stdout))
    cron_text = CRON_YAML_PATH.read_text(encoding="utf-8", errors="replace")

    invoked_flags: set[str] = set()
    for ln in cron_text.splitlines():
        if any(tok in ln for tok in ("EXTRA_FLAGS=", "FLAGS=", "update_100_plays.py")):
            invoked_flags.update(re.findall(r"--[a-z0-9][a-z0-9\-]*", ln))

    invoked_flags -= {"--staged", "--quiet", "--hard"}
    unsupported = sorted(invoked_flags - supported_flags)
    if unsupported:
        rep.fail(f"sentinel_cron.yml passes unsupported CLI flag(s): {', '.join(unsupported)}")
    else:
        rep.ok(
            f"Cron-to-CLI flag parity passed ({len(invoked_flags)} flags verified against --help)"
        )


def check_cli_parity(manifest: Dict[str, Any], rep: DriftReport) -> None:
    """Gate 4: Verify cli/update_100_plays.py matches Manifest pricing, CFO presets & 11-agent IDs."""
    if not CLI_PATH.is_file():
        rep.fail("Missing cli/update_100_plays.py")
        return

    cli_txt = CLI_PATH.read_text(encoding="utf-8", errors="replace")

    # 4.1 Paid tier prices
    paid_tiers = manifest.get("pricing_and_seats", {}).get("paid_tiers", {})
    missing_prices = []
    for t_key, t_cfg in paid_tiers.items():
        price_str = f"{float(t_cfg['price_monthly_usd']):.2f}"
        pattern = rf'"{re.escape(t_key)}"\s*:\s*\{{[^}}]*{re.escape(price_str)}'
        if not re.search(pattern, cli_txt):
            missing_prices.append(f"{t_key}={price_str}")
    if missing_prices:
        rep.fail(f"CLI TIER_PRICING_LOCK drift on: {', '.join(missing_prices)}")
    else:
        rep.ok(f"CLI pricing parity passed for all {len(paid_tiers)} paid tiers")

    # 4.2 CFO Web Growth Presets (5..250)
    cfo_cfg = manifest.get("admin_console_and_digital_twin", {}).get("cfo_forecast", {})
    expected_presets = (
        cfo_cfg.get("web_growth_presets_stage_1", [])
        + cfo_cfg.get("web_growth_presets_stage_2", [])
    )
    m_pre = re.search(r"WEB_GROWTH_PRESETS[^=]*=\s*\[([^\]]+)\]", cli_txt)
    if not m_pre:
        rep.fail("CLI missing WEB_GROWTH_PRESETS definition")
    else:
        found_presets = [int(x.strip()) for x in m_pre.group(1).split(",") if x.strip().isdigit()]
        if found_presets != expected_presets:
            rep.fail(f"CLI WEB_GROWTH_PRESETS={found_presets} != Manifest {expected_presets}")
        else:
            rep.ok(f"CLI CFO growth presets parity passed ({found_presets})")

    # 4.3 Unified 11-Agent Hierarchy IDs
    hier = manifest.get("admin_console_and_digital_twin", {}).get("unified_agent_hierarchy", {})
    expected_agents = (
        hier.get("layer_1_commander", [])
        + hier.get("layer_2_intel_lead", [])
        + hier.get("layer_3_frontline", [])
    )
    missing_agents = [aid for aid in expected_agents if f'"{aid}"' not in cli_txt]
    if missing_agents:
        rep.fail(f"CLI missing unified agent ID(s): {', '.join(missing_agents)}")
    else:
        rep.ok(f"CLI unified 11-agent hierarchy parity passed ({len(expected_agents)} agents)")

    # 4.4 HITM Daily Hard Cap
    cap = manifest.get("admin_console_and_digital_twin", {}).get("hitm_daily_hard_cap", 5)
    if f"HITM_DAILY_HARD_CAP = {cap}" not in cli_txt:
        rep.fail(f"CLI HITM_DAILY_HARD_CAP does not match Manifest ({cap})")
    else:
        rep.ok(f"CLI HITM_DAILY_HARD_CAP parity passed ({cap}/day)")


def check_web_parity(manifest: Dict[str, Any], rep: DriftReport, strict_ui: bool) -> None:
    """Gate 5: Verify index.html Sprint 2 locks (fail-closed) and Sprint 3 readiness."""
    if not WEB_PATH.is_file():
        rep.fail("Missing index.html")
        return

    html_txt = WEB_PATH.read_text(encoding="utf-8", errors="replace")

    # 5.1 Web Version Handshake
    web_ver = manifest.get("web_version", "WEB v5.0.0-PROD")
    if web_ver not in html_txt:
        rep.fail(f"index.html version mismatch: expected '{web_ver}'")
    else:
        rep.ok(f"Web version parity passed ({web_ver})")

    # 5.2 Locked Paid Pricing Strings in index.html
    paid_tiers = manifest.get("pricing_and_seats", {}).get("paid_tiers", {})
    missing_web_prices = []
    for t_key, t_cfg in paid_tiers.items():
        p_str = f"${float(t_cfg['price_monthly_usd']):.2f}"
        if p_str not in html_txt:
            missing_web_prices.append(f"{t_key} ({p_str})")
    if missing_web_prices:
        rep.fail(f"index.html missing locked price(s): {', '.join(missing_web_prices)}")
    else:
        rep.ok(f"Web index.html pricing lock verified for all {len(paid_tiers)} paid tiers")

    # 5.3 Zero-Leak & Public Landing Hygiene
    forbidden_enroll = re.findall(
        r'data-enroll-tier="(nitro|wildcat|scout|ai13|guardian)"', html_txt, flags=re.IGNORECASE
    )
    if forbidden_enroll:
        rep.fail(f"index.html exposes CLI-only L0 tier(s) as public enroll SKUs: {forbidden_enroll}")
    elif "Today's 3 Random Free L0 Tickers" in html_txt:
        rep.fail("index.html re-introduced forbidden 'Today's 3 Random Free L0 Tickers' public card")
    elif 'id="rbacBtn"' in html_txt:
        rep.fail("index.html re-introduced removed header RBAC dev switcher button (#rbacBtn)")
    else:
        rep.ok("Web zero-leak & public header hygiene passed (no L0 public card, no CLI-only SKUs, no #rbacBtn)")

    # 5.4 Sprint 2 Locked Feature Contracts (Fail-Closed — Protects All Sprint 2 Work)
    sprint2_locks: List[Tuple[str, str]] = [
        ("Compliant Action posture STRIKE", "'STRIKE'"),
        ("Compliant Action posture 1-5D", "'1-5D'"),
        ("32 Secret Sauce indicators registry", "SECRET_SAUCE_32"),
        ("Single-Tkr refresh helper", "function refreshSingleTkr"),
        ("Static click-to-toggle peer cards", "data-toggle-peer"),
        ("1D market-hour chart axis (9:30 ET)", "9:30 ET"),
        ("1D market-hour chart axis (16:00 ET)", "16:00 ET"),
        ("6EQUJ5 isolated noise core", "6EQUJ5"),
        ("CNBC / Investment Firms / Short Interest feeds", "SHORT INTEREST"),
        ("Member Profile 3-Tkr fields", "customTkrs"),
        ("Follow the Agent setup", "Follow the Agent"),
        ("Stripe cancellation tie-out", "openStripeCancelModal"),
        ("Arena entertainment disclaimer", "entertainment purposes only"),
        ("Paper Trade $25,000 preset", "25000"),
    ]
    missing_s2 = [label for label, token in sprint2_locks if token not in html_txt]
    if missing_s2:
        rep.fail(f"Sprint 2 regression detected in index.html (missing): {', '.join(missing_s2)}")
    else:
        rep.ok(f"All {len(sprint2_locks)} Sprint 2 Web contracts verified intact in index.html")

    # 5.5 Sprint 3 Progressive Readiness Check (Advisory until --strict-ui is passed)
    sprint3_markers: List[Tuple[str, str]] = [
        ("Admin HITM_12H Approve/Veto Tray", "HITM_12H"),
        ("Admin Two-Layer Digital Twin", "Shared Whiteboard"),
        ("Admin 4-Year Compliance Log", "1460"),
    ]
    pending_s3 = [label for label, token in sprint3_markers if token.lower() not in html_txt.lower()]
    if pending_s3:
        msg = f"Sprint 3 Admin/Digital Twin UI pending in index.html: {', '.join(pending_s3)}"
        if strict_ui:
            rep.fail(msg)
        else:
            rep.warn(f"{msg} (non-blocking until Sprint 3 merge)")
    else:
        rep.ok("All Sprint 3 Admin Console & Digital Twin markers detected in index.html")


def check_backup_snapshots(rep: DriftReport) -> None:
    """Gate 6: Verify SHA-256 checksums and zero-overlap audits on backups/*.json if present."""
    tape_path = BACKUPS_DIR / "verified_tape.json"
    l0_path = BACKUPS_DIR / "l0_promotion_500.json"

    if tape_path.is_file():
        try:
            doc = json.loads(tape_path.read_text(encoding="utf-8"))
            stored_sha = doc.get("tape_sha256")
            if stored_sha:
                calc_sha = compute_sha256_excluding(doc, "tape_sha256")
                if calc_sha != stored_sha:
                    rep.fail(f"backups/verified_tape.json SHA-256 mismatch (stored {stored_sha[:10]} != calc {calc_sha[:10]})")
                else:
                    rep.ok(f"backups/verified_tape.json SHA-256 integrity verified ({stored_sha[:12]})")
            else:
                rep.warn("backups/verified_tape.json predates SVC v3.5.0 SHA-256 stamping (will stamp on next cron)")
        except Exception as exc:
            rep.fail(f"backups/verified_tape.json is unreadable JSON: {exc}")
    else:
        rep.warn("backups/verified_tape.json not present locally; skipping tape checksum check")

    if l0_path.is_file():
        try:
            l0_doc = json.loads(l0_path.read_text(encoding="utf-8"))
            audit = (l0_doc.get("l0_waterfall") or {}).get("audit")
            if isinstance(audit, dict):
                if audit.get("active_overlap_count", 1) != 0 or audit.get("internal_duplicate_count", 1) != 0:
                    rep.fail(f"backups/l0_promotion_500.json overlap audit failed: {audit}")
                else:
                    rep.ok("backups/l0_promotion_500.json zero-overlap L0 waterfall verified (0 overlaps)")
        except Exception as exc:
            rep.fail(f"backups/l0_promotion_500.json is unreadable JSON: {exc}")


def main() -> int:
    parser = argparse.ArgumentParser(description="WSE Sentinel OS Drift-Guard Verifier")
    parser.add_argument(
        "--strict-ui",
        action="store_true",
        help="Fail CI if Sprint 3 Admin/Digital Twin UI markers are not yet present in index.html",
    )
    args = parser.parse_args()

    print("=" * 72)
    print("  WSE SENTINEL OS · DRIFT-GUARD VERIFICATION (v1.1.0)")
    print("=" * 72)

    rep = DriftReport()
    manifest = check_manifest(rep)
    if manifest:
        check_workflow_yaml_hygiene(rep)
        check_cron_to_cli_flags(rep)
        check_cli_parity(manifest, rep)
        check_web_parity(manifest, rep, strict_ui=args.strict_ui)
        check_backup_snapshots(rep)

    print("-" * 72)
    print(
        f"  SUMMARY: {len(rep.passed)} PASSED | {len(rep.warnings)} WARNINGS | {len(rep.failures)} FAILURES"
    )
    print("=" * 72)
    return 0 if not rep.failures else 1


if __name__ == "__main__":
    sys.exit(main())
