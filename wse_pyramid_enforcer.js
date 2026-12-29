/* Wall St Equalizer — Canonical 113-Seat Pyramid, Tier Entitlement & EZ ON/OFF Parity Engine */
(function () {
  // Capture native EZ-ON templates synchronously before any async hydrator mutates TICKERS
  var nativeEzOnSeeds = (typeof TICKERS !== 'undefined' && Array.isArray(TICKERS) && TICKERS.length) ? TICKERS.slice() : null;
  var nativeEzOffSeeds = null;

  // 1. Compact Canonical 113-Seat Pyramid (61 Mineral #1-#61 + 52 Celestial)
  // Columns: tier|rank|tkr|name|action|price|rvol|zgap|rgap|roiMid|sector|moveDir|movedAt|originTier|originRank|originPrice|siren
  var RAW_113 = [
    'L5|1|AVGO|Broadcom Inc.|STRIKE|391.05|3.8|6.1|11.0|17.5|Semiconductors & AI Networking|||L5|1|391.05|0',
    'L5|2|COHR|Coherent Corp.|STRIKE|293.34|1.2|6.6|12.0|17.5|Optical Networking & Photonics|||L5|2|293.34|0',
    'L5|3|APP|AppLovin Corp.|STRIKE|491.71|2.4|1.7|24.0|16.5|AI AdTech & Software|UP|2026-12-26|L4|18|388.40|0',
    'L5|4|JBL|Jabil Inc.|STRIKE|312.96|1.8|5.4|10.0|17.0|AI Infrastructure & Mfg|||L5|4|312.96|0',
    'L5|5|AMZN|Amazon.com, Inc.|STRIKE|264.38|2.1|4.0|6.1|15.5|Cloud Hyperscaler & E-Commerce|||L5|5|264.38|0',
    'L5|6|TLN|Talen Energy Corp.|STRIKE|409.15|2.8|0.5|17.0|14.5|Utilities & Nuclear Power|UP|2026-12-26|L4|14|356.20|0',
    'L5|7|ANET|Arista Networks|STRIKE|226.20|2.3|1.5|29.0|14.0|AI Cloud Networking|||L5|7|226.20|0',
    'L4|8|NET|Cloudflare, Inc.|STRIKE|374.83|1.2|3.8|34.0|14.0|Cloud Security & Edge AI|||L4|8|374.83|0',
    'L4|9|SPCX|SpaceX Proxy|STRIKE|154.00|3.7|1.7|10.0|15.0|Aerospace & Space Infrastructure|||L4|9|154.00|0',
    'L4|10|VST|Vistra Corp.|STRIKE|148.90|2.6|1.6|14.0|15.0|Utilities & Nuclear Power|UP|2026-12-26|L2|40|128.50|0',
    'L4|11|GNRC|Generac Holdings|STRIKE|232.65|1.5|2.5|12.0|13.5|Industrials & Baseload Power|UP|2026-12-24|L3|28|198.10|0',
    'L4|12|AXGN|Axogen, Inc.|STRIKE|65.90|1.6|1.4|49.0|13.5|Healthcare & MedTech|UP|2026-12-24|L1|52|46.80|0',
    'L4|13|PANW|Palo Alto Networks|STRIKE|487.45|2.0|3.3|50.0|13.0|Cybersecurity Software|||L4|13|487.45|0',
    'L4|14|CRWD|CrowdStrike Holdings|STRIKE|255.14|2.5|9.4|27.0|12.5|Cybersecurity Software|DOWN|2026-12-26|L4|13|255.14|0',
    'L4|15|META|Meta Platforms|STRIKE|712.46|1.2|6.7|11.0|13.0|Communication Services & AI|||L4|15|712.46|0',
    'L4|16|PLTR|Palantir Technologies|STRIKE|204.26|2.5|4.2|24.0|12.0|Enterprise AI & Defense|||L4|16|204.26|0',
    'L4|17|CVNA|Carvana Co.|STRIKE|79.66|1.5|1.4|15.0|12.5|Consumer Auto Retail|||L4|17|79.66|0',
    'L4|18|RMBS|Rambus Inc.|STRIKE|97.47|1.7|7.7|2.6|12.5|Semiconductors & Memory IP|||L4|18|97.47|0',
    'L4|19|ATI|ATI Inc.|STRIKE|212.02|1.6|2.1|21.0|11.0|Aerospace & Defense Alloys|UP|2026-12-24|L3|31|189.40|0',
    'L4|20|NUE|Nucor Corp.|STRIKE|266.66|2.1|3.3|13.0|11.0|Materials & Steel|||L4|20|266.66|0',
    'L4|21|TDY|Teledyne Technologies|STRIKE|665.99|1.8|2.7|6.7|11.0|Aerospace & Defense Electronics|||L4|21|665.99|0',
    'L4|22|IOT|Samsara Inc.|STRIKE|43.40|1.4|4.4|14.0|11.5|Industrial IoT & AI Software|||L4|22|43.40|0',
    'L4|23|MA|Mastercard Inc.|STRIKE|654.80|2.5|4.2|12.0|10.0|Financials & Payments|||L4|23|654.80|0',
    'L4|24|LSCC|Lattice Semiconductor|STRIKE|185.09|1.9|2.7|59.0|10.5|Semiconductors & Edge FPGA|||L4|24|185.09|0',
    'L4|25|DRI|Darden Restaurants|STRIKE|245.37|2.5|2.1|15.0|9.0|Consumer Dining|||L4|25|245.37|0',
    'L3|26|PLUS|ePlus inc.|STRIKE|103.64|3.0|3.1|14.0|8.0|IT Infrastructure & AI Solutions|DOWN|2026-12-26|L4|25|103.64|0',
    'L3|27|ADPT|Adaptive Biotechnologies|STRIKE|32.48|1.1|3.5|39.0|8.0|Healthcare & Biotech|||L3|27|32.48|0',
    'L3|28|TRGP|Targa Resources|STRIKE|305.66|1.6|3.7|14.0|8.5|Energy & Midstream NGL|||L3|28|305.66|0',
    'L3|29|S|SentinelOne, Inc.|STRIKE|34.01|1.9|2.1|58.0|8.5|Cybersecurity Software|||L3|29|34.01|0',
    'L3|30|XMTR|Xometry, Inc.|STRIKE|119.86|0.9|6.4|34.0|8.0|Industrial AI Marketplace|||L3|30|119.86|0',
    'L3|31|CSCO|Cisco Systems|STRIKE|130.97|2.4|1.0|27.0|7.0|Enterprise & AI Networking|||L3|31|130.97|0',
    'L3|32|EXTR|Extreme Networks|STRIKE|33.48|2.5|2.4|40.0|7.5|Enterprise Networking|||L3|32|33.48|0',
    'L3|33|DCBO|Docebo Inc.|STRIKE|36.66|1.8|0.5|42.0|7.0|Enterprise SaaS|||L3|33|36.66|0',
    'L3|34|AAON|AAON, Inc.|1-5D|89.34|1.7|2.8|0.5|15.5|Data-Center HVAC & Cooling|UP|2026-12-26|L2|44|79.20|0',
    'L3|35|SDGR|Schrodinger, Inc.|1-5D|26.90|2.3|3.2|26.3|15.0|Healthcare & AI Drug Discovery|UP|2026-12-26|L1|54|21.40|0',
    'L3|36|BE|Bloom Energy Corp.|1-5D|210.72|1.6|2.4|1.1|14.0|Fuel-Cell & Onsite AI Power|||L3|36|210.72|0',
    'L3|37|MPWR|Monolithic Power Systems|1-5D|1537.67|1.8|1.0|20.0|13.5|Power Semiconductors|||L3|37|1537.67|0',
    'L3|38|HWM|Howmet Aerospace|1-5D|240.38|2.0|1.5|3.3|12.5|Aerospace & Defense|||L3|38|240.38|0',
    'L2|39|APH|Amphenol Corp.|1-5D|78.62|2.4|3.0|11.0|12.5|AI Interconnects & Electronics|DOWN|2026-12-26|L3|36|78.62|0',
    'L2|40|SITM|SiTime Corp.|1-5D|172.34|1.5|2.8|1.4|12.0|Precision Timing Semiconductors|DOWN|2026-12-26|L3|37|172.34|0',
    'L2|41|ENTG|Entegris, Inc.|1-5D|156.83|1.6|3.1|12.1|12.0|Semiconductor Materials|DOWN|2026-12-26|L3|38|156.83|0',
    'L2|42|CEG|Constellation Energy|1-5D|273.67|2.4|3.4|0.3|12.0|Utilities & Nuclear Baseload|||L2|42|273.67|0',
    'L2|43|SNOW|Snowflake Inc.|1-5D|294.88|1.1|4.4|8.3|11.5|Cloud Data & AI Software|||L2|43|294.88|0',
    'L2|44|LNG|Cheniere Energy|1-5D|306.63|1.5|7.9|12.0|11.0|Energy & LNG Exports|||L2|44|306.63|0',
    'L2|45|TMDX|TransMedics Group|1-5D|94.51|1.3|4.8|4.7|10.5|Healthcare & MedTech|||L2|45|94.51|0',
    'L2|46|VEEV|Veeva Systems|1-5D|270.53|1.8|1.2|8.9|10.5|Life Sciences Cloud SaaS|||L2|46|270.53|0',
    'L2|47|MANH|Manhattan Associates|1-5D|241.75|2.0|9.0|19.0|10.5|Supply Chain Software|||L2|47|241.75|0',
    'L2|48|ADI|Analog Devices|1-5D|367.15|2.8|2.6|1.1|10.0|Analog & Mixed-Signal Semis|||L2|48|367.15|0',
    'L2|49|CDNS|Cadence Design Systems|1-5D|324.33|2.1|2.9|0.2|10.0|EDA & Chip Design Software|||L2|49|324.33|0',
    'L2|50|AMRX|Amneal Pharmaceuticals|1-5D|21.91|2.6|9.5|23.0|9.0|Healthcare & Pharmaceuticals|||L2|50|21.91|0',
    'L2|51|GCT|GigaCloud Technology|1-5D|67.13|2.2|9.2|32.0|9.0|B2B E-Commerce & Logistics|UP|2026-12-24|L1|55|58.90|0',
    'L1|52|TOST|Toast, Inc.|1-5D|33.02|1.4|4.1|6.2|9.0|FinTech & Restaurant SaaS|DOWN|2026-12-26|L2|49|33.02|0',
    'L1|53|SPOT|Spotify Technology|HOLD|611.14|1.3|3.8|10.7|8.5|Streaming & Audio Platform|DOWN|2026-12-26|L2|50|611.14|0',
    'L1|54|CME|CME Group Inc.|1-5D|312.28|1.2|3.4|5.4|7.0|Financials & Derivatives|DOWN|2026-12-26|L2|51|312.28|0',
    'L1|55|KMI|Kinder Morgan, Inc.|1-5D|32.53|2.1|3.9|3.1|6.5|Natural Gas Pipelines|||L1|55|32.53|0',
    'L1|56|EE|Excelerate Energy|1-5D|42.22|1.0|2.3|19.0|6.0|LNG Infrastructure|||L1|56|42.22|0',
    'L1|57|MU|Micron Technology|HOLD|806.37|1.9|9.1|6.5|12.5|Memory & HBM Semiconductors|||L1|57|806.37|0',
    'L1|58|NBIX|Neurocrine Biosciences|HOLD|161.34|1.5|9.6|5.9|10.0|Healthcare & Biotech|||L1|58|161.34|0',
    'L1|59|LGND|Ligand Pharmaceuticals|HOLD|289.69|1.7|11.4|7.0|10.0|Biotech Royalties|||L1|59|289.69|0',
    'L1|60|TGTX|TG Therapeutics|HOLD|65.22|1.8|5.2|24.9|13.0|Healthcare & Biotech|||L1|60|65.22|0',
    'L1|61|SENS|Senseonics Holdings|HOLD|11.87|2.1|6.8|40.5|14.0|MedTech CGM Systems|||L1|61|11.87|1',
    'E115|1|IONQ|IonQ Quantum|STRIKE|29.57|0.91|-4.2|-4.1|15.0|Trapped-Ion Quantum Computing|||E115|1|29.57|0',
    'E115|2|ALAB|Astera Labs|1-5D|208.85|0.54|-0.6|-4.7|15.0|AI Connectivity Silicon|||E115|2|208.85|0',
    'E115|3|RKLB|Rocket Lab USA|HOLD|54.20|0.62|-3.9|-10.6|15.0|Orbital Launch & Space Systems|||E115|3|54.20|0',
    'E115|4|CLS|Celestica Inc.|STRIKE|228.17|0.61|1.7|-15.9|14.0|AI Hardware EMS|||E115|4|228.17|0',
    'E115|5|CGNX|Cognex Corp.|1-5D|49.18|0.58|0.6|-10.0|10.5|Machine Vision & Automation|||E115|5|49.18|0',
    'E115|6|TER|Teradyne, Inc.|HOLD|228.06|0.81|-2.4|-19.1|11.5|Semiconductor Test & Robotics|||E115|6|228.06|0',
    'E115|7|SOFI|SoFi Technologies|STRIKE|13.15|1.02|-0.4|-21.8|12.0|Digital Banking & FinTech|||E115|7|13.15|0',
    'E115|8|NVTS|Navitas Semiconductor|1-5D|7.01|0.78|-5.5|-26.3|13.0|GaN & SiC Power Semis|||E115|8|7.01|0',
    'E115|9|POET|POET Technologies|HOLD|3.75|0.98|-7.9|-36.5|13.0|Optical Interposer Photonics|||E115|9|3.75|0',
    'E115|10|CRDO|Credo Technology|STRIKE|93.34|0.70|-7.8|-37.4|13.0|High-Speed AI Interconnects|||E115|10|93.34|0',
    'E115|11|LEU|Centrus Energy|1-5D|78.93|0.72|-2.1|-46.7|14.0|HALEU Nuclear Fuel Supply|||E115|11|78.93|0',
    'E115|12|OKLO|Oklo Inc.|HOLD|20.44|0.86|-0.9|-48.5|14.5|Advanced SMR Nuclear Power|||E115|12|20.44|0',
    'E115|13|ASTS|AST SpaceMobile|STRIKE|26.50|0.81|-5.0|-49.6|13.0|Direct-to-Cell Space Broadband|||E115|13|26.50|0',
    'HALLEY|1|QNT|Quant Interoperability|STRIKE|59.36|1.6|2.4|12.0|18.0|Enterprise Interoperability|||HALLEY|1|59.36|0',
    'HALLEY|2|MTSI|MACOM Technology|STRIKE|239.69|1.5|3.1|8.4|13.5|RF & Optical Semiconductors|||HALLEY|2|239.69|0',
    'HALLEY|3|SEZL|Sezzle Inc.|STRIKE|160.45|1.8|4.2|15.0|12.0|Next-Gen Payments & BNPL|||HALLEY|3|160.45|0',
    'HALLEY|4|NLST|Netlist, Inc.|STRIKE|5.43|2.2|5.1|33.1|18.0|High-Bandwidth Memory IP|||HALLEY|4|5.43|0',
    'HALLEY|5|FROG|JFrog Ltd.|STRIKE|120.49|1.4|2.8|9.2|8.5|DevSecOps Binary Platform|||HALLEY|5|120.49|0',
    'HALLEY|6|BB|BlackBerry Ltd.|1-5D|12.72|1.7|3.6|14.0|12.0|Embedded QNX & Cyber|||HALLEY|6|12.72|0',
    'HALLEY|7|INFQ|Infleqtion Quantum|HOLD|10.44|1.5|-3.2|-7.4|18.0|Neutral-Atom Quantum Systems|||HALLEY|7|10.44|0',
    'HALLEY|8|HUT|Hut 8 Corp.|HOLD|63.91|1.9|-4.5|-12.7|19.0|HPC & Energy Infrastructure|||HALLEY|8|63.91|0',
    'HALLEY|9|KRMN|Karman Space & Defense|HOLD|38.44|1.3|-5.1|-20.1|15.0|Orbital & Missile Systems|||HALLEY|9|38.44|0',
    'HALLEY|10|BKSY|BlackSky Technology|HOLD|18.51|1.4|-4.8|-18.6|14.0|Geospatial Space Intelligence|||HALLEY|10|18.51|0',
    'HALLEY|11|QBTS|D-Wave Quantum|HOLD|10.42|1.8|-6.0|-14.0|15.5|Quantum Annealing Compute|||HALLEY|11|10.42|0',
    'HALLEY|12|RGTI|Rigetti Computing|HOLD|13.21|1.7|-5.8|-15.2|15.5|Superconducting Quantum QPU|||HALLEY|12|13.21|0',
    'HALLEY|13|LUNR|Intuitive Machines|HOLD|10.82|1.6|-6.2|-16.5|15.0|Lunar Payload & Space Infra|||HALLEY|13|10.82|0',
    'APO_COINS|1|BTC|Bitcoin Spot|HOLD|45719.00|1.4|3.2|4.5|13.0|Spot Crypto · Sovereign Store|||APO_COINS|1|45719.00|0',
    'APO_COINS|2|ETH|Ethereum Spot|HOLD|1420.00|1.3|4.1|2.1|13.5|Spot Crypto · Smart Contract L1|||APO_COINS|2|1420.00|0',
    'APO_COINS|3|SOL|Solana Spot|1-5D|56.40|1.7|3.8|6.4|16.0|Spot Crypto · High-Throughput L1|||APO_COINS|3|56.40|0',
    'APO_COINS|4|LINK|Chainlink Spot|1-5D|7.38|1.5|3.5|5.1|14.5|Spot Crypto · CCIP Oracle Network|||APO_COINS|4|7.38|0',
    'APO_COINS|5|SUI|Sui Network Spot|1-5D|0.59|1.8|4.4|7.8|16.0|Spot Crypto · Move Object L1|||APO_COINS|5|0.59|0',
    'APO_COINS|6|HYPE|Hyperliquid Spot|STRIKE|66.41|2.4|2.2|18.4|26.0|Spot Crypto · On-Chain Perp DEX|UP|2026-12-26|APO_COINS|6|66.41|0',
    'APO_COINS|7|ZEC|Zcash Spot|1-5D|658.43|1.9|3.9|11.2|20.5|Spot Crypto · Zero-Knowledge L1|||APO_COINS|7|658.43|0',
    'APO_COINS|8|TRX|TRON Spot|STRIKE|0.28|1.6|1.9|12.5|13.0|Spot Crypto · Stablecoin Rails|||APO_COINS|8|0.28|0',
    'APO_COINS|9|AAVE|Aave Protocol Spot|1-5D|98.40|1.5|3.7|8.2|19.5|Spot Crypto · DeFi Liquidity|||APO_COINS|9|98.40|0',
    'APO_COINS|10|XRP|XRP Ledger Spot|1-5D|0.768|1.7|4.0|6.9|18.0|Spot Crypto · Cross-Border Settlement|||APO_COINS|10|0.768|0',
    'APO_COINS|11|LTC|Litecoin Spot|1-5D|40.87|1.3|3.3|4.2|15.0|Spot Crypto · PoW Payment Rail|||APO_COINS|11|40.87|0',
    'APO_COINS|12|BNB|BNB Chain Spot|1-5D|435.88|1.2|2.8|5.6|13.0|Spot Crypto · Exchange Ecosystem|||APO_COINS|12|435.88|0',
    'APO_COINS|13|PAXG|PAX Gold Ballast|HOLD|3628.00|1.1|1.2|9.4|8.0|On-Chain Gold Ballast (#13 Anchor)|||APO_COINS|13|3628.00|0',
    'APO_TKRS|1|VCX|VCX Crypto Trust|STRIKE|18.78|1.8|2.1|11.4|21.0|Crypto Closed-End Trust (0.78x NAV)|||APO_TKRS|1|18.78|0',
    'APO_TKRS|2|PURR|Hyperliquid Strategies|HOLD|8.16|1.5|4.2|-3.5|24.0|Digital-Asset Treasury (0.92x NAV)|||APO_TKRS|2|8.16|0',
    'APO_TKRS|3|BMNR|BitMine Immersion|HOLD|12.67|1.9|4.8|-5.1|23.0|ETH Treasury & Immersion (0.76x mNAV)|||APO_TKRS|3|12.67|0',
    'APO_TKRS|4|FWDI|Forward Digital Treasury|HOLD|2.65|1.4|5.4|-6.2|21.0|Digital-Asset Treasury (0.69x NAV)|||APO_TKRS|4|2.65|0',
    'APO_TKRS|5|SBET|SharpLink Treasury|HOLD|4.42|1.6|5.0|-5.8|21.0|ETH Digital Treasury (0.68x NAV)|||APO_TKRS|5|4.42|0',
    'APO_TKRS|6|ETCG|Grayscale ETH Classic|HOLD|2.00|1.3|6.1|-8.4|19.0|Discounted Crypto Trust (-45% NAV)|||APO_TKRS|6|2.00|0',
    'APO_TKRS|7|GLXY|Galaxy Digital Holdings|HOLD|10.88|1.7|3.6|-2.4|20.5|Crypto Merchant Bank & Index Infra|||APO_TKRS|7|10.88|0',
    'APO_TKRS|8|ABTC|American Bitcoin Treasury|HOLD|4.42|1.4|4.7|-4.9|18.0|BTC Treasury Proxy (0.83x NAV)|||APO_TKRS|8|4.42|0',
    'APO_TKRS|9|LTCN|Grayscale Litecoin Trust|HOLD|2.83|1.2|5.2|-6.0|17.0|Crypto Trust & ETF Conversion Watch|||APO_TKRS|9|2.83|0',
    'APO_TKRS|10|MSTR|Strategy (MicroStrategy)|HOLD|59.15|2.1|4.4|-3.8|19.5|Institutional BTC Treasury Anchor|||APO_TKRS|10|59.15|0',
    'APO_TKRS|11|IREN|IREN Limited|HOLD|14.18|2.0|3.9|-4.1|21.0|BTC Mining & AI Power Infrastructure|||APO_TKRS|11|14.18|0',
    'APO_TKRS|12|RIOT|Riot Platforms, Inc.|HOLD|17.55|1.8|4.5|-5.0|19.0|BTC Mining & Power Grid Capacity|UP|2026-12-26|APO_TKRS|12|17.55|0',
    'APO_TKRS|13|ORBS|Orbs Treasury Proxy|HOLD|0.94|1.1|7.8|-14.2|15.0|Digital-Asset Treasury (Siren #13 Cap)|||APO_TKRS|13|0.94|1'
  ];

  var TIER_TABS = [
    { key: 'ALL',       label: 'ALL (113)',      short: 'ALL',         badge: 'ALL PYRAMID',     level: 99 },
    { key: 'L5',        label: '🗻 L5 Apex',     short: 'L5',          badge: '🗻 L5 APEX',      level: 5  },
    { key: 'L4',        label: '💎 L4 Platinum', short: 'L4',          badge: '💎 L4 PLATINUM',  level: 4  },
    { key: 'L3',        label: '🥇 L3 Gold',     short: 'L3',          badge: '🥇 L3 GOLD',      level: 3  },
    { key: 'L2',        label: '🥈 L2 Silver',   short: 'L2',          badge: '🥈 L2 SILVER',    level: 2  },
    { key: 'L1',        label: '🥉 L1 Copper',   short: 'L1',          badge: '🥉 L1 COPPER',    level: 1  },
    { key: 'E115',      label: '🛸 E115',        short: 'E115',        badge: '🛸 E115',         level: 0  },
    { key: 'HALLEY',    label: "🌠 Halley's",    short: 'HALLEY',      badge: "🌠 HALLEY'S",     level: 0  },
    { key: 'APO_COINS', label: '☄️ APO Coins',   short: 'APO COINS',   badge: '☄️ APO COINS',    level: 0  },
    { key: 'APO_TKRS',  label: '☄️ APO Tickers', short: 'APO TICKERS', badge: '☄️ APO TICKERS',  level: 0  }
  ];
  var TIER_META_MAP = Object.fromEntries(TIER_TABS.map(function (t) { return [t.key, t]; }));
  var MINERAL_ORDER = { L1: 1, L2: 2, L3: 3, L4: 4, L5: 5 };

  var ALL_KEYS = ['ALL','L5','L4','L3','L2','L1','E115','HALLEY','APO_COINS','APO_TKRS'];
  var ACCOUNT_MAP = {
    'tonybrelandmobile@gmail.com':       { name: 'Tony Sub',            badge: 'L5 • APEX',           allowed: ALL_KEYS,                 defaultTab: 'L5',        isAdmin: false, status: 'active' },
    'tonybrelandmobile+admin@gmail.com': { name: 'Tony Admin',          badge: 'ADMIN • APEX',        allowed: ALL_KEYS,                 defaultTab: 'L5',        isAdmin: true,  status: 'active' },
    'admin@wallstequalizer.com':         { name: 'Admin',               badge: 'ADMIN • APEX',        allowed: ALL_KEYS,                 defaultTab: 'L5',        isAdmin: true,  status: 'active' },
    'finance@wallstequalizer.com':       { name: 'Finance',             badge: 'CFO • FINANCE',       allowed: ALL_KEYS,                 defaultTab: 'L5',        isAdmin: true,  status: 'active' },
    'platinum@wallstequalizer.com':      { name: 'Test Sub (Platinum)', badge: 'L4 • PLATINUM',       allowed: ['L4','L3','L2','L1'],    defaultTab: 'L4',        isAdmin: false, status: 'active' },
    'gold@wallstequalizer.com':          { name: 'Test Sub (Gold)',     badge: 'L3 • GOLD',           allowed: ['L3','L2','L1'],         defaultTab: 'L3',        isAdmin: false, status: 'active' },
    'silver@wallstequalizer.com':        { name: 'Test Sub (Silver)',   badge: 'L2 • SILVER',         allowed: ['L2','L1'],              defaultTab: 'L2',        isAdmin: false, status: 'active' },
    'sub@wallstequalizer.com':           { name: 'Test Sub (Copper)',   badge: 'L1 • COPPER',         allowed: ['L1'],                   defaultTab: 'L1',        isAdmin: false, status: 'active' },
    'copper@wallstequalizer.com':        { name: 'Test Sub (Copper)',   badge: 'L1 • COPPER',         allowed: ['L1'],                   defaultTab: 'L1',        isAdmin: false, status: 'active' },
    'e115@wallstequalizer.com':          { name: 'Test Sub (E115)',     badge: 'E115 • CELESTIAL',    allowed: ['E115'],                 defaultTab: 'E115',      isAdmin: false, status: 'active' },
    'halley@wallstequalizer.com':        { name: 'Test Sub (Halley)',   badge: 'HALLEY • CELESTIAL',  allowed: ['HALLEY'],               defaultTab: 'HALLEY',    isAdmin: false, status: 'active' },
    'apophis@wallstequalizer.com':       { name: 'Test Sub (Apophis)',  badge: 'APOPHIS • CELESTIAL', allowed: ['APO_COINS','APO_TKRS'], defaultTab: 'APO_COINS', isAdmin: false, status: 'active' },
    'broken@wallstequalizer.com':        { name: 'Inactive Sub',        badge: 'BILLING HOLD',        allowed: [],                       defaultTab: 'NONE',      isAdmin: false, status: 'canceled' },
    'canceled@wallstequalizer.com':      { name: 'Canceled Sub',        badge: 'CANCELED',            allowed: [],                       defaultTab: 'NONE',      isAdmin: false, status: 'canceled' }
  };

  var DB_TIER_MAP = {
    apex:       { badge: 'L5 • APEX',           allowed: ALL_KEYS,                                 defaultTab: 'L5' },
    l5:         { badge: 'L5 • APEX',           allowed: ALL_KEYS,                                 defaultTab: 'L5' },
    platinum:   { badge: 'L4 • PLATINUM',       allowed: ['L4','L3','L2','L1'],                    defaultTab: 'L4' },
    l4:         { badge: 'L4 • PLATINUM',       allowed: ['L4','L3','L2','L1'],                    defaultTab: 'L4' },
    gold:       { badge: 'L3 • GOLD',           allowed: ['L3','L2','L1'],                         defaultTab: 'L3' },
    l3:         { badge: 'L3 • GOLD',           allowed: ['L3','L2','L1'],                         defaultTab: 'L3' },
    silver:     { badge: 'L2 • SILVER',         allowed: ['L2','L1'],                              defaultTab: 'L2' },
    l2:         { badge: 'L2 • SILVER',         allowed: ['L2','L1'],                              defaultTab: 'L2' },
    copper:     { badge: 'L1 • COPPER',         allowed: ['L1'],                                   defaultTab: 'L1' },
    l1:         { badge: 'L1 • COPPER',         allowed: ['L1'],                                   defaultTab: 'L1' },
    e115:       { badge: 'E115 • CELESTIAL',    allowed: ['E115'],                                 defaultTab: 'E115' },
    halley:     { badge: 'HALLEY • CELESTIAL',  allowed: ['HALLEY'],                               defaultTab: 'HALLEY' },
    apophis:    { badge: 'APOPHIS • CELESTIAL', allowed: ['APO_COINS','APO_TKRS'],                 defaultTab: 'APO_COINS' },
    pie_bundle: { badge: 'CELESTIAL SUITE',     allowed: ['E115','HALLEY','APO_COINS','APO_TKRS'], defaultTab: 'E115' }
  };

  var IDLE_ARROW_MAX_TRADING_DAYS = 4;
  var WOW_REVOKED_STORAGE_KEY = 'wse_wow_revoked_v1';
  var activeTierTab = 'L1';
  var lastAppliedProfileKey = '__INIT__';
  var capturedAuthEmail = '';
  var capturedDbProfile = null;
  var canonical113 = [];
  var isInSync = false;
  var rafDecoratePending = false;

  if (typeof window.fetch === 'function' && !window.__WSE_AUTH_FETCH_HOOKED__) {
    window.__WSE_AUTH_FETCH_HOOKED__ = true;
    var origFetch = window.fetch;
    window.fetch = function () {
      var args = arguments;
      var url = String((args[0] && args[0].url) || args[0] || '');
      if (url.indexOf('/auth/v1/logout') !== -1) {
        capturedAuthEmail = '';
        capturedDbProfile = null;
        try { localStorage.removeItem('wse_last_email'); } catch (_) {}
        setTimeout(function () { syncAllViews(true); }, 40);
      }
      var p = origFetch.apply(this, args);
      if (url.indexOf('/auth/v1/token') !== -1 || url.indexOf('/auth/v1/user') !== -1 || url.indexOf('/auth/v1/verify') !== -1) {
        p.then(function (r) { return r.clone().json(); }).then(function (d) {
          var em = (d && d.user && d.user.email) || (d && d.email) || (d && d.session && d.session.user && d.session.user.email);
          if (em && typeof em === 'string' && em.indexOf('@') !== -1) {
            capturedAuthEmail = em.trim().toLowerCase();
            try { localStorage.setItem('wse_last_email', capturedAuthEmail); } catch (_) {}
            setTimeout(function () { syncAllViews(true); }, 40);
          }
        }).catch(function () {});
      } else if (url.indexOf('/rest/v1/profiles') !== -1) {
        p.then(function (r) { return r.clone().json(); }).then(function (d) {
          var row = Array.isArray(d) ? d[0] : d;
          if (row && typeof row === 'object') {
            capturedDbProfile = row;
            if (row.email && String(row.email).indexOf('@') !== -1) capturedAuthEmail = String(row.email).trim().toLowerCase();
            setTimeout(function () { syncAllViews(true); }, 40);
          }
        }).catch(function () {});
      }
      return p;
    };
  }

  function loadRevokedSet() {
    try { return new Set(JSON.parse(localStorage.getItem(WOW_REVOKED_STORAGE_KEY) || '[]')); }
    catch (_) { return new Set(); }
  }
  function saveRevokedSet(set) {
    try { localStorage.setItem(WOW_REVOKED_STORAGE_KEY, JSON.stringify(Array.from(set))); }
    catch (_) {}
  }

  function tradingDaysSince(isoDateStr) {
    if (!isoDateStr) return 999;
    var start = new Date(isoDateStr + (isoDateStr.length === 10 ? 'T16:00:00-05:00' : ''));
    if (isNaN(start.getTime())) return 999;
    var now = new Date();
    if (now <= start) return 0;
    if (now.getTime() - start.getTime() > 15 * 86400000) return 999;
    var days = 0, cur = new Date(start), end = new Date(now);
    cur.setHours(0, 0, 0, 0); end.setHours(0, 0, 0, 0);
    while (cur < end) {
      cur.setDate(cur.getDate() + 1);
      var dow = cur.getDay();
      if (dow !== 0 && dow !== 6) days++;
    }
    return days;
  }

  function getSlotArrow(seat) {
    if (!seat.moveDir || !seat.movedAt) return '';
    if (tradingDaysSince(seat.movedAt) > IDLE_ARROW_MAX_TRADING_DAYS) return '';
    return seat.moveDir === 'UP' ? '⤴️' : (seat.moveDir === 'DOWN' ? '⤵️' : '');
  }

  function initCanonical113() {
    var revoked = loadRevokedSet();
    var mutated = false;
    canonical113 = RAW_113.map(function (line, idx) {
      var p = line.split('|');
      var obj = {
        tier: p[0], rank: Number(p[1]), tkr: p[2], name: p[3], action: p[4],
        price: Number(p[5]), rvol: Number(p[6]), zgap: Number(p[7]), rgap: Number(p[8]), roiMid: Number(p[9]),
        sector: p[10], moveDir: p[11] || null, movedAt: p[12] || null,
        originTier: p[13], originRank: Number(p[14]), originPrice: Number(p[15]), siren: p[16] === '1',
        bullhornDays: (idx % 5) + 1, chg: 0.15, wowRevoked: revoked.has(p[2])
      };
      if (MINERAL_ORDER[obj.tier] && obj.originRank && obj.rank > obj.originRank && !obj.wowRevoked) {
        obj.wowRevoked = true;
        revoked.add(obj.tkr);
        mutated = true;
      }
      return obj;
    });
    if (mutated) saveRevokedSet(revoked);
    window.WSE_CANONICAL_113 = canonical113;
  }

  function scanStorageForEmail(store) {
    if (!store) return '';
    try {
      for (var i = 0; i < store.length; i++) {
        var k = store.key(i);
        if (!k || k === WOW_REVOKED_STORAGE_KEY || k === 'wse_last_email' || k.indexOf('consent') !== -1) continue;
        var raw = store.getItem(k);
        if (!raw || raw.indexOf('@') === -1 || raw[0] !== '{') continue;
        try {
          var parsed = JSON.parse(raw);
          var em = (parsed && parsed.user && parsed.user.email) ||
                   (parsed && parsed.currentSession && parsed.currentSession.user && parsed.currentSession.user.email) ||
                   (parsed && parsed.session && parsed.session.user && parsed.session.user.email) ||
                   (parsed && parsed.data && parsed.data.session && parsed.data.session.user && parsed.data.session.user.email) ||
                   (parsed && parsed.email);
          if (em && typeof em === 'string' && em.indexOf('@') !== -1) return em.trim().toLowerCase();
        } catch (_) {}
      }
    } catch (_) {}
    return '';
  }

  function detectLoggedInEmail() {
    var ps = window.WSE_PROD_SESSION;
    var prodEmail = (ps && ps.session && ps.session.user && ps.session.user.email) ||
                    (ps && ps.user && ps.user.email) ||
                    (ps && ps.profile && ps.profile.email);
    if (prodEmail) return String(prodEmail).trim().toLowerCase();
    var fromLs = scanStorageForEmail(window.localStorage);
    if (fromLs) return fromLs;
    var fromSs = scanStorageForEmail(window.sessionStorage);
    if (fromSs) return fromSs;
    if (capturedAuthEmail) return capturedAuthEmail;
    try { return (localStorage.getItem('wse_last_email') || '').trim().toLowerCase(); }
    catch (_) { return ''; }
  }

  function getActiveProfile() {
    var email = detectLoggedInEmail();
    var dbProf = (window.WSE_PROD_SESSION && window.WSE_PROD_SESSION.profile) || capturedDbProfile || null;

    if (email && ACCOUNT_MAP[email]) {
      var mapped = ACCOUNT_MAP[email];
      var brokenMapped = mapped.status === 'canceled' || mapped.allowed.length === 0;
      return Object.assign({}, mapped, { email: email, isBroken: brokenMapped });
    }
    if (email) {
      var dbTierKey = String((dbProf && (dbProf.tier || dbProf.subscription_tier)) || '').trim().toLowerCase();
      var dbRole = String((dbProf && dbProf.role) || '').trim().toLowerCase();
      var isAdmin = dbRole === 'admin' || dbRole === 'cfo' || dbRole === 'operator';
      var tierSpec = isAdmin ? DB_TIER_MAP.apex : (DB_TIER_MAP[dbTierKey] || DB_TIER_MAP.copper);
      var liveStatus = String((dbProf && dbProf.subscription_status) || 'active').toLowerCase();
      var isBroken = !isAdmin && ['canceled', 'unpaid', 'incomplete_expired', 'suspended'].indexOf(liveStatus) !== -1;
      return {
        email: email,
        name: (dbProf && (dbProf.display_name || dbProf.full_name)) || email.split('@')[0],
        badge: isBroken ? 'BILLING HOLD' : (isAdmin ? 'ADMIN • APEX' : tierSpec.badge),
        allowed: isBroken ? [] : tierSpec.allowed,
        defaultTab: isBroken ? 'NONE' : tierSpec.defaultTab,
        isAdmin: isAdmin,
        isBroken: isBroken
      };
    }
    return {
      email: '__preview__',
      name: 'Preview Session',
      badge: 'BETA PREVIEW',
      allowed: ALL_KEYS,
      defaultTab: 'L5',
      isAdmin: false,
      isBroken: false
    };
  }

  function getApex13Seats() {
    var core7 = canonical113.filter(function (s) { return s.tier === 'L5'; }).sort(function (a, b) { return a.rank - b.rank; });
    var mhiScore = (typeof STATE !== 'undefined' && Number(STATE.mhiScore)) || 657;
    var y10 = (typeof MACRO !== 'undefined' && Number(MACRO.yield10Y)) || 4.42;
    var picks = (mhiScore < 600 || y10 >= 5.0)
      ? ['VST', 'GNRC', 'ATI', 'TDY', 'MA', 'TRGP']
      : (mhiScore < 700 ? ['VST', 'GNRC', 'AXGN', 'ATI', 'NUE', 'TDY'] : ['NET', 'SPCX', 'VST', 'GNRC', 'AXGN', 'PANW']);
    var dynamic6 = picks.map(function (sym) {
      var found = canonical113.find(function (s) { return s.tkr === sym; });
      return found ? Object.assign({}, found, { isApexDynamicPick: true }) : null;
    }).filter(Boolean);
    return core7.concat(dynamic6);
  }

  function getEntitledSeatsForTab(profile, tabKey) {
    if (!profile || profile.isBroken) return [];
    var allowed = new Set(profile.allowed);
    var effectiveTab = allowed.has(tabKey) ? tabKey : profile.defaultTab;
    if (!effectiveTab || effectiveTab === 'NONE' || !allowed.has(effectiveTab)) return [];
    if (effectiveTab === 'ALL') return canonical113.slice();
    if (effectiveTab === 'L5') return getApex13Seats();
    return canonical113.filter(function (s) { return s.tier === effectiveTab; }).sort(function (a, b) { return a.rank - b.rank; });
  }

  function getAllEntitledSeats(profile) {
    if (!profile || profile.isBroken) return [];
    var allowed = new Set(profile.allowed);
    if (allowed.has('ALL')) return canonical113.slice();
    return canonical113.filter(function (s) { return allowed.has(s.tier); });
  }

  function toEzOnTicker(seat) {
    if (!nativeEzOnSeeds && typeof TICKERS !== 'undefined' && Array.isArray(TICKERS) && TICKERS.length) {
      nativeEzOnSeeds = TICKERS.slice();
    }
    var seeds = nativeEzOnSeeds || [];
    var exact = seeds.find(function (t) { return String(t.tkr || '').toUpperCase() === seat.tkr; });
    var nativeTierKey = (seat.tier === 'APO_COINS' || seat.tier === 'APO_TKRS') ? 'APOPHIS' : seat.tier;
    var tpl = exact;
    if (!tpl) {
      if (seat.action === 'STRIKE') {
        tpl = seeds.find(function (t) { return typeof getTimingSpec === 'function' && getTimingSpec(t) && getTimingSpec(t).code === 'RIGHT_TIME_BUY'; }) || seeds[0];
      } else {
        tpl = seeds.find(function (t) { return typeof getTimingSpec === 'function' && getTimingSpec(t) && getTimingSpec(t).code !== 'RIGHT_TIME_BUY'; }) || seeds[seeds.length - 1] || seeds[0];
      }
    }
    var base = Object.assign({ pb: 4.2, omnis: 78, roi90d: seat.roiMid }, tpl || {}, {
      tkr: seat.tkr, name: seat.name, tier: nativeTierKey, wseTier: seat.tier, rank: seat.rank,
      sector: seat.sector, price: seat.price,
      chg: typeof seat.chg === 'number' ? seat.chg : ((exact && exact.chg) || 0.15),
      zgap: seat.zgap, rgap: seat.rgap, rvol: seat.rvol, isApexDynamicPick: !!seat.isApexDynamicPick
    });
    if (!exact) {
      var omnisVal = seat.action === 'STRIKE' ? Math.min(95, Math.round(78 + seat.roiMid * 0.7))
        : (seat.action === '1-5D' ? Math.min(88, Math.round(74 + seat.roiMid * 0.5)) : Math.round(70 + seat.roiMid * 0.35));
      if ('omnis' in base) base.omnis = omnisVal;
      if ('omnisScore' in base) base.omnisScore = omnisVal;
      if ('roi90d' in base) base.roi90d = seat.roiMid;
      if ('upside90d' in base) base.upside90d = seat.roiMid;
    }
    if (seat.retailChatter) base.retailChatter = seat.retailChatter;
    return base;
  }

  function toEzOffRow(seat, idx) {
    var bridge = window.__WSE_EZ_OFF_BRIDGE__;
    if (!nativeEzOffSeeds && bridge && bridge.seedRoster && bridge.seedRoster.length) {
      nativeEzOffSeeds = bridge.seedRoster.slice();
    }
    var seeds = nativeEzOffSeeds || [];
    var exact = seeds.find(function (r) { return String(r.tkr || '').toUpperCase() === seat.tkr; });
    var sleeveMap = { L5: 'EARTH', L4: 'EARTH', L3: 'EARTH', L2: 'EARTH', L1: 'EARTH', E115: 'E115', HALLEY: 'HAL', APO_COINS: 'APO_TOK', APO_TKRS: 'APO_EQ' };
    var targetSleeve = sleeveMap[seat.tier] || 'EARTH';
    var tpl = exact || seeds.find(function (r) { return r.sleeve === targetSleeve; }) || seeds[0] || {};
    var fmtAct = '[' + String(seat.action || 'HOLD').replace(/^\[|\]$/g, '') + ']';
    var row = Object.assign({}, tpl, {
      pyramidIdx: idx, rank: seat.rank, tkr: seat.tkr, name: seat.name, sleeve: targetSleeve, wseTier: seat.tier,
      action: fmtAct, price: seat.price, zgap: seat.zgap, rgap: seat.rgap, rvol: seat.rvol,
      graham: (exact && exact.graham) || tpl.graham || 'A-',
      optMkt: seat.optMkt || (exact && exact.optMkt) || tpl.optMkt || '±4.5% | BULL | 64%',
      hist: (exact && exact.hist) || tpl.hist || '+12D',
      sector: seat.sector, bullhornDays: (exact && exact.bullhornDays) || seat.bullhornDays || 1,
      isApexDynamicPick: !!seat.isApexDynamicPick
    });
    if (Array.isArray(seat.icons) && seat.icons.length) row.icons = seat.icons;
    else if (!Array.isArray(row.icons)) row.icons = [];
    if (seat.siren && row.icons.indexOf('🚨') === -1) row.icons = row.icons.concat(['🚨']);
    if (seat.retailChatter) row.retailChatter = seat.retailChatter;
    return row;
  }

  function decorateRenderedTables(activeSeats, profile) {
    if (!profile) return;
    var seatByTkr = Object.fromEntries(activeSeats.map(function (s) { return [s.tkr, s]; }));
    var arrowTip = function (s) {
      return 'Slot Movement Indicator: Seat shift from Tier Agent re-rank or HITM shuffle (' + s.movedAt + '). Auto-clears after 4 idle trading days. Not correlated to price or signal.';
    };

    var ezOnTbody = document.getElementById('playbookTbody');
    if (ezOnTbody) {
      if (profile.isBroken && !activeSeats.length) {
        if (!ezOnTbody.querySelector('[data-wse-locked-row="1"]')) {
          ezOnTbody.innerHTML = '<tr data-wse-locked-row="1"><td colspan="8" class="px-4 py-8 text-center text-amber-300 text-xs font-bold">🔒 Subscription Inactive or Past Grace Window — Re-enroll or update billing to unlock live Sentinel OS Pyramid tiers.</td></tr>';
        }
      } else {
        ezOnTbody.querySelectorAll('tr').forEach(function (tr) {
          var firstTd = tr.querySelector('td');
          if (!firstTd) return;
          var leafEls = Array.from(firstTd.querySelectorAll('span, div, strong, b')).filter(function (el) { return el.children.length === 0; });
          var tkrEl = leafEls.find(function (el) { return seatByTkr[el.textContent.trim().toUpperCase()]; });
          if (!tkrEl) return;
          var seat = seatByTkr[tkrEl.textContent.trim().toUpperCase()];
          var tierPill = leafEls.find(function (el) { return el !== tkrEl && /^(L[1-5]|E115|HALLEY|APOPHIS|APO\s)/i.test(el.textContent.trim()); });
          if (tierPill) tierPill.textContent = seat.isApexDynamicPick ? (seat.tier + ' • AGT-L5') : ((TIER_META_MAP[seat.tier] && TIER_META_MAP[seat.tier].short) || seat.tier);

          firstTd.querySelectorAll('.wse-tkr-rank, .wse-slot-arrow').forEach(function (n) { n.remove(); });
          var arrow = getSlotArrow(seat);
          if (arrow) {
            var aSpan = document.createElement('span');
            aSpan.className = 'wse-slot-arrow text-[11px] ml-1 cursor-help';
            aSpan.textContent = arrow;
            aSpan.title = arrowTip(seat);
            tkrEl.insertAdjacentElement('afterend', aSpan);
          }
          var rSpan = document.createElement('span');
          rSpan.className = 'wse-tkr-rank text-[11px] font-mono-num font-extrabold text-emerald-400';
          rSpan.textContent = '💲' + seat.rank;
          tkrEl.insertAdjacentElement('afterend', rSpan);
        });
      }
    }

    var ezOffTbody = document.getElementById('ezOffTableBody');
    if (ezOffTbody) {
      if (profile.isBroken && !activeSeats.length) {
        if (!ezOffTbody.querySelector('[data-wse-locked-row="1"]')) {
          ezOffTbody.innerHTML = '<tr data-wse-locked-row="1"><td colspan="8" class="px-4 py-8 text-center text-amber-300 text-xs font-bold">🔒 Subscription Inactive or Past Grace Window — Re-enroll or update billing to unlock live Sentinel OS Pyramid tiers.</td></tr>';
        }
      } else {
        ezOffTbody.querySelectorAll('tr').forEach(function (tr) {
          var firstTd = tr.querySelector('td');
          if (!firstTd) return;
          tr.style.display = '';
          firstTd.style.display = '';
          var sym = (tr.getAttribute('data-row-tkr') || '').trim().toUpperCase();
          var seat = seatByTkr[sym];
          if (!seat) return;

          var l1 = firstTd.querySelector('.cell-l1');
          if (l1) {
            Array.from(l1.children).forEach(function (ch) {
              if (ch.tagName === 'SPAN' && /^#\d+$/.test(ch.textContent.trim())) ch.style.display = 'none';
            });
            l1.querySelectorAll('.wse-tkr-rank, .wse-slot-arrow').forEach(function (n) { n.remove(); });
            Array.from(l1.childNodes).forEach(function (node) {
              if (node.nodeType === 3 && node.nodeValue.toUpperCase().indexOf(seat.tkr) !== -1) node.nodeValue = seat.tkr;
            });
            var flipBtn = l1.querySelector('button');
            if (flipBtn) flipBtn.style.marginLeft = '6px';
            var rSpan = document.createElement('span');
            rSpan.className = 'wse-tkr-rank text-[11px] font-mono-num font-extrabold text-emerald-400';
            rSpan.textContent = '💲' + seat.rank;
            if (flipBtn) l1.insertBefore(rSpan, flipBtn); else l1.appendChild(rSpan);

            var arrow = getSlotArrow(seat);
            if (arrow) {
              var aSpan = document.createElement('span');
              aSpan.className = 'wse-slot-arrow text-[11px] ml-1 cursor-help';
              aSpan.textContent = arrow;
              aSpan.title = arrowTip(seat);
              if (flipBtn) l1.insertBefore(aSpan, flipBtn); else l1.appendChild(aSpan);
            }
          }
          var l2 = firstTd.querySelector('.cell-l2');
          if (l2) {
            var baseBadge = (TIER_META_MAP[seat.tier] && TIER_META_MAP[seat.tier].badge) || seat.tier;
            l2.textContent = seat.isApexDynamicPick ? (baseBadge + ' · AGT-L5') : baseBadge;
          }
        });
      }
    }
    renderMineralWowList(profile);
  }

  function scheduleDecoratePass() {
    if (rafDecoratePending) return;
    rafDecoratePending = true;
    requestAnimationFrame(function () {
      rafDecoratePending = false;
      var profile = getActiveProfile();
      decorateRenderedTables(getEntitledSeatsForTab(profile, activeTierTab), profile);
    });
  }

  function renderMineralWowList(profile) {
    var panel = document.getElementById('wseMineralWowListPanel');
    var isMineralTab = ['L1', 'L2', 'L3', 'L4'].indexOf(activeTierTab) !== -1;
    var ezOnHost = document.getElementById('ezOnTableSection') || (document.getElementById('playbookTbody') && document.getElementById('playbookTbody').closest('section, div.rounded-2xl, div'));
    var host = (typeof STATE !== 'undefined' && !STATE.ezMode) ? document.getElementById('wseEzOffTableModule') : ezOnHost;

    if (!panel && host) {
      panel = document.createElement('div');
      panel.id = 'wseMineralWowListPanel';
      panel.className = 'mt-4 rounded-2xl border border-emerald-500/30 bg-slate-950/90 p-4 shadow-lg';
    }
    if (!panel) return;
    if (host && panel.parentElement !== host) host.appendChild(panel);
    if (!isMineralTab || !profile || profile.isBroken) { panel.style.display = 'none'; return; }

    var originLevel = MINERAL_ORDER[activeTierTab] || 1;
    var allowed = new Set(profile.allowed);
    var wowJumpers = canonical113.filter(function (s) {
      return s.originTier === activeTierTab && !s.wowRevoked && (MINERAL_ORDER[s.tier] || 0) > originLevel && s.rank < s.originRank;
    }).sort(function (a, b) { return a.rank - b.rank; });

    var tierLabel = (TIER_META_MAP[activeTierTab] && TIER_META_MAP[activeTierTab].badge) || activeTierTab;
    panel.style.display = 'block';
    panel.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/90">' +
        '<div><div class="text-xs sm:text-sm font-extrabold text-emerald-300 tracking-wide">🏆 ' + tierLabel + ' WOW LIST — ORIGIN PLAYS THAT TIER-JUMPED UP THE PYRAMID (' + wowJumpers.length + ')</div>' +
        '<div class="text-[11px] text-slate-400 mt-0.5">Plays that originally landed in ' + tierLabel + ' and climbed into higher Mineral tiers. Permanently removed if a play ever falls below its original landing rank.</div></div>' +
        '<span class="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-400/30">📬 Monthly Tier Digest Owned by AGT-ASSIST</span>' +
      '</div>' +
      (wowJumpers.length === 0
        ? '<div class="py-4 text-xs text-slate-400">No active upward tier-jumpers from ' + tierLabel + ' right now — AGT-' + activeTierTab + ' is monitoring incumbents for next graduation.</div>'
        : '<div class="overflow-x-auto mt-3"><table class="w-full text-left border-collapse text-xs"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-800">' +
          '<th class="py-2 pr-3">TKR💲RANK</th><th class="py-2 px-3">ASCENT CLASS</th><th class="py-2 px-3">ORIGIN SEAT</th><th class="py-2 px-3">CURRENT TIER &amp; VAULT</th><th class="py-2 px-3">SINCE ORIGIN</th><th class="py-2 pl-3">LIVE SIGNAL ACCESS</th></tr></thead><tbody class="divide-y divide-slate-800/60">' +
          wowJumpers.map(function (s) {
            var delta = s.originRank - s.rank;
            var tierDiff = (MINERAL_ORDER[s.tier] || 0) - originLevel;
            var tag = (delta >= 15 || tierDiff >= 2) ? '🚀 ROCKET' : (delta >= 5 ? '🪜 LADDER JUMPER' : '🫧 BUBBLE-UP');
            var cls = (delta >= 15 || tierDiff >= 2) ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50' : (delta >= 5 ? 'bg-sky-500/20 text-sky-300 border-sky-400/50' : 'bg-amber-500/20 text-amber-300 border-amber-400/50');
            var pct = s.originPrice > 0 ? (((s.price - s.originPrice) / s.originPrice) * 100).toFixed(1) : '0.0';
            var canSee = allowed.has('ALL') || allowed.has(s.tier);
            var destLabel = (TIER_META_MAP[s.tier] && TIER_META_MAP[s.tier].badge) || s.tier;
            return '<tr class="hover:bg-slate-900/60">' +
              '<td class="py-2.5 pr-3 font-bold text-white whitespace-nowrap">' + s.tkr + '<span class="text-emerald-400 font-mono-num font-extrabold">💲' + s.rank + '</span><span class="ml-1">⤴️</span><div class="text-[10px] font-normal text-slate-400">' + s.name + '</div></td>' +
              '<td class="py-2.5 px-3 whitespace-nowrap"><span class="px-2 py-0.5 rounded-md border text-[10px] font-bold ' + cls + '">' + tag + '</span></td>' +
              '<td class="py-2.5 px-3 text-slate-300 font-mono-num whitespace-nowrap">' + tierLabel + ' · #' + s.originRank + '</td>' +
              '<td class="py-2.5 px-3 whitespace-nowrap"><span class="font-bold text-sky-300">' + destLabel + '</span><span class="text-emerald-400 font-mono-num font-bold ml-1">(+' + delta + ' seats)</span></td>' +
              '<td class="py-2.5 px-3 font-mono-num font-bold whitespace-nowrap ' + (Number(pct) >= 0 ? 'text-emerald-400' : 'text-rose-400') + '">$' + s.price.toFixed(2) + ' (' + (Number(pct) >= 0 ? '+' : '') + pct + '%)</td>' +
              '<td class="py-2.5 pl-3 whitespace-nowrap">' + (canSee
                ? '<span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[10px] font-bold">[' + s.action + '] · +' + s.roiMid + '% 90D</span>'
                : '<span class="px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-amber-400/30 text-[10px] font-semibold">🔒 Upgrade to ' + destLabel + ' for Live Signal</span>') + '</td></tr>';
          }).join('') + '</tbody></table></div>');
  }

  function renderUnifiedTierBars() {
    var profile = getActiveProfile();
    var allowed = new Set(profile.allowed);
    var ezOnBar = document.getElementById('tierFilterBar');
    if (ezOnBar) {
      ezOnBar.innerHTML = TIER_TABS.map(function (t) {
        var ok = allowed.has(t.key), isAct = activeTierTab === t.key;
        var cls = isAct
          ? 'px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border bg-sky-500/20 text-sky-200 border-sky-400/60'
          : 'px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white';
        return '<button type="button" data-wse-tier="' + t.key + '" ' + (ok ? '' : 'disabled') + ' class="' + cls + '" style="opacity:' + (ok ? '1' : '0.25') + ';pointer-events:' + (ok ? 'auto' : 'none') + ';" title="' + (ok ? 'View ' + t.label : 'Locked — ' + profile.badge + ' does not include ' + t.short) + '">' + t.short + '</button>';
      }).join('');
      ezOnBar.querySelectorAll('[data-wse-tier]').forEach(function (btn) {
        btn.addEventListener('click', function () { selectUnifiedTier(btn.getAttribute('data-wse-tier')); });
      });
    }
    var ezOffBar = document.getElementById('sleeveFilterBar');
    if (ezOffBar) {
      ezOffBar.innerHTML = TIER_TABS.map(function (t) {
        var ok = allowed.has(t.key), isAct = activeTierTab === t.key;
        return '<button type="button" data-wse-tier="' + t.key + '" ' + (ok ? '' : 'disabled') + ' class="story-chip ' + (isAct ? 'is-active' : '') + '" style="opacity:' + (ok ? '1' : '0.25') + ';pointer-events:' + (ok ? 'auto' : 'none') + ';" title="' + (ok ? 'View ' + t.label : 'Locked — ' + profile.badge + ' does not include ' + t.short) + '">' + t.label + '</button>';
      }).join('');
      ezOffBar.querySelectorAll('[data-wse-tier]').forEach(function (btn) {
        btn.addEventListener('click', function () { selectUnifiedTier(btn.getAttribute('data-wse-tier')); });
      });
    }
  }

  window.__WSE_RENDER_SLEEVE_BAR__ = function () { renderUnifiedTierBars(); };

  function selectUnifiedTier(tierKey) {
    var profile = getActiveProfile();
    if (profile.allowed.indexOf(tierKey) === -1) return;
    activeTierTab = tierKey;
    syncAllViews(false);
  }

  function syncNewsAndBullhornScope(profile) {
    if (typeof STATE === 'undefined' || !profile) return;
    if (!window.__WSE_MASTER_NEWS__ && Array.isArray(STATE.newsWireItems) && STATE.newsWireItems.length) window.__WSE_MASTER_NEWS__ = STATE.newsWireItems.slice();
    if (!window.__WSE_MASTER_BULLHORN__ && Array.isArray(STATE.bullhornItems) && STATE.bullhornItems.length) window.__WSE_MASTER_BULLHORN__ = STATE.bullhornItems.slice();

    var isApophisOnly = profile.allowed.indexOf('APO_COINS') !== -1 && profile.allowed.indexOf('ALL') === -1;
    var cryptoRegex = /\b(BTC|ETH|SOL|LINK|SUI|HYPE|ZEC|TRX|AAVE|XRP|LTC|BNB|PAXG|MSTR|IREN|RIOT|GLXY|BMNR|VCX|CRYPTO|BITCOIN|ETHEREUM|TOKEN|MNAV|TREASURY|ETF)\b/i;
    if (isApophisOnly) {
      var matchedNews = (window.__WSE_MASTER_NEWS__ || []).filter(function (n) { return cryptoRegex.test(JSON.stringify(n)); });
      STATE.newsWireItems = matchedNews.length ? matchedNews : [
        { id: 'apo-n1', cat: 'APOPHIS CRYPTO', title: 'Spot Crypto Index Funds & DAT mNAV Spread Audit: Discounted Trusts Tighten Toward Par', summary: 'AGT-APOPHIS flags sub-0.85x mNAV treasury discounts alongside steady institutional inflows across spot BTC/ETH/SOL vehicles.', timeAgo: '18m ago', l0Tickers: ['BTC', 'ETH', 'SOL', 'VCX'] },
        { id: 'apo-n2', cat: 'TREASURY & INDEX', title: 'On-Chain Perp & DeFi Liquidity Surge Lifts High-Velocity Token Relative Strength', summary: 'WARP v4.2 30D/7D relative-strength matrix confirms breakout volume across top Apophis Spot Coins while PAXG holds gold ballast.', timeAgo: '1h ago', l0Tickers: ['HYPE', 'AAVE', 'LINK', 'PAXG'] }
      ];
      var matchedBh = (window.__WSE_MASTER_BULLHORN__ || []).filter(function (b) { return cryptoRegex.test(JSON.stringify(b)); });
      STATE.bullhornItems = matchedBh.length ? matchedBh : [
        { tkr: 'BTC', days: 'MON', title: 'Weekly Spot Crypto ETF & Institutional Treasury Flow Settlement', cat: 'CRYPTO FLOW', l0Tickers: ['BTC', 'ETH', 'MSTR'] },
        { tkr: 'HYPE', days: 'WED', title: 'Apophis On-Chain Liquidity & Protocol Volume Snapshot', cat: 'PROTOCOL', l0Tickers: ['HYPE', 'SOL', 'SUI'] },
        { tkr: 'VCX', days: 'FRI', title: 'Digital-Asset Treasury Live Look-Through mNAV Closing Audit', cat: 'DAT mNAV', l0Tickers: ['VCX', 'BMNR', 'GLXY'] }
      ];
      return;
    }
    var userMaxMineral = Math.max.apply(null, [0].concat(profile.allowed.map(function (k) { return MINERAL_ORDER[k] || 0; })));
    var seatMap = Object.fromEntries(canonical113.map(function (s) { return [s.tkr, s]; }));
    var canShow = function (sym) {
      if (profile.allowed.indexOf('ALL') !== -1) return true;
      var seat = seatMap[String(sym || '').toUpperCase()];
      if (!seat) return true;
      var lvl = MINERAL_ORDER[seat.tier] || 0;
      return lvl > 0 && lvl < userMaxMineral;
    };
    if (window.__WSE_MASTER_NEWS__) STATE.newsWireItems = window.__WSE_MASTER_NEWS__.map(function (n) { return Object.assign({}, n, { l0Tickers: Array.isArray(n.l0Tickers) ? n.l0Tickers.filter(canShow) : [] }); });
    if (window.__WSE_MASTER_BULLHORN__) STATE.bullhornItems = window.__WSE_MASTER_BULLHORN__.map(function (b) { return Object.assign({}, b, { l0Tickers: Array.isArray(b.l0Tickers) ? b.l0Tickers.filter(canShow) : [] }); });
  }

  function syncAllViews(resetToDefaultTab) {
    if (isInSync) return;
    installHooks();
    var ezTxt = document.getElementById('ezModeText');
    if (ezTxt && typeof STATE !== 'undefined') ezTxt.textContent = STATE.ezMode ? 'EZ Mode: ON' : 'EZ Mode: OFF';

    var profile = getActiveProfile();
    var profileKey = profile.email + '|' + profile.badge + '|' + profile.defaultTab;
    isInSync = true;
    try {
      var switchedUser = profileKey !== lastAppliedProfileKey;
      lastAppliedProfileKey = profileKey;
      if (resetToDefaultTab || switchedUser || profile.allowed.indexOf(activeTierTab) === -1) activeTierTab = profile.defaultTab;

      if (typeof STATE !== 'undefined') {
        STATE.isAdminSession = !!profile.isAdmin;
        STATE.userTier = profile.defaultTab;
        STATE.allowedTiers = profile.allowed;
      }
      var hubHandle = document.getElementById('hubProfileHandle');
      var hubPill = document.getElementById('hubProfileTierPill');
      if (hubHandle) hubHandle.textContent = profile.name;
      if (hubPill) hubPill.textContent = profile.badge;

      document.querySelectorAll('header span, header div, nav span, nav div').forEach(function (el) {
        if (el.children.length !== 0 || el.closest('table, tbody, #wseEzOffTableModule')) return;
        var txt = el.textContent.trim();
        if (txt === 'WSE_Trader' || txt.indexOf('Test Sub') === 0 || txt === 'Tony Sub' || txt === 'Tony Admin' || txt === 'Inactive Sub' || txt === 'Preview Session') {
          el.textContent = profile.name;
        } else if (/^(L5|L4|L3|L2|L1|E115|HALLEY|APOPHIS|ADMIN|CFO|BILLING|CANCELED|BETA)\s*[•·]/i.test(txt) && txt.length < 38) {
          el.textContent = (txt.indexOf('ACTIVE') !== -1 && !profile.isBroken) ? (profile.badge + ' • ACTIVE') : profile.badge;
        }
      });

      ['wsAdminPill', 'wsCfoPill', 'workspacePillsBar'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.classList.toggle('hidden', !profile.isAdmin);
      });

      var activeSeats = getEntitledSeatsForTab(profile, activeTierTab);
      var allUserSeats = getAllEntitledSeats(profile);

      var bridge = window.__WSE_EZ_OFF_BRIDGE__;
      if (bridge && bridge.ezState) {
        bridge.ezState.sleeveFilter = 'ALL';
        if (activeTierTab === 'ALL' && bridge.ezState.sortKey === 'rank') bridge.ezState.sortKey = 'pyramidIdx';
        else if (activeTierTab !== 'ALL' && bridge.ezState.sortKey === 'pyramidIdx') bridge.ezState.sortKey = 'rank';
        bridge.ezState.roster = activeSeats.map(function (s, idx) { return toEzOffRow(s, idx); });
        bridge.renderEzOffTable();
      }

      if (typeof TICKERS !== 'undefined' && Array.isArray(TICKERS) && typeof window.__WSE_ORIG_RENDER_PLAYBOOK__ === 'function') {
        var activeEzOn = activeSeats.map(toEzOnTicker);
        var fullEzOn = allUserSeats.map(toEzOnTicker);
        var prevFilter = STATE.selectedTierFilter;
        TICKERS.length = 0;
        Array.prototype.push.apply(TICKERS, activeEzOn);
        STATE.selectedTierFilter = 'ALL';
        window.__WSE_ORIG_RENDER_PLAYBOOK__();
        TICKERS.length = 0;
        Array.prototype.push.apply(TICKERS, fullEzOn);
        STATE.selectedTierFilter = prevFilter;
      }

      syncNewsAndBullhornScope(profile);
      renderUnifiedTierBars();
      decorateRenderedTables(activeSeats, profile);
    } finally {
      isInSync = false;
    }
  }

  function hydrateCanonical113() {
    var urls = [
      './backups/verified_tape.json',
      'https://raw.githubusercontent.com/tonybrelandmobile-lang/wse-sentinel-os/main/backups/verified_tape.json'
    ];
    var idx = 0;
    var applyQuotes = function (raw) {
      if (!raw || typeof raw !== 'object') return;
      var map = {};
      if (Array.isArray(raw)) {
        raw.forEach(function (it) { var s = String((it && (it.tkr || it.ticker || it.symbol)) || '').toUpperCase().
