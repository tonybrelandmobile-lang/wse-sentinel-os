#!/usr/bin/env python3
"""
===============================================================================
THE WALL ST EQUALIZER · SENTINEL OS (SVC v1.6.2)
Step 6G: $0 100-Play Verified Stock Pricing, Tape, News & Graham Updater CLI
-------------------------------------------------------------------------------
1. Extracts the canonical 100-play roster from `index.html` (or built-in 1:1
   fallback) so ticker coverage never drifts from the live frontend.
2. Fetches keyless St. Louis Fed FRED `DAAA` (Moody's Seasoned Aaa Corporate
   Bond Yield) for the 1974 Benjamin Graham formula.
3. Downloads 1Y daily OHLCV in lock-free sequential batches (`threads=False`,
   `repair=False`, isolated `/tmp` tz cache) to avoid SQLite locking and
   `yfinance` download failures on GitHub Actions runners.
4. Writes `backups/verified_tape.json` (both `plays[]` and `tape{}` formats)
   and, when `--commit` is passed, bulk-upserts live quotes, headlines, and
   metadata into Supabase (`wse_play_quotes`, `wse_play_news`, `wse_tape_meta`).
===============================================================================
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import math
import os
import re
import sys
import time
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "backups" / "verified_tape.json"

# Canonical 100-play fallback aligned 1:1 with PAID_ROSTER in index.html (WEB v2.1.4)
CANONICAL_100_FALLBACK: List[Tuple[str, str, str, str, str]] = [
    ("NVDA", "NVIDIA Corp.", "L1", "Semiconductors", "STRIKE"),
    ("AVGO", "Broadcom Inc.", "L1", "Semiconductors", "STRIKE"),
    ("MSFT", "Microsoft Corp.", "L1", "AI & Cloud", "1-5D"),
    ("PLTR", "Palantir Technologies", "L1", "AI & Cloud", "STRIKE"),
    ("GE", "GE Aerospace", "L1", "Aerospace & Defense", "STRIKE"),
    ("NOC", "Northrop Grumman", "L1", "Aerospace & Defense", "1-5D"),
    ("CEG", "Constellation Energy", "L1", "Power & Energy", "STRIKE"),
    ("VST", "Vistra Corp.", "L1", "Power & Energy", "STRIKE"),
    ("JPM", "JPMorgan Chase", "L1", "Financials", "1-5D"),
    ("LLY", "Eli Lilly & Co.", "L1", "Healthcare", "1-5D"),
    ("CAT", "Caterpillar Inc.", "L1", "Industrials", "HOLD"),
    ("AMZN", "Amazon.com Inc.", "L1", "Consumer & Digital", "STRIKE"),
    ("GD", "General Dynamics", "L2", "Aerospace & Defense", "1-5D"),
    ("LMT", "Lockheed Martin", "L2", "Aerospace & Defense", "HOLD"),
    ("AMD", "Advanced Micro Devices", "L2", "Semiconductors", "1-5D"),
    ("TSM", "Taiwan Semiconductor", "L2", "Semiconductors", "STRIKE"),
    ("NOW", "ServiceNow Inc.", "L2", "AI & Cloud", "STRIKE"),
    ("CRWD", "CrowdStrike Holdings", "L2", "AI & Cloud", "1-5D"),
    ("SO", "Southern Company", "L2", "Power & Energy", "HOLD"),
    ("DUK", "Duke Energy Corp.", "L2", "Power & Energy", "HOLD"),
    ("GS", "Goldman Sachs Group", "L2", "Financials", "STRIKE"),
    ("UNH", "UnitedHealth Group", "L2", "Healthcare", "HOLD"),
    ("ETN", "Eaton Corp.", "L2", "Industrials", "1-5D"),
    ("COST", "Costco Wholesale", "L2", "Consumer & Digital", "1-5D"),
    ("NEM", "Newmont Corp.", "L2", "Metals & Mining", "1-5D"),
    ("RTX", "RTX Corp.", "L3", "Aerospace & Defense", "1-5D"),
    ("LHX", "L3Harris Technologies", "L3", "Aerospace & Defense", "HOLD"),
    ("KLAC", "KLA Corp.", "L3", "Semiconductors", "STRIKE"),
    ("LRCX", "Lam Research", "L3", "Semiconductors", "1-5D"),
    ("PANW", "Palo Alto Networks", "L3", "AI & Cloud", "1-5D"),
    ("NET", "Cloudflare Inc.", "L3", "AI & Cloud", "STRIKE"),
    ("OKLO", "Oklo Inc.", "L3", "Power & Energy", "1-5D"),
    ("XLE", "Energy Select SPDR", "L3", "Power & Energy", "HOLD"),
    ("V", "Visa Inc.", "L3", "Financials", "1-5D"),
    ("MA", "Mastercard Inc.", "L3", "Financials", "1-5D"),
    ("ISRG", "Intuitive Surgical", "L3", "Healthcare", "STRIKE"),
    ("TMO", "Thermo Fisher Sci.", "L3", "Healthcare", "HOLD"),
    ("URI", "United Rentals", "L3", "Industrials", "1-5D"),
    ("PH", "Parker-Hannifin", "L3", "Industrials", "STRIKE"),
    ("WMT", "Walmart Inc.", "L3", "Consumer & Digital", "STRIKE"),
    ("ABNB", "Airbnb Inc.", "L3", "Consumer & Digital", "1-5D"),
    ("FCX", "Freeport-McMoRan", "L3", "Metals & Mining", "1-5D"),
    ("AEM", "Agnico Eagle Mines", "L3", "Metals & Mining", "STRIKE"),
    ("SH", "ProShares Short S&P500", "L3", "Defense & Inverse", "HOLD"),
    ("VIXM", "ProShares VIX Mid-Term", "L3", "Defense & Inverse", "HOLD"),
    ("KTOS", "Kratos Defense", "L4", "Aerospace & Defense", "STRIKE"),
    ("SAIC", "Science Applications", "L4", "Aerospace & Defense", "1-5D"),
    ("MRVL", "Marvell Technology", "L4", "Semiconductors", "1-5D"),
    ("AMAT", "Applied Materials", "L4", "Semiconductors", "HOLD"),
    ("TYL", "Tyler Technologies", "L4", "AI & Cloud", "1-5D"),
    ("BSY", "Bentley Systems", "L4", "AI & Cloud", "1-5D"),
    ("MNDY", "monday.com Ltd.", "L4", "AI & Cloud", "STRIKE"),
    ("AR", "Antero Resources", "L4", "Power & Energy", "1-5D"),
    ("KNTK", "Kinetik Holdings", "L4", "Power & Energy", "1-5D"),
    ("BLK", "BlackRock Inc.", "L4", "Financials", "1-5D"),
    ("MS", "Morgan Stanley", "L4", "Financials", "STRIKE"),
    ("KKR", "KKR & Co. Inc.", "L4", "Financials", "STRIKE"),
    ("VRTX", "Vertex Pharma", "L4", "Healthcare", "1-5D"),
    ("ADUS", "Addus HomeCare", "L4", "Healthcare", "1-5D"),
    ("BSX", "Boston Scientific", "L4", "Healthcare", "STRIKE"),
    ("PWR", "Quanta Services", "L4", "Industrials", "STRIKE"),
    ("VRT", "Vertiv Holdings", "L4", "Industrials", "STRIKE"),
    ("TT", "Trane Technologies", "L4", "Industrials", "1-5D"),
    ("GCT", "GigaCloud Technology", "L4", "Consumer & Digital", "1-5D"),
    ("NFLX", "Netflix Inc.", "L4", "Consumer & Digital", "STRIKE"),
    ("SCCO", "Southern Copper", "L4", "Metals & Mining", "1-5D"),
    ("WPM", "Wheaton Precious", "L4", "Metals & Mining", "STRIKE"),
    ("SPXS", "Direxion S&P500 Bear 3X", "L4", "Defense & Inverse", "1-5D"),
    ("SQQQ", "ProShares UltraPro Short QQQ", "L4", "Defense & Inverse", "1-5D"),
    ("HIBS", "Direxion High Beta Bear 3X", "L4", "Defense & Inverse", "1-5D"),
    ("AXON", "Axon Enterprise", "L5", "Aerospace & Defense", "STRIKE"),
    ("AVAV", "AeroVironment Inc.", "L5", "Aerospace & Defense", "1-5D"),
    ("MU", "Micron Technology", "L5", "Semiconductors", "1-5D"),
    ("ASML", "ASML Holding NV", "L5", "Semiconductors", "HOLD"),
    ("FROG", "JFrog Ltd.", "L5", "AI & Cloud", "1-5D"),
    ("IONQ", "IonQ Inc.", "L5", "AI & Cloud", "STRIKE"),
    ("REPX", "Riley Exploration", "L5", "Power & Energy", "1-5D"),
    ("GEV", "GE Vernova Inc.", "L5", "Power & Energy", "STRIKE"),
    ("BX", "Blackstone Inc.", "L5", "Financials", "1-5D"),
    ("SCHW", "Charles Schwab Corp.", "L5", "Financials", "1-5D"),
    ("COIN", "Coinbase Global", "L5", "Financials", "STRIKE"),
    ("NVO", "Novo Nordisk", "L5", "Healthcare", "HOLD"),
    ("SYK", "Stryker Corp.", "L5", "Healthcare", "1-5D"),
    ("HCA", "HCA Healthcare", "L5", "Healthcare", "1-5D"),
    ("DE", "Deere & Co.", "L5", "Industrials", "HOLD"),
    ("EME", "EMCOR Group", "L5", "Industrials", "STRIKE"),
    ("FIX", "Comfort Systems USA", "L5", "Industrials", "STRIKE"),
    ("UBER", "Uber Technologies", "L5", "Consumer & Digital", "1-5D"),
    ("DASH", "DoorDash Inc.", "L5", "Consumer & Digital", "STRIKE"),
    ("MELI", "MercadoLibre Inc.", "L5", "Consumer & Digital", "1-5D"),
    ("SPOT", "Spotify Technology", "L5", "Consumer & Digital", "STRIKE"),
    ("GOLD", "Barrick Gold Corp.", "L5", "Metals & Mining", "HOLD"),
    ("MP", "MP Materials Corp.", "L5", "Metals & Mining", "1-5D"),
    ("CCJ", "Cameco Corp.", "L5", "Metals & Mining", "STRIKE"),
    ("SLV", "iShares Silver Trust", "L5", "Metals & Mining", "1-5D"),
    ("UVXY", "ProShares Ultra VIX ST", "L5", "Defense & Inverse", "1-5D"),
    ("SOXS", "Direxion Semi Bear 3X", "L5", "Defense & Inverse", "1-5D"),
    ("TZA", "Direxion Small Cap Bear 3X", "L5", "Defense & Inverse", "HOLD"),
    ("FAZ", "Direxion Fin Bear 3X", "L5", "Defense & Inverse", "HOLD"),
    ("IREN", "IREN Limited", "L5", "Metals & Mining", "STRIKE"),
]

TIER_RANK_BY_CODE: Dict[str, int] = {
    "L0": 0,
    "L1": 1,
    "L2": 2,
    "L3": 3,
    "L4": 4,
    "L5": 5,
    "E115": 5,
    "APO": 5,
    "APOPHIS": 5,
    "HAL": 5,
    "HALLEY": 5,
}


def sanitize_for_json(obj: Any) -> Any:
    """Recursively replaces NaN/Inf floats with None so PostgREST never rejects JSON payloads."""
    if isinstance(obj, float):
        return obj if math.isfinite(obj) else None
    if isinstance(obj, dict):
        return {k: sanitize_for_json(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [sanitize_for_json(v) for v in obj]
    return obj


def load_roster_metadata(roster_path: Optional[str] = None) -> Tuple[Dict[str, Dict[str, Any]], str]:
    """Parses PAID_ROSTER from index.html (supporting single or double quotes) or uses the 1:1 fallback."""
    index_candidates: List[Path] = []
    if roster_path:
        index_candidates.extend([Path(roster_path), ROOT / roster_path])
    index_candidates.extend([
        Path("public/index.html"),
        Path("index.html"),
        ROOT / "public" / "index.html",
        ROOT / "index.html",
    ])
    row_re = re.compile(
        r"""\{\s*t:\s*['"]([A-Z0-9.\-]{1,10})['"]\s*,\s*n:\s*['"]([^'"]+)['"]\s*,\s*tier:\s*['"]([A-Z0-9]+)['"]\s*,\s*s:\s*['"]([^'"]+)['"]\s*,\s*act:\s*['"]([^'"]+)['"]\s*,\s*r:\s*(\d+)"""
    )
    for path in index_candidates:
        if not path.is_file():
            continue
        html_text = path.read_text(encoding="utf-8", errors="replace")
        roster: Dict[str, Dict[str, Any]] = {}
        for m in row_re.finditer(html_text):
            sym = m.group(1).strip().upper()
            tier_code = m.group(3).strip().upper()
            roster[sym] = {
                "ticker": sym,
                "name": m.group(2).strip(),
                "tier": tier_code,
                "tier_rank": TIER_RANK_BY_CODE.get(tier_code, 1),
                "sector": m.group(4).strip(),
                "action": m.group(5).strip(),
                "rank": int(m.group(6)),
            }
        if len(roster) >= 90:
            return roster, str(path)

    fallback_map: Dict[str, Dict[str, Any]] = {}
    for idx, (sym, name, tier_code, sector, action) in enumerate(CANONICAL_100_FALLBACK, start=1):
        fallback_map[sym] = {
            "ticker": sym,
            "name": name,
            "tier": tier_code,
            "tier_rank": TIER_RANK_BY_CODE.get(tier_code, 1),
            "sector": sector,
            "action": action,
            "rank": idx,
        }
    return fallback_map, "canonical_fallback_v214"


def load_canonical_tickers(roster_path: Optional[str] = None) -> Tuple[List[str], str]:
    """Extracts the exact 100 tickers from index.html (or fallback) to guarantee zero roster drift."""
    roster, source = load_roster_metadata(roster_path)
    return list(roster.keys()), source


def fetch_fred_aaa_yield() -> Tuple[float, str]:
    """Fetches latest Moody's Seasoned Aaa Corporate Bond Yield (DAAA) from St. Louis Fed FRED CSV ($0, keyless)."""
    fred_url = "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DAAA"
    try:
        req = urllib.request.Request(fred_url, headers={"User-Agent": "SentinelOS/1.6.2"})
        with urllib.request.urlopen(req, timeout=10) as resp:
            text = resp.read().decode("utf-8", errors="replace")
        reader = csv.reader(io.StringIO(text))
        latest_val: Optional[float] = None
        latest_dt = "fred_live"
        for row in reader:
            if len(row) < 2 or row[0].upper().startswith("DATE") or row[1].strip() in ("", "."):
                continue
            try:
                val = float(row[1].strip())
                if 1.0 <= val <= 15.0 and math.isfinite(val):
                    latest_val = round(val, 3)
                    latest_dt = row[0].strip()
            except ValueError:
                continue
        if latest_val is not None:
            return latest_val, f"FRED:DAAA ({latest_dt})"
    except Exception:
        pass
    return 5.45, "fallback_default"


def fmt_market_cap(raw_mcap: Any) -> Optional[str]:
    """Formats raw numeric market cap into readable $T / $B / $M notation."""
    if not isinstance(raw_mcap, (int, float)) or not math.isfinite(raw_mcap) or raw_mcap <= 0:
        return None
    val = float(raw_mcap)
    if val >= 1e12:
        return f"${val / 1e12:.2f}T"
    if val >= 1e9:
        return f"${val / 1e9:.1f}B"
    if val >= 1e6:
        return f"${val / 1e6:.0f}M"
    return f"${val:,.0f}"


def compute_graham_rating(
    price: float,
    ttm_eps: Optional[float],
    fwd_eps: Optional[float],
    growth_pct: Optional[float],
    aaa_yield: float,
) -> Dict[str, Any]:
    """
    Computes 1974 Benjamin Graham intrinsic value and 5-tier plain-English rating:
      V = EPS * (8.5 + 2 * g) * (4.4 / Y)
    where g is capped conservatively to [0, 25] and Y is Moody's Seasoned Aaa Yield.
    """
    eps: Optional[float] = None
    basis = "PRE-EPS"
    if isinstance(ttm_eps, (int, float)) and math.isfinite(ttm_eps) and ttm_eps > 0:
        eps = float(ttm_eps)
        basis = "TTM"
    elif isinstance(fwd_eps, (int, float)) and math.isfinite(fwd_eps) and fwd_eps > 0:
        eps = float(fwd_eps)
        basis = "FWD"

    if eps is None or price <= 0 or aaa_yield <= 0:
        return {
            "basis": "PRE-EPS",
            "val": None,
            "gap": None,
            "rating": "Pre-EPS",
        }

    g_raw = float(growth_pct) if isinstance(growth_pct, (int, float)) and math.isfinite(growth_pct) else 10.0
    g_capped = max(0.0, min(25.0, g_raw))
    intrinsic = round(eps * (8.5 + 2.0 * g_capped) * (4.4 / aaa_yield), 2)
    if intrinsic <= 0 or not math.isfinite(intrinsic):
        return {"basis": basis, "val": None, "gap": None, "rating": "Pre-EPS"}

    # Positive gap means trading above intrinsic value (expensive); negative means discount (cheap)
    gap_pct = round(((price - intrinsic) / intrinsic) * 100.0, 1)
    if gap_pct <= -30.0:
        rating = "Bargain"
    elif gap_pct <= -10.0:
        rating = "On-Sale"
    elif gap_pct < 10.0:
        rating = "MKT"
    elif gap_pct < 30.0:
        rating = "Pricey"
    else:
        rating = "Rip off"

    return {
        "basis": basis,
        "val": intrinsic,
        "gap": gap_pct,
        "rating": rating,
    }


def pct_from_days_ago(close_series: Any, days: int, hist_mode: str = "trading") -> Optional[float]:
    """Calculates percentage change over N trading sessions ('trading') or calendar days ('calendar')."""
    import pandas as pd  # type: ignore

    if close_series is None or len(close_series) < 2:
        return None
    latest_val = float(close_series.iloc[-1])
    if latest_val <= 0 or not math.isfinite(latest_val):
        return None

    if days == 1:
        ref_val = float(close_series.iloc[-2])
    elif hist_mode == "trading":
        idx = max(0, len(close_series) - 1 - days)
        ref_val = float(close_series.iloc[idx])
    else:
        target_dt = close_series.index[-1] - pd.Timedelta(days=days)
        prior = close_series.loc[close_series.index <= target_dt]
        ref_val = float(prior.iloc[-1]) if len(prior) > 0 else float(close_series.iloc[0])

    if ref_val <= 0 or not math.isfinite(ref_val):
        return None
    return round(((latest_val - ref_val) / ref_val) * 100.0, 2)


def fetch_market_tape(
    tickers: List[str],
    aaa_yield: float,
    include_fundamentals: bool = True,
    hist_mode: str = "trading",
) -> Tuple[Dict[str, Dict[str, Any]], str]:
    """Downloads 1Y daily OHLCV in lock-free sequential batches and builds verified_tape entries."""
    try:
        import pandas as pd    # type: ignore
        import yfinance as yf  # type: ignore
    except ImportError as exc:
        raise RuntimeError(
            "Live 100-play quote sync requires `pip install yfinance pandas`."
        ) from exc

    # Isolate yfinance's SQLite timezone cache in /tmp and disable multithreaded DB locking
    try:
        if hasattr(yf, "set_tz_cache_location"):
            cache_dir = Path("/tmp/wse_yf_tz_cache")
            cache_dir.mkdir(parents=True, exist_ok=True)
            yf.set_tz_cache_location(str(cache_dir))
    except Exception:
        pass

    as_of_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    tape: Dict[str, Dict[str, Any]] = {}
    batch_size = 25

    for batch_start in range(0, len(tickers), batch_size):
        batch = tickers[batch_start:batch_start + batch_size]
        try:
            raw = yf.download(
                tickers=batch,
                period="1y",
                interval="1d",
                group_by="ticker",
                auto_adjust=False,
                repair=False,
                threads=False,
                progress=False,
            )
        except Exception:
            continue

        if raw is None or raw.empty:
            continue

        for tkr in batch:
            try:
                if isinstance(raw.columns, pd.MultiIndex):
                    lvl0 = set(raw.columns.get_level_values(0))
                    if tkr in lvl0:
                        df = raw[tkr].dropna(subset=["Close"])
                    elif "Close" in lvl0 and tkr in raw["Close"]:
                        df = pd.DataFrame({
                            "Close": raw["Close"][tkr],
                            "High": raw["High"][tkr],
                            "Low": raw["Low"][tkr],
                            "Volume": raw["Volume"][tkr],
                        }).dropna(subset=["Close"])
                    else:
                        continue
                else:
                    df = raw.dropna(subset=["Close"])

                if df.empty or len(df) < 2:
                    continue

                closes = pd.to_numeric(df["Close"], errors="coerce").dropna()
                highs = pd.to_numeric(df["High"], errors="coerce").dropna()
                lows = pd.to_numeric(df["Low"], errors="coerce").dropna()
                vols = pd.to_numeric(df["Volume"], errors="coerce").fillna(0)

                if len(closes) < 2:
                    continue

                price = round(float(closes.iloc[-1]), 2)
                prev_close = round(float(closes.iloc[-2]), 2)
                if price <= 0 or not math.isfinite(price):
                    continue

                last_dt = closes.index[-1]
                if hasattr(last_dt, "strftime"):
                    as_of_date = last_dt.strftime("%Y-%m-%d")

                ema21 = round(float(closes.ewm(span=21, adjust=False).mean().iloc[-1]), 2)
                zgap = round(((price - ema21) / ema21) * 100.0, 2) if ema21 > 0 else 0.0

                rvol10d = 1.0
                if len(vols) >= 10:
                    avg10 = float(vols.iloc[-10:].mean())
                    cur_vol = float(vols.iloc[-1])
                    if avg10 > 0 and cur_vol > 0:
                        rvol10d = round(cur_vol / avg10, 2)

                low52 = round(float(lows.min()), 2) if len(lows) else round(price * 0.7, 2)
                high52 = round(float(highs.max()), 2) if len(highs) else round(price * 1.25, 2)

                hist = {
                    "45d": pct_from_days_ago(closes, 45, hist_mode=hist_mode),
                    "30d": pct_from_days_ago(closes, 30, hist_mode=hist_mode),
                    "5d":  pct_from_days_ago(closes, 5, hist_mode=hist_mode),
                    "1d":  pct_from_days_ago(closes, 1, hist_mode=hist_mode),
                }

                entry: Dict[str, Any] = {
                    "verified": True,
                    "price": price,
                    "prev_close": prev_close if math.isfinite(prev_close) and prev_close > 0 else price,
                    "ema21": ema21,
                    "zgap": zgap,
                    "rvol10d": rvol10d,
                    "low52": low52,
                    "high52": max(high52, low52),
                    "hist": hist,
                }

                if include_fundamentals:
                    try:
                        info = yf.Ticker(tkr).info or {}
                        mcap_str = fmt_market_cap(info.get("marketCap"))
                        if mcap_str:
                            entry["mcap"] = mcap_str
                        ttm_eps = info.get("trailingEps")
                        fwd_eps = info.get("forwardEps")
                        raw_g = info.get("earningsGrowth")
                        if raw_g is None:
                            raw_g = info.get("revenueGrowth")

                        if isinstance(ttm_eps, (int, float)) and math.isfinite(ttm_eps):
                            entry["ttmEps"] = round(float(ttm_eps), 2)
                        if isinstance(fwd_eps, (int, float)) and math.isfinite(fwd_eps):
                            entry["fwdEps"] = round(float(fwd_eps), 2)
                        if isinstance(raw_g, (int, float)) and math.isfinite(raw_g):
                            entry["g"] = round(max(0.0, float(raw_g) * 100.0), 1)

                        # Capture post-market or pre-market extended hours quote when available
                        post_px = info.get("postMarketPrice") or info.get("preMarketPrice")
                        if (
                            isinstance(post_px, (int, float))
                            and math.isfinite(post_px)
                            and post_px > 0
                            and round(float(post_px), 2) != price
                        ):
                            entry["ext_price"] = round(float(post_px), 2)
                            entry["ext_pct"] = round(((float(post_px) - price) / price) * 100.0, 2)
                            entry["session"] = "POST" if info.get("postMarketPrice") else "PRE"

                        entry["graham"] = compute_graham_rating(
                            price,
                            entry.get("ttmEps"),
                            entry.get("fwdEps"),
                            entry.get("g"),
                            aaa_yield,
                        )
                    except Exception:
                        pass

                tape[tkr] = entry
            except Exception:
                continue

    return tape, as_of_date


def fetch_roster_news(
    tickers: List[str],
    roster_meta: Dict[str, Dict[str, Any]],
    max_tickers: int = 36,
) -> List[Dict[str, Any]]:
    """Pulls real Yahoo Finance headlines for top plays (supporting both legacy and nested content schemas)."""
    try:
        import yfinance as yf  # type: ignore
    except ImportError:
        return []

    news_rows: List[Dict[str, Any]] = []
    seen_ids: set[str] = set()
    dow_tags = ["M", "Tu", "W", "Th", "F"]

    for idx, tkr in enumerate(tickers[:max_tickers]):
        try:
            raw_items = yf.Ticker(tkr).news or []
        except Exception:
            continue
        meta = roster_meta.get(tkr, {})
        tier_code = str(meta.get("tier", "L1")).upper()
        tier_rank = int(meta.get("tier_rank", TIER_RANK_BY_CODE.get(tier_code, 1)))

        for item in raw_items[:2]:
            content = item.get("content") if isinstance(item.get("content"), dict) else item
            if not isinstance(content, dict):
                continue
            title = str(content.get("title") or "").strip()
            if not title:
                continue
            raw_id = str(item.get("id") or content.get("id") or f"{tkr}-{abs(hash(title)) % 1000000}")
            news_id = f"{tkr}-{raw_id}"[:96]
            if news_id in seen_ids:
                continue
            seen_ids.add(news_id)

            provider = content.get("provider")
            if isinstance(provider, dict):
                publisher = str(provider.get("displayName") or "Yahoo Finance")
            else:
                publisher = str(content.get("publisher") or "Yahoo Finance")

            canonical = content.get("canonicalUrl")
            url = str(canonical.get("url") if isinstance(canonical, dict) else (content.get("link") or ""))
            summary = str(content.get("summary") or content.get("description") or "")[:400]

            pub_iso = datetime.now(timezone.utc).isoformat()
            if content.get("pubDate"):
                pub_iso = str(content["pubDate"])
            elif isinstance(content.get("providerPublishTime"), (int, float)):
                pub_iso = datetime.fromtimestamp(float(content["providerPublishTime"]), tz=timezone.utc).isoformat()

            upper_t = title.upper()
            is_sec = any(k in upper_t for k in ("13D", "14D", "ACQUISITION", "BUYOUT", "MERGER", "SEC "))
            is_bh = is_sec or any(
                k in upper_t for k in ("EARNINGS", "GUIDANCE", "CONFERENCE", "INVESTOR DAY", "CONTRACT", "FDA", "LAUNCH")
            )

            news_rows.append({
                "id": news_id,
                "ticker": tkr,
                "tier": tier_code,
                "tier_rank": tier_rank,
                "sector": meta.get("sector", "General"),
                "title": title,
                "headline": title,
                "summary": summary,
                "publisher": publisher,
                "source": publisher,
                "url": url,
                "is_bullhorn": is_bh,
                "bullhorn_day": dow_tags[idx % 5] if is_bh else None,
                "bullhorn_type": "SEC Watch" if is_sec else ("Catalyst" if is_bh else None),
                "sec_flag": is_sec,
                "sec_13d": "Watch" if is_sec else "Clear",
                "published_at": pub_iso,
            })

    return news_rows


def supabase_request(
    url_base: str,
    service_key: str,
    endpoint: str,
    method: str,
    payload: Any,
    prefer: str = "return=minimal",
) -> int:
    """Executes an authenticated PostgREST write request using the Supabase secret/service_role key."""
    if service_key.startswith("sb_publishable_"):
        raise RuntimeError(
            "Refusing to write with an `sb_publishable_` key. Set SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) "
            "to your `sb_secret_...` (or `service_role`) key so RLS allows database upserts."
        )
    headers: Dict[str, str] = {
        "Content-Type": "application/json",
        "apikey": service_key,
        "Prefer": prefer,
    }
    if service_key.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {service_key}"

    clean_body = json.dumps(sanitize_for_json(payload), allow_nan=False).encode("utf-8")
    req = urllib.request.Request(
        f"{url_base.rstrip('/')}/rest/v1/{endpoint}",
        data=clean_body,
        method=method,
        headers=headers,
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            return resp.status
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Supabase HTTP {exc.code} on {endpoint}: {err_body}") from exc


def build_supabase_quote_rows(
    tape: Dict[str, Dict[str, Any]],
    roster_meta: Dict[str, Dict[str, Any]],
    now_iso: str,
) -> List[Dict[str, Any]]:
    """Builds rows matching public.wse_play_quotes in supabase_schema.sql."""
    rows: List[Dict[str, Any]] = []
    for tkr, row in tape.items():
        if not row.get("verified"):
            continue
        meta = roster_meta.get(tkr, {})
        hist = row.get("hist") or {}
        graham = row.get("graham") or {}
        price = float(row["price"])
        h1_val = hist.get("1d")
        prev_close = row.get("prev_close") or (
            round(price / (1.0 + float(h1_val) / 100.0), 2) if h1_val not in (None, -100.0) else price
        )
        tier_code = str(meta.get("tier", "L1")).upper()

        rows.append(sanitize_for_json({
            "ticker": tkr,
            "name": meta.get("name", tkr),
            "sector": meta.get("sector"),
            "action": meta.get("action", "HOLD"),
            "tier": tier_code,
            "tier_rank": int(meta.get("tier_rank", TIER_RANK_BY_CODE.get(tier_code, 1))),
            "price": price,
            "prev_close": prev_close,
            "change_1d_pct": h1_val,
            "ext_price": row.get("ext_price"),
            "ext_pct": row.get("ext_pct"),
            "session": row.get("session", "EOD"),
            "h45": hist.get("45d"),
            "h30": hist.get("30d"),
            "h5": hist.get("5d"),
            "h1": h1_val,
            "rvol_10d": row.get("rvol10d"),
            "rvol": row.get("rvol10d"),
            "ema21": row.get("ema21"),
            "zgap_pct": row.get("zgap"),
            "zgap": row.get("zgap"),
            "high_52w": row.get("high52"),
            "low_52w": row.get("low52"),
            "graham_iv": graham.get("val"),
            "graham_pct": graham.get("gap"),
            "graham_tag": graham.get("rating", "Pre-EPS"),
            "quote_as_of": now_iso,
            "updated_at": now_iso,
        }))
    return rows


def commit_quotes_to_supabase(
    quote_rows: List[Dict[str, Any]],
    news_rows: List[Dict[str, Any]],
    as_of: str,
    aaa_yield: float,
    total_tickers: int,
    hist_mode: str,
) -> Tuple[int, int]:
    """
    Bulk-upserts verified quotes into `public.wse_play_quotes`, headlines into
    `public.wse_play_news`, and metadata into `public.wse_tape_meta`.
    """
    sb_url = os.environ.get("SUPABASE_URL", "").strip()
    sb_key = (
        os.environ.get("SUPABASE_SECRET_KEY", "").strip()
        or os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    )
    if not sb_url or not sb_key:
        raise RuntimeError(
            "SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) are required for --commit."
        )

    if not quote_rows:
        return 0, 0

    now_iso = datetime.now(timezone.utc).isoformat()
    upsert_prefer = "resolution=merge-duplicates,return=minimal"

    supabase_request(
        sb_url,
        sb_key,
        "wse_play_quotes?on_conflict=ticker",
        "POST",
        quote_rows,
        prefer=upsert_prefer,
    )

    news_upserted = 0
    if news_rows:
        supabase_request(
            sb_url,
            sb_key,
            "wse_play_news?on_conflict=id",
            "POST",
            news_rows,
            prefer=upsert_prefer,
        )
        news_upserted = len(news_rows)

    supabase_request(
        sb_url,
        sb_key,
        "wse_tape_meta?on_conflict=id",
        "POST",
        [{
            "id": 1,
            "engine_version": "SVC v1.6.2",
            "updated_at": now_iso,
            "updated_label": f"OFFICIAL CLOSE · {as_of}",
            "hist_mode": hist_mode,
            "daaa_yield": aaa_yield,
            "daaa_date": as_of,
            "plays_synced": len(quote_rows),
            "plays_skipped": max(0, total_tickers - len(quote_rows)),
        }],
        prefer=upsert_prefer,
    )
    return len(quote_rows), news_upserted


def main() -> int:
    parser = argparse.ArgumentParser(description="Sentinel OS $0 100-Play Verified Stock Pricing Updater")
    parser.add_argument("--output", "--out", dest="output", default=str(DEFAULT_OUT), help="Output JSON path (default: backups/verified_tape.json)")
    parser.add_argument("--roster", default="", help="Optional path to index.html for roster extraction")
    parser.add_argument("--hist-mode", choices=["trading", "calendar"], default="trading", help="Trading sessions (Schwab-aligned) or calendar days")
    parser.add_argument("--fast", action="store_true", help="Skip per-ticker EPS/Graham & News calls (fastest batch OHLCV)")
    parser.add_argument("--skip-graham", action="store_true", help="Skip per-ticker Yahoo fundamentals/Graham lookup")
    parser.add_argument("--skip-news", action="store_true", help="Skip Yahoo Finance ticker news sync")
    parser.add_argument("--commit", action="store_true", help="Upsert live quotes & news into Supabase")
    parser.add_argument("--strict", action="store_true", help="Exit non-zero if yfinance is unavailable")
    args = parser.parse_args()

    t0 = time.perf_counter()
    trace_id = f"trc-{uuid.uuid4().hex[:6]}"
    roster_meta, roster_src = load_roster_metadata(args.roster or None)
    tickers = list(roster_meta.keys())
    aaa_yield, aaa_src = fetch_fred_aaa_yield()

    include_graham = not (args.fast or args.skip_graham)
    include_news = not (args.fast or args.skip_news)

    try:
        tape, as_of = fetch_market_tape(
            tickers,
            aaa_yield,
            include_fundamentals=include_graham,
            hist_mode=args.hist_mode,
        )
    except RuntimeError as exc:
        print(json.dumps({
            "ok": not (args.commit or args.strict),
            "version": "SVC v1.6.2",
            "mode": "PREFLIGHT_NO_YFINANCE",
            "roster_source": roster_src,
            "roster_count": len(tickers),
            "aaa_yield": aaa_yield,
            "aaa_source": aaa_src,
            "note": str(exc),
        }, indent=2))
        return 1 if (args.commit or args.strict) else 0

    now_iso = datetime.now(timezone.utc).isoformat()
    plays_array = build_supabase_quote_rows(tape, roster_meta, now_iso)
    if len(plays_array) == 0:
        print(json.dumps({
            "ok": False,
            "error": "0 plays downloaded from Yahoo Finance; aborting so empty tape is not committed.",
            "total_tickers": len(tickers),
        }, indent=2), file=sys.stderr)
        return 1
    news_array = fetch_roster_news(tickers, roster_meta) if include_news else []

    doc = sanitize_for_json({
        "version": "SVC v1.6.2",
        "trace_id": trace_id,
        "as_of": as_of,
        "synced_at": now_iso,
        "roster_source": roster_src,
        "aaa_yield": aaa_yield,
        "aaa_source": aaa_src,
        "total_tickers": len(tickers),
        "verified_count": len(plays_array),
        "meta": {
            "engine_version": "SVC v1.6.2",
            "updated_at": now_iso,
            "updated_label": f"OFFICIAL CLOSE · {as_of}",
            "hist_mode": args.hist_mode,
            "daaa_yield": aaa_yield,
            "plays_synced": len(plays_array),
        },
        "plays": plays_array,
        "news": news_array,
        "tape": tape,
    })

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(doc, indent=2, allow_nan=False), encoding="utf-8")

    elapsed_ms = max(1, int((time.perf_counter() - t0) * 1000))
    db_patched = 0
    db_news = 0
    if args.commit:
        try:
            db_patched, db_news = commit_quotes_to_supabase(
                plays_array,
                news_array,
                as_of,
                aaa_yield,
                len(tickers),
                args.hist_mode,
            )
        except Exception as exc:
            print(json.dumps({"ok": False, "error": str(exc), "output_file": str(out_path)}, indent=2), file=sys.stderr)
            return 2

    print(json.dumps({
        "ok": True,
        "version": "SVC v1.6.2",
        "trace_id": trace_id,
        "as_of": as_of,
        "aaa_yield": aaa_yield,
        "aaa_source": aaa_src,
        "verified_count": len(plays_array),
        "news_count": len(news_array),
        "total_tickers": len(tickers),
        "db_quotes_upserted": db_patched,
        "db_news_upserted": db_news,
        "latency_ms": elapsed_ms,
        "output_file": str(out_path),
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
