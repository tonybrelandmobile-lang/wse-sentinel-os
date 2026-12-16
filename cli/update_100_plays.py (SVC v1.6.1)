#!/usr/bin/env python3
"""
Sentinel OS · Live 100-Play Tape & News Sync Engine (SVC v1.6.1)
- Schwab-aligned unadjusted 4:00 PM ET Official Close math (auto_adjust=False, repair=True)
- Separate Extended-Hours (pre/post) quote extraction (Price // EXT)
- 10D ADV RVOL, 21-EMA / ZGAP %, 52W High/Low, 45D/30D/5D/1D HIST
- Keyless FRED DAAA yield for 1974 Benjamin Graham valuations
- Live ticker headlines & Bullhorn / SEC 13D/14D flags -> wse_play_news
- Supports both new Supabase sb_secret_ keys (apikey-only) and legacy JWT service_role keys
"""

from __future__ import annotations

import argparse
import concurrent.futures
import csv
import hashlib
import io
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

import pandas as pd
import yfinance as yf

ET = ZoneInfo("America/New_York")
FRED_DAAA_URL = "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DAAA"
DEFAULT_HTML_CANDIDATES = [
    "index.html",
    "wse_sentinel_os_v214.html",
    "wse_sentinel_os_v213.html",
    "wse_sentinel_os_v212.html",
    "wse_sentinel_os_v211.html",
]

BULLHORN_KW = re.compile(
    r"\b(earnings|guidance|conference|cnbc|investor day|keynote|fda|upgrade|downgrade|beats|misses|outlook|contract)\b",
    re.IGNORECASE,
)
SEC_FLAG_KW = re.compile(
    r"\b(13d|14d|buyout|merger|acquisition|acquire|take[- ]?private|tender offer)\b",
    re.IGNORECASE,
)
DOW_MAP = {0: "M", 1: "Tu", 2: "W", 3: "Th", 4: "F", 5: "Sa", 6: "Su"}


def fetch_fred_daaa(fallback: float = 5.25) -> tuple[float, str]:
    """Fetch latest Moody's Seasoned Aaa Corporate Bond Yield (DAAA) from FRED."""
    try:
        req = urllib.request.Request(
            FRED_DAAA_URL,
            headers={"User-Agent": "SentinelOS-TapeSync/1.6.1"},
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            text = resp.read().decode("utf-8", errors="replace")
        rows = list(csv.reader(io.StringIO(text)))
        for date_str, val_str in reversed(rows[1:]):
            val_str = val_str.strip()
            if val_str and val_str != ".":
                return round(float(val_str), 3), date_str.strip()
    except Exception as exc:
        print(f"[WARN] FRED DAAA fetch failed ({exc}); using fallback {fallback}%", file=sys.stderr)
    return fallback, "fallback"


def extract_roster(roster_path: str | None = None) -> list[dict[str, str]]:
    """Extract ticker, tier, and sector from JSON or Sentinel HTML build."""
    if roster_path:
        p = Path(roster_path)
        if not p.exists():
            raise FileNotFoundError(f"Roster file not found: {p}")
        if p.suffix.lower() == ".json":
            data = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(data, list) and data and isinstance(data[0], str):
                return [{"ticker": t.upper().strip(), "tier": "L1", "sector": "General"} for t in data]
            return [
                {
                    "ticker": d["ticker"].upper().strip(),
                    "tier": d.get("tier", "L1"),
                    "sector": d.get("sector", "General"),
                }
                for d in data
            ]
        html_text = p.read_text(encoding="utf-8", errors="replace")
    else:
        found = next((Path(c) for c in DEFAULT_HTML_CANDIDATES if Path(c).exists()), None)
        if not found:
            raise FileNotFoundError(
                f"No roster HTML found ({', '.join(DEFAULT_HTML_CANDIDATES)}). Pass --roster <path>."
            )
        print(f"[INFO] Reading ticker roster from {found}")
        html_text = found.read_text(encoding="utf-8", errors="replace")

    obj_pattern = re.compile(r"\{[^{}\n]{8,500}\}")
    tkr_re = re.compile(r"""(?:^|[,{\s])(?:t|ticker)\s*:\s*['"]([A-Z0-9.\-]{1,8})['"]""")
    tier_re = re.compile(r"""(?:^|[,{\s])tier\s*:\s*['"]([A-Z0-9_]+)['"]""", re.IGNORECASE)
    sec_re = re.compile(r"""(?:^|[,{\s])(?:s|sec|sector)\s*:\s*['"]([^'"]{2,45})['"]""", re.IGNORECASE)

    seen: set[str] = set()
    roster: list[dict[str, str]] = []
    for m in obj_pattern.finditer(html_text):
        blob = m.group(0)
        tm = tkr_re.search(blob)
        tr = tier_re.search(blob)
        if not tm or not tr:
            continue
        tkr = tm.group(1).upper().strip()
        tier = tr.group(1).upper().strip()
        if tkr in seen or tkr.startswith("L0-") or tier == "L0":
            continue
        sm = sec_re.search(blob)
        sector = sm.group(1).strip() if sm else "General"
        seen.add(tkr)
        roster.append({"ticker": tkr, "tier": tier, "sector": sector})

    if not roster:
        raise ValueError("Parsed 0 tickers from HTML. Check index.html or pass --roster roster.json.")
    return roster


def calc_hist_return(closes: pd.Series, days_back: int, mode: str = "trading") -> float | None:
    clean = closes.dropna()
    if len(clean) < 2:
        return None
    latest = float(clean.iloc[-1])
    if mode == "calendar":
        target_dt = clean.index[-1] - pd.Timedelta(days=days_back)
        prior_slice = clean.loc[clean.index <= target_dt]
        base = float(clean.iloc[0]) if prior_slice.empty else float(prior_slice.iloc[-1])
    else:
        idx = max(0, len(clean) - 1 - days_back)
        base = float(clean.iloc[idx])
    return round(((latest - base) / base) * 100.0, 2) if base > 0 else None


def get_ticker_df(batch_df: pd.DataFrame, ticker: str, single: bool) -> pd.DataFrame:
    if batch_df is None or batch_df.empty:
        return pd.DataFrame()
    if single:
        return batch_df.copy()
    if isinstance(batch_df.columns, pd.MultiIndex) and ticker in batch_df.columns.get_level_values(0):
        return batch_df[ticker].copy()
    return pd.DataFrame()


def extract_ext_quote(intraday_df: pd.DataFrame, official_close: float) -> tuple[float | None, float | None, str]:
    if intraday_df is None or intraday_df.empty or "Close" not in intraday_df.columns:
        return None, None, "RTH"
    df = intraday_df.dropna(subset=["Close"]).copy()
    if df.empty:
        return None, None, "RTH"

    idx = df.index
    idx = idx.tz_localize("UTC").tz_convert(ET) if idx.tz is None else idx.tz_convert(ET)
    df.index = idx

    latest_ts = df.index[-1]
    latest_px = float(df["Close"].iloc[-1])
    hhmm = latest_ts.hour * 100 + latest_ts.minute
    if hhmm < 930 or hhmm >= 1600:
        ext_pct = round(((latest_px - official_close) / official_close) * 100.0, 2) if official_close > 0 else 0.0
        return round(latest_px, 2), ext_pct, ("PRE" if hhmm < 930 else "POST")
    return None, None, "RTH"


def fetch_enrichment(
    item: dict[str, str],
    price: float,
    daaa_yield: float,
    skip_graham: bool,
    skip_news: bool,
    now_et: datetime,
) -> tuple[str, dict[str, Any], list[dict[str, Any]]]:
    """Fetch Graham valuation and top 2 recent headlines for a single ticker."""
    tkr = item["ticker"]
    graham = {"graham_iv": None, "graham_pct": None, "graham_tag": "Skipped" if skip_graham else "Pre-EPS"}
    news_rows: list[dict[str, Any]] = []

    if skip_graham and skip_news:
        return tkr, graham, news_rows

    try:
        yt = yf.Ticker(tkr)
        if not skip_graham:
            info = yt.info or {}
            eps = info.get("trailingEps") or info.get("forwardEps")
            raw_g = info.get("earningsGrowth") or info.get("revenueGrowth") or 0.0
            if eps is not None and float(eps) > 0 and daaa_yield > 0:
                g_pct = max(0.0, min(15.0, float(raw_g) * 100.0))
                iv = (float(eps) * (8.5 + 2.0 * g_pct) * 4.4) / daaa_yield
                diff_pct = round(((price - iv) / iv) * 100.0, 1) if iv > 0 else None
                if diff_pct is None:
                    tag = "Pre-EPS"
                elif diff_pct <= -25.0:
                    tag = "Bargain"
                elif diff_pct <= -10.0:
                    tag = "On-Sale"
                elif diff_pct <= 15.0:
                    tag = "MKT"
                elif diff_pct <= 45.0:
                    tag = "Pricey"
                else:
                    tag = "Rip off"
                graham = {"graham_iv": round(iv, 2), "graham_pct": diff_pct, "graham_tag": tag}

        if not skip_news:
            raw_news = yt.news or []
            for entry in raw_news[:2]:
                content = entry.get("content") if isinstance(entry.get("content"), dict) else entry
                title = (content.get("title") or "").strip()
                if not title:
                    continue
                summary = (content.get("summary") or content.get("description") or "").strip()[:280]
                provider = content.get("provider")
                publisher = (
                    provider.get("displayName", "Wire")
                    if isinstance(provider, dict)
                    else str(content.get("publisher") or "Wire")
                )
                canon = content.get("canonicalUrl")
                url = canon.get("url", "") if isinstance(canon, dict) else str(content.get("link") or "")

                pub_dt = now_et
                pub_raw = content.get("pubDate") or content.get("providerPublishTime")
                try:
                    if isinstance(pub_raw, (int, float)):
                        pub_dt = datetime.fromtimestamp(pub_raw, tz=timezone.utc).astimezone(ET)
                    elif isinstance(pub_raw, str) and pub_raw:
                        pub_dt = datetime.fromisoformat(pub_raw.replace("Z", "+00:00")).astimezone(ET)
                except Exception:
                    pub_dt = now_et

                text_blob = f"{title} {summary}"
                is_sec = bool(SEC_FLAG_KW.search(text_blob))
                age_days = abs((now_et - pub_dt).days)
                is_bullhorn = age_days <= 6 and (bool(BULLHORN_KW.search(text_blob)) or is_sec)
                bh_day = DOW_MAP.get(pub_dt.weekday()) if is_bullhorn else None

                row_id = hashlib.sha256(f"{tkr}|{title}".encode("utf-8")).hexdigest()[:24]
                news_rows.append(
                    {
                        "id": row_id,
                        "ticker": tkr,
                        "tier": item["tier"],
                        "sector": item["sector"],
                        "title": title[:220],
                        "summary": summary,
                        "publisher": publisher[:60],
                        "url": url[:400],
                        "published_at": pub_dt.isoformat(),
                        "is_bullhorn": is_bullhorn,
                        "bullhorn_day": bh_day,
                        "sec_flag": is_sec,
                        "synced_at": now_et.isoformat(),
                    }
                )
    except Exception:
        pass

    return tkr, graham, news_rows


def supabase_upsert(sb_url: str, sb_key: str, table: str, conflict_col: str, rows: list[dict[str, Any]]) -> None:
    """Upsert rows into Supabase REST API (handles sb_secret_ apikey-only and legacy JWT keys)."""
    if not rows:
        return
    headers = {
        "apikey": sb_key,
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates,return=minimal",
        "User-Agent": "SentinelOS-TapeSync/1.6.1",
    }
    if sb_key.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {sb_key}"

    req = urllib.request.Request(
        f"{sb_url}/rest/v1/{table}?on_conflict={conflict_col}",
        data=json.dumps(rows).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            if resp.status not in (200, 201, 204):
                raise RuntimeError(f"Supabase {table} HTTP {resp.status}")
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Supabase {table} failed (HTTP {err.code}): {body}") from err


def push_to_supabase(records: list[dict[str, Any]], news_rows: list[dict[str, Any]], meta: dict[str, Any]) -> None:
    sb_url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    sb_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    quotes_table = os.environ.get("SUPABASE_QUOTES_TABLE", "wse_play_quotes")
    news_table = os.environ.get("SUPABASE_NEWS_TABLE", "wse_play_news")
    meta_table = os.environ.get("SUPABASE_META_TABLE", "wse_tape_meta")

    if not sb_url or not sb_key:
        raise RuntimeError("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.")

    quote_payload = [
        {
            "ticker": r["ticker"],
            "tier": r["tier"],
            "sector": r["sector"],
            "price": r["price"],
            "prev_close": r["prev_close"],
            "change_1d_pct": r["h1"],
            "ext_price": r["ext_price"],
            "ext_pct": r["ext_pct"],
            "session": r["session"],
            "h45": r["h45"],
            "h30": r["h30"],
            "h5": r["h5"],
            "h1": r["h1"],
            "rvol_10d": r["rvol"],
            "ema21": r["ema21"],
            "zgap_pct": r["zgap"],
            "high_52w": r["high_52w"],
            "low_52w": r["low_52w"],
            "graham_iv": r["graham_iv"],
            "graham_pct": r["graham_pct"],
            "graham_tag": r["graham_tag"],
            "quote_as_of": r["as_of"],
        }
        for r in records
    ]

    supabase_upsert(sb_url, sb_key, quotes_table, "ticker", quote_payload)
    if news_rows:
        supabase_upsert(sb_url, sb_key, news_table, "id", news_rows)
    supabase_upsert(sb_url, sb_key, meta_table, "id", [{"id": 1, **meta}])
    print(f"[OK] Supabase commit complete: {len(quote_payload)} quotes, {len(news_rows)} headlines.")


def main() -> int:
    parser = argparse.ArgumentParser(description="Sentinel OS Schwab-Aligned 100-Play Tape & News Sync")
    parser.add_argument("--roster", help="Path to HTML build or JSON ticker roster")
    parser.add_argument("--out", default="backups/verified_tape.json", help="Output JSON tape path")
    parser.add_argument("--hist-mode", choices=["trading", "calendar"], default="trading")
    parser.add_argument("--skip-graham", action="store_true")
    parser.add_argument("--skip-news", action="store_true")
    parser.add_argument("--commit", action="store_true", help="Push quotes, news & meta to Supabase")
    args = parser.parse_args()

    now_et = datetime.now(ET)
    roster = extract_roster(args.roster)
    tickers = [r["ticker"] for r in roster]
    single = len(tickers) == 1
    print(f"[INFO] Syncing {len(tickers)} plays | {now_et.strftime('%Y-%m-%d %H:%M %Z')}")

    daaa_yield, daaa_date = fetch_fred_daaa()
    print(f"[INFO] FRED DAAA Yield: {daaa_yield}% ({daaa_date})")

    daily_batch = yf.download(
        tickers=tickers,
        period="1y",
        interval="1d",
        group_by="ticker",
        auto_adjust=False,
        repair=True,
        prepost=False,
        threads=True,
        progress=False,
    )

    ext_batch = yf.download(
        tickers=tickers,
        period="5d",
        interval="5m",
        group_by="ticker",
        auto_adjust=False,
        repair=True,
        prepost=True,
        threads=True,
        progress=False,
    )

    base_records: dict[str, dict[str, Any]] = {}
    skipped: list[str] = []

    for item in roster:
        tkr = item["ticker"]
        df = get_ticker_df(daily_batch, tkr, single)
        if df.empty or "Close" not in df.columns:
            skipped.append(tkr)
            continue
        df = df.dropna(subset=["Close"])
        if len(df) < 2:
            skipped.append(tkr)
            continue

        closes = df["Close"].astype(float)
        highs = df["High"].astype(float) if "High" in df.columns else closes
        lows = df["Low"].astype(float) if "Low" in df.columns else closes
        vols = df["Volume"].astype(float) if "Volume" in df.columns else pd.Series(dtype=float)

        official_close = round(float(closes.iloc[-1]), 2)
        prev_close = round(float(closes.iloc[-2]), 2)
        h1 = round(((official_close - prev_close) / prev_close) * 100.0, 2) if prev_close > 0 else 0.0
        ema21 = round(float(closes.ewm(span=21, adjust=False).mean().iloc[-1]), 2)
        zgap = round(((official_close - ema21) / ema21) * 100.0, 2) if ema21 > 0 else 0.0

        rvol = 1.0
        if len(vols) >= 11:
            adv10 = float(vols.iloc[-11:-1].mean())
            if adv10 > 0:
                rvol = round(float(vols.iloc[-1]) / adv10, 2)

        ext_price, ext_pct, session_label = extract_ext_quote(get_ticker_df(ext_batch, tkr, single), official_close)

        base_records[tkr] = {
            "ticker": tkr,
            "tier": item["tier"],
            "sector": item["sector"],
            "price": official_close,
            "prev_close": prev_close,
            "ext_price": ext_price,
            "ext_pct": ext_pct,
            "session": session_label,
            "h45": calc_hist_return(closes, 45, args.hist_mode),
            "h30": calc_hist_return(closes, 30, args.hist_mode),
            "h5": calc_hist_return(closes, 5, args.hist_mode),
            "h1": h1,
            "rvol": rvol,
            "ema21": ema21,
            "zgap": zgap,
            "high_52w": round(float(highs.max()), 2),
            "low_52w": round(float(lows.min()), 2),
            "as_of": now_et.isoformat(),
        }

    # Concurrent Graham + News enrichment
    all_news: list[dict[str, Any]] = []
    roster_map = {r["ticker"]: r for r in roster if r["ticker"] in base_records}
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        futs = [
            pool.submit(
                fetch_enrichment,
                item,
                base_records[tkr]["price"],
                daaa_yield,
                args.skip_graham,
                args.skip_news,
                now_et,
            )
            for tkr, item in roster_map.items()
        ]
        for fut in concurrent.futures.as_completed(futs):
            tkr, graham, news_rows = fut.result()
            base_records[tkr].update(graham)
            all_news.extend(news_rows)

    records = [base_records[r["ticker"]] for r in roster if r["ticker"] in base_records]

    meta = {
        "engine_version": "SVC v1.6.1",
        "updated_at": now_et.isoformat(),
        "updated_label": now_et.strftime("%b %d · %I:%M %p %Z"),
        "hist_mode": args.hist_mode,
        "daaa_yield": daaa_yield,
        "daaa_date": daaa_date,
        "plays_synced": len(records),
        "plays_skipped": len(skipped),
        "news_synced": len(all_news),
    }

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(
        json.dumps({"meta": meta, "plays": records, "news": all_news, "skipped": skipped}, indent=2),
        encoding="utf-8",
    )
    print(f"[OK] Wrote {len(records)} plays & {len(all_news)} headlines to {out_path} (skipped: {len(skipped)})")

    if args.commit:
        push_to_supabase(records, all_news, meta)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
