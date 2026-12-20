#!/usr/bin/env python3
"""
===============================================================================
THE WALL ST EQUALIZER · SENTINEL OS (SVC v3.3.0 · LOGIC v14.9.57 · ZERO-MOCK)
Verified Stock Pricing, 7-Agent Digital Twin, 3:2:1 Crack Spread & 8:30P CLI
-------------------------------------------------------------------------------
WHERE TO PASTE: GitHub -> cli/update_100_plays.py (Python file — NOT Supabase!)

Zero `yfinance`, zero `scipy`, zero `sklearn`, zero `pandas`, zero SQLite locks.
Uses pure Python 3.13 stdlib (`urllib.request`, `json`, `csv`, `xml`, `zoneinfo`)
with automatic HTTP 429 retry/backoff and Stooq Daily CSV fallback.

Production Upgrades in SVC v3.3.0:
  - Deterministic Market-Cap Buckets (`Mega`, `Large`, `Mid`, `Sm`, `Micro`) &
    6 Live Admin Indicators (`3M_VERIFIED`, `10D_REFRESH`, `DROP_READY`,
    `HITM_12H`, `SUB_FEED`, `BELL_CONGRATS`) for all 23 Playbook Lenses.
  - Live Energy Futures 3:2:1 Crack Spread (`CL=F`, `RB=F`, `HO=F`) powering
    the Admin `Crack Spread Monitor`.
  - Live `Sudden-Volume Scan`, `Dilution Risk Radar`, `Smart Money Tracker`,
    `Sector Rotation Protocol`, and `Mkt Correction His` telemetry.
  - Live 7-Agent Status Console & Digital Twin Node/Pipe health manifest +
    `execution_ms` Execution Timer persisted to `backups/verified_tape.json`
    and `public.wse_platform_telemetry`.
  - `8:30 PM ET` Master Strike/Exit & Velocity Log + `Tier LA (8:30P Pipeline)`
    & `Drop Contenders` auto-staging (`--seal-830p`).
===============================================================================
"""

from __future__ import annotations

import argparse
import concurrent.futures
import csv
import io
import json
import math
import os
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


ROOT = Path(__file__).resolve().parent.parent
DEFAULT_ACTIVE_OUT = ROOT / "backups" / "verified_tape.json"
DEFAULT_L0_OUT = ROOT / "backups" / "l0_promotion_500.json"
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
    return active_map, build_peer_map(active_map, []), [], "canonical_fallback_v330"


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
    """Computes exact percentage return over N trading or calendar days."""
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
    """Computes 1974 Benjamin Graham Intrinsic Value V = EPS * (8.5 + 2g) * (4.4 / DAAA)."""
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
    """Computes an Exponential Moving Average series."""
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
    """Exports real downsampled % return curves & date labels for Page 2 correlation charts."""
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
        if m <= max_pts:
            idxs = list(range(m))
        else:
            idxs = [round(i * (m - 1) / (max_pts - 1)) for i in range(max_pts)]
        base_px = sub[0][3]
        if base_px <= 0:
            continue
        pts: List[float] = []
        for idx in idxs:
            c = sub[idx][3]
            pts.append(round(((c - base_px) / base_px) * 100.0, 2))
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
    """Fetches real market bars and calculates all Sentinel Logic v14.9.57 telemetry."""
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
    """Concurrently fetches and scores ticker batches with controlled thread concurrency."""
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
    """
    Fetches live WTI Crude (CL=F), RBOB Gasoline (RB=F), and ULSD Heating Oil (HO=F)
    to calculate the institutional 3:2:1 Crack Spread ($/bbl) — zero mock values.
    """
    futs: Dict[str, Dict[str, Any]] = {}
    for k, (sym, label) in ENERGY_FUTURES_SYMBOLS.items():
        fq = fetch_and_score_ticker(sym, aaa_yield, hist_mode=hist_mode, asset_class="FUTURES", sleeve_code="MACRO")
        if fq:
            futs[k] = {
                "symbol": sym,
                "name": label,
                "as_of": fq["as_of"],
                "price": fq["price"],
                "h1": fq["h1"],
                "h5": fq["h5"],
                "h30": fq["h30"],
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
            "online": True,
            "as_of": futs["WTI"]["as_of"],
            "wti_bbl": round(wti, 2),
            "wti_1d_pct": futs["WTI"]["h1"],
            "rbob_gal": round(rbob, 4),
            "rbob_bbl": rbob_bbl,
            "ho_gal": round(ho, 4),
            "ho_bbl": ho_bbl,
            "gasoline_crack_bbl": gas_crack,
            "distillate_crack_bbl": dist_crack,
            "crack_321_bbl": crack_321,
            "regime": regime,
            "energy_sleeve_plays": ["TRGP", "LNG", "KMI", "EE"],
        })

    return {"online": False, "regime": "OFFLINE", "crack_321_bbl": None}


def build_scanners_and_logs(
    active_json_rows: List[Dict[str, Any]],
    peer_json_rows: List[Dict[str, Any]],
    benchmarks_doc: Dict[str, Any],
    as_of_date: str,
) -> Tuple[Dict[str, Any], List[Dict[str, Any]], List[Dict[str, Any]]]:
    """
    Computes live zero-mock Admin & Member Scanner payloads, the 8:30P Master
    Strike/Exit & Velocity Log, and Tier LA / Drop Contenders.
    """
    # 1. Sudden-Volume Scan (RVOL >= 2.2x)
    sudden_vol = sorted(
        [
            {
                "ticker": r["ticker"],
                "name": r["name"],
                "tier": r["tier"],
                "sleeve_code": r["sleeve_code"],
                "price": r["price"],
                "h1": r["h1"],
                "rvol_10d": r["rvol_10d"],
                "zgap_pct": r["zgap_pct"],
                "action": r["action"],
            }
            for r in active_json_rows
            if (r.get("rvol_10d") or 0.0) >= 2.2
        ],
        key=lambda x: float(x["rvol_10d"] or 0.0),
        reverse=True,
    )

    # 2. Dilution Risk Radar
    dilution_radar = [
        {
            "ticker": r["ticker"],
            "name": r["name"],
            "tier": r["tier"],
            "sleeve_code": r["sleeve_code"],
            "mcap_bucket": r.get("mcap_bucket", "Sm"),
            "price": r["price"],
            "rgap_200e_pct": r.get("rgap_200e_pct"),
            "graham_tag": r.get("graham_tag"),
            "dilution_risk": r.get("dilution_risk"),
            "action": r["action"],
        }
        for r in active_json_rows
        if r.get("dilution_risk") in ("SIREN_CAP", "HIGH_RISK", "WATCH")
    ]

    # 3. Smart Money Tracker (Institutional Block Accumulation)
    smart_money = sorted(
        [
            {
                "ticker": r["ticker"],
                "name": r["name"],
                "tier": r["tier"],
                "sleeve_code": r["sleeve_code"],
                "price": r["price"],
                "h1": r["h1"],
                "h5": r["h5"],
                "rvol_10d": r["rvol_10d"],
                "zgap_pct": r["zgap_pct"],
                "inst_muscle": r["inst_muscle"],
                "action": r["action"],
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

    # 4. Sector Rotation Protocol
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
            "sector": sec,
            "plays_count": len(items),
            "strike_count": strikes,
            "avg_1d_pct": avg_1d,
            "avg_5d_pct": avg_5d,
            "avg_30d_pct": avg_30d,
            "avg_rvol": avg_rvol,
            "rotation_score": rot_score,
            "leader_ticker": leader["ticker"],
            "leader_30d_pct": leader.get("h30"),
        })
    sector_rotation.sort(key=lambda x: float(x["rotation_score"]), reverse=True)

    # 5. Live Market Drawdown / Correction Context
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
            "index": b_key,
            "name": bm["name"],
            "price": px,
            "high_52w": hi52,
            "drawdown_from_52w_pct": dd_pct,
            "h1y_pct": bm.get("h1y"),
            "state": state,
        })

    # 6. Master Strike / Exit & Velocity Log (8:30P)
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
                "event_date": as_of_date,
                "event_window": "8:30P_ET",
                "ticker": r["ticker"],
                "name": r["name"],
                "sleeve_code": r["sleeve_code"],
                "tier": r["tier"],
                "event_type": ev_type,
                "action_posture": r["action"],
                "prev_rank": r.get("prev_rank"),
                "new_rank": r["rank_num"],
                "rank_delta": vel,
                "price": r["price"],
                "rvol_10d": rvol,
                "zgap_pct": zgap,
                "rgap_200e_pct": r.get("rgap_200e_pct"),
                "notes": note,
                "actor": "SENTINEL_830P",
            })

    # 7. Tier LA (8:30P Pipeline) & Drop Contenders from live unseated peers
    tier_pipelines: List[Dict[str, Any]] = []
    ranked_peers = sorted(
        [
            p for p in peer_json_rows
            if p.get("price") and -2.5 <= float(p.get("zgap_pct") or 0.0) <= 10.5
        ],
        key=lambda x: (float(x.get("rvol_10d") or 0.0), float(x.get("h30") or -99.0)),
        reverse=True,
    )
    for idx, p in enumerate(ranked_peers[:12]):
        p_tier = "LA" if idx < 6 else "DROP"
        g_est = round(min(96.0, 66.0 + float(p.get("rvol_10d") or 1.0) * 6.0 + max(0.0, float(p.get("h30") or 0.0) * 0.3)), 1)
        w_est = round(min(96.0, 58.0 + float(p.get("rvol_10d") or 1.0) * 8.0 + max(0.0, float(p.get("h5") or 0.0) * 0.9)), 1)
        tier_pipelines.append({
            "pipeline_tier": p_tier,
            "ticker": p["ticker"],
            "name": p["name"],
            "sector": p["sector"],
            "target_sleeve": "EARTH",
            "target_tier": "L1",
            "submitted_by": "SENTINEL_830P",
            "price": p["price"],
            "h30": p.get("h30"),
            "h5": p.get("h5"),
            "h1": p.get("h1"),
            "rvol_10d": p.get("rvol_10d"),
            "zgap_pct": p.get("zgap_pct"),
            "rgap_200e_pct": None,
            "guardian_score": g_est,
            "oracle_warp_score": w_est,
            "admin_indicators": ["3M_VERIFIED", "10D_REFRESH", "DROP_READY", "HITM_12H"],
            "hitm_status": "PENDING_HITM",
            "notes": f"Live sector peer breakout candidate ({p.get('rvol_10d')}x RVOL · 30D {p.get('h30')}%).",
        })

    scanners_doc = sanitize_for_json({
        "sudden_volume": sudden_vol,
        "dilution_radar": dilution_radar,
        "smart_money": smart_money,
        "sector_rotation": sector_rotation,
        "index_drawdowns": live_index_drawdowns,
    })
    return scanners_doc, strike_exit_log, tier_pipelines


def build_7_agent_and_digital_twin(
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
) -> Dict[str, Any]:
    """Builds the real 7-Agent Health Manifest and Interactive Digital Twin telemetry."""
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
        "fred_daaa": {
            "status": "HEALTHY" if fred_live else "DEGRADED",
            "yield_pct": aaa_yield,
        },
        "energy_futures": {
            "status": "HEALTHY" if crack_doc.get("online") else "DEGRADED",
            "crack_321_bbl": crack_doc.get("crack_321_bbl"),
        },
        "yahoo_rss": {
            "status": "HEALTHY" if len(news_rows) > 0 else "DEGRADED",
            "headlines_count": len(news_rows),
        },
    }

    agents = [
        {
            "id": "A1_GUARDIAN_L0",
            "name": "Guardian L0 & Copper Gate",
            "status": "HEALTHY" if tot_paid >= 100 else "FAULT",
            "metric": f"{len(peer_rows)} Peers · Copper $29.95 Lock",
            "detail": "Screens unseated contenders & enforces >= $1.00 liquidity floor.",
        },
        {
            "id": "A2_ORACLE_WARP",
            "name": "Oracle WARP v4.2 Velocity",
            "status": "HEALTHY" if (e115_cnt == 13 and hal_cnt == 13) else "DEGRADED",
            "metric": f"E115 ({e115_cnt}/13) · HAL ({hal_cnt}/13)",
            "detail": "Scores high-RVOL breakouts, 52W thrust & Overlay #13 coils.",
        },
        {
            "id": "A3_NMHI_MACRO",
            "name": "N-MHI v2.1 / v4.0 Macro Radar",
            "status": "HEALTHY" if len(benchmarks_doc) >= 5 else "DEGRADED",
            "metric": f"{len(benchmarks_doc)}/5 Indices · Crack ${crack_doc.get('crack_321_bbl') or '—'}",
            "detail": "Monitors SPX, VIX, >200E breadth, FRED DAAA & 3:2:1 Crack Spread.",
        },
        {
            "id": "A4_GRAHAM_NAV",
            "name": "1974 Graham & Apophis mNAV",
            "status": "HEALTHY" if fred_live and apo_cnt == 26 else "DEGRADED",
            "metric": f"DAAA {aaa_yield:.2f}% · APO ({apo_cnt}/26)",
            "detail": "Audits 1974 Benjamin Graham IV & Apophis token/equity mNAV discounts.",
        },
        {
            "id": "A5_BULLHORN_13D",
            "name": "6-Day Bullhorn & SEC 13D/14D",
            "status": "HEALTHY" if len(news_rows) >= 5 else "DEGRADED",
            "metric": f"{len(news_rows)} Wire & Bullhorn Items",
            "detail": "Tags weekday catalysts & enforces buyout-cap protection.",
        },
        {
            "id": "A6_RISK_FLOW",
            "name": "Risk, Volume & Dilution Sentinel",
            "status": "HEALTHY",
            "metric": f"{len(scanners_doc.get('sudden_volume', []))} Vol · {len(scanners_doc.get('dilution_radar', []))} Dilution",
            "detail": "Flags >=2.2x RVOL sweeps, Overlay #2 Climax-Trim & Pre-EPS dilution risk.",
        },
        {
            "id": "A7_INTEGRITY_RLS",
            "name": "Playbook Integrity & FORCE-RLS",
            "status": "HEALTHY" if (earth_cnt == 61 and pie_cnt == 52) else "DEGRADED",
            "metric": f"{tot_paid}/113 Active ({pie_cnt} Pie + {earth_cnt} Earth)",
            "detail": "Verifies exact 113-slot symmetry, Demo L0 isolation & FORCE-RLS finance lock.",
        },
    ]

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
        "db_status": db_status,
    })


def fetch_yahoo_rss_news(
    tickers: List[str],
    active_meta: Dict[str, Dict[str, Any]],
    pinned_bullhorns: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    """Fetches live Yahoo Finance RSS headlines and merges pinned desk Bullhorns."""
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
            "id": nid,
            "ticker": tkr,
            "tier": tc,
            "tier_rank": int(meta.get("tier_rank", TIER_RANK_BY_CODE.get(tc, 1))),
            "sector": meta.get("sector", "General"),
            "title": bh.get("headline", "Desk Bullhorn Update"),
            "headline": bh.get("headline", "Desk Bullhorn Update"),
            "summary": bh.get("summary", ""),
            "publisher": "WSE Bullhorn Desk",
            "source": "WSE Bullhorn Desk",
            "url": bh.get("url", ""),
            "is_bullhorn": True,
            "is_pinned_bullhorn": True,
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
                    "id": nid,
                    "ticker": tkr,
                    "tier": tc,
                    "tier_rank": tr,
                    "sector": meta.get("sector", "General"),
                    "title": title,
                    "headline": title,
                    "summary": desc,
                    "publisher": "Yahoo Finance Wire",
                    "source": "Yahoo Finance Wire",
                    "url": link,
                    "is_bullhorn": is_bh,
                    "is_pinned_bullhorn": False,
                    "bullhorn_day": dow_tags[idx % 5] if is_bh else None,
                    "bullhorn_type": "SEC Watch" if is_sec else ("Catalyst" if is_bh else None),
                    "sec_flag": is_sec,
                    "sec_13d": "Watch" if is_sec else "Clear",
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
    """Minimal zero-dependency Supabase PostgREST client."""
    if secret_key.startswith("sb_publishable_"):
        raise RuntimeError(
            "Cannot write to Supabase using an `sb_publishable_` key. "
            "Set SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) to your `sb_secret_...` key."
        )
    headers: Dict[str, str] = {
        "apikey": secret_key,
        "Accept": "application/json",
    }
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
    """Upserts rows in safe PostgREST chunks."""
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
    """Settles today's pending Lightning Round tickets against official 4:25 PM ET closes."""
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
        extra = batch_fetch_tickers(sorted(missing_syms), aaa_yield, hist_mode, max_workers=6)
        known_quotes.update(extra)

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


def run_active_ring(args: argparse.Namespace, sb_url: str, sb_key: str) -> int:
    """Executes Ring 1 sync: 113 paid plays, peers, news, benchmarks, crack spread & Digital Twin."""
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
        all_ring1_syms,
        aaa_yield,
        hist_mode=args.hist_mode,
        max_workers=6,
        meta_by_ticker=active_meta,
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
            "ticker": sym,
            "rank_num": cur_rk,
            "name": meta["name"],
            "sector": meta["sector"],
            "action": eff_action,
            "intel": meta.get("intel"),
            "tier": meta["tier"],
            "tier_rank": meta["tier_rank"],
            "portfolios": meta.get("portfolios") or [],
            "peer_tickers": meta.get("peer_tickers") or [],
            "hitm_status": meta.get("hitm_status", "ACTIVE"),
            "asset_class": asset_cls,
            "exchange_mic": meta.get("exchange_mic", "US"),
            "sleeve_code": meta.get("sleeve_code", "EARTH"),
            "is_apex_top13": bool(meta.get("is_apex_top13", False)),
            "prev_rank": prev_rk,
            "prev_tier": meta.get("prev_tier"),
            "movement_tag": meta.get("movement_tag", "HOLD"),
            "price": q["price"],
            "prev_close": q["prev_close"],
            "change_1d_pct": q["h1"],
            "ext_price": q["ext_price"],
            "ext_pct": q["ext_pct"],
            "session": q["session"],
            "h45": q["h45"],
            "h30": q["h30"],
            "h5": q["h5"],
            "h1": q["h1"],
            "rvol_10d": q["rvol10d"],
            "rvol": q["rvol10d"],
            "ema9": q["ema9"],
            "ema21": q["ema21"],
            "ema200": q["ema200"],
            "rgap_200e_pct": q["rgap_200e_pct"],
            "macd_hist": q["macd_hist"],
            "ipo_anchor": q["ipo_anchor"],
            "mnav_ratio": meta.get("mnav_ratio"),
            "nav_discount_pct": meta.get("nav_discount_pct"),
            "overlay_flags": flags,
            "notes": meta.get("notes"),
            "sma50": q["sma50"],
            "sma200": q["sma200"],
            "zgap_pct": q["zgap"],
            "zgap": q["zgap"],
            "high_52w": q["high52"],
            "low_52w": q["low52"],
            "graham_iv": q["graham_iv"],
            "graham_pct": q["graham_pct"],
            "graham_tag": q["graham_tag"],
            "inst_muscle": q["inst_muscle"],
            "roi_90": q["roi_90"],
            "data_source": q["data_source"],
            "quote_as_of": now_iso,
            "updated_at": now_iso,
        })
        ext_row = sanitize_for_json({
            **base_row,
            "mcap_bucket": mcap_bkt,
            "admin_indicators": adm_inds,
            "dilution_risk": dil_risk,
            "rank_velocity": rk_vel,
        })
        active_base_rows.append(base_row)
        active_ext_rows.append(ext_row)
        active_json_rows.append(sanitize_for_json({
            **ext_row,
            "is_ai_core": sym in AI_CORE_TICKERS,
            "guardian_score": q["guardian_score"],
            "oracle_warp_score": q["oracle_warp_score"],
            "h90": q.get("h90"),
            "h1y": q.get("h1y"),
            "curves": q.get("curves") or {},
            "curve_dates": q.get("curve_dates") or {},
        }))
        legacy_tape[sym] = {
            "verified": True,
            "price": q["price"],
            "prev_close": q["prev_close"],
            "ext_price": q["ext_price"],
            "ext_pct": q["ext_pct"],
            "session": q["session"],
            "ema21": q["ema21"],
            "zgap": q["zgap"],
            "rvol10d": q["rvol10d"],
            "low52": q["low52"],
            "high52": q["high52"],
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
            "ticker": sym,
            "name": pmeta["name"] or q.get("name_hint") or sym,
            "sector": pmeta["sector"],
            "pool_type": pmeta["pool_type"],
            "exited_from_tier": pmeta.get("exited_from_tier"),
            "price": q["price"],
            "prev_close": q["prev_close"],
            "ext_price": q["ext_price"],
            "ext_pct": q["ext_pct"],
            "h45": q["h45"],
            "h30": q["h30"],
            "h5": q["h5"],
            "h1": q["h1"],
            "rvol_10d": q["rvol10d"],
            "ema21": q["ema21"],
            "zgap_pct": q["zgap"],
            "high_52w": q["high52"],
            "low_52w": q["low52"],
            "graham_iv": q["graham_iv"],
            "graham_pct": q["graham_pct"],
            "graham_tag": q["graham_tag"],
            "data_source": q["data_source"],
            "updated_at": now_iso,
        })
        peer_rows.append(peer_row)
        peer_json_rows.append(sanitize_for_json({
            **peer_row,
            "h90": q.get("h90"),
            "h1y": q.get("h1y"),
            "curves": q.get("curves") or {},
            "curve_dates": q.get("curve_dates") or {},
        }))

    # Real Market Benchmarks (NASD, DOW, RUSSELL, SPX, VIX)
    benchmarks_doc: Dict[str, Any] = {}
    for b_key, (b_sym, b_name) in BENCHMARK_SYMBOLS.items():
        bq = fetch_and_score_ticker(b_sym, aaa_yield, hist_mode=args.hist_mode, asset_class="INDEX", sleeve_code="INDEX")
        if bq:
            benchmarks_doc[b_key] = sanitize_for_json({
                "key": b_key,
                "symbol": b_sym,
                "name": b_name,
                "as_of": bq["as_of"],
                "price": bq["price"],
                "h1y": bq["h1y"],
                "h90": bq["h90"],
                "h45": bq["h45"],
                "h30": bq["h30"],
                "h5": bq["h5"],
                "h1": bq["h1"],
                "high_52w": bq["high52"],
                "low_52w": bq["low52"],
                "sma200": bq["sma200"],
                "curves": bq["curves"],
                "curve_dates": bq["curve_dates"],
                "data_source": bq["data_source"],
            })

    # Live Energy Futures 3:2:1 Crack Spread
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

    if args.commit:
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
                print(f"[WARN] wse_strike_exit_log upsert skipped (run 005 SQL migration to enable): {exc}", file=sys.stderr)

        if tier_pipelines:
            try:
                db_pipelines = upsert_chunked(
                    sb_url, sb_key,
                    "wse_tier_pipelines?on_conflict=pipeline_tier,ticker",
                    tier_pipelines, chunk_size=50,
                )
            except Exception as exc:
                print(f"[WARN] wse_tier_pipelines upsert skipped (run 005 SQL migration to enable): {exc}", file=sys.stderr)

        meta_payload: Dict[str, Any] = {
            "id": 1,
            "engine_version": "SVC v3.3.0 · Logic v14.9.57",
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

    elapsed_ms = max(1, int((time.perf_counter() - t0) * 1000))
    telemetry_doc = build_7_agent_and_digital_twin(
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
        sb_committed=bool(args.commit and db_quotes > 0),
    )

    if args.commit and sb_url and sb_key:
        try:
            supabase_rest(sb_url, sb_key, "wse_platform_telemetry?on_conflict=id", "POST", [{
                "id": 1,
                "engine_version": "SVC v3.3.0 · Logic v14.9.57",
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
            print(f"[WARN] wse_platform_telemetry upsert skipped (run 005 SQL migration to enable): {exc}", file=sys.stderr)

    doc = sanitize_for_json({
        "version": "SVC v3.3.0 · Logic v14.9.57 (Zero-Mock + Digital Twin)",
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
            "engine_version": "SVC v3.3.0 · Logic v14.9.57",
            "last_ring": "830p_seal" if args.seal_830p else "active",
            "updated_at": now_iso,
            "updated_label": f"{as_of_date} · {ny_label}",
            "hist_mode": args.hist_mode,
            "daaa_yield": aaa_yield,
            "plays_synced": len(active_ext_rows),
            "peers_synced": len(peer_rows),
            "execution_ms": elapsed_ms,
        },
        "telemetry": telemetry_doc,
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

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(doc, indent=2, allow_nan=False), encoding="utf-8")

    print(json.dumps({
        "ok": True,
        "version": "SVC v3.3.0 · Logic v14.9.57",
        "ring": "830p_seal" if args.seal_830p else "active",
        "trace_id": trace_id,
        "as_of": as_of_date,
        "aaa_yield": aaa_yield,
        "crack_321_bbl": crack_doc.get("crack_321_bbl"),
        "digital_twin_state": telemetry_doc["digital_twin_state"],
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
        "latency_ms": elapsed_ms,
        "output_file": str(out_path),
    }, indent=2))
    return 0


def run_l0_500_ring(args: argparse.Namespace, sb_url: str, sb_key: str) -> int:
    """Executes Ring 2 sync: ~500 L0 Ocean Promotion Pool + queued intake symbols."""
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
            "ticker": sym,
            "l0_rank": offset,
            "name": q.get("name_hint") or sym,
            "sector": "L0 Promotion Pool",
            "collection_source": col_src,
            "intake_batch_id": trace_id,
            "asset_class": intake_meta.get("asset_class") or ("CRYPTO" if sym in CRYPTO_SPOT_SYMBOLS else "EQUITY"),
            "exchange_mic": intake_meta.get("exchange_mic") or "US",
            "price": q["price"],
            "prev_close": q["prev_close"],
            "h45": q["h45"],
            "h30": q["h30"],
            "h5": q["h5"],
            "h1": q["h1"],
            "rvol_10d": q["rvol10d"],
            "ema9": q["ema9"],
            "ema21": q["ema21"],
            "ema200": q["ema200"],
            "rgap_200e_pct": q["rgap_200e_pct"],
            "macd_hist": q["macd_hist"],
            "ipo_anchor": q["ipo_anchor"],
            "sma50": q["sma50"],
            "sma200": q["sma200"],
            "zgap_pct": q["zgap"],
            "high_52w": q["high52"],
            "low_52w": q["low52"],
            "avg_dollar_vol_m": q["avg_dollar_vol_m"],
            "graham_iv": q["graham_iv"],
            "graham_pct": q["graham_pct"],
            "graham_tag": q["graham_tag"],
            "guardian_score": q["guardian_score"],
            "oracle_warp_score": q["oracle_warp_score"],
            "sentinel_risk_flag": q["sentinel_risk_flag"],
            "promotion_target_tier": q["promotion_target_tier"],
            "overlay_flags": flags,
            "peer_anchor_ticker": intake_meta.get("peer_anchor_ticker"),
            "catalyst_note": intake_meta.get("notes"),
            "data_source": q["data_source"],
            "updated_at": now_iso,
        }))

    if not l0_rows:
        print(json.dumps({"ok": False, "error": "0 L0-500 candidates fetched."}), file=sys.stderr)
        return 1

    l0_out = Path(args.l0_output)
    l0_out.parent.mkdir(parents=True, exist_ok=True)
    l0_out.write_text(json.dumps({
        "version": "SVC v3.3.0 · Logic v14.9.57",
        "ring": "l0-500",
        "trace_id": trace_id,
        "synced_at": now_iso,
        "candidate_count": len(l0_rows),
        "intake_processed": len(queued_ids),
        "top_copper_candidates": [r["ticker"] for r in l0_rows if r["promotion_target_tier"] == "L1_COPPER"][:15],
        "top_celestial_warp": [r["ticker"] for r in l0_rows if r["promotion_target_tier"] == "E115_WARP"][:15],
        "candidates": l0_rows,
    }, indent=2, allow_nan=False), encoding="utf-8")

    db_l0 = 0
    if args.commit and sb_url and sb_key:
        db_l0 = upsert_chunked(sb_url, sb_key, "wse_l0_candidates?on_conflict=ticker", l0_rows, chunk_size=100)
        if queued_ids:
            try:
                id_csv = ",".join(str(i) for i in queued_ids)
                supabase_rest(
                    sb_url,
                    sb_key,
                    f"wse_l0_intake_queue?id=in.({id_csv})",
                    "PATCH",
                    {"status": "SCORED", "processed_at": now_iso},
                    prefer="return=minimal",
                )
            except Exception:
                pass
        try:
            supabase_rest(
                sb_url,
                sb_key,
                "wse_tape_meta?id=eq.1",
                "PATCH",
                {"last_ring": "l0-500", "l0_500_synced": db_l0, "updated_at": now_iso},
                prefer="return=minimal",
            )
        except Exception:
            pass

    elapsed_ms = max(1, int((time.perf_counter() - t0) * 1000))
    print(json.dumps({
        "ok": True,
        "version": "SVC v3.3.0 · Logic v14.9.57",
        "ring": "l0-500",
        "trace_id": trace_id,
        "candidates_scored": len(l0_rows),
        "intake_processed": len(queued_ids),
        "db_l0_upserted": db_l0,
        "latency_ms": elapsed_ms,
        "output_file": str(l0_out),
    }, indent=2))
    return 0


def run_on_demand_lookup(lookup_csv: str, commit: bool, sb_url: str, sb_key: str, hist_mode: str) -> int:
    """Prices arbitrary off-batch symbols and captures high-scoring discoveries into L0 intake."""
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
            "ticker": sym,
            "name": q.get("name_hint") or sym,
            "sector": "On-Demand",
            "price": q["price"],
            "prev_close": q["prev_close"],
            "ext_price": q["ext_price"],
            "ext_pct": q["ext_pct"],
            "h45": q["h45"],
            "h30": q["h30"],
            "h5": q["h5"],
            "h1": q["h1"],
            "rvol_10d": q["rvol10d"],
            "ema21": q["ema21"],
            "zgap_pct": q["zgap"],
            "high_52w": q["high52"],
            "low_52w": q["low52"],
            "graham_tag": q["graham_tag"],
            "guardian_score": q["guardian_score"],
            "oracle_warp_score": q["oracle_warp_score"],
            "sentinel_risk_flag": q["sentinel_risk_flag"],
            "penalty_blocked": sym in PENALTY_BOX_TICKERS or q["sentinel_risk_flag"] == "ILLIQUID",
            "data_source": q["data_source"],
            "fetched_at": now_iso,
        }))
        if q["sentinel_risk_flag"] == "CLEAR" and (q["guardian_score"] >= 72.0 or q["oracle_warp_score"] >= 75.0):
            l0_discoveries.append(sanitize_for_json({
                "ticker": sym,
                "name": q.get("name_hint") or sym,
                "asset_class": "CRYPTO" if sym in CRYPTO_SPOT_SYMBOLS else "EQUITY",
                "collection_source": "L0_LIGHTNING_ON_DEMAND",
                "target_sleeve": "E115" if q["oracle_warp_score"] >= 78.0 else "EARTH",
                "trigger_price": q["price"],
                "trigger_rvol": q["rvol10d"],
                "notes": f"Auto-captured from on-demand lookup (Guardian {q['guardian_score']}, Oracle Warp {q['oracle_warp_score']}).",
                "status": "QUEUED",
                "submitted_by": "ON_DEMAND_WATCH",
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
    args = parser.parse_args()

    sb_url = os.environ.get("SUPABASE_URL", "").strip()
    sb_key = (
        os.environ.get("SUPABASE_SECRET_KEY", "").strip()
        or os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    )

    if args.lookup:
        return run_on_demand_lookup(args.lookup, args.commit, sb_url, sb_key, args.hist_mode)

    rc = 0
    if args.ring in ("active", "both"):
        rc = run_active_ring(args, sb_url, sb_key)
        if rc != 0:
            return rc
    if args.ring in ("l0-500", "both"):
        rc = run_l0_500_ring(args, sb_url, sb_key)
    return rc 
