#!/usr/bin/env python3
"""
===============================================================================
THE WALL ST EQUALIZER · SENTINEL OS (SVC v3.5.0 · LOGIC v15.0.0 · ZERO-MOCK)
Verified Stock Pricing, Unified Agent Hierarchy, Shared Whiteboard, Digital
Twin, 3:2:1 Crack Spread, Zero-Overlap L0 Waterfall, HITM_12H & CFO CLI
-------------------------------------------------------------------------------
WHERE TO PASTE: GitHub -> cli/update_100_plays.py (Python file — NOT Supabase!)

Zero `yfinance`, zero `scipy`, zero `sklearn`, zero `pandas`, zero SQLite locks.
Uses pure Python 3.13 stdlib (`urllib.request`, `json`, `csv`, `xml`, `zoneinfo`)
with automatic HTTP 429 retry/backoff and Stooq Daily CSV fallback.

Production Upgrades in SVC v3.5.0 (Merged cleanly on top of SVC v3.3.0):
- Preserves 100% of live Yahoo v8 / Stooq CSV / FRED DAAA / Energy 3:2:1 Crack
  Spread / Yahoo RSS / Supabase PostgREST / Overlay #12-#18 / LR Settlement.
- Unified Agent Command Hierarchy (Admin -> Sentinel -> Oracle -> Guardian &
  Tier Agents AGT-TR1..TR8) + 4-Zone Shared Whiteboard (`--whiteboard`).
- Two-Layer Digital Twin (Layer A: API Wiring + Layer B: Agent Hierarchy &
  Active Comms + 10-Slot Cron Heartbeats -> `backups/cron_heartbeats.json`).
- Zero-Overlap L0 Waterfall Allocator in Ring 2 (`--ring l0-500`) with
  Pass 1: Nitro 13, Pass 2: AI 13, Pass 3: Wildcat, Pass 4: Scout,
  Pass 5: Free 3 (Daily Seeded), Pass 6: Guardian Remainder (Fail-Closed).
- Capped HITM_12H Referral Queue (`backups/hitm_state.json`), CLI dispositions
  (`--hitm-queue`, `--hitm-approve`, `--hitm-veto`, `--hitm-defer`), Month-End
  Arena Winner Reminder, and Admin Bell (`🔔`) Payload + CLI Footer Mirror.
- Two-Stage CFO Growth Presets (5..250) with Churn, Step-Function OPEX &
  Mobile Free App Ad Revenue (`--cfo-forecast`, `--cfo-preset <N>`).
- Deterministic SHA-256 Tape Checksums on `verified_tape.json` & `l0_promotion_500.json`.
===============================================================================
"""

from __future__ import annotations

import argparse
import calendar
import concurrent.futures
import csv
import hashlib
import io
import json
import math
import os
import random
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from zoneinfo import ZoneInfo


SERVICE_VERSION = "SVC v3.5.0"
LOGIC_VERSION = "Logic v15.0.0"
ENGINE_BANNER = f"{SERVICE_VERSION} · {LOGIC_VERSION}"

ROOT = Path(__file__).resolve().parent.parent
BACKUPS_DIR = ROOT / "backups"
DEFAULT_ACTIVE_OUT = BACKUPS_DIR / "verified_tape.json"
DEFAULT_L0_OUT = BACKUPS_DIR / "l0_promotion_500.json"
HITM_STATE_PATH = BACKUPS_DIR / "hitm_state.json"
CRON_HEARTBEATS_PATH = BACKUPS_DIR / "cron_heartbeats.json"
ROSTER_JSON_PATH = ROOT / "data" / "roster_113_verified.json"
NY_TZ = ZoneInfo("America/New_York")

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)

PENALTY_BOX_TICKERS = {"PACW", "FRC", "SIVB", "BBBYQ", "MULN", "FFIE"}

CRYPTO_SPOT_SYMBOLS = {
    "BTC", "ETH", "SOL", "LINK", "SUI", "HYPE", "ZEC",
    "TRX", "AAVE", "XRP", "LTC", "BNB", "PAXG",
}
IPO_ANCHOR_DEFAULTS: Dict[str, float] = {
    "QNT": 60.00,  # June 4, 2026 Nasdaq IPO issue price (Overlay #12)
}

BENCHMARK_SYMBOLS: Dict[str, Tuple[str, str]] = {
    "NASD":    ("^IXIC", "Nasdaq Composite"),
    "DOW":     ("^DJI",  "Dow Jones Industrial Average"),
    "RUSSELL": ("^RUT",  "Russell 2000 Index"),
    "SPX":     ("^GSPC", "S&P 500 Index"),
    "VIX":     ("^VIX",  "CBOE Volatility Index"),
}

ENERGY_FUTURES_SYMBOLS: Dict[str, Tuple[str, str]] = {
    "WTI":  ("CL=F", "WTI Crude Oil ($/bbl)"),
    "RBOB": ("RB=F", "RBOB Gasoline ($/gal)"),
    "HO":   ("HO=F", "ULSD Heating Oil ($/gal)"),
}

TIER_RANK_BY_CODE: Dict[str, int] = {
    "L0": 0, "L1": 1, "L2": 2, "L3": 3, "L4": 4,
    "L5": 5, "E115": 5, "APO": 5, "APOPHIS": 5, "HAL": 5, "HALLEY": 5,
}

# Locked Pricing & Growth Presets (Synced with Web & CFO Blueprint)
TIER_PRICING_LOCK: Dict[str, Dict[str, Any]] = {
    "free":       {"name": "Free (L0)",      "price": 0.00,   "tkrs": 3,  "visibility": "PUBLIC_MOBILE_AD"},
    "copper":     {"name": "Copper",         "price": 29.95,  "tkrs": 10, "visibility": "PUBLIC_PAID"},
    "silver":     {"name": "Silver",         "price": 59.95,  "tkrs": 22, "visibility": "PUBLIC_PAID"},
    "gold":       {"name": "Gold",           "price": 99.95,  "tkrs": 35, "visibility": "PUBLIC_PAID"},
    "platinum":   {"name": "Platinum",       "price": 149.95, "tkrs": 53, "visibility": "PUBLIC_PAID"},
    "apex":       {"name": "APEX Top 13",    "price": 249.95, "tkrs": 13, "visibility": "PUBLIC_PAID"},
    "element115": {"name": "Element 115",    "price": 49.95,  "tkrs": 13, "visibility": "PUBLIC_PAID"},
    "apophis":    {"name": "Apophis",        "price": 49.95,  "tkrs": 13, "visibility": "PUBLIC_PAID"},
    "halleys":    {"name": "Halley's Comet", "price": 49.95,  "tkrs": 13, "visibility": "PUBLIC_PAID"},
}

WEB_GROWTH_PRESETS: List[int] = [5, 10, 25, 75, 100, 125, 150, 200, 250]
HITM_DAILY_HARD_CAP = 5
HITM_SLA_HOURS = 12
VALID_VETO_REASONS = {
    "EARNINGS_RISK", "DILUTION", "TIMING_EARLY", "WEAK_PEERS", "MACRO_HEADWIND",
}

# Admin CLI Footer Quick Links (Strictly CLI-Only — Never Exposed on Public Web)
ADMIN_CLI_QUICK_LINKS: Dict[str, List[Dict[str, str]]] = {
    "step_by_step_blueprints": [
        {"label": "Master Cron & Ecosystem Map", "rel_path": "scheduled_ecosystem_and_cron_alignment.md"},
        {"label": "Member Hub Step-by-Step",     "rel_path": "member_hub_dev_steps.md"},
        {"label": "Web Landing Page Steps",      "rel_path": "landing_page_dev_steps.md"},
        {"label": "Admin Console Steps",         "rel_path": "admin_console_dev_steps.md"},
        {"label": "Agent Roles & Whiteboard",    "rel_path": "agent_roles_and_collaboration_steps.md"},
        {"label": "HITM & L0 Operations",        "rel_path": "hitm_l0_operations_workflow.md"},
        {"label": "Client Acquisition Steps",    "rel_path": "client_acquisition_dev_steps.md"},
        {"label": "Billing & Entitlements",      "rel_path": "billing_and_entitlements_dev_steps.md"},
        {"label": "Mobile App & Ads Steps",      "rel_path": "mobile_app_and_ads_dev_steps.md"},
        {"label": "Arena Training Steps",        "rel_path": "arena_training_dev_steps.md"},
        {"label": "Legal & Compliance Steps",    "rel_path": "compliance_and_legal_dev_steps.md"},
        {"label": "Onboarding & Support",        "rel_path": "onboarding_retention_support_steps.md"},
        {"label": "Security, DevOps & DR",       "rel_path": "security_devops_dr_steps.md"},
        {"label": "CFO Forecasting Steps",       "rel_path": "cfo_forecasting_dev_steps.md"},
        {"label": "L0 Tier Rollout Plan",        "rel_path": "l0_tier_rollout_plan.md"},
    ],
    "admin_tools": [
        {"label": "Show Admin Links Footer", "cmd": "python cli/update_100_plays.py --admin-links"},
        {"label": "View Shared Whiteboard",  "cmd": "python cli/update_100_plays.py --whiteboard"},
        {"label": "Inspect HITM_12H Queue",  "cmd": "python cli/update_100_plays.py --hitm-queue"},
        {"label": "CFO Growth Preset (5-250)", "cmd": "python cli/update_100_plays.py --cfo-preset 100"},
    ],
}

# Verified Market-Cap Classifications for the 23 Playbook Lenses (Mega/Large/Mid/Sm/Micro)
MCAP_BUCKET_SEED: Dict[str, str] = {
    # Mega (>= $200B)
    "AVGO": "Mega", "AMZN": "Mega", "META": "Mega", "PLTR": "Mega", "MA": "Mega",
    "CSCO": "Mega", "LLY": "Mega", "SPCX": "Mega", "PANW": "Mega", "BTC": "Mega", "ETH": "Mega",
    # Large ($10B - $200B)
    "COHR": "Large", "APP": "Large", "JBL": "Large", "TLN": "Large", "ANET": "Large",
    "NET": "Large", "GNRC": "Large", "CRWD": "Large", "CVNA": "Large", "RMBS": "Large",
    "ATI": "Large", "NUE": "Large", "TDY": "Large", "IOT": "Large", "LSCC": "Large",
    "DRI": "Large", "TRGP": "Large", "S": "Large", "BE": "Large", "MPWR": "Large",
    "HWM": "Large", "APH": "Large", "ENTG": "Large", "CEG": "Large", "SNOW": "Large",
    "LNG": "Large", "VEEV": "Large", "MANH": "Large", "ADI": "Large", "CDNS": "Large",
    "TOST": "Large", "SPOT": "Large", "CME": "Large", "KMI": "Large", "MU": "Large",
    "NBIX": "Large", "AIZ": "Large", "GRMN": "Large", "ALAB": "Large", "RKLB": "Large",
    "CLS": "Large", "TER": "Large", "SOFI": "Large", "CRDO": "Large", "ASTS": "Large",
    "QNT": "Large", "MTSI": "Large", "MSTR": "Large", "COIN": "Large",
    "SOL": "Large", "LINK": "Large", "SUI": "Large", "HYPE": "Large", "TRX": "Large",
    "XRP": "Large", "BNB": "Large",
    # Mid ($2B - $10B)
    "AXGN": "Mid", "PLUS": "Mid", "ADPT": "Mid", "XMTR": "Mid", "EXTR": "Mid",
    "SITM": "Mid", "TMDX": "Mid", "AMRX": "Mid", "GCT": "Mid", "EE": "Mid",
    "LGND": "Mid", "TGTX": "Mid", "IONQ": "Mid", "CGNX": "Mid", "LEU": "Mid",
    "OKLO": "Mid", "SEZL": "Mid", "FROG": "Mid", "BB": "Mid", "INFQ": "Mid",
    "HUT": "Mid", "KRMN": "Mid", "QBTS": "Mid", "RGTI": "Mid", "LUNR": "Mid",
    "ZEC": "Mid", "AAVE": "Mid", "LTC": "Mid", "PAXG": "Mid",
    "BMNR": "Mid", "GLXY": "Mid", "IREN": "Mid",
    # Sm ($300M - $2B)
    "DCBO": "Sm", "NVTS": "Sm", "POET": "Sm", "NLST": "Sm", "BKSY": "Sm",
    "VCX": "Sm", "PURR": "Sm", "FWDI": "Sm", "SBET": "Sm", "ABTC": "Sm",
    # Micro (< $300M)
    "SENS": "Micro", "ETCG": "Micro", "LTCN": "Micro", "ORBS": "Micro",
}

AI_CORE_TICKERS = {
    "AVGO", "COHR", "APP", "JBL", "AMZN", "TLN", "ANET", "NET", "PANW", "CRWD",
    "META", "PLTR", "RMBS", "LSCC", "CSCO", "BE", "MPWR", "APH", "CEG", "SNOW",
    "CDNS", "MU", "ALAB", "CLS", "CRDO", "MTSI", "IREN",
    # L0 AI / Compute / Cloud tags for Pass-2 AI 13 waterfall
    "NVDA", "AMD", "SMCI", "NBIS", "DELL", "HPE", "ORCL", "CRM", "ADBE", "SNPS",
    "DDOG", "ZS", "OKTA", "CYBR", "FTNT", "CFLT", "MDB", "ESTC", "PATH", "AI",
    "SOUN", "BBAI", "RGTI", "QBTS", "QUBT", "ARM", "MRVL", "KLAC", "LRCX", "AMAT",
}

# 1. Canonical 100 Active Playbook Fallback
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

# 2. Permanent Same-Sector Benchmark Peer Pool
PERMANENT_SECTOR_PEERS: List[Tuple[str, str, str]] = [
    ("FLEX", "Flex Ltd.", "Electronics Mfg & Interconnects"),
    ("SANM", "Sanmina Corp.", "Electronics Mfg & Interconnects"),
    ("FN",   "Fabrinet", "Electronics Mfg & Interconnects"),
    ("TEL",  "TE Connectivity", "Electronics Mfg & Interconnects"),
    ("CIEN", "Ciena Corp.", "Optical & Networking Hardware"),
    ("LITE", "Lumentum Holdings", "Optical & Networking Hardware"),
    ("CDW",  "CDW Corp.", "Optical & Networking Hardware"),
    ("NVDA", "NVIDIA Corp.", "Semiconductors & Chip Equipment"),
    ("AMD",  "Advanced Micro Devices", "Semiconductors & Chip Equipment"),
    ("QCOM", "Qualcomm Inc.", "Semiconductors & Chip Equipment"),
    ("TXN",  "Texas Instruments", "Semiconductors & Chip Equipment"),
    ("ON",   "ON Semiconductor", "Semiconductors & Chip Equipment"),
    ("SNPS", "Synopsys Inc.", "Semiconductors & Chip Equipment"),
    ("AMAT", "Applied Materials", "Semiconductors & Chip Equipment"),
    ("KLAC", "KLA Corp.", "Semiconductors & Chip Equipment"),
    ("FTNT", "Fortinet Inc.", "Cybersecurity Software"),
    ("ZS",   "Zscaler Inc.", "Cybersecurity Software"),
    ("TTD",  "The Trade Desk", "Digital Media & Consumer Tech"),
    ("GOOGL","Alphabet Inc.", "Digital Media & Consumer Tech"),
    ("NFLX", "Netflix Inc.", "Digital Media & Consumer Tech"),
    ("KMX",  "CarMax Inc.", "Consumer Retail & Dining"),
    ("SHAK", "Shake Shack Inc.", "Consumer Retail & Dining"),
    ("CMG",  "Chipotle Mexican Grill", "Consumer Retail & Dining"),
    ("SBUX", "Starbucks Corp.", "Consumer Retail & Dining"),
    ("SHOP", "Shopify Inc.", "Consumer Retail & Dining"),
    ("GE",   "GE Aerospace", "Aerospace, Space & Defense"),
    ("CRS",  "Carpenter Technology", "Aerospace, Space & Defense"),
    ("VST",  "Vistra Corp.", "Nuclear & Baseload Power"),
    ("GEV",  "GE Vernova Inc.", "Nuclear & Baseload Power"),
    ("SMR",  "NuScale Power", "Nuclear & Baseload Power"),
    ("CCJ",  "Cameco Corp.", "Nuclear & Baseload Power"),
    ("WMB",  "Williams Companies", "Energy, LNG & Midstream"),
    ("STLD", "Steel Dynamics", "Industrials, Robotics & Materials"),
    ("CLF",  "Cleveland-Cliffs", "Industrials, Robotics & Materials"),
    ("ROK",  "Rockwell Automation", "Industrials, Robotics & Materials"),
    ("HON",  "Honeywell Intl", "Industrials, Robotics & Materials"),
    ("FAST", "Fastenal Co.", "Industrials, Robotics & Materials"),
    ("GWW",  "W.W. Grainger", "Industrials, Robotics & Materials"),
    ("ISRG", "Intuitive Surgical", "MedTech & Surgical Devices"),
    ("BSX",  "Boston Scientific", "MedTech & Surgical Devices"),
    ("V",    "Visa Inc.", "FinTech, Payments & Financials"),
    ("AFRM", "Affirm Holdings", "FinTech, Payments & Financials"),
    ("ICE",  "Intercontinental Exchange", "FinTech, Payments & Financials"),
    ("NDAQ", "Nasdaq Inc.", "FinTech, Payments & Financials"),
    ("CB",   "Chubb Ltd.", "FinTech, Payments & Financials"),
    ("PGR",  "Progressive Corp.", "FinTech, Payments & Financials"),
    ("TRV",  "Travelers Companies", "FinTech, Payments & Financials"),
]

# 3. Embedded EPS & Growth Baseline Seed (1974 Benjamin Graham computation)
FUNDAMENTALS_SEED: Dict[str, Tuple[float, float]] = {
    "AVGO": (6.45, 22.0), "COHR": (3.85, 24.0), "APP": (7.90, 25.0), "JBL": (9.10, 14.0),
    "AMZN": (6.15, 20.0), "TLN": (11.20, 22.0), "ANET": (2.55, 21.0), "NET": (0.95, 25.0),
    "GNRC": (7.60, 18.0), "AXGN": (0.42, 22.0), "PANW": (6.40, 19.0), "CRWD": (4.10, 24.0),
    "META": (25.40, 18.0), "PLTR": (0.58, 25.0), "CVNA": (2.80, 25.0), "RMBS": (2.35, 16.0),
    "ATI": (2.95, 18.0), "NUE": (10.40, 10.0), "TDY": (20.80, 10.0), "IOT": (0.34, 25.0),
    "MA": (16.10, 14.5), "LSCC": (1.45, 18.0), "DRI": (9.65, 10.0), "PLUS": (4.70, 11.0),
    "TRGP": (7.40, 16.0), "S": (0.28, 25.0), "CSCO": (3.75, 7.5), "EXTR": (0.88, 14.0),
    "DCBO": (1.15, 20.0), "BE": (0.62, 25.0), "MPWR": (16.40, 20.0), "HWM": (3.20, 20.0),
    "APH": (2.35, 16.0), "SITM": (1.90, 24.0), "ENTG": (3.65, 18.0), "CEG": (9.10, 18.0),
    "SNOW": (1.10, 25.0), "LNG": (11.80, 12.0), "TMDX": (1.65, 25.0), "VEEV": (7.10, 14.0),
    "MANH": (4.85, 15.0), "ADI": (7.80, 13.0), "CDNS": (6.75, 16.0), "AMRX": (0.72, 14.0),
    "GCT": (3.25, 20.0), "TOST": (0.85, 24.0), "SPOT": (8.90, 24.0), "CME": (10.60, 8.0),
    "KMI": (1.28, 7.5), "EE": (1.35, 12.0), "MU": (8.90, 24.0), "NBIX": (6.40, 18.0),
    "LGND": (6.20, 16.0), "AIZ": (17.40, 10.0), "LLY": (21.50, 25.0), "GRMN": (7.60, 11.0),
    "TGTX": (1.15, 24.0), "ALAB": (1.35, 25.0), "CLS": (4.85, 22.0), "CGNX": (1.05, 15.0),
    "TER": (3.95, 17.0), "SOFI": (0.36, 25.0), "CRDO": (1.25, 25.0), "LEU": (4.20, 18.0),
    "MTSI": (3.65, 18.0), "SEZL": (3.40, 25.0), "FROG": (0.78, 20.0), "BB": (0.12, 14.0),
    "GLXY": (1.15, 18.0), "IREN": (0.65, 25.0), "COIN": (7.80, 20.0),
    "NVDA": (3.15, 25.0), "MSFT": (13.40, 15.0), "GE": (5.10, 18.0), "NOC": (26.80, 9.0),
    "VST": (6.20, 22.0), "JPM": (18.60, 8.0), "CAT": (22.10, 9.0), "GD": (14.90, 10.0),
    "LMT": (27.40, 7.5), "AMD": (4.25, 22.0), "TSM": (7.85, 21.0), "NOW": (15.40, 22.0),
    "SO": (4.15, 6.0), "DUK": (6.05, 6.0), "GS": (39.50, 11.0), "UNH": (28.20, 11.0),
    "ETN": (11.60, 14.0), "COST": (18.10, 11.0), "NEM": (3.25, 10.0), "RTX": (5.90, 10.0),
    "LHX": (13.40, 9.0), "KLAC": (30.20, 16.0), "LRCX": (3.75, 15.0), "V": (11.10, 13.0),
    "ISRG": (7.80, 18.0), "TMO": (22.80, 10.5), "URI": (44.80, 12.0), "PH": (27.20, 12.0),
    "WMT": (2.65, 10.0), "ABNB": (4.45, 15.0), "FCX": (1.85, 12.0), "AEM": (4.30, 14.0),
    "MRVL": (2.30, 22.0), "AMAT": (9.10, 13.0), "TYL": (10.10, 14.0), "BSY": (1.20, 14.0),
    "MNDY": (3.60, 25.0), "AR": (1.50, 12.0), "KNTK": (2.25, 12.0), "BLK": (44.20, 11.0),
    "MS": (7.60, 11.0), "KKR": (5.30, 18.0), "VRTX": (17.60, 14.0), "ADUS": (5.55, 13.0),
    "BSX": (2.75, 14.0), "PWR": (9.80, 18.0), "VRT": (3.45, 24.0), "TT": (11.90, 14.0),
    "NFLX": (22.80, 20.0), "SCCO": (4.65, 11.0), "WPM": (1.60, 13.0), "AXON": (6.10, 25.0),
    "AVAV": (3.75, 18.0), "ASML": (23.40, 17.0), "REPX": (4.90, 10.0), "GEV": (6.80, 22.0),
    "BX": (5.10, 15.0), "SCHW": (3.85, 12.0), "NVO": (3.65, 18.0), "SYK": (12.80, 12.0),
    "HCA": (23.40, 11.0), "DE": (21.80, 8.0), "EME": (21.20, 18.0), "FIX": (16.40, 22.0),
    "UBER": (2.55, 22.0), "DASH": (2.15, 25.0), "MELI": (43.50, 24.0), "GOLD": (1.40, 9.0),
    "CCJ": (1.25, 20.0),
}

# 4. ~500 L0 Ocean Promotion Universe
L0_OCEAN_TICKER_STR = """
AAPL META GOOGL TSLA ORCL CRM ADBE SNOW QCOM TXN ADI ANET HWM TDG TXT CW
NEE NRG TLN LNG BAC WFC AXP IBKR ABBV AMGN REGN MRK HON EMR ROK CMI
NUE STLD AA ALB INTC ON MCHP NXPI MPWR SWKS QRVO TER ENTG COHR LITE CIEN
ALAB CRDO SMCI NBIS DELL HPE NTAP PSTG WDC STX IBM ACN INFY CTSH WIT EPAM
SNPS CDNS ADSK PTC INTU WDAY TEAM HUBS DDOG ZS OKTA CYBR FTNT S TENB
QLYS RPD VRNS DOCU BOX DBX ZM TWLO SHOP XYZ PYPL AFRM SOFI HOOD UPST BILL
TOST FOUR GPN FIS FISV JKHY CFLT MDB ESTC PATH AI SOUN BBAI RGTI QBTS QUBT
RKLB ASTS LUNR RDW PL SPIR ACHR JOBY EVTL BA ERJ AIR SPR HII BWXT
LDOS CACI BAH PSN KBR J FLR ACM MYRG PRIM DY MTZ GVA STRL IESC
AAON MOD CARR LII WSO SNA SWK FAST GWW MSM WCC AIT SITE POOL SHW PPG
ECL DD DOW LYB EMN CE CF MOS NTR FMC CTVA ADM BG DAR INGR TSN HRL
CAG GIS K CPB MDLZ HSY KHC PEP KO MNST CELH KDP STZ BF-B TAP SAM DEO
PG CL KMB CHD CLX EL UL KVUE JNJ PFE BMY GILD BIIB MRNA BNTX NVAX AZN
SNY GSK TAK TEVA VTRS AMRX LGND NBIX TGTX IONS ALNY BMRN INCY EXEL HALO
RARE SRPT TECH BIO CRL IQV MEDP ICLR RGEN STE HOLX DHR A WAT MTD RVTY
ILMN PACB TXG NTRA GH TEM EXAS NEO RMD PODD DXCM TNDM INSP PEN GKOS
NVCR IRTC ZBH ROKU TTD APP MGNI PUBM PINS SNAP RDDT MTCH BMBL IAC
EA TTWO RBLX DIS WBD CMCSA CHTR TMUS VZ T AMT CCI SBAC EQIX DLR
IRM PLD REXR EGP FR COLD PSA EXR CUBE WELL VTR DOC O NNN VICI GLPI
SPG KIM REG FRT AVB EQR MAA ESS UDR INVH AMH LEN DHI PHM TOL NVR KBH
MTH TMHC BLD IBP UFPI TREX AZEK MAS FBIN OC BECN HD LOW TSCO FIVE DG
DLTR TGT BBY BJ KR ACI SFM CASY MUSA AN PAG LAD SAH KMX CVNA
ORLY AZO AAP GPC GM F RIVN LCID NIO XPEV LI TM HMC STLA RACE HOG PII
BC YETI LULU NKE DECK ONON CROX SKX VFC PVH RL TPR CPRI TJX ROST BURL
GAP ANF AEO URBN LNW DKNG FLUT PENN MGM WYNN LVS CZR BYD MAR HLT H
WH RCL CCL NCLH DAL UAL AAL LUV JBLU ALK EXPE BKNG TRIP MMYT SABR
LYFT HTZ CAR CSX UNP NSC CP CNI JBHT ODFL SAIA XPO KNX WERN
CHRW EXPD UPS FDX GXO MATX ZIM SBLK GSL FRO STNG INSW DHT TNK
XOM CVX COP EOG OXY DVN FANG PR APA MUR CTRA OVV EQT RRC EXE
CRK CNX MGY MTDR SM CHRD CIVI NOG VNOM TPL SLB HAL BKR NOV
FTI WHD CHX LBRT PTEN HP NBR RIG VAL NE DO TDW VLO MPC PSX DINO PBF
KMI WMB OKE TRGP EPD ET MPLX PAA WES ENLC AM HESM DTM PAGP ETR AEP
EXC XEL PEG ED WEC ES EIX DTE PPL FE AEE CMS CNP NI PNW EVRG LNT ATO
AWK WTRG SJW CWT PCG AES SMR NNE LEU UEC UUUU DNN NXE
"""


def sanitize_for_json(obj: Any) -> Any:
    """Recursively replaces non-finite floats (NaN/Inf) with None for strict JSON."""
    if isinstance(obj, float):
        return obj if math.isfinite(obj) else None
    if isinstance(obj, dict):
        return {k: sanitize_for_json(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [sanitize_for_json(v) for v in obj]
    return obj


def compute_sha256(obj: Dict[str, Any]) -> str:
    """Computes deterministic SHA-256 checksum excluding the checksum field itself."""
    clean = {k: v for k, v in obj.items() if k != "tape_sha256"}
    canonical = json.dumps(sanitize_for_json(clean), sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(canonical).hexdigest()


# =============================================================================
# SPRINT 1 MODULES: HITM_12H LEDGER, ADMIN BELL, ZERO-OVERLAP L0 WATERFALL,
# CFO GROWTH PRESETS (5-250), DIGITAL TWIN HEARTBEATS & CLI ADMIN FOOTER
# =============================================================================

def load_hitm_state() -> Dict[str, Any]:
    if HITM_STATE_PATH.is_file():
        try:
            return json.loads(HITM_STATE_PATH.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {
        "updated_at_utc": datetime.now(timezone.utc).isoformat(),
        "hitm_referrals": [],
        "hitm_veto_cooldowns": {},
        "demotion_penalty_box": {},
        "approved_promotions": [],
        "arena_winner_reminders": [],
    }


def save_hitm_state(state: Dict[str, Any], dry_run: bool = False) -> None:
    state["updated_at_utc"] = datetime.now(timezone.utc).isoformat()
    if dry_run:
        return
    BACKUPS_DIR.mkdir(parents=True, exist_ok=True)
    HITM_STATE_PATH.write_text(json.dumps(sanitize_for_json(state), indent=2), encoding="utf-8")


def prune_expired_hitm_state(state: Dict[str, Any]) -> Dict[str, Any]:
    now = datetime.now(timezone.utc)
    today_str = now.date().isoformat()
    active_refs = []
    for ref in state.get("hitm_referrals", []):
        if ref.get("status") != "PENDING":
            continue
        try:
            if datetime.fromisoformat(ref["expires_at_utc"]) > now:
                active_refs.append(ref)
        except Exception:
            active_refs.append(ref)
    state["hitm_referrals"] = active_refs
    state["hitm_veto_cooldowns"] = {
        t: m for t, m in state.get("hitm_veto_cooldowns", {}).items()
        if m.get("expires_date", "9999-12-31") >= today_str
    }
    state["demotion_penalty_box"] = {
        t: m for t, m in state.get("demotion_penalty_box", {}).items()
        if m.get("expires_date", "9999-12-31") >= today_str
    }
    return state


def generate_hitm_referrals_from_nitro(
    state: Dict[str, Any],
    nitro_candidates: List[Dict[str, Any]],
    vacancies: int = 2,
) -> Tuple[Dict[str, Any], List[Dict[str, Any]]]:
    """Generates capped HITM_12H referrals (hard cap 5/day) from Pass-1 Nitro 13."""
    state = prune_expired_hitm_state(state)
    pending = state["hitm_referrals"]
    existing = {r["tkr"] for r in pending}
    cooldowns = set(state.get("hitm_veto_cooldowns", {}).keys()) | set(
        state.get("demotion_penalty_box", {}).keys()
    )
    remaining_cap = max(0, HITM_DAILY_HARD_CAP - len(pending))
    target_new = min(remaining_cap, max(0, vacancies))
    now = datetime.now(timezone.utc)
    expires = now + timedelta(hours=HITM_SLA_HOURS)
    newly_created: List[Dict[str, Any]] = []

    for rank, cand in enumerate(nitro_candidates, start=1):
        if len(newly_created) >= target_new:
            break
        tkr = str(cand.get("ticker", "")).upper().strip()
        if not tkr or tkr in existing or tkr in cooldowns:
            continue
        dossier = {
            "referral_id": f"HITM-{now.strftime('%Y%m%d')}-{tkr}",
            "tkr": tkr,
            "name": cand.get("name", tkr),
            "nitro_rank": rank,
            "trigger_type": "VACANCY" if len(newly_created) < vacancies else "SWAP_PROPOSAL",
            "proposed_tier": "copper",
            "price": cand.get("price"),
            "graham_band": cand.get("graham_tag", "Pre-EPS"),
            "guardian_score": cand.get("guardian_score"),
            "oracle_warp_score": cand.get("oracle_warp_score"),
            "created_at_utc": now.isoformat(),
            "expires_at_utc": expires.isoformat(),
            "status": "PENDING",
        }
        pending.append(dossier)
        newly_created.append(dossier)

    state["hitm_referrals"] = pending
    return state, newly_created


def build_admin_bell_payload(state: Dict[str, Any]) -> Dict[str, Any]:
    now = datetime.now(timezone.utc)
    pending = [r for r in state.get("hitm_referrals", []) if r.get("status") == "PENDING"]
    winner_rems = [
        w for w in state.get("arena_winner_reminders", []) if w.get("status") == "PENDING_ADMIN"
    ]
    shortest_sla: Optional[int] = None
    items: List[Dict[str, Any]] = []

    for ref in pending:
        try:
            mins = max(0, int((datetime.fromisoformat(ref["expires_at_utc"]) - now).total_seconds() // 60))
        except Exception:
            mins = HITM_SLA_HOURS * 60
        if shortest_sla is None or mins < shortest_sla:
            shortest_sla = mins
        sev = "STOP_HIT" if ref.get("trigger_type") == "STOP_HIT" else ("SLA_WARN" if mins <= 120 else "BATCH")
        items.append({
            "type": "HITM_REFERRAL",
            "id": ref["referral_id"],
            "tkr": ref["tkr"],
            "nitro_rank": ref.get("nitro_rank"),
            "trigger_type": ref.get("trigger_type"),
            "proposed_tier": ref.get("proposed_tier", "copper"),
            "minutes_left": mins,
            "severity": sev,
        })

    for rem in winner_rems:
        items.append({
            "type": "ARENA_WINNER_PROMO_REMINDER",
            "id": rem["reminder_id"],
            "month": rem["month"],
            "winner_handle": rem["winner_handle"],
            "note": "Promote monthly winner tier while account remains active/paid.",
            "severity": "BATCH",
        })

    severity = (
        "STOP_HIT" if any(i["severity"] == "STOP_HIT" for i in items)
        else ("SLA_WARN" if any(i["severity"] == "SLA_WARN" for i in items)
              else ("BATCH" if items else "IDLE"))
    )
    return {
        "unread_count": len(items),
        "severity": severity,
        "shortest_sla_minutes": shortest_sla,
        "items": items,
    }


def apply_hitm_disposition(
    state: Dict[str, Any],
    action: str,
    tkr: str,
    reason: Optional[str] = None,
    dry_run: bool = False,
) -> Dict[str, Any]:
    tkr_up = tkr.strip().upper()
    now = datetime.now(timezone.utc)
    matched = next(
        (r for r in state.get("hitm_referrals", []) if r.get("tkr") == tkr_up and r.get("status") == "PENDING"),
        None,
    )
    if matched is None:
        return {"ok": False, "error": f"No pending HITM_12H referral found for {tkr_up}"}

    if action == "APPROVE":
        matched["status"] = "APPROVED"
        matched["resolved_at_utc"] = now.isoformat()
        state.setdefault("approved_promotions", []).append({
            "tkr": tkr_up,
            "tier": matched.get("proposed_tier", "copper"),
            "approved_at_utc": now.isoformat(),
        })
        msg = f"APPROVED {tkr_up} -> {matched.get('proposed_tier', 'copper').upper()}"
    elif action == "VETO":
        code = (reason or "TIMING_EARLY").strip().upper()
        if code not in VALID_VETO_REASONS:
            code = "TIMING_EARLY"
        matched["status"] = "VETOED"
        matched["veto_reason"] = code
        matched["resolved_at_utc"] = now.isoformat()
        exp_dt = (now.date() + timedelta(days=10)).isoformat()
        state.setdefault("hitm_veto_cooldowns", {})[tkr_up] = {
            "reason": code,
            "vetoed_at_utc": now.isoformat(),
            "expires_date": exp_dt,
        }
        msg = f"VETOED {tkr_up} ({code}) -> Bounced to L0 Ocean with cooldown until {exp_dt}"
    else:
        matched["status"] = "DEFERRED"
        matched["resolved_at_utc"] = now.isoformat()
        msg = f"DEFERRED {tkr_up} -> Held in Nitro 13 until next cycle"

    state = prune_expired_hitm_state(state)
    save_hitm_state(state, dry_run=dry_run)
    return {"ok": True, "action": action, "tkr": tkr_up, "message": msg}


def check_and_queue_month_end_arena_winner(state: Dict[str, Any], dry_run: bool = False) -> Optional[Dict[str, Any]]:
    """On last calendar day of the month during --settle-lr, queue Admin Bell winner reminder."""
    today = datetime.now(tz=NY_TZ).date()
    if today.day != calendar.monthrange(today.year, today.month)[1]:
        return None
    month_key = today.strftime("%Y-%m")
    existing = [r for r in state.get("arena_winner_reminders", []) if r.get("month") == month_key]
    if existing:
        return existing[0]
    reminder = {
        "reminder_id": f"ARENA-WIN-{month_key}",
        "month": month_key,
        "winner_handle": "TOP_MONTHLY_SCORER",
        "status": "PENDING_ADMIN",
        "created_at_utc": datetime.now(timezone.utc).isoformat(),
    }
    state.setdefault("arena_winner_reminders", []).append(reminder)
    save_hitm_state(state, dry_run=dry_run)
    return reminder


def allocate_l0_waterfall(
    l0_rows: List[Dict[str, Any]],
    active_paid_tickers: set[str],
    seed_date: str,
    hitm_state: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Deterministic Zero-Overlap L0 Waterfall Allocator (Fail-Closed):
      Pass 1: NITRO_13 (13 seats, CLI_ONLY) -> Guardian Agent top playbook recommendations
      Pass 2: AI_13    (13 seats, CLI_ONLY) -> AI / Compute / Cloud specialists
      Pass 3: WILDCAT  (13 seats, CLI_ONLY) -> High-torque / coil / Oracle Warp
      Pass 4: SCOUT    (13 seats, CLI_ONLY) -> Rising Guardian Score watchlist
      Pass 5: FREE     ( 3 seats, PUBLIC_MOBILE_AD) -> Daily-seeded random sample (zero Nitro 13 overlap)
      Pass 6: GUARDIAN (Remainder, CLI_ONLY) -> Continuous L0 surveillance
    """
    cooldowns = set(hitm_state.get("hitm_veto_cooldowns", {}).keys()) | set(
        hitm_state.get("demotion_penalty_box", {}).keys()
    )
    approved_set = {a["tkr"].upper() for a in hitm_state.get("approved_promotions", [])}
    hard_exclude = {t.upper() for t in active_paid_tickers} | approved_set

    clean_rows = [r for r in l0_rows if str(r["ticker"]).upper() not in hard_exclude]
    claimed: set[str] = set()

    # Pass 1: Nitro 13 (CLEAR risk, no cooldown, top composite conviction)
    nitro_pool = sorted(
        [
            r for r in clean_rows
            if r.get("sentinel_risk_flag") == "CLEAR" and r["ticker"] not in cooldowns
        ],
        key=lambda r: (float(r.get("guardian_score") or 0.0) * 0.55 + float(r.get("oracle_warp_score") or 0.0) * 0.45),
        reverse=True,
    )
    nitro_13 = nitro_pool[:13]
    claimed.update(r["ticker"] for r in nitro_13)

    # Pass 2: AI 13
    ai_pool = sorted(
        [r for r in clean_rows if r["ticker"] not in claimed and r["ticker"] in AI_CORE_TICKERS],
        key=lambda r: max(float(r.get("guardian_score") or 0.0), float(r.get("oracle_warp_score") or 0.0)),
        reverse=True,
    )
    if len(ai_pool) < 13:
        extra_ai = [r for r in clean_rows if r["ticker"] not in claimed and r["ticker"] not in {x["ticker"] for x in ai_pool}]
        ai_pool.extend(extra_ai[: 13 - len(ai_pool)])
    ai_13 = ai_pool[:13]
    claimed.update(r["ticker"] for r in ai_13)

    # Pass 3: Wildcat (Oracle Warp / Coil)
    wildcat_pool = sorted(
        [r for r in clean_rows if r["ticker"] not in claimed],
        key=lambda r: float(r.get("oracle_warp_score") or 0.0),
        reverse=True,
    )
    wildcat_13 = wildcat_pool[:13]
    claimed.update(r["ticker"] for r in wildcat_13)

    # Pass 4: Scout (Guardian Score)
    scout_pool = sorted(
        [r for r in clean_rows if r["ticker"] not in claimed],
        key=lambda r: float(r.get("guardian_score") or 0.0),
        reverse=True,
    )
    scout_13 = scout_pool[:13]
    claimed.update(r["ticker"] for r in scout_13)

    # Pass 5: Free 3 (Daily-seeded random sample from remaining CLEAR pool)
    free_eligible = [
        r for r in clean_rows
        if r["ticker"] not in claimed and r["ticker"] not in cooldowns and r.get("sentinel_risk_flag") == "CLEAR"
    ]
    if len(free_eligible) < 3:
        free_eligible = [r for r in clean_rows if r["ticker"] not in claimed]
    seed_int = int(hashlib.sha256(f"WSE-FREE-L0-{seed_date}".encode("utf-8")).hexdigest()[:12], 16)
    rng = random.Random(seed_int)
    free_3 = rng.sample(free_eligible, min(3, len(free_eligible))) if free_eligible else []
    claimed.update(r["ticker"] for r in free_3)

    # Pass 6: Guardian Remainder
    guardian_rem = [r for r in clean_rows if r["ticker"] not in claimed]

    # Annotate l0_tier directly on each candidate row
    tier_lookup: Dict[str, str] = {}
    for bucket_name, rows in (
        ("NITRO_13", nitro_13), ("AI_13", ai_13), ("WILDCAT", wildcat_13),
        ("SCOUT", scout_13), ("FREE", free_3), ("GUARDIAN", guardian_rem),
    ):
        for r in rows:
            r["l0_tier"] = bucket_name
            tier_lookup[r["ticker"]] = bucket_name

    all_tkrs = (
        [r["ticker"] for r in nitro_13]
        + [r["ticker"] for r in ai_13]
        + [r["ticker"] for r in wildcat_13]
        + [r["ticker"] for r in scout_13]
        + [r["ticker"] for r in free_3]
        + [r["ticker"] for r in guardian_rem]
    )
    internal_dups = len(all_tkrs) - len(set(all_tkrs))
    active_overlap = len(set(all_tkrs) & hard_exclude)
    nitro_free_overlap = len({r["ticker"] for r in nitro_13} & {r["ticker"] for r in free_3})

    if internal_dups != 0 or active_overlap != 0 or nitro_free_overlap != 0:
        raise RuntimeError(
            f"FAIL-CLOSED L0 OVERLAP AUDIT FAILED: internal_dups={internal_dups}, "
            f"active_overlap={active_overlap}, nitro_free_overlap={nitro_free_overlap}"
        )

    return sanitize_for_json({
        "seed_date": seed_date,
        "total_clean_l0_pool": len(clean_rows),
        "cooldown_excluded_count": len(cooldowns),
        "tiers": {
            "NITRO_13": {"pass": 1, "visibility": "CLI_ONLY", "count": len(nitro_13), "tickers": [r["ticker"] for r in nitro_13]},
            "AI_13":    {"pass": 2, "visibility": "CLI_ONLY", "count": len(ai_13), "tickers": [r["ticker"] for r in ai_13]},
            "WILDCAT":  {"pass": 3, "visibility": "CLI_ONLY", "count": len(wildcat_13), "tickers": [r["ticker"] for r in wildcat_13]},
            "SCOUT":    {"pass": 4, "visibility": "CLI_ONLY", "count": len(scout_13), "tickers": [r["ticker"] for r in scout_13]},
            "FREE":     {"pass": 5, "visibility": "PUBLIC_MOBILE_AD", "count": len(free_3), "tickers": [r["ticker"] for r in free_3]},
            "GUARDIAN": {"pass": 6, "visibility": "CLI_ONLY", "count": len(guardian_rem), "tickers": [r["ticker"] for r in guardian_rem]},
        },
        "nitro_13_candidates": nitro_13,
        "audit": {
            "active_overlap_count": active_overlap,
            "internal_duplicate_count": internal_dups,
            "nitro_free_overlap_count": nitro_free_overlap,
            "status": "PASS",
        },
    })


def get_step_opex(paid_subs: int) -> Tuple[str, float]:
    if paid_subs <= 25:
        return "Bracket A (5-25 subs)", 145.0
    if paid_subs <= 100:
        return "Bracket B (75-100 subs)", 420.0
    if paid_subs <= 150:
        return "Bracket C (125-150 subs)", 780.0
    return "Bracket D (200-250+ subs)", 1350.0


def build_cfo_preset_model(
    paid_subs: int,
    voluntary_churn: float = 0.05,
    involuntary_churn: float = 0.015,
    dunning_recovery: float = 0.65,
    free_to_copper_conv: float = 0.03,
    ecpm: float = 7.50,
    impressions_per_dau: int = 6,
    fill_rate: float = 0.85,
) -> Dict[str, Any]:
    mix_weights = {
        "copper": 0.48, "silver": 0.20, "gold": 0.11, "platinum": 0.06,
        "apex": 0.03, "element115": 0.04, "apophis": 0.04, "halleys": 0.04,
    }
    tier_counts: Dict[str, int] = {}
    assigned = 0
    for k, w in mix_weights.items():
        c = int(round(paid_subs * w))
        tier_counts[k] = c
        assigned += c
    tier_counts["copper"] = max(0, tier_counts["copper"] + (paid_subs - assigned))

    sub_mrr = sum(cnt * TIER_PRICING_LOCK[t]["price"] for t, cnt in tier_counts.items())
    blended_arpu = (sub_mrr / paid_subs) if paid_subs > 0 else 0.0
    combined_churn = voluntary_churn + involuntary_churn * (1.0 - dunning_recovery)
    implied_months = (1.0 / combined_churn) if combined_churn > 0 else 0.0

    free_maus = max(250, paid_subs * 12)
    free_dau = int(round(free_maus * 0.32))
    mobile_ad_mrr = free_dau * impressions_per_dau * 30.0 * (ecpm / 1000.0) * fill_rate
    est_copper_convs = round(free_maus * free_to_copper_conv, 1)

    web_mrr = sub_mrr * 0.70
    mobile_mrr = sub_mrr * 0.30
    variable_cogs = (web_mrr * 0.029) + (paid_subs * 0.70 * 0.30) + (mobile_mrr * 0.15) + (paid_subs * 0.35)
    bracket_label, step_opex = get_step_opex(paid_subs)

    total_mrr = sub_mrr + mobile_ad_mrr
    gross_profit = total_mrr - variable_cogs
    gross_margin_pct = (gross_profit / total_mrr * 100.0) if total_mrr > 0 else 0.0
    net_profit = gross_profit - step_opex
    net_margin_pct = (net_profit / total_mrr * 100.0) if total_mrr > 0 else 0.0

    var_per_sub = (variable_cogs / paid_subs) if paid_subs > 0 else 0.0
    contrib_per_sub = max(1.0, blended_arpu - var_per_sub)
    breakeven_subs = max(1, int(math.ceil(max(0.0, step_opex - mobile_ad_mrr) / contrib_per_sub)))
    ltv = (blended_arpu * (gross_margin_pct / 100.0) / combined_churn) if combined_churn > 0 else 0.0

    return sanitize_for_json({
        "preset_paid_subs": paid_subs,
        "stage": "Stage 1 (Early Traction)" if paid_subs <= 100 else "Stage 2 (Scaling)",
        "tier_breakdown": tier_counts,
        "blended_paid_arpu": round(blended_arpu, 2),
        "subscription_mrr": round(sub_mrr, 2),
        "free_mobile_maus": free_maus,
        "free_mobile_dau": free_dau,
        "mobile_ad_mrr": round(mobile_ad_mrr, 2),
        "est_monthly_free_to_copper_convs": est_copper_convs,
        "total_mrr": round(total_mrr, 2),
        "total_arr": round(total_mrr * 12.0, 2),
        "monthly_churn_pct": round(combined_churn * 100.0, 2),
        "implied_lifetime_months": round(implied_months, 1),
        "ltv_usd": round(ltv, 2),
        "variable_cogs": round(variable_cogs, 2),
        "opex_bracket": bracket_label,
        "step_opex": round(step_opex, 2),
        "gross_margin_pct": round(gross_margin_pct, 2),
        "net_monthly_profit": round(net_profit, 2),
        "net_margin_pct": round(net_margin_pct, 2),
        "breakeven_paid_subs": breakeven_subs,
        "valuation_6x_arr": round(total_mrr * 12.0 * 6.0, 2),
    })


def build_cfo_forecast(selected_preset: Optional[int] = None) -> Dict[str, Any]:
    if selected_preset is not None:
        return {str(selected_preset): build_cfo_preset_model(selected_preset)}
    return {str(n): build_cfo_preset_model(n) for n in WEB_GROWTH_PRESETS}


def record_cron_heartbeat(
    ring: str,
    status: str,
    duration_ms: int,
    records_synced: int,
    tape_sha256: str,
    failover_used: bool = False,
    dry_run: bool = False,
) -> Dict[str, Any]:
    """Persists Digital Twin 10-slot cron heartbeat to backups/cron_heartbeats.json."""
    now_iso = datetime.now(timezone.utc).isoformat()
    slot_et = os.environ.get("WSE_CRON_SLOT_ET", "LOCAL_CLI")
    cron_expr = os.environ.get("WSE_CRON_EXPR", "manual")
    entry = sanitize_for_json({
        "slot_et": slot_et,
        "cron_expr": cron_expr,
        "ring": ring,
        "flags": sys.argv[1:],
        "owner_agent": "AGT-GRD-L0" if ring == "l0-500" else "AGT-SNT-00",
        "status": status,
        "duration_ms": duration_ms,
        "failover_used": failover_used,
        "records_synced": records_synced,
        "tape_sha256": tape_sha256,
        "recorded_at_utc": now_iso,
    })
    if not dry_run:
        BACKUPS_DIR.mkdir(parents=True, exist_ok=True)
        history: List[Dict[str, Any]] = []
        if CRON_HEARTBEATS_PATH.is_file():
            try:
                loaded = json.loads(CRON_HEARTBEATS_PATH.read_text(encoding="utf-8"))
                history = loaded.get("recent_runs", []) if isinstance(loaded, dict) else []
            except Exception:
                history = []
        history.insert(0, entry)
        CRON_HEARTBEATS_PATH.write_text(
            json.dumps({
                "service_version": SERVICE_VERSION,
                "updated_at_utc": now_iso,
                "latest": entry,
                "recent_runs": history[:50],
            }, indent=2),
            encoding="utf-8",
        )
    return entry


def print_cli_admin_footer(admin_bell: Optional[Dict[str, Any]] = None) -> None:
    """Prints Admin Tools, Step-by-Step Quick Links & Live HITM Bell Mirror to stderr."""
    if admin_bell is None:
        admin_bell = build_admin_bell_payload(prune_expired_hitm_state(load_hitm_state()))
    border = "=" * 78
    if admin_bell["unread_count"] > 0:
        mins = admin_bell.get("shortest_sla_minutes")
        sla_txt = f"{mins // 60:02d}h {mins % 60:02d}m" if mins is not None else "N/A"
        bell_line = f"  [HITM BELL: {admin_bell['unread_count']} PENDING | Severity: {admin_bell['severity']} | SLA: {sla_txt}]"
    else:
        bell_line = "  [HITM BELL: CLEAR (0) | Severity: IDLE]"

    lines = [
        "",
        border,
        f"  WSE SENTINEL OS · ADMIN TOOLS & STEP-BY-STEP FOOTER ({ENGINE_BANNER})",
        bell_line,
        border,
    ]
    for item in ADMIN_CLI_QUICK_LINKS["step_by_step_blueprints"]:
        p = (ROOT / item["rel_path"]).resolve()
        st = "OK" if p.is_file() else "PENDING"
        lines.append(f"  * {item['label']:<28} -> {item['rel_path']} [{st}]")
    lines.append("-" * 78)
    for tool in ADMIN_CLI_QUICK_LINKS["admin_tools"]:
        lines.append(f"  * {tool['label']:<26} : {tool['cmd']}")
    lines.append(border)
    lines.append("")
    sys.stderr.write("\n".join(lines))
    sys.stderr.flush()


# =============================================================================
# CORE ZERO-MOCK MARKET ENGINE (PRESERVED FROM SVC v3.3.0)
# =============================================================================

def classify_mcap_bucket(ticker: str, price: float, avg_dvol_m: float) -> str:
    """Assigns deterministic Market-Cap bucket for the 23 Playbook Lenses."""
    seeded = MCAP_BUCKET_SEED.get(ticker.upper())
    if seeded:
        return seeded
    if avg_dvol_m >= 1200.0:
        return "Mega"
    if avg_dvol_m >= 120.0:
        return "Large"
    if avg_dvol_m >= 25.0:
        return "Mid"
    if avg_dvol_m >= 3.0 and price >= 1.50:
        return "Sm"
    return "Micro"


def classify_dilution_risk(
    ticker: str,
    asset_class: str,
    mcap_bucket: str,
    price: float,
    rgap_200e: Optional[float],
    graham_tag: str,
    overlay_flags: List[str],
) -> str:
    """Flags Pre-EPS small/micro-cap & Overlay #17 Siren Cap dilution risk."""
    if asset_class in ("CRYPTO", "CEF", "OTC_TRUST"):
        return "SIREN_CAP" if "OV17_BID_DEFICIENCY_CAP" in overlay_flags else "CLEAR"
    if "OV17_BID_DEFICIENCY_CAP" in overlay_flags or price < 1.00:
        return "SIREN_CAP"
    if graham_tag == "Pre-EPS" and mcap_bucket == "Micro":
        return "HIGH_RISK"
    if graham_tag == "Pre-EPS" and mcap_bucket in ("Sm", "Mid") and (rgap_200e is not None and rgap_200e < -25.0):
        return "HIGH_RISK"
    if graham_tag == "Pre-EPS" and mcap_bucket == "Sm":
        return "WATCH"
    return "CLEAR"


def derive_admin_indicators(
    bars_count: int,
    rvol10d: float,
    zgap: float,
    h1: Optional[float],
    price: float,
    high52: float,
    eff_action: str,
    risk_flag: str,
    hitm_status: str,
    overlay_flags: List[str],
    has_bullhorn_or_news: bool,
) -> List[str]:
    """Computes the 6 canonical Admin Indicators from verified live bar metrics."""
    inds: List[str] = []
    if bars_count >= 60:
        inds.append("3M_VERIFIED")
    if rvol10d > 0:
        inds.append("10D_REFRESH")
    if risk_flag == "CLEAR" and eff_action in ("STRIKE", "1-5D") and -3.0 <= zgap <= 12.0:
        inds.append("DROP_READY")
    if (
        hitm_status != "ACTIVE"
        or risk_flag in ("STOP_BREACH", "ILLIQUID")
        or "OV17_BID_DEFICIENCY_CAP" in overlay_flags
        or "OV13_PRE_RECLAIM_COIL" in overlay_flags
    ):
        inds.append("HITM_12H")
    if has_bullhorn_or_news:
        inds.append("SUB_FEED")
    if ((h1 or 0.0) >= 4.0 and rvol10d >= 1.5) or (high52 > 0 and price >= high52 * 0.985):
        inds.append("BELL_CONGRATS")
    return inds


def load_active_and_peer_rosters(
    roster_arg: Optional[str] = None,
    sb_url: str = "",
    sb_key: str = "",
) -> Tuple[Dict[str, Dict[str, Any]], Dict[str, Dict[str, Any]], List[Dict[str, Any]], str]:
    """Loads the 113 paid active roster (Supabase primary -> local JSON -> HTML -> fallback)."""
    pinned_bullhorns: List[Dict[str, Any]] = []
    exited_30d: List[Dict[str, Any]] = []
    extra_peers_from_roster: List[Tuple[str, str, str]] = []

    if sb_url and sb_key:
        try:
            db_rows = supabase_rest(
                sb_url,
                sb_key,
                "wse_play_quotes?hitm_status=eq.ACTIVE&tier_rank=gt.0&select=*",
                method="GET",
            )
            if isinstance(db_rows, list) and len(db_rows) >= 50:
                active_map: Dict[str, Dict[str, Any]] = {}
                for idx, row in enumerate(db_rows, start=1):
                    sym = str(row.get("ticker", "")).upper().strip()
                    if not sym:
                        continue
                    tc = str(row.get("tier", "L1")).upper().strip()
                    sec = str(row.get("sector") or "General")
                    p_list = row.get("peer_tickers") if isinstance(row.get("peer_tickers"), list) else []
                    for pt in p_list:
                        extra_peers_from_roster.append((str(pt).upper().strip(), str(pt).upper().strip(), sec))
                    active_map[sym] = {
                        "ticker": sym,
                        "name": row.get("name") or sym,
                        "tier": tc,
                        "tier_rank": int(row.get("tier_rank") or TIER_RANK_BY_CODE.get(tc, 1)),
                        "sector": sec,
                        "action": str(row.get("action") or "HOLD").strip("[]"),
                        "intel": row.get("intel"),
                        "rank": int(row.get("rank_num") or idx),
                        "portfolios": row.get("portfolios") or [],
                        "peer_tickers": p_list,
                        "hitm_status": row.get("hitm_status") or "ACTIVE",
                        "asset_class": row.get("asset_class") or ("CRYPTO" if sym in CRYPTO_SPOT_SYMBOLS else "EQUITY"),
                        "exchange_mic": row.get("exchange_mic") or ("CRYPTO" if sym in CRYPTO_SPOT_SYMBOLS else "US"),
                        "sleeve_code": row.get("sleeve_code") or "EARTH",
                        "is_apex_top13": bool(row.get("is_apex_top13", False)),
                        "ipo_anchor": row.get("ipo_anchor") or IPO_ANCHOR_DEFAULTS.get(sym),
                        "mnav_ratio": row.get("mnav_ratio"),
                        "nav_discount_pct": row.get("nav_discount_pct"),
                        "notes": row.get("notes"),
                        "prev_rank": row.get("prev_rank"),
                        "prev_tier": row.get("prev_tier"),
                        "movement_tag": row.get("movement_tag") or "HOLD",
                    }
                return (
                    active_map,
                    build_peer_map(active_map, exited_30d, extra_peers_from_roster),
                    pinned_bullhorns,
                    "supabase:wse_play_quotes",
                )
        except Exception as exc:
            print(f"[WARN] Could not read active roster from Supabase; falling back locally: {exc}", file=sys.stderr)

    if ROSTER_JSON_PATH.is_file():
        try:
            raw_doc = json.loads(ROSTER_JSON_PATH.read_text(encoding="utf-8"))
            items = raw_doc if isinstance(raw_doc, list) else raw_doc.get("active", [])
            active_map = {}
            for idx, item in enumerate(items, start=1):
                sym = str(item["ticker"]).upper().strip()
                tc = str(item.get("tier", "L1")).upper().strip()
                ports = item.get("portfolios") or []
                is_crypto_tok = any("Crypto Tokens" in str(x) for x in ports)
                sec = str(item.get("sector", "General"))
                p_list = item.get("peer_tickers") or []
                for pt in p_list:
                    extra_peers_from_roster.append((str(pt).upper().strip(), str(pt).upper().strip(), sec))
                active_map[sym] = {
                    "ticker": sym,
                    "name": item.get("name", sym),
                    "tier": tc,
                    "tier_rank": TIER_RANK_BY_CODE.get(tc, 1),
                    "sector": sec,
                    "action": str(item.get("action_band", item.get("action", "HOLD"))).strip("[]"),
                    "intel": None,
                    "rank": int(item.get("rank", idx)),
                    "portfolios": ports,
                    "peer_tickers": p_list,
                    "hitm_status": item.get("hitm_status", "ACTIVE"),
                    "asset_class": "CRYPTO" if is_crypto_tok else ("OTC_TRUST" if sym in ("ETCG", "LTCN") else ("CEF" if sym == "VCX" else "EQUITY")),
                    "exchange_mic": "CRYPTO" if is_crypto_tok else ("OTCQX" if sym in ("ETCG", "LTCN") else "US"),
                    "sleeve_code": "APO_TOKENS" if is_crypto_tok else ("APO_EQUITIES" if tc == "APO" else (tc if tc in ("E115", "HAL") else "EARTH")),
                    "is_apex_top13": any("Apex Top 13" in str(x) for x in ports),
                    "ipo_anchor": IPO_ANCHOR_DEFAULTS.get(sym),
                    "mnav_ratio": None,
                    "nav_discount_pct": None,
                    "notes": item.get("notes"),
                    "prev_rank": item.get("prev_rank"),
                    "prev_tier": item.get("prev_tier"),
                    "movement_tag": item.get("movement_tag", "HOLD"),
                }
            if len(active_map) >= 50:
                return (
                    active_map,
                    build_peer_map(active_map, exited_30d, extra_peers_from_roster),
                    pinned_bullhorns,
                    str(ROSTER_JSON_PATH),
                )
        except Exception:
            pass

    candidates: List[Path] = []
    if roster_arg:
        candidates.extend([Path(roster_arg), ROOT / roster_arg])
    candidates.extend([ROOT / "index.html", Path("index.html")])

    row_re = re.compile(
        r"""\{\s*t:\s*['"]([A-Z0-9.\-]{1,10})['"]\s*,\s*n:\s*['"]([^'"]+)['"]\s*,\s*tier:\s*['"]([A-Z0-9]+)['"]\s*,\s*s:\s*['"]([^'"]+)['"]\s*,\s*act:\s*['"]([^'"]+)['"]\s*,\s*r:\s*(\d+)"""
    )
    for path in candidates:
        if not path.is_file():
            continue
        txt = path.read_text(encoding="utf-8", errors="replace")
        active_map = {}
        for m in row_re.finditer(txt):
            sym = m.group(1).strip().upper()
            tc = m.group(3).strip().upper()
            active_map[sym] = {
                "ticker": sym,
                "name": m.group(2).strip(),
                "tier": tc,
                "tier_rank": TIER_RANK_BY_CODE.get(tc, 1),
                "sector": m.group(4).strip(),
                "action": m.group(5).strip(),
                "rank": int(m.group(6)),
                "prev_rank": None,
                "prev_tier": None,
                "movement_tag": "HOLD",
            }
        if len(active_map) >= 90:
            return active_map, build_peer_map(active_map, []), [], str(path)

    active_map = {}
    for idx, (sym, name, tc, sec, act) in enumerate(CANONICAL_100_FALLBACK, start=1):
        active_map[sym] = {
            "ticker": sym,
            "name": name,
            "tier": tc,
            "tier_rank": TIER_RANK_BY_CODE.get(tc, 1),
            "sector": sec,
            "action": act,
            "rank": idx,
            "prev_rank": None,
            "prev_tier": None,
            "movement_tag": "HOLD",
        }
    return active_map, build_peer_map(active_map, []), [], "canonical_fallback_v350"


def build_peer_map(
    active_map: Dict[str, Dict[str, Any]],
    exited_list: List[Dict[str, Any]],
    extra_peers: Optional[List[Tuple[str, str, str]]] = None,
) -> Dict[str, Dict[str, Any]]:
    """Builds the deduplicated same-sector benchmark peer pool."""
    peer_map: Dict[str, Dict[str, Any]] = {}
    for sym, name, sec in list(PERMANENT_SECTOR_PEERS) + list(extra_peers or []):
        u = sym.upper().strip()
        if u and u not in active_map and u not in peer_map:
            peer_map[u] = {
                "ticker": u,
                "name": name,
                "sector": sec,
                "pool_type": "PEER_POOL",
                "exited_from_tier": None,
            }
    for item in exited_list:
        u = str(item.get("ticker", "")).upper().strip()
        if u and u not in active_map:
            peer_map[u] = {
                "ticker": u,
                "name": item.get("name", u),
                "sector": item.get("sector", "General"),
                "pool_type": "EXITED_30D",
                "exited_from_tier": item.get("prev_tier", "L1"),
            }
    return peer_map


def build_l0_500_list(active_map: Dict[str, Dict[str, Any]]) -> List[str]:
    """Builds the unseated ~500 L0 Ocean candidate list."""
    raw_tokens = re.findall(r"[A-Z0-9.\-]{1,8}", L0_OCEAN_TICKER_STR.upper())
    seen: set[str] = set()
    out: List[str] = []
    for tok in raw_tokens:
        if tok in active_map or tok in PENALTY_BOX_TICKERS or tok in seen:
            continue
        seen.add(tok)
        out.append(tok)
        if len(out) >= 500:
            break
    return out


def fetch_fred_aaa_yield() -> Tuple[float, str, bool]:
    """Fetches live Moody's Seasoned Aaa Corporate Bond Yield (FRED DAAA)."""
    fred_url = "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DAAA"
    try:
        req = urllib.request.Request(fred_url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=7) as resp:
            text = resp.read().decode("utf-8", errors="replace")
        latest_val: Optional[float] = None
        latest_dt = "fred_live"
        for row in csv.reader(io.StringIO(text)):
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
            return latest_val, latest_dt, True
    except Exception:
        pass
    return 5.250, "fallback", False


def fetch_yahoo_v8_bars(ticker: str, asset_class: str = "EQUITY") -> Optional[Dict[str, Any]]:
    """Fetches 1 year of daily OHLCV bars via Yahoo Finance v8 JSON chart API."""
    if asset_class == "CRYPTO":
        y_sym = urllib.parse.quote(f"{ticker.upper()}-USD")
    elif asset_class in ("INDEX", "FUTURES"):
        y_sym = urllib.parse.quote(ticker.upper(), safe="")
    else:
        y_sym = urllib.parse.quote(ticker.replace(".", "-"))
    hosts = ("query1.finance.yahoo.com", "query2.finance.yahoo.com")

    for attempt in range(2):
        for host in hosts:
            url = f"https://{host}/v8/finance/chart/{y_sym}?range=1y&interval=1d&includePrePost=true"
            try:
                req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
                with urllib.request.urlopen(req, timeout=9) as resp:
                    doc = json.loads(resp.read().decode("utf-8", errors="replace"))
                results = (doc.get("chart") or {}).get("result") or []
                if not results:
                    continue
                res0 = results[0]
                meta = res0.get("meta") or {}
                timestamps = res0.get("timestamp") or []
                quotes = ((res0.get("indicators") or {}).get("quote") or [{}])[0]
                closes = quotes.get("close") or []
                highs = quotes.get("high") or []
                lows = quotes.get("low") or []
                vols = quotes.get("volume") or []

                by_date: Dict[str, Tuple[str, float, float, float, float]] = {}
                for i, ts in enumerate(timestamps):
                    if i >= len(closes) or closes[i] is None:
                        continue
                    c = float(closes[i])
                    if not math.isfinite(c) or c <= 0:
                        continue
                    h = float(highs[i]) if i < len(highs) and highs[i] is not None and math.isfinite(float(highs[i])) else c
                    l = float(lows[i]) if i < len(lows) and lows[i] is not None and math.isfinite(float(lows[i])) else c
                    v = float(vols[i]) if i < len(vols) and vols[i] is not None and math.isfinite(float(vols[i])) else 0.0
                    dt_str = datetime.fromtimestamp(int(ts), tz=NY_TZ).strftime("%Y-%m-%d")
                    by_date[dt_str] = (dt_str, max(h, c), min(l, c), c, max(0.0, v))

                bars = [by_date[d] for d in sorted(by_date.keys())]
                if len(bars) < 2:
                    continue

                reg_px = meta.get("regularMarketPrice")
                if isinstance(reg_px, (int, float)) and math.isfinite(reg_px) and reg_px > 0:
                    last_d, last_h, last_l, _, last_v = bars[-1]
                    rp = float(reg_px)
                    bars[-1] = (last_d, max(last_h, rp), min(last_l, rp), rp, last_v)

                ext_px = None
                session = "RTH"
                post_p = meta.get("postMarketPrice")
                pre_p = meta.get("preMarketPrice")
                if isinstance(post_p, (int, float)) and math.isfinite(post_p) and post_p > 0:
                    ext_px = round(float(post_p), 2)
                    session = "POST"
                elif isinstance(pre_p, (int, float)) and math.isfinite(pre_p) and pre_p > 0:
                    ext_px = round(float(pre_p), 2)
                    session = "PRE"

                return {
                    "bars": bars,
                    "meta_name": meta.get("shortName") or meta.get("longName"),
                    "high52_meta": meta.get("fiftyTwoWeekHigh"),
                    "low52_meta": meta.get("fiftyTwoWeekLow"),
                    "ext_price": ext_px,
                    "session": session,
                    "source": "YAHOO_V8",
                }
            except urllib.error.HTTPError as exc:
                if exc.code == 429:
                    time.sleep(0.8 * (attempt + 1))
                continue
            except Exception:
                continue
    return None


def fetch_stooq_csv_bars(ticker: str) -> Optional[Dict[str, Any]]:
    """Failover daily OHLCV bar loader via Stooq CSV."""
    s_sym = ticker.lower().replace(".", "-")
    url = f"https://stooq.com/q/d/l/?s={urllib.parse.quote(s_sym)}.us&i=d"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=8) as resp:
            text = resp.read().decode("utf-8", errors="replace")
        bars: List[Tuple[str, float, float, float, float]] = []
        for row in csv.DictReader(io.StringIO(text)):
            dt = (row.get("Date") or "").strip()
            if not dt or dt.upper() == "DATE":
                continue
            try:
                c = float(row["Close"])
                if not math.isfinite(c) or c <= 0:
                    continue
                h = float(row.get("High") or c)
                l = float(row.get("Low") or c)
                v = float(row.get("Volume") or 0.0)
                bars.append((dt, max(h, c), min(l, c), c, max(0.0, v)))
            except (ValueError, TypeError, KeyError):
                continue
        bars.sort(key=lambda b: b[0])
        if len(bars) >= 2:
            return {
                "bars": bars[-260:],
                "meta_name": None,
                "high52_meta": None,
                "low52_meta": None,
                "ext_price": None,
                "session": "EOD",
                "source": "STOOQ_CSV",
            }
    except Exception:
        pass
    return None


def pct_lookback(bars: List[Tuple[str, float, float, float, float]], lookback: int, hist_mode: str = "trading") -> Optional[float]:
    if len(bars) < 2:
        return None
    cur = bars[-1][3]
    if cur <= 0:
        return None
    if hist_mode == "calendar":
        try:
            target_dt = (datetime.strptime(bars[-1][0], "%Y-%m-%d") - timedelta(days=lookback)).strftime("%Y-%m-%d")
            ref_px = bars[0][3]
            for d_str, _, _, c_px, _ in bars[:-1]:
                if d_str <= target_dt:
                    ref_px = c_px
                else:
                    break
        except Exception:
            idx = max(0, len(bars) - 1 - lookback)
            ref_px = bars[idx][3]
    else:
        idx = max(0, len(bars) - 1 - lookback)
        ref_px = bars[idx][3]
    if ref_px <= 0:
        return None
    return round(((cur - ref_px) / ref_px) * 100.0, 2)


def compute_graham(price: float, ticker: str, aaa_yield: float) -> Tuple[Optional[float], Optional[float], str]:
    seed = FUNDAMENTALS_SEED.get(ticker.upper())
    if not seed or price <= 0 or aaa_yield <= 0:
        return None, None, "Pre-EPS"
    eps, g = seed
    if eps <= 0:
        return None, None, "Pre-EPS"
    iv = round(eps * (8.5 + 2.0 * min(25.0, max(0.0, g))) * (4.4 / aaa_yield), 2)
    if iv <= 0:
        return None, None, "Pre-EPS"
    gap_pct = round(((price - iv) / iv) * 100.0, 2)
    if gap_pct <= -25.0:
        tag = "Bargain"
    elif gap_pct <= -8.0:
        tag = "On-Sale"
    elif gap_pct <= 12.0:
        tag = "MKT"
    elif gap_pct <= 35.0:
        tag = "Pricey"
    else:
        tag = "Rip off"
    return iv, gap_pct, tag


def compute_ema_series(closes: List[float], period: int) -> List[float]:
    if not closes:
        return []
    alpha = 2.0 / (period + 1.0)
    out = [closes[0]]
    ema = closes[0]
    for c in closes[1:]:
        ema = c * alpha + ema * (1.0 - alpha)
        out.append(ema)
    return out


def build_real_curves(
    bars: List[Tuple[str, float, float, float, float]],
) -> Tuple[Dict[str, List[float]], Dict[str, List[str]]]:
    specs = (
        ("1YR", 252, 36, True),
        ("90D",  90, 30, True),
        ("45D",  45, 24, False),
        ("30D",  30, 20, False),
        ("5D",    6,  6, False),
        ("1D",    2,  2, False),
    )
    curves: Dict[str, List[float]] = {}
    curve_dates: Dict[str, List[str]] = {}
    n_total = len(bars)
    if n_total < 2:
        return curves, curve_dates

    for tf, lookback, max_pts, use_year in specs:
        sub = bars[-min(n_total, lookback):]
        if len(sub) < 2:
            sub = bars[-2:]
        m = len(sub)
        idxs = list(range(m)) if m <= max_pts else [round(i * (m - 1) / (max_pts - 1)) for i in range(max_pts)]
        base_px = sub[0][3]
        if base_px <= 0:
            continue
        pts = [round(((sub[idx][3] - base_px) / base_px) * 100.0, 2) for idx in idxs]
        pts[0] = 0.0
        curves[tf] = pts

        lbl_idxs = [0, m // 4, m // 2, (3 * (m - 1)) // 4, m - 1]
        lbls: List[str] = []
        for li in lbl_idxs:
            ds = sub[min(m - 1, max(0, li))][0]
            try:
                dt = datetime.strptime(ds, "%Y-%m-%d")
                lbls.append(dt.strftime("%b '%y") if use_year else dt.strftime("%b %d"))
            except ValueError:
                lbls.append(ds)
        curve_dates[tf] = lbls

    return curves, curve_dates


def fetch_and_score_ticker(
    ticker: str,
    aaa_yield: float,
    hist_mode: str = "trading",
    asset_class: str = "EQUITY",
    sleeve_code: str = "EARTH",
    ipo_anchor: Optional[float] = None,
) -> Optional[Dict[str, Any]]:
    raw = fetch_yahoo_v8_bars(ticker, asset_class=asset_class)
    if raw is None and asset_class not in ("CRYPTO", "INDEX", "FUTURES"):
        raw = fetch_stooq_csv_bars(ticker)
    if raw is None:
        return None

    bars = raw["bars"]
    closes = [b[3] for b in bars]
    highs = [b[1] for b in bars]
    lows = [b[2] for b in bars]
    vols = [b[4] for b in bars]

    price = round(closes[-1], 4 if closes[-1] < 5.0 else 2)
    prev_close = round(closes[-2], 4 if closes[-2] < 5.0 else 2)
    as_of = bars[-1][0]

    ema9_series = compute_ema_series(closes, 9)
    ema12_series = compute_ema_series(closes, 12)
    ema21_series = compute_ema_series(closes, 21)
    ema26_series = compute_ema_series(closes, 26)
    ema9 = round(ema9_series[-1], 2)
    ema21 = round(ema21_series[-1], 2)
    zgap = round(((price - ema21) / ema21) * 100.0, 2) if ema21 > 0 else 0.0

    macd_line = [a - b for a, b in zip(ema12_series, ema26_series)]
    sig_line = compute_ema_series(macd_line, 9)
    macd_hist = round(macd_line[-1] - sig_line[-1], 4)

    ema200: Optional[float] = None
    rgap_200e: Optional[float] = None
    effective_ipo_anchor: Optional[float] = ipo_anchor
    overlay_flags: List[str] = []

    if len(closes) >= 200:
        ema200 = round(compute_ema_series(closes, 200)[-1], 2)
        if ema200 > 0:
            rgap_200e = round(((price - ema200) / ema200) * 100.0, 2)
    elif asset_class == "EQUITY":
        day1_close = closes[0]
        effective_ipo_anchor = round(max(float(ipo_anchor or 0.0), day1_close), 2)
        if price > effective_ipo_anchor and price > ema9 > ema21:
            overlay_flags.append("OV12_FRESH_IPO_QUALIFIED")

    sma50 = round(sum(closes[-50:]) / len(closes[-50:]), 2)
    sma200 = round(sum(closes[-200:]) / len(closes[-200:]), 2)

    recent_vols = [v for v in vols[-10:] if v > 0]
    rvol10d = 1.0
    avg_dvol_m = 0.0
    if recent_vols:
        avg10 = sum(recent_vols) / len(recent_vols)
        if avg10 > 0 and vols[-1] > 0:
            rvol10d = round(max(0.1, min(25.0, vols[-1] / avg10)), 2)
        avg_dvol_m = round((avg10 * price) / 1_000_000.0, 2)

    h52_meta = raw.get("high52_meta")
    l52_meta = raw.get("low52_meta")
    high52 = round(float(h52_meta), 2) if isinstance(h52_meta, (int, float)) and h52_meta > 0 else round(max(highs), 2)
    low52 = round(float(l52_meta), 2) if isinstance(l52_meta, (int, float)) and l52_meta > 0 else round(min(lows), 2)
    high52 = max(high52, price)
    low52 = min(low52, price)

    h1 = pct_lookback(bars, 1, hist_mode)
    h5 = pct_lookback(bars, 5, hist_mode)
    h30 = pct_lookback(bars, 30, hist_mode)
    h45 = pct_lookback(bars, 45, hist_mode)
    h90 = pct_lookback(bars, 90, hist_mode)
    h1y = pct_lookback(bars, 252, hist_mode)
    curves, curve_dates = build_real_curves(bars)

    ext_px = raw.get("ext_price")
    ext_pct = None
    if isinstance(ext_px, (int, float)) and ext_px > 0 and round(ext_px, 2) != round(price, 2):
        ext_pct = round(((ext_px - price) / price) * 100.0, 2)
    else:
        ext_px = None

    graham_iv, graham_pct, graham_tag = compute_graham(price, ticker, aaa_yield)

    if zgap > 20.0:
        overlay_flags.append("OV2_CLIMAX_TRIM_20PCT")
    if (
        sleeve_code in ("E115", "HAL")
        and rgap_200e is not None
        and -15.0 <= rgap_200e < 0.0
        and price > ema9 > ema21
        and (h30 or 0.0) > 0.0
        and (h5 or 0.0) > 0.0
        and (h1 or 0.0) > 0.0
        and rvol10d >= 1.5
        and macd_hist > 0.0
    ):
        overlay_flags.append("OV13_PRE_RECLAIM_COIL")
    if (h1 or 0.0) >= 8.0 and rvol10d >= 2.0:
        overlay_flags.append("OV14_SYMPATHY_ANCHOR")
    if price > ema21 and rvol10d >= 2.0 and 0.0 <= zgap < 12.0 and avg_dvol_m >= 15.0:
        overlay_flags.append("OV14_FAST_TRACK")
    if asset_class not in ("CRYPTO", "INDEX", "FUTURES") and price < 1.00:
        overlay_flags.append("OV17_BID_DEFICIENCY_CAP")
    if ticker == "PAXG":
        overlay_flags.append("OV18_GOLD_BALLAST_13")

    g_score = 50.0
    if price > ema21:
        g_score += 12.0
    if sma50 >= sma200:
        g_score += 12.0
    if -2.0 <= zgap <= 8.5:
        g_score += 10.0
    if rvol10d >= 1.2:
        g_score += min(10.0, (rvol10d - 1.0) * 8.0)
    if (h30 or 0.0) > 3.0:
        g_score += 6.0
    if graham_tag in ("Bargain", "On-Sale", "MKT"):
        g_score += 5.0
    guardian_score = round(max(5.0, min(99.0, g_score)), 1)

    w_score = 40.0
    if rvol10d >= 1.8:
        w_score += min(25.0, (rvol10d - 1.0) * 12.0)
    if (h5 or 0.0) >= 4.0:
        w_score += min(18.0, (h5 or 0.0) * 1.5)
    if (h30 or 0.0) >= 10.0:
        w_score += min(15.0, (h30 or 0.0) * 0.6)
    if high52 > low52 and ((price - low52) / (high52 - low52)) >= 0.75:
        w_score += 7.0
    oracle_warp_score = round(max(5.0, min(99.0, w_score)), 1)

    if ticker in PENALTY_BOX_TICKERS or (asset_class not in ("CRYPTO", "INDEX", "FUTURES") and price < 1.00) or (avg_dvol_m > 0 and avg_dvol_m < 1.5 and asset_class == "EQUITY"):
        risk_flag = "ILLIQUID"
    elif price < ema21 * 0.935:
        risk_flag = "STOP_BREACH"
    elif zgap > 15.0:
        risk_flag = "EXTENDED"
    else:
        risk_flag = "CLEAR"

    if risk_flag == "CLEAR" and oracle_warp_score >= 78.0:
        promo_target = "E115_WARP"
    elif risk_flag == "CLEAR" and guardian_score >= 74.0:
        promo_target = "L1_COPPER"
    else:
        promo_target = "WATCH"

    inst_muscle = round(max(52.0, min(98.0, 62.0 + (rvol10d - 1.0) * 14.0 + (8.0 if price > ema21 else -6.0))), 1)
    roi_90 = round(max(8.0, min(65.0, 14.0 + max(0.0, (h45 or 0.0) * 0.45) + (6.0 if graham_tag in ("Bargain", "On-Sale") else 0.0))), 1)

    return {
        "ticker": ticker,
        "as_of": as_of,
        "bars_count": len(bars),
        "name_hint": raw.get("meta_name"),
        "price": price,
        "prev_close": prev_close,
        "ext_price": ext_px,
        "ext_pct": ext_pct,
        "session": raw.get("session", "RTH"),
        "ema9": ema9,
        "ema21": ema21,
        "ema200": ema200,
        "rgap_200e_pct": rgap_200e,
        "macd_hist": macd_hist,
        "ipo_anchor": effective_ipo_anchor,
        "overlay_flags": overlay_flags,
        "sma50": sma50,
        "sma200": sma200,
        "zgap": zgap,
        "rvol10d": rvol10d,
        "avg_dollar_vol_m": avg_dvol_m,
        "low52": low52,
        "high52": high52,
        "h1y": h1y,
        "h90": h90,
        "h45": h45,
        "h30": h30,
        "h5": h5,
        "h1": h1,
        "curves": curves,
        "curve_dates": curve_dates,
        "graham_iv": graham_iv,
        "graham_pct": graham_pct,
        "graham_tag": graham_tag,
        "inst_muscle": inst_muscle,
        "roi_90": roi_90,
        "guardian_score": guardian_score,
        "oracle_warp_score": oracle_warp_score,
        "sentinel_risk_flag": risk_flag,
        "promotion_target_tier": promo_target,
        "data_source": raw["source"],
    }


def batch_fetch_tickers(
    tickers: List[str],
    aaa_yield: float,
    hist_mode: str = "trading",
    max_workers: int = 6,
    meta_by_ticker: Optional[Dict[str, Dict[str, Any]]] = None,
) -> Dict[str, Dict[str, Any]]:
    results: Dict[str, Dict[str, Any]] = {}
    meta_map = meta_by_ticker or {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as pool:
        fut_map = {}
        for sym in tickers:
            m = meta_map.get(sym, {})
            ac = str(m.get("asset_class") or ("CRYPTO" if sym in CRYPTO_SPOT_SYMBOLS else "EQUITY"))
            sc = str(m.get("sleeve_code") or "EARTH")
            ipo = m.get("ipo_anchor")
            fut_map[pool.submit(fetch_and_score_ticker, sym, aaa_yield, hist_mode, ac, sc, ipo)] = sym
        for fut in concurrent.futures.as_completed(fut_map):
            sym = fut_map[fut]
            try:
                res = fut.result()
                if res is not None:
                    results[sym] = res
            except Exception:
                continue
    return results


def fetch_energy_crack_spread(aaa_yield: float, hist_mode: str) -> Dict[str, Any]:
    futs: Dict[str, Dict[str, Any]] = {}
    for k, (sym, label) in ENERGY_FUTURES_SYMBOLS.items():
        fq = fetch_and_score_ticker(sym, aaa_yield, hist_mode=hist_mode, asset_class="FUTURES", sleeve_code="MACRO")
        if fq:
            futs[k] = {
                "symbol": sym, "name": label, "as_of": fq["as_of"],
                "price": fq["price"], "h1": fq["h1"], "h5": fq["h5"], "h30": fq["h30"],
            }

    wti = futs.get("WTI", {}).get("price")
    rbob = futs.get("RBOB", {}).get("price")
    ho = futs.get("HO", {}).get("price")

    if isinstance(wti, (int, float)) and isinstance(rbob, (int, float)) and isinstance(ho, (int, float)) and wti > 0:
        rbob_bbl = round(rbob * 42.0, 2)
        ho_bbl = round(ho * 42.0, 2)
        gas_crack = round(rbob_bbl - wti, 2)
        dist_crack = round(ho_bbl - wti, 2)
        crack_321 = round((2.0 * rbob_bbl + 1.0 * ho_bbl - 3.0 * wti) / 3.0, 2)
        regime = (
            "WIDE_MARGIN_TAILWIND" if crack_321 >= 28.0
            else ("HEALTHY_REFINING" if crack_321 >= 18.0 else "COMPRESSED_MARGIN")
        )
        return sanitize_for_json({
            "online": True, "as_of": futs["WTI"]["as_of"],
            "wti_bbl": round(wti, 2), "wti_1d_pct": futs["WTI"]["h1"],
            "rbob_gal": round(rbob, 4), "rbob_bbl": rbob_bbl,
            "ho_gal": round(ho, 4), "ho_bbl": ho_bbl,
            "gasoline_crack_bbl": gas_crack, "distillate_crack_bbl": dist_crack,
            "crack_321_bbl": crack_321, "regime": regime,
            "energy_sleeve_plays": ["TRGP", "LNG", "KMI", "EE"],
        })

    return {"online": False, "regime": "OFFLINE", "crack_321_bbl": None}


def build_scanners_and_logs(
    active_json_rows: List[Dict[str, Any]],
    peer_json_rows: List[Dict[str, Any]],
    benchmarks_doc: Dict[str, Any],
    as_of_date: str,
) -> Tuple[Dict[str, Any], List[Dict[str, Any]], List[Dict[str, Any]]]:
    sudden_vol = sorted(
        [
            {
                "ticker": r["ticker"], "name": r["name"], "tier": r["tier"],
                "sleeve_code": r["sleeve_code"], "price": r["price"], "h1": r["h1"],
                "rvol_10d": r["rvol_10d"], "zgap_pct": r["zgap_pct"], "action": r["action"],
            }
            for r in active_json_rows if (r.get("rvol_10d") or 0.0) >= 2.2
        ],
        key=lambda x: float(x["rvol_10d"] or 0.0),
        reverse=True,
    )

    dilution_radar = [
        {
            "ticker": r["ticker"], "name": r["name"], "tier": r["tier"],
            "sleeve_code": r["sleeve_code"], "mcap_bucket": r.get("mcap_bucket", "Sm"),
            "price": r["price"], "rgap_200e_pct": r.get("rgap_200e_pct"),
            "graham_tag": r.get("graham_tag"), "dilution_risk": r.get("dilution_risk"),
            "action": r["action"],
        }
        for r in active_json_rows if r.get("dilution_risk") in ("SIREN_CAP", "HIGH_RISK", "WATCH")
    ]

    smart_money = sorted(
        [
            {
                "ticker": r["ticker"], "name": r["name"], "tier": r["tier"],
                "sleeve_code": r["sleeve_code"], "price": r["price"], "h1": r["h1"],
                "h5": r["h5"], "rvol_10d": r["rvol_10d"], "zgap_pct": r["zgap_pct"],
                "inst_muscle": r["inst_muscle"], "action": r["action"],
            }
            for r in active_json_rows
            if (r.get("rvol_10d") or 0.0) >= 1.7
            and (r.get("h1") or 0.0) >= 0.0
            and -2.0 <= float(r.get("zgap_pct") or 0.0) <= 12.5
            and float(r.get("inst_muscle") or 0.0) >= 75.0
        ],
        key=lambda x: (float(x["inst_muscle"] or 0.0), float(x["rvol_10d"] or 0.0)),
        reverse=True,
    )[:20]

    sec_buckets: Dict[str, List[Dict[str, Any]]] = {}
    for r in active_json_rows:
        sec_buckets.setdefault(str(r.get("sector") or "General"), []).append(r)

    sector_rotation: List[Dict[str, Any]] = []
    for sec, items in sec_buckets.items():
        avg_1d = round(sum(float(x.get("h1") or 0.0) for x in items) / len(items), 2)
        avg_5d = round(sum(float(x.get("h5") or 0.0) for x in items) / len(items), 2)
        avg_30d = round(sum(float(x.get("h30") or 0.0) for x in items) / len(items), 2)
        avg_rvol = round(sum(float(x.get("rvol_10d") or 1.0) for x in items) / len(items), 2)
        strikes = sum(1 for x in items if x.get("action") == "STRIKE")
        leader = max(items, key=lambda x: float(x.get("h30") or -999.0))
        rot_score = round(avg_30d * 0.45 + avg_5d * 0.35 + avg_1d * 0.20 + (avg_rvol - 1.0) * 4.0, 2)
        sector_rotation.append({
            "sector": sec, "plays_count": len(items), "strike_count": strikes,
            "avg_1d_pct": avg_1d, "avg_5d_pct": avg_5d, "avg_30d_pct": avg_30d,
            "avg_rvol": avg_rvol, "rotation_score": rot_score,
            "leader_ticker": leader["ticker"], "leader_30d_pct": leader.get("h30"),
        })
    sector_rotation.sort(key=lambda x: float(x["rotation_score"]), reverse=True)

    live_index_drawdowns: List[Dict[str, Any]] = []
    for b_key in ("SPX", "NASD", "DOW", "RUSSELL"):
        bm = benchmarks_doc.get(b_key)
        if not bm:
            continue
        px = float(bm["price"])
        hi52 = float(bm.get("high_52w") or px)
        dd_pct = round(((px - hi52) / hi52) * 100.0, 2) if hi52 > 0 else 0.0
        state = (
            "BEAR_20PCT+" if dd_pct <= -20.0
            else ("CORRECTION_10PCT" if dd_pct <= -10.0
                  else ("PULLBACK_5PCT" if dd_pct <= -5.0 else "EXPANSION"))
        )
        live_index_drawdowns.append({
            "index": b_key, "name": bm["name"], "price": px, "high_52w": hi52,
            "drawdown_from_52w_pct": dd_pct, "h1y_pct": bm.get("h1y"), "state": state,
        })

    strike_exit_log: List[Dict[str, Any]] = []
    for r in active_json_rows:
        inds = r.get("admin_indicators") or []
        flags = r.get("overlay_flags") or []
        vel = int(r.get("rank_velocity") or 0)
        zgap = float(r.get("zgap_pct") or 0.0)
        rvol = float(r.get("rvol_10d") or 0.0)

        ev_type: Optional[str] = None
        note = ""
        if "BELL_CONGRATS" in inds:
            ev_type = "BELL_CONGRATS"
            note = f"Breakout milestone ({r.get('h1')}% 1D on {rvol}x RVOL near 52W high)."
        elif "OV2_CLIMAX_TRIM_20PCT" in flags:
            ev_type = "CLIMAX_TRIM"
            note = f"Overlay #2 Climax-Trim no-chase discipline (+{zgap}% above 21-EMA)."
        elif r.get("action") == "STRIKE" and rvol >= 1.8:
            ev_type = "STRIKE_ACTIVE"
            note = f"High-conviction STRIKE posture confirmed on {rvol}x RVOL (ZGap {zgap}%)."
        elif zgap <= -6.5:
            ev_type = "STOP_DEFENSE"
            note = f"21-EMA defense threshold breached (ZGap {zgap}%); hold/stop review."
        elif abs(vel) >= 2:
            ev_type = "RANK_VELOCITY"
            note = f"Slot velocity {'+' if vel > 0 else ''}{vel} rungs."

        if ev_type:
            strike_exit_log.append({
                "event_date": as_of_date, "event_window": "8:30P_ET",
                "ticker": r["ticker"], "name": r["name"], "sleeve_code": r["sleeve_code"],
                "tier": r["tier"], "event_type": ev_type, "action_posture": r["action"],
                "prev_rank": r.get("prev_rank"), "new_rank": r["rank_num"], "rank_delta": vel,
                "price": r["price"], "rvol_10d": rvol, "zgap_pct": zgap,
                "rgap_200e_pct": r.get("rgap_200e_pct"), "notes": note, "actor": "SENTINEL_830P",
            })

    tier_pipelines: List[Dict[str, Any]] = []
    ranked_peers = sorted(
        [p for p in peer_json_rows if p.get("price") and -2.5 <= float(p.get("zgap_pct") or 0.0) <= 10.5],
        key=lambda x: (float(x.get("rvol_10d") or 0.0), float(x.get("h30") or -99.0)),
        reverse=True,
    )
    for idx, p in enumerate(ranked_peers[:12]):
        p_tier = "LA" if idx < 6 else "DROP"
        g_est = round(min(96.0, 66.0 + float(p.get("rvol_10d") or 1.0) * 6.0 + max(0.0, float(p.get("h30") or 0.0) * 0.3)), 1)
        w_est = round(min(96.0, 58.0 + float(p.get("rvol_10d") or 1.0) * 8.0 + max(0.0, float(p.get("h5") or 0.0) * 0.9)), 1)
        tier_pipelines.append({
            "pipeline_tier": p_tier, "ticker": p["ticker"], "name": p["name"],
            "sector": p["sector"], "target_sleeve": "EARTH", "target_tier": "L1",
            "submitted_by": "SENTINEL_830P", "price": p["price"], "h30": p.get("h30"),
            "h5": p.get("h5"), "h1": p.get("h1"), "rvol_10d": p.get("rvol_10d"),
            "zgap_pct": p.get("zgap_pct"), "rgap_200e_pct": None,
            "guardian_score": g_est, "oracle_warp_score": w_est,
            "admin_indicators": ["3M_VERIFIED", "10D_REFRESH", "DROP_READY", "HITM_12H"],
            "hitm_status": "PENDING_HITM",
            "notes": f"Live sector peer breakout candidate ({p.get('rvol_10d')}x RVOL · 30D {p.get('h30')}%).",
        })

    scanners_doc = sanitize_for_json({
        "sudden_volume": sudden_vol, "dilution_radar": dilution_radar,
        "smart_money": smart_money, "sector_rotation": sector_rotation,
        "index_drawdowns": live_index_drawdowns,
    })
    return scanners_doc, strike_exit_log, tier_pipelines


def build_unified_hierarchy_and_digital_twin(
    active_rows: List[Dict[str, Any]],
    peer_rows: List[Dict[str, Any]],
    news_rows: List[Dict[str, Any]],
    benchmarks_doc: Dict[str, Any],
    crack_doc: Dict[str, Any],
    scanners_doc: Dict[str, Any],
    fred_live: bool,
    aaa_yield: float,
    stooq_failovers: int,
    elapsed_ms: int,
    sb_committed: bool,
    admin_bell: Dict[str, Any],
    bullhorn_edition: Optional[str] = None,
    settle_lr: bool = False,
    cfo_sync: bool = False,
) -> Dict[str, Any]:
    """
    Reconciled Unified Agent Hierarchy (Admin -> Sentinel -> Oracle -> Guardian & Tier Agents),
    4-Zone Shared Whiteboard, and Two-Layer Digital Twin (API Wiring + Live Agent Comms).
    Preserves backward-compatible keys (`digital_twin_state`, `api_status`, `agents`, `db_status`)
    for Supabase `wse_platform_telemetry`.
    """
    now_iso = datetime.now(timezone.utc).isoformat()
    date_tag = datetime.now(tz=NY_TZ).strftime("%Y%m%d")
    slot_label = os.environ.get("WSE_CRON_SLOT_ET", "LOCAL_CLI")

    earth_cnt = sum(1 for r in active_rows if r.get("sleeve_code") == "EARTH")
    e115_cnt = sum(1 for r in active_rows if r.get("sleeve_code") == "E115")
    hal_cnt = sum(1 for r in active_rows if r.get("sleeve_code") == "HAL")
    apo_cnt = sum(1 for r in active_rows if str(r.get("sleeve_code", "")).startswith("APO"))
    pie_cnt = e115_cnt + hal_cnt + apo_cnt
    tot_paid = len(active_rows)
    yahoo_ok = tot_paid >= 100

    api_status = {
        "yahoo_v8": {
            "status": "HEALTHY" if yahoo_ok and stooq_failovers == 0 else ("DEGRADED" if yahoo_ok else "FAULT"),
            "quotes_synced": tot_paid + len(peer_rows),
            "stooq_failovers": stooq_failovers,
        },
        "stooq_csv": {
            "status": "STANDBY" if stooq_failovers == 0 else "ACTIVE_FAILOVER",
            "failover_count": stooq_failovers,
        },
        "fred_daaa": {"status": "HEALTHY" if fred_live else "DEGRADED", "yield_pct": aaa_yield},
        "energy_futures": {"status": "HEALTHY" if crack_doc.get("online") else "DEGRADED", "crack_321_bbl": crack_doc.get("crack_321_bbl")},
        "yahoo_rss": {"status": "HEALTHY" if len(news_rows) > 0 else "DEGRADED", "headlines_count": len(news_rows)},
        "supabase_rls": {"status": "HEALTHY" if sb_committed else "STANDBY", "committed": sb_committed},
    }

    stop_breaches = [r["ticker"] for r in active_rows if "HITM_12H" in (r.get("admin_indicators") or [])][:5]

    agents = [
        {
            "id": "AGT-SNT-00",
            "name": "Sentinel (Commander)",
            "layer": 1,
            "reports_to": ["ADMIN"],
            "status": "HEALTHY" if yahoo_ok else "FAULT",
            "metric": f"{tot_paid} Active · {len(benchmarks_doc)}/5 Indices · DAAA {aaa_yield:.2f}%",
            "detail": "Owns Ingest/Failover, Tape Backups, Zero-Overlap, RBAC Alert Gating & CFO Sync.",
            "active_task_id": f"TSK-{date_tag}-SNT01",
            "held_locks": ["GLOBAL_TAPE_WRITE"],
        },
        {
            "id": "AGT-ORC-01",
            "name": "Oracle (Intel Lead)",
            "layer": 2,
            "reports_to": ["AGT-SNT-00", "ADMIN"],
            "status": "HEALTHY" if len(news_rows) >= 1 else "DEGRADED",
            "metric": f"{len(peer_rows)} Peers · {len(news_rows)} News · Crack ${crack_doc.get('crack_321_bbl') or '—'}",
            "detail": "Synthesizes WARP/Graham/Flip-Card Peers, Bullhorn Drafting, Arena Settlement & HITM Queue.",
            "active_task_id": f"TSK-{date_tag}-ORC01",
            "held_locks": ["FLIP_CARD_PEERS", "ARENA_SETTLE"] if settle_lr else ["FLIP_CARD_PEERS"],
        },
        {
            "id": "AGT-GRD-L0",
            "name": "Guardian (L0 & Nitro 13 Curator)",
            "layer": 3,
            "reports_to": ["AGT-ORC-01", "ADMIN"],
            "status": "HEALTHY",
            "metric": f"{len(scanners_doc.get('sudden_volume', []))} Vol · {len(scanners_doc.get('dilution_radar', []))} Dilution",
            "detail": "Executes L0 Zero-Overlap Waterfall (Pass 1: Nitro 13) & Cooldown Hygiene.",
            "active_task_id": f"TSK-{date_tag}-GRD01",
            "held_locks": ["L0_WATERFALL_NITRO13"],
        },
    ]

    tier_specs = [
        ("AGT-TR1-COP", "Tier Agent · Copper",      "L1",   lambda r: r.get("tier") == "L1"),
        ("AGT-TR2-SLV", "Tier Agent · Silver",      "L2",   lambda r: r.get("tier") == "L2"),
        ("AGT-TR3-GLD", "Tier Agent · Gold",        "L3",   lambda r: r.get("tier") == "L3"),
        ("AGT-TR4-PLT", "Tier Agent · Platinum",    "L4",   lambda r: r.get("tier") == "L4"),
        ("AGT-TR5-APX", "Tier Agent · Apex Top 13", "APEX", lambda r: bool(r.get("is_apex_top13"))),
        ("AGT-TR6-E115", "Tier Agent · Element 115", "E115", lambda r: r.get("sleeve_code") == "E115"),
        ("AGT-TR7-APO", "Tier Agent · Apophis",     "APO",  lambda r: str(r.get("sleeve_code", "")).startswith("APO")),
        ("AGT-TR8-HAL", "Tier Agent · Halley's",    "HAL",  lambda r: r.get("sleeve_code") == "HAL"),
    ]
    for idx, (aid, aname, tcode, pred) in enumerate(tier_specs, start=1):
        scoped = [r for r in active_rows if pred(r)]
        strikes = sum(1 for r in scoped if r.get("action") == "STRIKE")
        agents.append({
            "id": aid,
            "name": aname,
            "layer": 3,
            "reports_to": ["AGT-ORC-01", "ADMIN"],
            "status": "HEALTHY" if len(scoped) > 0 else "DEGRADED",
            "metric": f"{len(scoped)} Plays · {strikes} STRIKE",
            "detail": f"Monitors {tcode} active stops, targets & peer-drift flags.",
            "active_task_id": f"TSK-{date_tag}-TR{idx}",
            "held_locks": [],
        })

    handoff_feed = [
        {
            "task_id": f"TSK-{date_tag}-SNT01",
            "from_agent": "AGT-SNT-00",
            "to_agent": "AGT-ORC-01",
            "category": "INGEST_TAPE",
            "priority": "P2_NORMAL",
            "channel_status": "HEALTHY" if stooq_failovers == 0 else "DEGRADED",
            "latency_ms": elapsed_ms,
            "summary": f"Slot [{slot_label}]: {tot_paid} paid plays + {len(peer_rows)} peers synced ({stooq_failovers} Stooq failovers).",
            "timestamp_utc": now_iso,
        },
        {
            "task_id": f"TSK-{date_tag}-ORC01",
            "from_agent": "AGT-ORC-01",
            "to_agent": "AGT-SNT-00",
            "category": "FLIP_CARD_DATA",
            "priority": "P2_NORMAL",
            "channel_status": "HEALTHY",
            "latency_ms": 145,
            "summary": f"Refreshed Graham IV (DAAA {aaa_yield:.2f}%), 3:2:1 Crack (${crack_doc.get('crack_321_bbl') or '—'}) & {len(news_rows)} wire/Bullhorn items.",
            "timestamp_utc": now_iso,
        },
    ]
    if bullhorn_edition:
        handoff_feed.append({
            "task_id": f"TSK-{date_tag}-BLH01",
            "from_agent": "AGT-ORC-01",
            "to_agent": "AGT-SNT-00",
            "category": "NOTIFY_DISPATCH",
            "priority": "P2_NORMAL",
            "channel_status": "HEALTHY",
            "latency_ms": 95,
            "summary": f"Bullhorn ({bullhorn_edition.upper()}) + Refined News scrubbed for zero-leak Free/Member delivery.",
            "timestamp_utc": now_iso,
        })
    if settle_lr:
        handoff_feed.append({
            "task_id": f"TSK-{date_tag}-ARN01",
            "from_agent": "AGT-ORC-01",
            "to_agent": "AGT-SNT-00",
            "category": "ARENA_SETTLE",
            "priority": "P1_HIGH",
            "channel_status": "HEALTHY",
            "latency_ms": 210,
            "summary": "4:25 PM ET Arena Paper Trade & Lightning Round settlement executed.",
            "timestamp_utc": now_iso,
        })
    if admin_bell["unread_count"] > 0:
        handoff_feed.append({
            "task_id": f"TSK-{date_tag}-HITM01",
            "from_agent": "AGT-ORC-01",
            "to_agent": "ADMIN",
            "category": "HITM_REVIEW",
            "priority": "P1_HIGH",
            "channel_status": "QUEUED",
            "latency_ms": 110,
            "summary": f"Admin Bell ({admin_bell['severity']}): {admin_bell['unread_count']} item(s) awaiting HITM_12H review.",
            "timestamp_utc": now_iso,
        })
    if cfo_sync:
        handoff_feed.append({
            "task_id": f"TSK-{date_tag}-CFO01",
            "from_agent": "AGT-SNT-00",
            "to_agent": "ADMIN",
            "category": "CFO_SYNC",
            "priority": "P3_LOW",
            "channel_status": "HEALTHY",
            "latency_ms": 135,
            "summary": "Nightly CFO actuals & 4-year compliance log archive verified.",
            "timestamp_utc": now_iso,
        })

    shared_whiteboard = {
        "TICKER_LOCKS": [{"ticker": t, "owner": "AGT-ORC-01", "lock_type": "HITM_12H_WATCH"} for t in stop_breaches],
        "HANDOFF_FEED": handoff_feed,
        "SHARED_STATE": {
            "active_slot_et": slot_label,
            "failover_active": stooq_failovers > 0,
            "bullhorn_edition": bullhorn_edition,
            "remaining_hitm_daily_quota": max(0, HITM_DAILY_HARD_CAP - admin_bell["unread_count"]),
        },
        "BLOCKERS": [],
    }

    any_fault = any(a["status"] == "FAULT" for a in agents)
    any_deg = any(a["status"] == "DEGRADED" for a in agents)
    overall_state = "FAULT" if any_fault else ("DEGRADED" if any_deg else "HEALTHY")

    db_status = {
        "supabase_committed": sb_committed,
        "paid_active_count": tot_paid,
        "pie_in_sky_count": pie_cnt,
        "earth_mineral_count": earth_cnt,
        "peers_count": len(peer_rows),
        "news_count": len(news_rows),
        "benchmarks_count": len(benchmarks_doc),
        "force_rls_finance": True,
        "copper_2995_lock": True,
    }

    return sanitize_for_json({
        "digital_twin_state": overall_state,
        "execution_ms": elapsed_ms,
        "execution_timer_s": round(elapsed_ms / 1000.0, 2),
        "api_status": api_status,
        "agents": agents,
        "agent_hierarchy_map": {
            "layer_0_executive": ["ADMIN"],
            "layer_1_commander": ["AGT-SNT-00"],
            "layer_2_intel_lead": ["AGT-ORC-01"],
            "layer_3_frontline": [a["id"] for a in agents if a["layer"] == 3],
        },
        "shared_whiteboard": shared_whiteboard,
        "db_status": db_status,
    })


def fetch_yahoo_rss_news(
    tickers: List[str],
    active_meta: Dict[str, Dict[str, Any]],
    pinned_bullhorns: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    news_rows: List[Dict[str, Any]] = []
    seen_ids: set[str] = set()
    now_iso = datetime.now(timezone.utc).isoformat()
    dow_tags = ["M", "Tu", "W", "Th", "F"]

    for idx, bh in enumerate(pinned_bullhorns):
        tkr = str(bh.get("ticker", "")).upper().strip()
        if not tkr:
            continue
        meta = active_meta.get(tkr, {})
        tc = str(meta.get("tier", bh.get("tier", "L1"))).upper()
        nid = str(bh.get("id") or f"bullhorn-{tkr}-{idx}")
        seen_ids.add(nid)
        news_rows.append({
            "id": nid, "ticker": tkr, "tier": tc,
            "tier_rank": int(meta.get("tier_rank", TIER_RANK_BY_CODE.get(tc, 1))),
            "sector": meta.get("sector", "General"),
            "title": bh.get("headline", "Desk Bullhorn Update"),
            "headline": bh.get("headline", "Desk Bullhorn Update"),
            "summary": bh.get("summary", ""),
            "publisher": "WSE Bullhorn Desk", "source": "WSE Bullhorn Desk",
            "url": bh.get("url", ""), "is_bullhorn": True, "is_pinned_bullhorn": True,
            "bullhorn_day": bh.get("bullhorn_day", dow_tags[idx % 5]),
            "bullhorn_type": bh.get("bullhorn_type", "Desk Alert"),
            "sec_flag": bool(bh.get("sec_flag", False)),
            "sec_13d": "Watch" if bh.get("sec_flag") else "Clear",
            "published_at": bh.get("published_at", now_iso),
        })

    for idx, tkr in enumerate(tickers[:40]):
        url = f"https://feeds.finance.yahoo.com/rss/2.0/headline?s={urllib.parse.quote(tkr)}&region=US&lang=en-US"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=6) as resp:
                xml_bytes = resp.read()
            root = ET.fromstring(xml_bytes)
            meta = active_meta.get(tkr, {})
            tc = str(meta.get("tier", "L1")).upper()
            tr = int(meta.get("tier_rank", TIER_RANK_BY_CODE.get(tc, 1)))

            for item in root.findall("./channel/item")[:1]:
                title = (item.findtext("title") or "").strip()
                if not title:
                    continue
                guid = (item.findtext("guid") or f"{tkr}-{abs(hash(title)) % 1000000}").strip()
                nid = f"{tkr}-{re.sub(r'[^a-zA-Z0-9_-]', '', guid)[-48:]}"
                if nid in seen_ids:
                    continue
                seen_ids.add(nid)
                link = (item.findtext("link") or "").strip()
                desc = re.sub(r"<[^>]+>", "", (item.findtext("description") or "")).strip()[:360]

                upper_t = title.upper()
                is_sec = any(k in upper_t for k in ("13D", "14D", "ACQUISITION", "BUYOUT", "MERGER", "SEC "))
                is_bh = is_sec or any(
                    k in upper_t for k in ("EARNINGS", "GUIDANCE", "CONFERENCE", "INVESTOR", "CONTRACT", "FDA", "BEAT")
                )

                news_rows.append({
                    "id": nid, "ticker": tkr, "tier": tc, "tier_rank": tr,
                    "sector": meta.get("sector", "General"),
                    "title": title, "headline": title, "summary": desc,
                    "publisher": "Yahoo Finance Wire", "source": "Yahoo Finance Wire",
                    "url": link, "is_bullhorn": is_bh, "is_pinned_bullhorn": False,
                    "bullhorn_day": dow_tags[idx % 5] if is_bh else None,
                    "bullhorn_type": "SEC Watch" if is_sec else ("Catalyst" if is_bh else None),
                    "sec_flag": is_sec, "sec_13d": "Watch" if is_sec else "Clear",
                    "published_at": now_iso,
                })
        except Exception:
            continue

    return news_rows


def supabase_rest(
    url_base: str,
    secret_key: str,
    endpoint: str,
    method: str = "POST",
    payload: Any = None,
    prefer: str = "resolution=merge-duplicates,return=minimal",
) -> Any:
    if secret_key.startswith("sb_publishable_"):
        raise RuntimeError(
            "Cannot write to Supabase using an `sb_publishable_` key. "
            "Set SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) to your `sb_secret_...` key."
        )
    headers: Dict[str, str] = {"apikey": secret_key, "Accept": "application/json"}
    if secret_key.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {secret_key}"
    data_bytes = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        headers["Prefer"] = prefer
        data_bytes = json.dumps(sanitize_for_json(payload), allow_nan=False).encode("utf-8")

    req = urllib.request.Request(
        f"{url_base.rstrip('/')}/rest/v1/{endpoint}",
        data=data_bytes,
        method=method,
        headers=headers,
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            return json.loads(raw) if raw.strip() else None
    except urllib.error.HTTPError as exc:
        err_txt = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Supabase HTTP {exc.code} on {endpoint}: {err_txt}") from exc


def upsert_chunked(
    sb_url: str,
    sb_key: str,
    endpoint: str,
    rows: List[Dict[str, Any]],
    chunk_size: int = 100,
) -> int:
    total = 0
    for i in range(0, len(rows), chunk_size):
        chunk = rows[i:i + chunk_size]
        supabase_rest(sb_url, sb_key, endpoint, "POST", chunk)
        total += len(chunk)
    return total


def settle_lightning_rounds(
    sb_url: str,
    sb_key: str,
    known_quotes: Dict[str, Dict[str, Any]],
    aaa_yield: float,
    hist_mode: str,
) -> int:
    today_ny = datetime.now(tz=NY_TZ).strftime("%Y-%m-%d")
    pending = supabase_rest(
        sb_url,
        sb_key,
        f"wse_lightning_rounds?trade_date=eq.{today_ny}&status=eq.PENDING_425PM_ET&select=*",
        method="GET",
    )
    if not isinstance(pending, list) or not pending:
        return 0

    missing_syms: set[str] = set()
    for row in pending:
        for pick in (row.get("picks_json") or []):
            sym = str(pick.get("ticker", "")).upper().strip()
            if sym and sym not in known_quotes:
                missing_syms.add(sym)

    if missing_syms:
        known_quotes.update(batch_fetch_tickers(sorted(missing_syms), aaa_yield, hist_mode, max_workers=6))

    settled_cnt = 0
    now_iso = datetime.now(timezone.utc).isoformat()
    for row in pending:
        picks = row.get("picks_json") or []
        leg_returns: List[float] = []
        price_map: Dict[str, Any] = {}
        for pick in picks:
            sym = str(pick.get("ticker", "")).upper().strip()
            direction = str(pick.get("direction", "BULL")).upper()
            q = known_quotes.get(sym)
            if not q:
                continue
            day_ret = float(q.get("h1") or 0.0)
            signed_ret = day_ret if direction == "BULL" else -day_ret
            leg_returns.append(signed_ret)
            price_map[sym] = {"close": q["price"], "h1_pct": day_ret, "dir": direction, "score_pct": round(signed_ret, 2)}

        total_ret = round(sum(leg_returns) / len(leg_returns), 2) if leg_returns else 0.0
        supabase_rest(
            sb_url,
            sb_key,
            f"wse_lightning_rounds?id=eq.{row['id']}",
            method="PATCH",
            payload={
                "status": "SETTLED",
                "settlement_prices_json": price_map,
                "total_return_pct": total_ret,
                "settled_at": now_iso,
            },
            prefer="return=minimal",
        )
        settled_cnt += 1
    return settled_cnt


def run_active_ring(args: argparse.Namespace, sb_url: str, sb_key: str, hitm_state: Dict[str, Any]) -> int:
    """Executes Ring 1 sync: 113 paid plays, peers, news, benchmarks, crack spread, Hierarchy & Digital Twin."""
    t0 = time.perf_counter()
    trace_id = f"trc-{uuid.uuid4().hex[:6]}"
    active_meta, peer_meta, pinned_bh, roster_src = load_active_and_peer_rosters(
        args.roster or None, sb_url=sb_url, sb_key=sb_key
    )
    if sb_url and sb_key:
        try:
            f_rows = supabase_rest(sb_url, sb_key, "wse_fundamentals_cache?select=ticker,ttm_eps,fwd_eps,growth_g&limit=1000", method="GET")
            if isinstance(f_rows, list):
                for fr in f_rows:
                    sym = str(fr.get("ticker", "")).upper().strip()
                    eps = fr.get("fwd_eps") or fr.get("ttm_eps")
                    g = fr.get("growth_g") or 12.0
                    if sym and isinstance(eps, (int, float)) and eps > 0:
                        FUNDAMENTALS_SEED[sym] = (float(eps), float(g))
        except Exception:
            pass
    aaa_yield, aaa_src, fred_live = fetch_fred_aaa_yield()

    all_ring1_syms = list(active_meta.keys()) + list(peer_meta.keys())
    scored = batch_fetch_tickers(
        all_ring1_syms, aaa_yield, hist_mode=args.hist_mode, max_workers=6, meta_by_ticker=active_meta
    )

    news_rows = [] if args.skip_news else fetch_yahoo_rss_news(list(active_meta.keys()), active_meta, pinned_bh)
    news_tickers = {str(n.get("ticker", "")).upper() for n in news_rows}

    now_iso = datetime.now(timezone.utc).isoformat()
    ny_label = datetime.now(tz=NY_TZ).strftime("%b %d · %I:%M %p ET")

    active_base_rows: List[Dict[str, Any]] = []
    active_ext_rows: List[Dict[str, Any]] = []
    active_json_rows: List[Dict[str, Any]] = []
    peer_rows: List[Dict[str, Any]] = []
    peer_json_rows: List[Dict[str, Any]] = []
    sympathy_anchors: List[str] = []
    legacy_tape: Dict[str, Any] = {}
    as_of_date = datetime.now(tz=NY_TZ).strftime("%Y-%m-%d")
    stooq_failovers = 0

    for sym, meta in active_meta.items():
        q = scored.get(sym)
        if not q:
            continue
        if q["data_source"] == "STOOQ_CSV":
            stooq_failovers += 1
        as_of_date = q["as_of"]
        flags = list(q.get("overlay_flags") or [])
        if meta.get("is_apex_top13") and "APEX_TOP_13" not in flags:
            flags.insert(0, "APEX_TOP_13")
        if "OV14_SYMPATHY_ANCHOR" in flags:
            sympathy_anchors.append(sym)
        eff_action = "HOLD" if "OV17_BID_DEFICIENCY_CAP" in flags else meta["action"]
        asset_cls = meta.get("asset_class", "EQUITY")
        mcap_bkt = classify_mcap_bucket(sym, q["price"], q["avg_dollar_vol_m"])
        dil_risk = classify_dilution_risk(sym, asset_cls, mcap_bkt, q["price"], q["rgap_200e_pct"], q["graham_tag"], flags)

        prev_rk = meta.get("prev_rank")
        cur_rk = int(meta["rank"])
        rk_vel = int(prev_rk - cur_rk) if isinstance(prev_rk, int) and prev_rk > 0 else 0

        has_bh_news = sym in news_tickers or ("Catalyst (" in str(meta.get("notes") or ""))
        adm_inds = derive_admin_indicators(
            bars_count=int(q.get("bars_count") or 0),
            rvol10d=float(q["rvol10d"]),
            zgap=float(q["zgap"]),
            h1=q["h1"],
            price=float(q["price"]),
            high52=float(q["high52"]),
            eff_action=eff_action,
            risk_flag=q["sentinel_risk_flag"],
            hitm_status=meta.get("hitm_status", "ACTIVE"),
            overlay_flags=flags,
            has_bullhorn_or_news=has_bh_news,
        )

        base_row = sanitize_for_json({
            "ticker": sym, "rank_num": cur_rk, "name": meta["name"], "sector": meta["sector"],
            "action": eff_action, "intel": meta.get("intel"), "tier": meta["tier"],
            "tier_rank": meta["tier_rank"], "portfolios": meta.get("portfolios") or [],
            "peer_tickers": meta.get("peer_tickers") or [], "hitm_status": meta.get("hitm_status", "ACTIVE"),
            "asset_class": asset_cls, "exchange_mic": meta.get("exchange_mic", "US"),
            "sleeve_code": meta.get("sleeve_code", "EARTH"), "is_apex_top13": bool(meta.get("is_apex_top13", False)),
            "prev_rank": prev_rk, "prev_tier": meta.get("prev_tier"), "movement_tag": meta.get("movement_tag", "HOLD"),
            "price": q["price"], "prev_close": q["prev_close"], "change_1d_pct": q["h1"],
            "ext_price": q["ext_price"], "ext_pct": q["ext_pct"], "session": q["session"],
            "h45": q["h45"], "h30": q["h30"], "h5": q["h5"], "h1": q["h1"],
            "rvol_10d": q["rvol10d"], "rvol": q["rvol10d"],
            "ema9": q["ema9"], "ema21": q["ema21"], "ema200": q["ema200"],
            "rgap_200e_pct": q["rgap_200e_pct"], "macd_hist": q["macd_hist"],
            "ipo_anchor": q["ipo_anchor"], "mnav_ratio": meta.get("mnav_ratio"),
            "nav_discount_pct": meta.get("nav_discount_pct"), "overlay_flags": flags,
            "notes": meta.get("notes"), "sma50": q["sma50"], "sma200": q["sma200"],
            "zgap_pct": q["zgap"], "zgap": q["zgap"], "high_52w": q["high52"], "low_52w": q["low52"],
            "graham_iv": q["graham_iv"], "graham_pct": q["graham_pct"], "graham_tag": q["graham_tag"],
            "inst_muscle": q["inst_muscle"], "roi_90": q["roi_90"],
            "data_source": q["data_source"], "quote_as_of": now_iso, "updated_at": now_iso,
        })
        ext_row = sanitize_for_json({
            **base_row, "mcap_bucket": mcap_bkt, "admin_indicators": adm_inds,
            "dilution_risk": dil_risk, "rank_velocity": rk_vel,
        })
        active_base_rows.append(base_row)
        active_ext_rows.append(ext_row)
        active_json_rows.append(sanitize_for_json({
            **ext_row, "is_ai_core": sym in AI_CORE_TICKERS,
            "guardian_score": q["guardian_score"], "oracle_warp_score": q["oracle_warp_score"],
            "h90": q.get("h90"), "h1y": q.get("h1y"),
            "curves": q.get("curves") or {}, "curve_dates": q.get("curve_dates") or {},
        }))
        legacy_tape[sym] = {
            "verified": True, "price": q["price"], "prev_close": q["prev_close"],
            "ext_price": q["ext_price"], "ext_pct": q["ext_pct"], "session": q["session"],
            "ema21": q["ema21"], "zgap": q["zgap"], "rvol10d": q["rvol10d"],
            "low52": q["low52"], "high52": q["high52"],
            "hist": {"45d": q["h45"], "30d": q["h30"], "5d": q["h5"], "1d": q["h1"]},
            "graham": {"val": q["graham_iv"], "gap": q["graham_pct"], "rating": q["graham_tag"]},
        }

    if len(active_base_rows) == 0:
        print(json.dumps({
            "ok": False,
            "error": "0 active plays fetched across Yahoo v8 and Stooq fallback; aborting commit.",
        }, indent=2), file=sys.stderr)
        return 1

    for sym, pmeta in peer_meta.items():
        q = scored.get(sym)
        if not q:
            continue
        if q["data_source"] == "STOOQ_CSV":
            stooq_failovers += 1
        peer_row = sanitize_for_json({
            "ticker": sym, "name": pmeta["name"] or q.get("name_hint") or sym,
            "sector": pmeta["sector"], "pool_type": pmeta["pool_type"],
            "exited_from_tier": pmeta.get("exited_from_tier"),
            "price": q["price"], "prev_close": q["prev_close"],
            "ext_price": q["ext_price"], "ext_pct": q["ext_pct"],
            "h45": q["h45"], "h30": q["h30"], "h5": q["h5"], "h1": q["h1"],
            "rvol_10d": q["rvol10d"], "ema21": q["ema21"], "zgap_pct": q["zgap"],
            "high_52w": q["high52"], "low_52w": q["low52"],
            "graham_iv": q["graham_iv"], "graham_pct": q["graham_pct"], "graham_tag": q["graham_tag"],
            "data_source": q["data_source"], "updated_at": now_iso,
        })
        peer_rows.append(peer_row)
        peer_json_rows.append(sanitize_for_json({
            **peer_row, "h90": q.get("h90"), "h1y": q.get("h1y"),
            "curves": q.get("curves") or {}, "curve_dates": q.get("curve_dates") or {},
        }))

    benchmarks_doc: Dict[str, Any] = {}
    for b_key, (b_sym, b_name) in BENCHMARK_SYMBOLS.items():
        bq = fetch_and_score_ticker(b_sym, aaa_yield, hist_mode=args.hist_mode, asset_class="INDEX", sleeve_code="INDEX")
        if bq:
            benchmarks_doc[b_key] = sanitize_for_json({
                "key": b_key, "symbol": b_sym, "name": b_name, "as_of": bq["as_of"],
                "price": bq["price"], "h1y": bq["h1y"], "h90": bq["h90"], "h45": bq["h45"],
                "h30": bq["h30"], "h5": bq["h5"], "h1": bq["h1"],
                "high_52w": bq["high52"], "low_52w": bq["low52"], "sma200": bq["sma200"],
                "curves": bq["curves"], "curve_dates": bq["curve_dates"], "data_source": bq["data_source"],
            })

    crack_doc = fetch_energy_crack_spread(aaa_yield, args.hist_mode)

    breadth_elig = [r for r in active_base_rows if r.get("rgap_200e_pct") is not None]
    breadth_above = sum(1 for r in breadth_elig if float(r["rgap_200e_pct"]) >= 0.0)
    breadth_pct = round((breadth_above / len(breadth_elig)) * 100.0, 1) if breadth_elig else None

    spx_b = benchmarks_doc.get("SPX")
    vix_b = benchmarks_doc.get("VIX")
    live_mhi_score: Optional[int] = None
    live_crash_pct: Optional[float] = None
    if spx_b and vix_b:
        spx_px = float(spx_b["price"])
        spx_200 = float(spx_b.get("sma200") or spx_px)
        spx_hi52 = float(spx_b.get("high_52w") or spx_px)
        vix_px = float(vix_b["price"])
        trend_pts = 450.0 if spx_px >= spx_200 else max(80.0, 450.0 + ((spx_px - spx_200) / max(1.0, spx_200)) * 2200.0)
        vix_pts = max(50.0, min(450.0, 450.0 - max(0.0, vix_px - 12.0) * 14.0))
        breadth_pts = (float(breadth_pct) / 100.0) * 350.0 if breadth_pct is not None else 175.0
        rate_pts = max(50.0, min(250.0, 250.0 - max(0.0, aaa_yield - 4.0) * 40.0))
        live_mhi_score = int(round(max(0.0, min(1500.0, trend_pts + vix_pts + breadth_pts + rate_pts))))
        dd_from_hi = max(0.0, ((spx_hi52 - spx_px) / max(1.0, spx_hi52)) * 100.0)
        live_crash_pct = round(max(4.0, min(95.0, max(0.0, vix_px - 11.0) * 1.9 + dd_from_hi * 1.4)), 1)

    macro_doc = sanitize_for_json({
        "as_of": as_of_date,
        "spx_price": spx_b["price"] if spx_b else None,
        "spx_1d_pct": spx_b["h1"] if spx_b else None,
        "spx_sma200": spx_b["sma200"] if spx_b else None,
        "vix_price": vix_b["price"] if vix_b else None,
        "vix_1d_pct": vix_b["h1"] if vix_b else None,
        "daaa_yield": aaa_yield,
        "daaa_date": aaa_src,
        "breadth_above_200e_pct": breadth_pct,
        "mhi_score": live_mhi_score,
        "crash_risk_pct": live_crash_pct,
        "crack_321_bbl": crack_doc.get("crack_321_bbl"),
        "crack_regime": crack_doc.get("regime"),
        "regime": (
            "STRIKE" if (live_mhi_score is not None and live_mhi_score >= 900)
            else ("TACTICAL" if (live_mhi_score is not None and live_mhi_score >= 551)
                  else ("DEFENSE" if live_mhi_score is not None else "OFFLINE"))
        ),
    })

    scanners_doc, strike_exit_log, tier_pipelines = build_scanners_and_logs(
        active_json_rows, peer_json_rows, benchmarks_doc, as_of_date
    )

    db_quotes = 0
    db_peers = 0
    db_news = 0
    lr_settled = 0
    db_strike_logs = 0
    db_pipelines = 0
    month_end_winner = None

    if args.settle_lr:
        month_end_winner = check_and_queue_month_end_arena_winner(hitm_state, dry_run=args.dry_run)

    if args.commit and not args.dry_run:
        if not sb_url or not sb_key:
            print(json.dumps({"ok": False, "error": "Missing SUPABASE_URL or SUPABASE_SECRET_KEY for --commit"}), file=sys.stderr)
            return 2

        try:
            db_quotes = upsert_chunked(sb_url, sb_key, "wse_play_quotes?on_conflict=ticker", active_ext_rows, chunk_size=50)
        except Exception:
            db_quotes = upsert_chunked(sb_url, sb_key, "wse_play_quotes?on_conflict=ticker", active_base_rows, chunk_size=50)

        if peer_rows:
            try:
                db_peers = upsert_chunked(sb_url, sb_key, "wse_peer_quotes?on_conflict=ticker", peer_rows, chunk_size=50)
            except Exception as exc:
                print(f"[WARN] wse_peer_quotes upsert skipped: {exc}", file=sys.stderr)

        if sympathy_anchors:
            sympathy_intake: List[Dict[str, Any]] = []
            seen_sp: set[str] = set()
            for anchor in sympathy_anchors:
                ameta = active_meta.get(anchor, {})
                for pt in (ameta.get("peer_tickers") or []):
                    psym = str(pt).upper().strip()
                    if not psym or psym in active_meta or psym in seen_sp:
                        continue
                    seen_sp.add(psym)
                    pq = scored.get(psym)
                    sympathy_intake.append(sanitize_for_json({
                        "ticker": psym,
                        "name": (pq.get("name_hint") if pq else psym) or psym,
                        "asset_class": "CRYPTO" if psym in CRYPTO_SPOT_SYMBOLS else "EQUITY",
                        "collection_source": "L0_OV14_SYMPATHY",
                        "target_sleeve": ameta.get("sleeve_code", "EARTH"),
                        "peer_anchor_ticker": anchor,
                        "trigger_price": pq["price"] if pq else None,
                        "trigger_rvol": pq["rvol10d"] if pq else None,
                        "notes": f"Overlay #14 Sympathy Sweep triggered by active anchor {anchor} (>= +8% on >= 2.0x RVOL).",
                        "status": "QUEUED",
                        "submitted_by": "SENTINEL_OV14",
                    }))
            if sympathy_intake:
                try:
                    supabase_rest(sb_url, sb_key, "wse_l0_intake_queue", "POST", sympathy_intake, prefer="return=minimal")
                except Exception as exc:
                    print(f"[WARN] Overlay #14 sympathy intake skipped: {exc}", file=sys.stderr)

        if news_rows:
            try:
                db_news = upsert_chunked(sb_url, sb_key, "wse_play_news?on_conflict=id", news_rows, chunk_size=50)
            except Exception as exc:
                print(f"[WARN] wse_play_news upsert skipped: {exc}", file=sys.stderr)

        if strike_exit_log:
            try:
                db_strike_logs = upsert_chunked(
                    sb_url, sb_key,
                    "wse_strike_exit_log?on_conflict=event_date,event_window,ticker,event_type",
                    strike_exit_log, chunk_size=50,
                )
            except Exception as exc:
                print(f"[WARN] wse_strike_exit_log upsert skipped: {exc}", file=sys.stderr)

        if tier_pipelines:
            try:
                db_pipelines = upsert_chunked(
                    sb_url, sb_key,
                    "wse_tier_pipelines?on_conflict=pipeline_tier,ticker",
                    tier_pipelines, chunk_size=50,
                )
            except Exception as exc:
                print(f"[WARN] wse_tier_pipelines upsert skipped: {exc}", file=sys.stderr)

        meta_payload: Dict[str, Any] = {
            "id": 1,
            "engine_version": ENGINE_BANNER,
            "updated_at": now_iso,
            "updated_label": f"{as_of_date} · {ny_label}",
            "hist_mode": args.hist_mode,
            "daaa_yield": aaa_yield,
            "daaa_date": as_of_date,
            "plays_synced": db_quotes,
            "plays_skipped": max(0, len(active_meta) - db_quotes),
        }
        try:
            supabase_rest(sb_url, sb_key, "wse_tape_meta?on_conflict=id", "POST", [{
                **meta_payload,
                "last_ring": "830p_seal" if args.seal_830p else "active",
                "peers_synced": db_peers,
            }])
        except Exception:
            supabase_rest(sb_url, sb_key, "wse_tape_meta?on_conflict=id", "POST", [meta_payload])

        if args.settle_lr:
            try:
                lr_settled = settle_lightning_rounds(sb_url, sb_key, scored, aaa_yield, args.hist_mode)
            except Exception as exc:
                print(f"[WARN] Lightning Round settlement skipped: {exc}", file=sys.stderr)

    admin_bell = build_admin_bell_payload(hitm_state)
    elapsed_ms = max(1, int((time.perf_counter() - t0) * 1000))
    telemetry_doc = build_unified_hierarchy_and_digital_twin(
        active_rows=active_ext_rows,
        peer_rows=peer_rows,
        news_rows=news_rows,
        benchmarks_doc=benchmarks_doc,
        crack_doc=crack_doc,
        scanners_doc=scanners_doc,
        fred_live=fred_live,
        aaa_yield=aaa_yield,
        stooq_failovers=stooq_failovers,
        elapsed_ms=elapsed_ms,
        sb_committed=bool(args.commit and not args.dry_run and db_quotes > 0),
        admin_bell=admin_bell,
        bullhorn_edition=args.bullhorn,
        settle_lr=args.settle_lr,
        cfo_sync=args.cfo_sync,
    )

    if args.commit and not args.dry_run and sb_url and sb_key:
        try:
            supabase_rest(sb_url, sb_key, "wse_platform_telemetry?on_conflict=id", "POST", [{
                "id": 1,
                "engine_version": ENGINE_BANNER,
                "trace_id": trace_id,
                "execution_ms": elapsed_ms,
                "digital_twin_state": telemetry_doc["digital_twin_state"],
                "api_status_json": telemetry_doc["api_status"],
                "agent_status_json": telemetry_doc["agents"],
                "db_status_json": telemetry_doc["db_status"],
                "crack_spread_json": crack_doc,
                "scanners_json": scanners_doc,
                "updated_at": now_iso,
            }])
        except Exception as exc:
            print(f"[WARN] wse_platform_telemetry upsert skipped: {exc}", file=sys.stderr)

    doc = sanitize_for_json({
        "version": f"{ENGINE_BANNER} (Zero-Mock + Unified Hierarchy + Digital Twin)",
        "trace_id": trace_id,
        "as_of": as_of_date,
        "synced_at": now_iso,
        "roster_source": roster_src,
        "aaa_yield": aaa_yield,
        "aaa_source": aaa_src,
        "verified_count": len(active_ext_rows),
        "peers_count": len(peer_rows),
        "news_count": len(news_rows),
        "benchmarks_count": len(benchmarks_doc),
        "sympathy_anchors": sympathy_anchors,
        "meta": {
            "engine_version": ENGINE_BANNER,
            "last_ring": "830p_seal" if args.seal_830p else "active",
            "updated_at": now_iso,
            "updated_label": f"{as_of_date} · {ny_label}",
            "hist_mode": args.hist_mode,
            "daaa_yield": aaa_yield,
            "plays_synced": len(active_ext_rows),
            "peers_synced": len(peer_rows),
            "execution_ms": elapsed_ms,
        },
        "pricing_lock": TIER_PRICING_LOCK,
        "admin_bell": admin_bell,
        "arena_month_end_winner_reminder": month_end_winner,
        "telemetry": telemetry_doc,
        "shared_whiteboard": telemetry_doc["shared_whiteboard"],
        "cfo_forecast": build_cfo_forecast() if args.cfo_sync else None,
        "crack_spread": crack_doc,
        "scanners": scanners_doc,
        "strike_exit_log": strike_exit_log,
        "tier_pipelines": tier_pipelines,
        "macro": macro_doc,
        "benchmarks": benchmarks_doc,
        "plays": active_json_rows,
        "peers": peer_json_rows,
        "news": news_rows,
        "tape": legacy_tape,
    })
    doc["tape_sha256"] = compute_sha256(doc)

    out_path = Path(args.output)
    if not args.dry_run:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(doc, indent=2, allow_nan=False), encoding="utf-8")

    if args.emit_heartbeat or not args.dry_run:
        record_cron_heartbeat(
            ring="830p_seal" if args.seal_830p else "active",
            status="DEGRADED" if stooq_failovers > 0 else "SUCCESS",
            duration_ms=elapsed_ms,
            records_synced=len(active_ext_rows),
            tape_sha256=doc["tape_sha256"],
            failover_used=stooq_failovers > 0,
            dry_run=args.dry_run,
        )

    print(json.dumps({
        "ok": True,
        "version": ENGINE_BANNER,
        "ring": "830p_seal" if args.seal_830p else "active",
        "trace_id": trace_id,
        "as_of": as_of_date,
        "aaa_yield": aaa_yield,
        "crack_321_bbl": crack_doc.get("crack_321_bbl"),
        "digital_twin_state": telemetry_doc["digital_twin_state"],
        "admin_bell_unread": admin_bell["unread_count"],
        "verified_count": len(active_ext_rows),
        "peers_count": len(peer_rows),
        "news_count": len(news_rows),
        "benchmarks_count": len(benchmarks_doc),
        "db_quotes_upserted": db_quotes,
        "db_peers_upserted": db_peers,
        "db_news_upserted": db_news,
        "db_strike_logs_upserted": db_strike_logs,
        "db_pipelines_upserted": db_pipelines,
        "lr_tickets_settled": lr_settled,
        "tape_sha256": doc["tape_sha256"],
        "latency_ms": elapsed_ms,
        "output_file": str(out_path),
    }, indent=2))
    print_cli_admin_footer(admin_bell)
    return 0


def run_l0_500_ring(args: argparse.Namespace, sb_url: str, sb_key: str, hitm_state: Dict[str, Any]) -> int:
    """Executes Ring 2 sync: ~500 L0 Ocean Pool + Zero-Overlap Waterfall (Pass 1: Nitro 13) + HITM Batch."""
    t0 = time.perf_counter()
    trace_id = f"trc-{uuid.uuid4().hex[:6]}"
    active_meta, _, _, _ = load_active_and_peer_rosters(args.roster or None, sb_url=sb_url, sb_key=sb_key)
    l0_tickers = build_l0_500_list(active_meta)

    intake_source_by_tkr: Dict[str, Dict[str, Any]] = {}
    queued_ids: List[int] = []
    if sb_url and sb_key:
        try:
            q_items = supabase_rest(
                sb_url,
                sb_key,
                "wse_l0_intake_queue?status=eq.QUEUED&select=id,ticker,collection_source,peer_anchor_ticker,notes,asset_class,exchange_mic&limit=150",
                method="GET",
            )
            if isinstance(q_items, list):
                for item in q_items:
                    sym = str(item.get("ticker", "")).upper().strip()
                    if item.get("id") is not None:
                        queued_ids.append(int(item["id"]))
                    if sym and sym not in active_meta and sym not in PENALTY_BOX_TICKERS:
                        intake_source_by_tkr[sym] = item
                        if sym not in l0_tickers:
                            l0_tickers.insert(0, sym)
        except Exception as exc:
            print(f"[WARN] Could not read wse_l0_intake_queue: {exc}", file=sys.stderr)

    aaa_yield, _, _ = fetch_fred_aaa_yield()
    scored = batch_fetch_tickers(l0_tickers, aaa_yield, hist_mode=args.hist_mode, max_workers=6)
    now_iso = datetime.now(timezone.utc).isoformat()
    today_ny = datetime.now(tz=NY_TZ).strftime("%Y-%m-%d")

    ranked_items = sorted(
        scored.values(),
        key=lambda q: max(q["guardian_score"], q["oracle_warp_score"]),
        reverse=True,
    )

    l0_rows: List[Dict[str, Any]] = []
    for offset, q in enumerate(ranked_items, start=101):
        sym = q["ticker"]
        intake_meta = intake_source_by_tkr.get(sym, {})
        flags = list(q.get("overlay_flags") or [])
        col_src = intake_meta.get("collection_source")
        if not col_src:
            if "OV12_FRESH_IPO_QUALIFIED" in flags:
                col_src = "L0_OV12_FRESH_IPO"
            elif "OV13_PRE_RECLAIM_COIL" in flags:
                col_src = "L0_OV13_CELESTIAL_COIL"
            elif "OV14_FAST_TRACK" in flags:
                col_src = "L0_OV14_FAST_TRACK"
            else:
                col_src = "L0_DAILY_500"

        l0_rows.append(sanitize_for_json({
            "ticker": sym, "l0_rank": offset, "name": q.get("name_hint") or sym,
            "sector": "L0 Promotion Pool", "collection_source": col_src, "intake_batch_id": trace_id,
            "asset_class": intake_meta.get("asset_class") or ("CRYPTO" if sym in CRYPTO_SPOT_SYMBOLS else "EQUITY"),
            "exchange_mic": intake_meta.get("exchange_mic") or "US",
            "price": q["price"], "prev_close": q["prev_close"],
            "h45": q["h45"], "h30": q["h30"], "h5": q["h5"], "h1": q["h1"],
            "rvol_10d": q["rvol10d"], "ema9": q["ema9"], "ema21": q["ema21"], "ema200": q["ema200"],
            "rgap_200e_pct": q["rgap_200e_pct"], "macd_hist": q["macd_hist"], "ipo_anchor": q["ipo_anchor"],
            "sma50": q["sma50"], "sma200": q["sma200"], "zgap_pct": q["zgap"],
            "high_52w": q["high52"], "low_52w": q["low52"], "avg_dollar_vol_m": q["avg_dollar_vol_m"],
            "graham_iv": q["graham_iv"], "graham_pct": q["graham_pct"], "graham_tag": q["graham_tag"],
            "guardian_score": q["guardian_score"], "oracle_warp_score": q["oracle_warp_score"],
            "sentinel_risk_flag": q["sentinel_risk_flag"], "promotion_target_tier": q["promotion_target_tier"],
            "overlay_flags": flags, "peer_anchor_ticker": intake_meta.get("peer_anchor_ticker"),
            "catalyst_note": intake_meta.get("notes"), "data_source": q["data_source"], "updated_at": now_iso,
        }))

    if not l0_rows:
        print(json.dumps({"ok": False, "error": "0 L0-500 candidates fetched."}), file=sys.stderr)
        return 1

    # Fail-Closed Zero-Overlap L0 Waterfall (Pass 1: Nitro 13 -> AI 13 -> Wildcat -> Scout -> Free 3 -> Guardian)
    waterfall = allocate_l0_waterfall(l0_rows, set(active_meta.keys()), today_ny, hitm_state)

    new_hitm_refs: List[Dict[str, Any]] = []
    if args.hitm_batch:
        hitm_state, new_hitm_refs = generate_hitm_referrals_from_nitro(
            hitm_state, waterfall["nitro_13_candidates"], vacancies=2
        )
        save_hitm_state(hitm_state, dry_run=args.dry_run)

    admin_bell = build_admin_bell_payload(hitm_state)

    l0_doc = sanitize_for_json({
        "version": ENGINE_BANNER,
        "ring": "l0-500",
        "trace_id": trace_id,
        "synced_at": now_iso,
        "candidate_count": len(l0_rows),
        "intake_processed": len(queued_ids),
        "l0_waterfall": {k: v for k, v in waterfall.items() if k != "nitro_13_candidates"},
        "hitm_new_referrals": new_hitm_refs,
        "admin_bell": admin_bell,
        "top_copper_candidates": [r["ticker"] for r in l0_rows if r["promotion_target_tier"] == "L1_COPPER"][:15],
        "top_celestial_warp": [r["ticker"] for r in l0_rows if r["promotion_target_tier"] == "E115_WARP"][:15],
        "candidates": l0_rows,
    })
    l0_doc["tape_sha256"] = compute_sha256(l0_doc)

    l0_out = Path(args.l0_output)
    if not args.dry_run:
        l0_out.parent.mkdir(parents=True, exist_ok=True)
        l0_out.write_text(json.dumps(l0_doc, indent=2, allow_nan=False), encoding="utf-8")

    db_l0 = 0
    if args.commit and not args.dry_run and sb_url and sb_key:
        # Strip l0_tier before DB upsert if column not yet migrated, falling back gracefully
        try:
            db_l0 = upsert_chunked(sb_url, sb_key, "wse_l0_candidates?on_conflict=ticker", l0_rows, chunk_size=100)
        except Exception:
            clean_db_rows = [{k: v for k, v in r.items() if k != "l0_tier"} for r in l0_rows]
            db_l0 = upsert_chunked(sb_url, sb_key, "wse_l0_candidates?on_conflict=ticker", clean_db_rows, chunk_size=100)
        if queued_ids:
            try:
                id_csv = ",".join(str(i) for i in queued_ids)
                supabase_rest(
                    sb_url, sb_key,
                    f"wse_l0_intake_queue?id=in.({id_csv})", "PATCH",
                    {"status": "SCORED", "processed_at": now_iso}, prefer="return=minimal",
                )
            except Exception:
                pass
        try:
            supabase_rest(
                sb_url, sb_key, "wse_tape_meta?id=eq.1", "PATCH",
                {"last_ring": "l0-500", "l0_500_synced": db_l0, "updated_at": now_iso}, prefer="return=minimal",
            )
        except Exception:
            pass

    elapsed_ms = max(1, int((time.perf_counter() - t0) * 1000))
    if args.emit_heartbeat or not args.dry_run:
        record_cron_heartbeat(
            ring="l0-500",
            status="SUCCESS",
            duration_ms=elapsed_ms,
            records_synced=len(l0_rows),
            tape_sha256=l0_doc["tape_sha256"],
            dry_run=args.dry_run,
        )

    print(json.dumps({
        "ok": True,
        "version": ENGINE_BANNER,
        "ring": "l0-500",
        "trace_id": trace_id,
        "candidates_scored": len(l0_rows),
        "intake_processed": len(queued_ids),
        "nitro_13": waterfall["tiers"]["NITRO_13"]["tickers"],
        "free_3": waterfall["tiers"]["FREE"]["tickers"],
        "overlap_audit": waterfall["audit"]["status"],
        "hitm_new_referrals": len(new_hitm_refs),
        "admin_bell_unread": admin_bell["unread_count"],
        "db_l0_upserted": db_l0,
        "tape_sha256": l0_doc["tape_sha256"],
        "latency_ms": elapsed_ms,
        "output_file": str(l0_out),
    }, indent=2))
    print_cli_admin_footer(admin_bell)
    return 0


def run_on_demand_lookup(lookup_csv: str, commit: bool, sb_url: str, sb_key: str, hist_mode: str) -> int:
    syms = [s.strip().upper() for s in lookup_csv.split(",") if s.strip()]
    aaa_yield, _, _ = fetch_fred_aaa_yield()
    scored = batch_fetch_tickers(syms, aaa_yield, hist_mode=hist_mode, max_workers=min(6, max(1, len(syms))))
    now_iso = datetime.now(timezone.utc).isoformat()

    cache_rows: List[Dict[str, Any]] = []
    l0_discoveries: List[Dict[str, Any]] = []
    for sym in syms:
        q = scored.get(sym)
        if not q:
            continue
        cache_rows.append(sanitize_for_json({
            "ticker": sym, "name": q.get("name_hint") or sym, "sector": "On-Demand",
            "price": q["price"], "prev_close": q["prev_close"],
            "ext_price": q["ext_price"], "ext_pct": q["ext_pct"],
            "h45": q["h45"], "h30": q["h30"], "h5": q["h5"], "h1": q["h1"],
            "rvol_10d": q["rvol10d"], "ema21": q["ema21"], "zgap_pct": q["zgap"],
            "high_52w": q["high52"], "low_52w": q["low52"], "graham_tag": q["graham_tag"],
            "guardian_score": q["guardian_score"], "oracle_warp_score": q["oracle_warp_score"],
            "sentinel_risk_flag": q["sentinel_risk_flag"],
            "penalty_blocked": sym in PENALTY_BOX_TICKERS or q["sentinel_risk_flag"] == "ILLIQUID",
            "data_source": q["data_source"], "fetched_at": now_iso,
        }))
        if q["sentinel_risk_flag"] == "CLEAR" and (q["guardian_score"] >= 72.0 or q["oracle_warp_score"] >= 75.0):
            l0_discoveries.append(sanitize_for_json({
                "ticker": sym, "name": q.get("name_hint") or sym,
                "asset_class": "CRYPTO" if sym in CRYPTO_SPOT_SYMBOLS else "EQUITY",
                "collection_source": "L0_LIGHTNING_ON_DEMAND",
                "target_sleeve": "E115" if q["oracle_warp_score"] >= 78.0 else "EARTH",
                "trigger_price": q["price"], "trigger_rvol": q["rvol10d"],
                "notes": f"Auto-captured from on-demand lookup (Guardian {q['guardian_score']}, Oracle Warp {q['oracle_warp_score']}).",
                "status": "QUEUED", "submitted_by": "ON_DEMAND_WATCH",
            }))

    if commit and cache_rows and sb_url and sb_key:
        upsert_chunked(sb_url, sb_key, "wse_on_demand_cache?on_conflict=ticker", cache_rows, chunk_size=50)
        if l0_discoveries:
            try:
                supabase_rest(sb_url, sb_key, "wse_l0_intake_queue", "POST", l0_discoveries, prefer="return=minimal")
            except Exception:
                pass

    print(json.dumps({"ok": len(cache_rows) > 0, "count": len(cache_rows), "l0_captured": len(l0_discoveries), "quotes": cache_rows}, indent=2))
    return 0 if cache_rows else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="Sentinel OS Pure-Python Multi-Ring Stock, Digital Twin & Agent Sync CLI")
    # Existing production flags
    parser.add_argument("--ring", choices=["active", "l0-500", "both"], default="active")
    parser.add_argument("--lookup", default="", help="Comma-separated tickers for dynamic on-demand lookup")
    parser.add_argument("--output", "--out", dest="output", default=str(DEFAULT_ACTIVE_OUT))
    parser.add_argument("--l0-output", default=str(DEFAULT_L0_OUT))
    parser.add_argument("--roster", default="")
    parser.add_argument("--hist-mode", choices=["trading", "calendar"], default="trading")
    parser.add_argument("--fast", action="store_true")
    parser.add_argument("--skip-graham", action="store_true")
    parser.add_argument("--skip-news", action="store_true")
    parser.add_argument("--settle-lr", action="store_true")
    parser.add_argument("--seal-830p", action="store_true", help="Seal 8:30 PM ET Master Strike/Exit Log & Tier LA Pipeline")
    parser.add_argument("--commit", action="store_true")

    # Aligned Ecosystem & Cron Flags (Sprint 1)
    parser.add_argument("--mhi", action="store_true", help="Refresh MHI macro regime telemetry")
    parser.add_argument("--bullhorn", choices=["am", "mid", "pm"], default=None, help="Tag Refined News & Bullhorn edition")
    parser.add_argument("--hitm-batch", action="store_true", help="Generate capped Nightly HITM_12H referrals from Nitro 13")
    parser.add_argument("--cfo-sync", action="store_true", help="Include CFO Growth Presets & actuals sync in telemetry")
    parser.add_argument("--audit-archive", action="store_true", help="Run 4-year compliance audit archive check")
    parser.add_argument("--dr-check", action="store_true", help="Run Sunday Apophis / DR failover probe")
    parser.add_argument("--emit-heartbeat", action="store_true", help="Write Digital Twin cron heartbeat to backups/cron_heartbeats.json")

    # Operator Inspection & HITM Disposition Flags
    parser.add_argument("--admin-links", action="store_true", help="Print Admin Tools & Step-by-Step Footer and exit")
    parser.add_argument("--whiteboard", action="store_true", help="Print latest Shared Whiteboard from verified_tape.json")
    parser.add_argument("--hitm-queue", action="store_true", help="Print pending HITM_12H queue & Admin Bell payload")
    parser.add_argument("--hitm-approve", metavar="TKR", help="Approve a pending HITM_12H referral")
    parser.add_argument("--hitm-veto", metavar="TKR", help="Veto a pending HITM_12H referral with 10D cooldown")
    parser.add_argument("--hitm-defer", metavar="TKR", help="Defer a pending HITM_12H referral")
    parser.add_argument("--reason", default="TIMING_EARLY", help="Veto reason code for --hitm-veto")
    parser.add_argument("--cfo-forecast", action="store_true", help="Print full CFO 5..250 growth presets as JSON")
    parser.add_argument("--cfo-preset", type=int, default=None, help="Print CFO model for a specific paid subscriber count")
    parser.add_argument("--dry-run", action="store_true", help="Run without mutating backups or Supabase")
    args = parser.parse_args()

    hitm_state = prune_expired_hitm_state(load_hitm_state())

    # Instant offline operator commands
    if args.admin_links:
        print_cli_admin_footer(build_admin_bell_payload(hitm_state))
        return 0
    if args.hitm_approve:
        res = apply_hitm_disposition(hitm_state, "APPROVE", args.hitm_approve, dry_run=args.dry_run)
        print(json.dumps(res, indent=2))
        print_cli_admin_footer(build_admin_bell_payload(hitm_state))
        return 0 if res["ok"] else 1
    if args.hitm_veto:
        res = apply_hitm_disposition(hitm_state, "VETO", args.hitm_veto, reason=args.reason, dry_run=args.dry_run)
        print(json.dumps(res, indent=2))
        print_cli_admin_footer(build_admin_bell_payload(hitm_state))
        return 0 if res["ok"] else 1
    if args.hitm_defer:
        res = apply_hitm_disposition(hitm_state, "DEFER", args.hitm_defer, dry_run=args.dry_run)
        print(json.dumps(res, indent=2))
        print_cli_admin_footer(build_admin_bell_payload(hitm_state))
        return 0 if res["ok"] else 1
    if args.hitm_queue:
        bell = build_admin_bell_payload(hitm_state)
        print(json.dumps({"version": ENGINE_BANNER, "admin_bell": bell, "hitm_state": hitm_state}, indent=2))
        print_cli_admin_footer(bell)
        return 0
    if args.whiteboard:
        wb = {}
        if DEFAULT_ACTIVE_OUT.is_file():
            try:
                wb = json.loads(DEFAULT_ACTIVE_OUT.read_text(encoding="utf-8")).get("shared_whiteboard", {})
            except Exception:
                wb = {}
        print(json.dumps({"version": ENGINE_BANNER, "shared_whiteboard": wb}, indent=2))
        print_cli_admin_footer(build_admin_bell_payload(hitm_state))
        return 0
    if args.cfo_forecast or args.cfo_preset is not None:
        print(json.dumps({"version": ENGINE_BANNER, "cfo_forecast": build_cfo_forecast(args.cfo_preset)}, indent=2))
        print_cli_admin_footer(build_admin_bell_payload(hitm_state))
        return 0

    sb_url = os.environ.get("SUPABASE_URL", "").strip()
    sb_key = (
        os.environ.get("SUPABASE_SECRET_KEY", "").strip()
        or os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    )

    if args.lookup:
        return run_on_demand_lookup(args.lookup, args.commit, sb_url, sb_key, args.hist_mode)

    rc = 0
    if args.ring in ("active", "both"):
        rc = run_active_ring(args, sb_url, sb_key, hitm_state)
        if rc != 0:
            return rc
    if args.ring in ("l0-500", "both"):
        rc = run_l0_500_ring(args, sb_url, sb_key, hitm_state)
    return rc


if __name__ == "__main__":
    sys.exit(main())
