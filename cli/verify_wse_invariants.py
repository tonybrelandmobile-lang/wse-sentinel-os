#!/usr/bin/env python3
"""
Sentinel OS — Automated WSE Invariant & Drift Guard (v5.0.8 / DB v1.7)
Enforces 113-seat zero-overlap pyramid, 1-standard build metadata parity,
versionless public UI, tombstone blocklist, workspace split tags, truncation guards,
PT-rule agent blindness, WSE Agent IP policy, Celestial/HITM Next-MXL patrol,
and Elara monthly newsletter + 4-party process-gap desk.
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if not (ROOT / "index.html").exists() and (Path.cwd() / "index.html").exists():
    ROOT = Path.cwd()

INDEX_PATH = ROOT / "index.html"
ENFORCER_PATH = ROOT / "wse_pyramid_enforcer.js"

errors: list[str] = []


def check(cond: bool, msg: str) -> None:
    if cond:
        print(f"  [PASS] {msg}")
    else:
        print(f"  [FAIL] {msg}")
        errors.append(msg)


def main() -> int:
    print("=== Sentinel OS — WSE Invariant & Drift Guard ===")

    if not INDEX_PATH.exists():
        print(f"  [FAIL] Missing required file: {INDEX_PATH}")
        return 1
    if not ENFORCER_PATH.exists():
        print(f"  [FAIL] Missing required file: {ENFORCER_PATH}")
        return 1

    idx_txt = INDEX_PATH.read_text(encoding="utf-8")
    enf_txt = ENFORCER_PATH.read_text(encoding="utf-8")
    idx_lines = idx_txt.splitlines()
    html_head_and_markup = idx_txt.split("<script>", 1)[0]

    # 1. File Integrity / Anti-Truncation Guard
    check(len(idx_lines) >= 10000, f"index.html line count healthy ({len(idx_lines)} lines >= 10,000)")
    check(idx_txt.rstrip().endswith("</html>"), "index.html ends cleanly with </html> (no paste truncation)")
    check("END OF wse_pyramid_enforcer.js" in enf_txt, "wse_pyramid_enforcer.js footer marker intact")

    # 2. Canonical 113-Seat Pyramid & Zero-Overlap Check
    raw_lines = re.findall(r"'((?:L[1-5]|E115|HALLEY|APO_COINS|APO_TKRS)\|[^']+)'", enf_txt)
    check(len(raw_lines) == 113, f"Canonical pyramid has exactly 113 seats (found {len(raw_lines)})")

    tkrs = [r.split("|")[2] for r in raw_lines]
    tiers = [r.split("|")[0] for r in raw_lines]
    dupes = sorted({t for t in tkrs if tkrs.count(t) > 1})
    check(len(set(tkrs)) == 113, f"Zero duplicate tickers across 113 seats (dupes={dupes})")

    expected_counts = {
        "L5": 7, "L4": 18, "L3": 13, "L2": 13, "L1": 10,
        "E115": 13, "HALLEY": 13, "APO_COINS": 13, "APO_TKRS": 13,
    }
    actual_counts = {k: tiers.count(k) for k in expected_counts}
    check(actual_counts == expected_counts, f"Exact tier seat distribution verified ({actual_counts})")

    check(any(r.startswith("APO_COINS|13|PAXG|") for r in raw_lines), "APO_COINS #13 PAXG ballast anchor locked")
    check(any(r.startswith("APO_TKRS|12|RIOT|") for r in raw_lines), "APO_TKRS #12 RIOT backfill locked (COIN ejected)")
    check(any(r.startswith("APO_TKRS|13|ORBS|") for r in raw_lines), "APO_TKRS #13 ORBS Siren cap locked")
    check("'IREN','RIOT','ORBS'" in idx_txt, "EZ-OFF APO_EQ sleeve uses RIOT (not COIN)")

    # 3. 1-Standard Build Metadata <-> Script ?v= Cache-Buster Parity
    m_idx = re.search(r"window\.SENTINEL_BUILD_META\s*=\s*\{[\s\S]*?release:\s*'([^']+)'", idx_txt)
    m_enf = re.search(r"window\.SENTINEL_BUILD_META\s*=\s*Object\.assign\(\{[\s\S]*?release:\s*'([^']+)'", enf_txt)
    m_tag = re.search(r'id="wse-entitlement-enforcer"\s+src="\./wse_pyramid_enforcer\.js\?v=([^"]+)"', idx_txt)

    v_idx = m_idx.group(1) if m_idx else None
    v_enf = m_enf.group(1) if m_enf else None
    v_tag = m_tag.group(1) if m_tag else None
    check(
        bool(v_idx and v_enf and v_tag and v_idx == v_enf == v_tag),
        f"1-Standard version parity (index={v_idx}, enforcer={v_enf}, ?v={v_tag})",
    )

    # 4. Versionless Public UI Guard
    title_match = re.search(r"<title>(.*?)</title>", idx_txt, re.I)
    title_val = title_match.group(1) if title_match else ""
    check(not re.search(r"\bv\d+\.\d+", title_val), f"Versionless <title> verified ({title_val!r})")
    check(">v5.0<" not in html_head_and_markup, "No visible v5.0 pill badge in public header")
    check("Sentinel OS v5.0" not in html_head_and_markup, "No visible 'Sentinel OS v5.0' text in HTML chrome/footer")

    # 5. Tombstone Blocklist
    tombstones = [
        ("pie_bundle", idx_txt, "index.html"),
        ("pie_bundle", enf_txt, "wse_pyramid_enforcer.js"),
        ("Schwab", idx_txt, "index.html"),
        ("Schwab", enf_txt, "wse_pyramid_enforcer.js"),
        ("tonybrelandmobile+admin@gmail.com", idx_txt, "index.html"),
        ("tonybrelandmobile+admin@gmail.com", enf_txt, "wse_pyramid_enforcer.js"),
        ("btnToggleMassive", html_head_and_markup, "index.html markup"),
        ("resetIdleAutoScale()", html_head_and_markup, "index.html markup"),
        ("Load 350 into CFO", html_head_and_markup, "index.html CA markup"),
        ("cohort: '30D IDLE', count: 6", idx_txt, "index.html static CA log"),
    ]
    for token, haystack, where in tombstones:
        check(token not in haystack, f"Tombstone '{token}' absent from {where}")

    # 6. Critical Runtime, Workspace Isolation & v5.0.8 Governance Guards
    check(
        idx_txt.count('data-wse-desk="cfo-sim"') >= 4 and idx_txt.count('data-wse-desk="ca"') >= 3,
        "CFO Simulator vs. Customer Acquisition data-wse-desk isolation tags intact",
    )
    check("'apex@wallstequalizer.com'" in enf_txt, "apex@wallstequalizer.com mapped in enforcer ACCOUNT_MAP")
    check("hr === 20 && min >= 30" in idx_txt, "Lightning Round 8:30 PM EST rollover guard intact")
    check("window.WSE_CANONICAL_113.filter" in idx_txt, "ensureAllPositionsAutoShielded() crash guard intact")
    check("function scoreDynamicSeat" in enf_txt, "Cross-106 AGT-L5 dynamic scorer intact")
    check("mandate: 'WIN_BY_PT_RULES'" in idx_txt and "interAgentBlindness: true" in idx_txt, "PT-rule mandate & inter-agent blindness policy locked")
    check("defaultWhiteLabelAccess: 'WSE_EXCLUSIVE'" in idx_txt and "NEXT_MXL_2026_TAPE_POP" in idx_txt, "WSE Agent IP & Celestial/HITM Next-MXL L0 patrol policy locked")
    check("window.WSE_GET_AGENT_WOW_POOL" in enf_txt and "window.WSE_ELARA_DESK" in enf_txt, "Agent Origin Wow pool & Elara Newsletter/Gap desk wired")
    check("buildAdminConsolidatedDigest" in enf_txt and "function escHtml" in enf_txt, "Admin consolidated 1-email digest & XSS-safe escHtml helper wired")
    check('data-admtab="elara"' in idx_txt and 'id="adminPanel-elara"' in idx_txt, "Admin Console Elara Newsletters & Gaps tab mounted")

    if errors:
        print(f"\nDRIFT GUARD FAILED: {len(errors)} violation(s) detected.")
        return 1

    print(f"\nDRIFT GUARD PASSED: All checks green for release {v_tag}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
