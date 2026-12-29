/* Wall St Equalizer — Canonical 113-Seat Pyramid, Tier Entitlement, EZ ON/OFF Parity & 401 Ping Fix */
(function () {
  var nativeEzOnSeeds = (typeof TICKERS !== 'undefined' && Array.isArray(TICKERS) && TICKERS.length) ? TICKERS.slice() : null;
  var nativeEzOffSeeds = null;

  var SB_HOST = 'vonmhktjanhjajxaebct.supabase.co';
  var SB_PUB_KEY = window.WSE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_tY7LA7lPeUwtSUcWhaVu9A_ao3wP48w';
  var BARE_REST_RX = /^https?:\/\/vonmhktjanhjajxaebct\.supabase\.co\/rest\/v1\/?(\?.*)?$/i;

  // 1. Canonical 113-Seat Pyramid (61 Mineral #1-#61 + 52 Celestial)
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
    { key: 'ALL', label: 'ALL (113)', short: 'ALL', badge: 'ALL PYRAMID', level: 99 },
    { key: 'L5', label: '🗻 L5 Apex', short: 'L5', badge: '🗻 L5 APEX', level: 5 },
    { key: 'L4', label: '💎 L4 Platinum', short: 'L4', badge: '💎 L4 PLATINUM', level: 4 },
    { key: 'L3', label: '🥇 L3 Gold', short: 'L3', badge: '🥇 L3 GOLD', level: 3 },
    { key: 'L2', label: '🥈 L2 Silver', short: 'L2', badge: '🥈 L2 SILVER', level: 2 },
    { key: 'L1', label: '🥉 L1 Copper', short: 'L1', badge: '🥉 L1 COPPER', level: 1 },
    { key: 'E115', label: '🛸 E115', short: 'E115', badge: '🛸 E115', level: 0 },
    { key: 'HALLEY', label: "🌠 Halley's", short: 'HALLEY', badge: "🌠 HALLEY'S", level: 0 },
    { key: 'APO_COINS', label: '☄️ APO Coins', short: 'APO COINS', badge: '☄️ APO COINS', level: 0 },
    { key: 'APO_TKRS', label: '☄️ APO Tickers', short: 'APO TICKERS', badge: '☄️ APO TICKERS', level: 0 }
  ];
  var TIER_META = Object.fromEntries(TIER_TABS.map(t => [t.key, t]));
  var MIN_ORD = { L1: 1, L2: 2, L3: 3, L4: 4, L5: 5 };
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
    apex: { badge: 'L5 • APEX', allowed: ALL_KEYS, defaultTab: 'L5' }, l5: { badge: 'L5 • APEX', allowed: ALL_KEYS, defaultTab: 'L5' },
    platinum: { badge: 'L4 • PLATINUM', allowed: ['L4','L3','L2','L1'], defaultTab: 'L4' }, l4: { badge: 'L4 • PLATINUM', allowed: ['L4','L3','L2','L1'], defaultTab: 'L4' },
    gold: { badge: 'L3 • GOLD', allowed: ['L3','L2','L1'], defaultTab: 'L3' }, l3: { badge: 'L3 • GOLD', allowed: ['L3','L2','L1'], defaultTab: 'L3' },
    silver: { badge: 'L2 • SILVER', allowed: ['L2','L1'], defaultTab: 'L2' }, l2: { badge: 'L2 • SILVER', allowed: ['L2','L1'], defaultTab: 'L2' },
    copper: { badge: 'L1 • COPPER', allowed: ['L1'], defaultTab: 'L1' }, l1: { badge: 'L1 • COPPER', allowed: ['L1'], defaultTab: 'L1' },
    e115: { badge: 'E115 • CELESTIAL', allowed: ['E115'], defaultTab: 'E115' },
    halley: { badge: 'HALLEY • CELESTIAL', allowed: ['HALLEY'], defaultTab: 'HALLEY' },
    apophis: { badge: 'APOPHIS • CELESTIAL', allowed: ['APO_COINS','APO_TKRS'], defaultTab: 'APO_COINS' },
    pie_bundle: { badge: 'CELESTIAL SUITE', allowed: ['E115','HALLEY','APO_COINS','APO_TKRS'], defaultTab: 'E115' }
  };

  var WOW_KEY = 'wse_wow_revoked_v1', activeTierTab = 'L1', lastProfileKey = '__INIT__';
  var capturedEmail = '', capturedDbProf = null, canonical113 = [], isInSync = false, rafPending = false;

  // Intercept bare /rest/v1/ availability pings (stops 401 spam) & capture Supabase Auth logins
  if (typeof window.fetch === 'function' && !window.__WSE_AUTH_FETCH_HOOKED__) {
    window.__WSE_AUTH_FETCH_HOOKED__ = true;
    var origFetch = window.fetch;
    window.fetch = function () {
      var args = Array.prototype.slice.call(arguments);
      var url = String((args[0] && args[0].url) || args[0] || '');
      if (BARE_REST_RX.test(url)) {
        var cleanInit = Object.assign({}, (typeof args[1] === 'object' && args[1]) ? args[1] : {});
        if (cleanInit.mode === 'no-cors') delete cleanInit.mode;
        var hdrs = new Headers(cleanInit.headers || {});
        if (!hdrs.has('apikey')) hdrs.set('apikey', SB_PUB_KEY);
        cleanInit.headers = hdrs;
        args = ['https://' + SB_HOST + '/auth/v1/settings', cleanInit];
        url = args[0];
      }
      if (url.includes('/auth/v1/logout')) {
        capturedEmail = ''; capturedDbProf = null;
        try { localStorage.removeItem('wse_last_email'); } catch (_) {}
        setTimeout(() => syncAllViews(true), 40);
      }
      var p = origFetch.apply(this, args);
      if (url.includes('/auth/v1/token') || url.includes('/auth/v1/user') || url.includes('/auth/v1/verify')) {
        p.then(r => r.clone().json()).then(d => {
          var em = d?.user?.email || d?.email || d?.session?.user?.email;
          if (em && typeof em === 'string' && em.includes('@')) {
            capturedEmail = em.trim().toLowerCase();
            try { localStorage.setItem('wse_last_email', capturedEmail); } catch (_) {}
            setTimeout(() => syncAllViews(true), 40);
          }
        }).catch(() => {});
      } else if (url.includes('/rest/v1/profiles')) {
        p.then(r => r.clone().json()).then(d => {
          var row = Array.isArray(d) ? d[0] : d;
          if (row && typeof row === 'object') {
            capturedDbProf = row;
            if (row.email && String(row.email).includes('@')) capturedEmail = String(row.email).trim().toLowerCase();
            setTimeout(() => syncAllViews(true), 40);
          }
        }).catch(() => {});
      }
      return p;
    };
  }

  if (typeof XMLHttpRequest !== 'undefined' && !window.__WSE_XHR_HOOKED__) {
    window.__WSE_XHR_HOOKED__ = true;
    var origOpen = XMLHttpRequest.prototype.open, origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (m, u) {
      this.__wseSbPing = BARE_REST_RX.test(String(u || ''));
      if (this.__wseSbPing) arguments[1] = 'https://' + SB_HOST + '/auth/v1/settings';
      return origOpen.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function () {
      if (this.__wseSbPing) { try { this.setRequestHeader('apikey', SB_PUB_KEY); } catch (_) {} }
      return origSend.apply(this, arguments);
    };
  }

  function loadRevoked() { try { return new Set(JSON.parse(localStorage.getItem(WOW_KEY) || '[]')); } catch (_) { return new Set(); } }
  function saveRevoked(s) { try { localStorage.setItem(WOW_KEY, JSON.stringify(Array.from(s))); } catch (_) {} }

  function getSlotArrow(seat) {
    if (!seat.moveDir || !seat.movedAt) return '';
    var start = new Date(seat.movedAt + (seat.movedAt.length === 10 ? 'T16:00:00-05:00' : '')), now = new Date();
    if (isNaN(start.getTime()) || now.getTime() - start.getTime() > 15 * 86400000) return '';
    var days = 0, cur = new Date(start), end = new Date(now);
    cur.setHours(0,0,0,0); end.setHours(0,0,0,0);
    while (cur < end) { cur.setDate(cur.getDate() + 1); if (cur.getDay() !== 0 && cur.getDay() !== 6) days++; }
    return days > 4 ? '' : (seat.moveDir === 'UP' ? '⤴️' : (seat.moveDir === 'DOWN' ? '⤵️' : ''));
  }

  function initCanonical113() {
    var rev = loadRevoked(), mut = false;
    canonical113 = RAW_113.map((line, idx) => {
      var p = line.split('|');
      var o = {
        tier: p[0], rank: +p[1], tkr: p[2], name: p[3], action: p[4], price: +p[5], rvol: +p[6],
        zgap: +p[7], rgap: +p[8], roiMid: +p[9], sector: p[10], moveDir: p[11] || null, movedAt: p[12] || null,
        originTier: p[13], originRank: +p[14], originPrice: +p[15], siren: p[16] === '1',
        bullhornDays: (idx % 5) + 1, chg: 0.15, wowRevoked: rev.has(p[2])
      };
      if (MIN_ORD[o.tier] && o.originRank && o.rank > o.originRank && !o.wowRevoked) { o.wowRevoked = true; rev.add(o.tkr); mut = true; }
      return o;
    });
    if (mut) saveRevoked(rev);
    window.WSE_CANONICAL_113 = canonical113;
  }

  function getStoredAccessToken() {
    var tok = window.WSE_PROD_SESSION?.session?.access_token;
    if (tok) return tok;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
          var d = JSON.parse(localStorage.getItem(k) || '{}');
          return d?.access_token || d?.currentSession?.access_token || d?.session?.access_token || '';
        }
      }
    } catch (_) {}
    return '';
  }

  function detectLoggedInEmail() {
    var ps = window.WSE_PROD_SESSION;
    var prod = ps?.session?.user?.email || ps?.user?.email || ps?.profile?.email;
    if (prod) return String(prod).trim().toLowerCase();
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
          var d = JSON.parse(localStorage.getItem(k) || '{}');
          var em = d?.user?.email || d?.currentSession?.user?.email || d?.session?.user?.email;
          if (em) return String(em).trim().toLowerCase();
        }
      }
    } catch (_) {}
    if (typeof STATE !== 'undefined') {
      var stEm = STATE.userEmail || STATE.authEmail || STATE.currentUser?.email;
      if (stEm && String(stEm).includes('@')) return String(stEm).trim().toLowerCase();
    }
    if (capturedEmail) return capturedEmail;
    try { return (localStorage.getItem('wse_last_email') || '').trim().toLowerCase(); } catch (_) { return ''; }
  }

  function getActiveProfile() {
    var email = detectLoggedInEmail(), dbProf = window.WSE_PROD_SESSION?.profile || capturedDbProf || null;
    if (email && ACCOUNT_MAP[email]) {
      var m = ACCOUNT_MAP[email];
      return Object.assign({}, m, { email, isBroken: m.status === 'canceled' || m.allowed.length === 0 });
    }
    if (email) {
      var tk = String(dbProf?.tier || dbProf?.subscription_tier || '').trim().toLowerCase();
      var role = String(dbProf?.role || '').trim().toLowerCase();
      var isAdmin = role === 'admin' || role === 'cfo' || role === 'operator';
      var spec = isAdmin ? DB_TIER_MAP.apex : (DB_TIER_MAP[tk] || DB_TIER_MAP.copper);
      var st = String(dbProf?.subscription_status || 'active').toLowerCase();
      var isBroken = !isAdmin && ['canceled','unpaid','incomplete_expired','suspended'].includes(st);
      return {
        email, name: dbProf?.display_name || dbProf?.full_name || email.split('@')[0],
        badge: isBroken ? 'BILLING HOLD' : (isAdmin ? 'ADMIN • APEX' : spec.badge),
        allowed: isBroken ? [] : spec.allowed, defaultTab: isBroken ? 'NONE' : spec.defaultTab, isAdmin, isBroken
      };
    }
    return { email: '__preview__', name: 'Preview Session', badge: 'BETA PREVIEW', allowed: ALL_KEYS, defaultTab: 'L5', isAdmin: false, isBroken: false };
  }

  function getApex13Seats() {
    var core7 = canonical113.filter(s => s.tier === 'L5').sort((a, b) => a.rank - b.rank);
    var mhi = (typeof STATE !== 'undefined' && Number(STATE.mhiScore)) || 657;
    var y10 = (typeof MACRO !== 'undefined' && Number(MACRO.yield10Y)) || 4.42;
    var picks = (mhi < 600 || y10 >= 5.0) ? ['VST','GNRC','ATI','TDY','MA','TRGP']
      : (mhi < 700 ? ['VST','GNRC','AXGN','ATI','NUE','TDY'] : ['NET','SPCX','VST','GNRC','AXGN','PANW']);
    return core7.concat(picks.map(sym => canonical113.find(s => s.tkr === sym)).filter(Boolean).map(s => Object.assign({}, s, { isApexDynamicPick: true })));
  }

  function getEntitledSeatsForTab(prof, tab) {
    if (!prof || prof.isBroken) return [];
    var eff = prof.allowed.includes(tab) ? tab : prof.defaultTab;
    if (!eff || eff === 'NONE' || !prof.allowed.includes(eff)) return [];
    if (eff === 'ALL') return canonical113.slice();
    if (eff === 'L5') return getApex13Seats();
    return canonical113.filter(s => s.tier === eff).sort((a, b) => a.rank - b.rank);
  }

  function getAllEntitledSeats(prof) {
    if (!prof || prof.isBroken) return [];
    return prof.allowed.includes('ALL') ? canonical113.slice() : canonical113.filter(s => prof.allowed.includes(s.tier));
  }

  function toEzOnTicker(seat) {
    if (!nativeEzOnSeeds && typeof TICKERS !== 'undefined' && Array.isArray(TICKERS) && TICKERS.length) nativeEzOnSeeds = TICKERS.slice();
    var seeds = nativeEzOnSeeds || [], exact = seeds.find(t => String(t.tkr || '').toUpperCase() === seat.tkr);
    var tpl = exact || (seat.action === 'STRIKE'
      ? (seeds.find(t => typeof getTimingSpec === 'function' && getTimingSpec(t)?.code === 'RIGHT_TIME_BUY') || seeds[0])
      : (seeds.find(t => typeof getTimingSpec === 'function' && getTimingSpec(t)?.code !== 'RIGHT_TIME_BUY') || seeds[seeds.length - 1] || seeds[0]));
    var base = Object.assign({ pb: 4.2, omnis: 78, roi90d: seat.roiMid }, tpl || {}, {
      tkr: seat.tkr, name: seat.name, tier: (seat.tier === 'APO_COINS' || seat.tier === 'APO_TKRS') ? 'APOPHIS' : seat.tier,
      wseTier: seat.tier, rank: seat.rank, sector: seat.sector, price: seat.price,
      chg: typeof seat.chg === 'number' ? seat.chg : (exact?.chg ?? 0.15),
      zgap: seat.zgap, rgap: seat.rgap, rvol: seat.rvol, isApexDynamicPick: !!seat.isApexDynamicPick
    });
    if (!exact) {
      var om = seat.action === 'STRIKE' ? Math.min(95, Math.round(78 + seat.roiMid * 0.7)) : Math.round(72 + seat.roiMid * 0.45);
      if ('omnis' in base) base.omnis = om;
      if ('omnisScore' in base) base.omnisScore = om;
      if ('roi90d' in base) base.roi90d = seat.roiMid;
      if ('upside90d' in base) base.upside90d = seat.roiMid;
    }
    if (seat.retailChatter) base.retailChatter = seat.retailChatter;
    return base;
  }

  function toEzOffRow(seat, idx) {
    var br = window.__WSE_EZ_OFF_BRIDGE__;
    if (!nativeEzOffSeeds && br?.seedRoster?.length) nativeEzOffSeeds = br.seedRoster.slice();
    var seeds = nativeEzOffSeeds || [], exact = seeds.find(r => String(r.tkr || '').toUpperCase() === seat.tkr);
    var sm = { L5:'EARTH', L4:'EARTH', L3:'EARTH', L2:'EARTH', L1:'EARTH', E115:'E115', HALLEY:'HAL', APO_COINS:'APO_TOK', APO_TKRS:'APO_EQ' };
    var sl = sm[seat.tier] || 'EARTH', tpl = exact || seeds.find(r => r.sleeve === sl) || seeds[0] || {};
    var row = Object.assign({}, tpl, {
      pyramidIdx: idx, rank: seat.rank, tkr: seat.tkr, name: seat.name, sleeve: sl, wseTier: seat.tier,
      action: '[' + String(seat.action || 'HOLD').replace(/^\[|\]$/g, '') + ']',
      price: seat.price, zgap: seat.zgap, rgap: seat.rgap, rvol: seat.rvol,
      graham: exact?.graham || tpl.graham || 'A-', optMkt: seat.optMkt || exact?.optMkt || tpl.optMkt || '±4.5% | BULL | 64%',
      hist: exact?.hist || tpl.hist || '+12D', sector: seat.sector, bullhornDays: exact?.bullhornDays || seat.bullhornDays || 1,
      isApexDynamicPick: !!seat.isApexDynamicPick
    });
    row.icons = Array.isArray(seat.icons) && seat.icons.length ? seat.icons : (Array.isArray(row.icons) ? row.icons : []);
    if (seat.siren && !row.icons.includes('🚨')) row.icons = row.icons.concat(['🚨']);
    if (seat.retailChatter) row.retailChatter = seat.retailChatter;
    return row;
  }

  function decorateRenderedTables(activeSeats, prof) {
    if (!prof) return;
    var byTkr = Object.fromEntries(activeSeats.map(s => [s.tkr, s]));
    var lockMsg = '<tr data-wse-locked-row="1"><td colspan="8" class="px-4 py-8 text-center text-amber-300 text-xs font-bold">🔒 Subscription Inactive or Past Grace Window — Re-enroll or update billing to unlock live Sentinel OS Pyramid tiers.</td></tr>';
    var tip = s => 'Slot Movement Indicator: Seat shift from Tier Agent re-rank or HITM shuffle (' + s.movedAt + '). Auto-clears after 4 idle trading days. Not correlated to price or signal.';

    var onTb = document.getElementById('playbookTbody');
    if (onTb) {
      if (prof.isBroken && !activeSeats.length) {
        if (!onTb.querySelector('[data-wse-locked-row="1"]')) onTb.innerHTML = lockMsg;
      } else {
        onTb.querySelectorAll('tr').forEach(tr => {
          var td = tr.querySelector('td'); if (!td) return;
          var leaves = Array.from(td.querySelectorAll('span,div,strong,b')).filter(e => e.children.length === 0);
          var tkrEl = leaves.find(e => byTkr[e.textContent.trim().toUpperCase()]); if (!tkrEl) return;
          var seat = byTkr[tkrEl.textContent.trim().toUpperCase()];
          var pill = leaves.find(e => e !== tkrEl && /^(L[1-5]|E115|HALLEY|APOPHIS|APO\s)/i.test(e.textContent.trim()));
          if (pill) pill.textContent = seat.isApexDynamicPick ? (seat.tier + ' • AGT-L5') : (TIER_META[seat.tier]?.short || seat.tier);
          td.querySelectorAll('.wse-tkr-rank,.wse-slot-arrow').forEach(n => n.remove());
          var arr = getSlotArrow(seat);
          if (arr) { var a = document.createElement('span'); a.className = 'wse-slot-arrow text-[11px] ml-1 cursor-help'; a.textContent = arr; a.title = tip(seat); tkrEl.insertAdjacentElement('afterend', a); }
          var r = document.createElement('span'); r.className = 'wse-tkr-rank text-[11px] font-mono-num font-extrabold text-emerald-400'; r.textContent = '💲' + seat.rank; tkrEl.insertAdjacentElement('afterend', r);
        });
      }
    }

    var offTb = document.getElementById('ezOffTableBody');
    if (offTb) {
      if (prof.isBroken && !activeSeats.length) {
        if (!offTb.querySelector('[data-wse-locked-row="1"]')) offTb.innerHTML = lockMsg;
      } else {
        offTb.querySelectorAll('tr').forEach(tr => {
          var td = tr.querySelector('td'); if (!td) return;
          tr.style.display = ''; td.style.display = '';
          var seat = byTkr[(tr.getAttribute('data-row-tkr') || '').trim().toUpperCase()]; if (!seat) return;
          var l1 = td.querySelector('.cell-l1');
          if (l1) {
            Array.from(l1.children).forEach(c => { if (c.tagName === 'SPAN' && /^#\d+$/.test(c.textContent.trim())) c.style.display = 'none'; });
            l1.querySelectorAll('.wse-tkr-rank,.wse-slot-arrow').forEach(n => n.remove());
            Array.from(l1.childNodes).forEach(n => { if (n.nodeType === 3 && n.nodeValue.toUpperCase().includes(seat.tkr)) n.nodeValue = seat.tkr; });
            var btn = l1.querySelector('button'); if (btn) btn.style.marginLeft = '6px';
            var r = document.createElement('span'); r.className = 'wse-tkr-rank text-[11px] font-mono-num font-extrabold text-emerald-400'; r.textContent = '💲' + seat.rank;
            if (btn) l1.insertBefore(r, btn); else l1.appendChild(r);
            var arr = getSlotArrow(seat);
            if (arr) { var a = document.createElement('span'); a.className = 'wse-slot-arrow text-[11px] ml-1 cursor-help'; a.textContent = arr; a.title = tip(seat); if (btn) l1.insertBefore(a, btn); else l1.appendChild(a); }
          }
          var l2 = td.querySelector('.cell-l2');
          if (l2) { var b = TIER_META[seat.tier]?.badge || seat.tier; l2.textContent = seat.isApexDynamicPick ? (b + ' · AGT-L5') : b; }
        });
      }
    }
    renderMineralWowList(prof);
  }

  function renderMineralWowList(prof) {
    var panel = document.getElementById('wseMineralWowListPanel'), isMin = ['L1','L2','L3','L4'].includes(activeTierTab);
    var host = (typeof STATE !== 'undefined' && !STATE.ezMode) ? document.getElementById('wseEzOffTableModule')
      : (document.getElementById('ezOnTableSection') || document.getElementById('playbookTbody')?.closest('section,div.rounded-2xl,div'));
    if (!panel && host) { panel = document.createElement('div'); panel.id = 'wseMineralWowListPanel'; panel.className = 'mt-4 rounded-2xl border border-emerald-500/30 bg-slate-950/90 p-4 shadow-lg'; }
    if (!panel) return;
    if (host && panel.parentElement !== host) host.appendChild(panel);
    if (!isMin || !prof || prof.isBroken) { panel.style.display = 'none'; return; }

    var origLvl = MIN_ORD[activeTierTab] || 1, tLbl = TIER_META[activeTierTab]?.badge || activeTierTab;
    var wow = canonical113.filter(s => s.originTier === activeTierTab && !s.wowRevoked && (MIN_ORD[s.tier] || 0) > origLvl && s.rank < s.originRank).sort((a, b) => a.rank - b.rank);
    panel.style.display = 'block';
    panel.innerHTML = '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/90"><div><div class="text-xs sm:text-sm font-extrabold text-emerald-300 tracking-wide">🏆 ' + tLbl + ' WOW LIST — ORIGIN PLAYS THAT TIER-JUMPED UP THE PYRAMID (' + wow.length + ')</div><div class="text-[11px] text-slate-400 mt-0.5">Plays that originally landed in ' + tLbl + ' and climbed higher. Permanently removed if a play ever falls below its original landing rank.</div></div><span class="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-400/30">📬 Monthly Tier Digest Owned by AGT-ASSIST</span></div>' +
      (!wow.length ? '<div class="py-4 text-xs text-slate-400">No active upward tier-jumpers from ' + tLbl + ' right now — AGT-' + activeTierTab + ' is monitoring incumbents.</div>'
      : '<div class="overflow-x-auto mt-3"><table class="w-full text-left border-collapse text-xs"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-800"><th class="py-2 pr-3">TKR💲RANK</th><th class="py-2 px-3">ASCENT CLASS</th><th class="py-2 px-3">ORIGIN SEAT</th><th class="py-2 px-3">CURRENT TIER &amp; VAULT</th><th class="py-2 px-3">SINCE ORIGIN</th><th class="py-2 pl-3">LIVE SIGNAL ACCESS</th></tr></thead><tbody class="divide-y divide-slate-800/60">' +
        wow.map(s => {
          var d = s.originRank - s.rank, td = (MIN_ORD[s.tier] || 0) - origLvl, dst = TIER_META[s.tier]?.badge || s.tier;
          var tag = (d >= 15 || td >= 2) ? ['🚀 ROCKET','bg-emerald-500/20 text-emerald-300 border-emerald-400/50'] : (d >= 5 ? ['🪜 LADDER JUMPER','bg-sky-500/20 text-sky-300 border-sky-400/50'] : ['🫧 BUBBLE-UP','bg-amber-500/20 text-amber-300 border-amber-400/50']);
          var pct = s.originPrice > 0 ? (((s.price - s.originPrice) / s.originPrice) * 100).toFixed(1) : '0.0';
          var ok = prof.allowed.includes('ALL') || prof.allowed.includes(s.tier);
          return '<tr class="hover:bg-slate-900/60"><td class="py-2.5 pr-3 font-bold text-white whitespace-nowrap">' + s.tkr + '<span class="text-emerald-400 font-mono-num font-extrabold">💲' + s.rank + '</span><span class="ml-1">⤴️</span><div class="text-[10px] font-normal text-slate-400">' + s.name + '</div></td><td class="py-2.5 px-3 whitespace-nowrap"><span class="px-2 py-0.5 rounded-md border text-[10px] font-bold ' + tag[1] + '">' + tag[0] + '</span></td><td class="py-2.5 px-3 text-slate-300 font-mono-num whitespace-nowrap">' + tLbl + ' · #' + s.originRank + '</td><td class="py-2.5 px-3 whitespace-nowrap"><span class="font-bold text-sky-300">' + dst + '</span><span class="text-emerald-400 font-mono-num font-bold ml-1">(+' + d + ' seats)</span></td><td class="py-2.5 px-3 font-mono-num font-bold whitespace-nowrap ' + (+pct >= 0 ? 'text-emerald-400' : 'text-rose-400') + '">$' + s.price.toFixed(2) + ' (' + (+pct >= 0 ? '+' : '') + pct + '%)</td><td class="py-2.5 pl-3 whitespace-nowrap">' + (ok ? '<span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[10px] font-bold">[' + s.action + '] · +' + s.roiMid + '% 90D</span>' : '<span class="px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-amber-400/30 text-[10px] font-semibold">🔒 Upgrade to ' + dst + ' for Live Signal</span>') + '</td></tr>';
        }).join('') + '</tbody></table></div>');
  }

  function renderUnifiedTierBars() {
    var prof = getActiveProfile(), allowed = new Set(prof.allowed);
    var onBar = document.getElementById('tierFilterBar');
    if (onBar) {
      onBar.innerHTML = TIER_TABS.map(t => {
        var ok = allowed.has(t.key), act = activeTierTab === t.key;
        var cls = act ? 'px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border bg-sky-500/20 text-sky-200 border-sky-400/60' : 'px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white';
        return '<button type="button" data-wse-tier="' + t.key + '" ' + (ok ? '' : 'disabled') + ' class="' + cls + '" style="opacity:' + (ok ? '1' : '0.25') + ';pointer-events:' + (ok ? 'auto' : 'none') + ';" title="' + (ok ? 'View ' + t.label : 'Locked — ' + prof.badge + ' does not include ' + t.short) + '">' + t.short + '</button>';
      }).join('');
      onBar.querySelectorAll('[data-wse-tier]').forEach(b => b.addEventListener('click', () => { if (prof.allowed.includes(b.dataset.wseTier)) { activeTierTab = b.dataset.wseTier; syncAllViews(false); } }));
    }
    var offBar = document.getElementById('sleeveFilterBar');
    if (offBar) {
      offBar.innerHTML = TIER_TABS.map(t => {
        var ok = allowed.has(t.key), act = activeTierTab === t.key;
        return '<button type="button" data-wse-tier="' + t.key + '" ' + (ok ? '' : 'disabled') + ' class="story-chip ' + (act ? 'is-active' : '') + '" style="opacity:' + (ok ? '1' : '0.25') + ';pointer-events:' + (ok ? 'auto' : 'none') + ';" title="' + (ok ? 'View ' + t.label : 'Locked — ' + prof.badge + ' does not include ' + t.short) + '">' + t.label + '</button>';
      }).join('');
      offBar.querySelectorAll('[data-wse-tier]').forEach(b => b.addEventListener('click', () => { if (prof.allowed.includes(b.dataset.wseTier)) { activeTierTab = b.dataset.wseTier; syncAllViews(false); } }));
    }
  }
  window.__WSE_RENDER_SLEEVE_BAR__ = renderUnifiedTierBars;

  function syncNewsScope(prof) {
    if (typeof STATE === 'undefined' || !prof) return;
    if (!window.__WSE_MASTER_NEWS__ && Array.isArray(STATE.newsWireItems) && STATE.newsWireItems.length) window.__WSE_MASTER_NEWS__ = STATE.newsWireItems.slice();
    if (!window.__WSE_MASTER_BULLHORN__ && Array.isArray(STATE.bullhornItems) && STATE.bullhornItems.length) window.__WSE_MASTER_BULLHORN__ = STATE.bullhornItems.slice();
    var apoOnly = prof.allowed.includes('APO_COINS') && !prof.allowed.includes('ALL');
    var rx = /\b(BTC|ETH|SOL|LINK|SUI|HYPE|ZEC|TRX|AAVE|XRP|LTC|BNB|PAXG|MSTR|IREN|RIOT|GLXY|BMNR|VCX|CRYPTO|BITCOIN|ETHEREUM|TOKEN|MNAV|TREASURY|ETF)\b/i;
    if (apoOnly) {
      var mn = (window.__WSE_MASTER_NEWS__ || []).filter(n => rx.test(JSON.stringify(n)));
      STATE.newsWireItems = mn.length ? mn : [{ id: 'apo-1', cat: 'APOPHIS CRYPTO', title: 'Spot Crypto Index Funds & DAT mNAV Spread Audit', summary: 'AGT-APOPHIS flags sub-0.85x mNAV treasury discounts alongside spot inflows.', timeAgo: '18m ago', l0Tickers: ['BTC','ETH','SOL','VCX'] }];
      var mb = (window.__WSE_MASTER_BULLHORN__ || []).filter(b => rx.test(JSON.stringify(b)));
      STATE.bullhornItems = mb.length ? mb : [{ tkr: 'BTC', days: 'MON', title: 'Spot Crypto ETF & Treasury mNAV Flow Audit', cat: 'CRYPTO FLOW', l0Tickers: ['BTC','ETH','MSTR'] }];
      return;
    }
    var maxM = Math.max(0, ...prof.allowed.map(k => MIN_ORD[k] || 0)), sm = Object.fromEntries(canonical113.map(s => [s.tkr, s]));
    var okTkr = sym => { if (prof.allowed.includes('ALL')) return true; var s = sm[String(sym || '').toUpperCase()]; if (!s) return true; var l = MIN_ORD[s.tier] || 0; return l > 0 && l < maxM; };
    if (window.__WSE_MASTER_NEWS__) STATE.newsWireItems = window.__WSE_MASTER_NEWS__.map(n => Object.assign({}, n, { l0Tickers: Array.isArray(n.l0Tickers) ? n.l0Tickers.filter(okTkr) : [] }));
    if (window.__WSE_MASTER_BULLHORN__) STATE.bullhornItems = window.__WSE_MASTER_BULLHORN__.map(b => Object.assign({}, b, { l0Tickers: Array.isArray(b.l0Tickers) ? b.l0Tickers.filter(okTkr) : [] }));
  }

  function syncAllViews(resetTab) {
    if (isInSync) return;
    installHooks();
    var ezTxt = document.getElementById('ezModeText');
    if (ezTxt && typeof STATE !== 'undefined') ezTxt.textContent = STATE.ezMode ? 'EZ Mode: ON' : 'EZ Mode: OFF';
    var prof = getActiveProfile(), pKey = prof.email + '|' + prof.badge + '|' + prof.defaultTab;
    isInSync = true;
    try {
      var switched = pKey !== lastProfileKey; lastProfileKey = pKey;
      if (resetTab || switched || !prof.allowed.includes(activeTierTab)) activeTierTab = prof.defaultTab;
      if (typeof STATE !== 'undefined') { STATE.isAdminSession = !!prof.isAdmin; STATE.userTier = prof.defaultTab; STATE.allowedTiers = prof.allowed; }
      var hh = document.getElementById('hubProfileHandle'), hp = document.getElementById('hubProfileTierPill');
      if (hh) hh.textContent = prof.name; if (hp) hp.textContent = prof.badge;
      document.querySelectorAll('header span,header div,nav span,nav div').forEach(el => {
        if (el.children.length !== 0 || el.closest('table,tbody,#wseEzOffTableModule')) return;
        var tx = el.textContent.trim();
        if (tx === 'WSE_Trader' || tx.startsWith('Test Sub') || tx === 'Tony Sub' || tx === 'Tony Admin' || tx === 'Inactive Sub' || tx === 'Preview Session') el.textContent = prof.name;
        else if (/^(L5|L4|L3|L2|L1|E115|HALLEY|APOPHIS|ADMIN|CFO|BILLING|CANCELED|BETA)\s*[•·]/i.test(tx) && tx.length < 38) el.textContent = (tx.includes('ACTIVE') && !prof.isBroken) ? (prof.badge + ' • ACTIVE') : prof.badge;
      });
      ['wsAdminPill','wsCfoPill','workspacePillsBar'].forEach(id => { var e = document.getElementById(id); if (e) e.classList.toggle('hidden', !prof.isAdmin); });

      var activeSeats = getEntitledSeatsForTab(prof, activeTierTab), allUserSeats = getAllEntitledSeats(prof);
      var br = window.__WSE_EZ_OFF_BRIDGE__;
      if (br && br.ezState) {
        br.ezState.sleeveFilter = 'ALL';
        if (activeTierTab === 'ALL' && br.ezState.sortKey === 'rank') br.ezState.sortKey = 'pyramidIdx';
        else if (activeTierTab !== 'ALL' && br.ezState.sortKey === 'pyramidIdx') br.ezState.sortKey = 'rank';
        br.ezState.roster = activeSeats.map(toEzOffRow);
        br.renderEzOffTable();
      }
      if (typeof TICKERS !== 'undefined' && Array.isArray(TICKERS) && typeof window.__WSE_ORIG_RENDER_PLAYBOOK__ === 'function') {
        var prev = STATE.selectedTierFilter;
        TICKERS.length = 0; TICKERS.push(...activeSeats.map(toEzOnTicker)); STATE.selectedTierFilter = 'ALL';
        window.__WSE_ORIG_RENDER_PLAYBOOK__();
        TICKERS.length = 0; TICKERS.push(...allUserSeats.map(toEzOnTicker)); STATE.selectedTierFilter = prev;
      }
      syncNewsScope(prof);
      renderUnifiedTierBars();
      decorateRenderedTables(activeSeats, prof);
    } finally { isInSync = false; }
  }

  function hydrateCanonical113() {
    var urls = ['./backups/verified_tape.json', 'https://raw.githubusercontent.com/tonybrelandmobile-lang/wse-sentinel-os/main/backups/verified_tape.json'], idx = 0;
    var apply = raw => {
      if (!raw || typeof raw !== 'object') return;
      var map = {}, rev = loadRevoked(), chg = false;
      (Array.isArray(raw) ? raw : Object.keys(raw).map(k => Object.assign({ tkr: k }, raw[k]))).forEach(it => {
        var s = String(it?.tkr || it?.ticker || it?.symbol || '').toUpperCase().trim(); if (s) map[s] = it;
      });
      canonical113.forEach(seat => {
        var q = map[seat.tkr]; if (!q) return;
        var p = Number(q.price ?? q.spot ?? q.close ?? q.last ?? q.last_price); if (isFinite(p) && p > 0) seat.price = p;
        if (isFinite(Number(q.chg ?? q.change_pct))) seat.chg = Number(q.chg ?? q.change_pct);
        if (isFinite(Number(q.zgap))) seat.zgap = Number(q.zgap);
        if (isFinite(Number(q.rgap))) seat.rgap = Number(q.rgap);
        if (isFinite(Number(q.rvol_10d ?? q.rvol))) seat.rvol = Number(q.rvol_10d ?? q.rvol);
        if (Array.isArray(q.ss_icons) && q.ss_icons.length) seat.icons = q.ss_icons;
        if (q.opt_mkt_display) seat.optMkt = q.opt_mkt_display;
        if (q.retail_chatter && typeof q.retail_chatter === 'object') seat.retailChatter = q.retail_chatter;
        if (q.move_dir) seat.moveDir = String(q.move_dir).toUpperCase();
        if (q.last_move_at) seat.movedAt = q.last_move_at;
        if (MIN_ORD[seat.tier] && seat.originRank && seat.rank > seat.originRank && !seat.wowRevoked) { seat.wowRevoked = true; rev.add(seat.tkr); chg = true; }
      });
      if (chg) saveRevoked(rev);
      syncAllViews(false);
    };
    var next = () => {
      if (idx >= urls.length) {
        var tok = getStoredAccessToken();
        if (!tok) return; // Skip unauthenticated FORCE RLS table probe
        var u = window.WSE_SUPABASE_URL || ('https://' + SB_HOST);
        fetch(u + '/rest/v1/live_quotes?select=*', { cache: 'no-store', headers: { apikey: SB_PUB_KEY, Authorization: 'Bearer ' + tok } })
          .then(r => r.ok ? r.json() : []).then(apply).catch(() => {});
        return;
      }
      fetch(urls[idx++], { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => apply(d && (d.quotes || d.plays || d))).catch(next);
    };
    next();
  }

  window.WSE_ASSIST_AGENT = {
    owner: 'AGT-ASSIST',
    getTierNewsletterReport: function (tk) {
      var u = String(tk || 'L1').toUpperCase(), lvl = MIN_ORD[u] || 0;
      var h = u === 'APOPHIS' ? canonical113.filter(s => s.tier === 'APO_COINS' || s.tier === 'APO_TKRS') : (u === 'L5' ? getApex13Seats() : canonical113.filter(s => s.tier === u));
      return {
        agent: 'AGT-ASSIST', generatedAtEst: new Date().toISOString(), editionTier: u, holdingsCount: h.length,
        activeHoldings: h.map(s => ({ tkr: s.tkr, rank: s.rank, action: s.action, price: s.price, roi90dEst: s.roiMid, slotArrow: getSlotArrow(s) })),
        originWowClimbers: lvl ? canonical113.filter(s => s.originTier === u && !s.wowRevoked && (MIN_ORD[s.tier] || 0) > lvl && s.rank < s.originRank) : [],
        originStepDownsAndRevoked: lvl ? canonical113.filter(s => s.originTier === u && (s.wowRevoked || s.rank > s.originRank || s.moveDir === 'DOWN')) : [],
        disclosure: 'Impersonal financial newsletter & model portfolio report (15 U.S.C. § 80b-2(a)(11)(D)). Not individualized investment advice.'
      };
    },
    getAllMonthlyNewsletters: function () { return ['L5','L4','L3','L2','L1','E115','HALLEY','APOPHIS'].map(k => this.getTierNewsletterReport(k)); }
  };

  function scheduleDecorate() {
    if (rafPending) return; rafPending = true;
    requestAnimationFrame(() => { rafPending = false; var p = getActiveProfile(); decorateRenderedTables(getEntitledSeatsForTab(p, activeTierTab), p); });
  }

  function installHooks() {
    if (typeof window.renderPlaybookTable === 'function' && !window.renderPlaybookTable.__wseWrapped) {
      window.__WSE_ORIG_RENDER_PLAYBOOK__ = window.renderPlaybookTable;
      var wp = function () {
        if (isInSync) { window.__WSE_ORIG_RENDER_PLAYBOOK__(); return; }
        var prof = getActiveProfile(), active = getEntitledSeatsForTab(prof, activeTierTab), all = getAllEntitledSeats(prof);
        isInSync = true;
        try {
          if (typeof TICKERS !== 'undefined' && Array.isArray(TICKERS)) {
            var prev = STATE.selectedTierFilter;
            TICKERS.length = 0; TICKERS.push(...active.map(toEzOnTicker)); STATE.selectedTierFilter = 'ALL';
            window.__WSE_ORIG_RENDER_PLAYBOOK__();
            TICKERS.length = 0; TICKERS.push(...all.map(toEzOnTicker)); STATE.selectedTierFilter = prev;
          } else window.__WSE_ORIG_RENDER_PLAYBOOK__();
          renderUnifiedTierBars(); decorateRenderedTables(active, prof);
        } finally { isInSync = false; }
      };
      wp.__wseWrapped = true; window.renderPlaybookTable = wp;
    }
    if (typeof window.renderMemberHub === 'function' && !window.renderMemberHub.__wseWrapped) {
      window.__WSE_ORIG_RENDER_HUB__ = window.renderMemberHub;
      var wh = function () { var r = window.__WSE_ORIG_RENDER_HUB__.apply(this, arguments); if (!isInSync) { var p = getActiveProfile(); renderUnifiedTierBars(); decorateRenderedTables(getEntitledSeatsForTab(p, activeTierTab), p); } return r; };
      wh.__wseWrapped = true; window.renderMemberHub = wh;
    }
    if (typeof window.toggleEzMode === 'function' && !window.toggleEzMode.__wseWrapped) {
      window.__WSE_ORIG_TOGGLE_EZ__ = window.toggleEzMode;
      var wt = function () { var r = window.__WSE_ORIG_TOGGLE_EZ__.apply(this, arguments); syncAllViews(false); return r; };
      wt.__wseWrapped = true; window.toggleEzMode = wt;
    }
    if (typeof window.switchWorkspace === 'function' && !window.switchWorkspace.__wseWrapped) {
      window.__WSE_ORIG_SWITCH_WS__ = window.switchWorkspace;
      var ws = function () { var r = window.__WSE_ORIG_SWITCH_WS__.apply(this, arguments); syncAllViews(false); return r; };
      ws.__wseWrapped = true; window.switchWorkspace = ws;
    }
    var mod = document.getElementById('wseEzOffTableModule');
    if (mod && !window.__WSE_EZOFF_EVENTS__) {
      window.__WSE_EZOFF_EVENTS__ = true;
      mod.addEventListener('click', scheduleDecorate, { passive: true });
      mod.addEventListener('input', scheduleDecorate, { passive: true });
    }
  }

  initCanonical113();
  window.applyWseUserEntitlements = function () { syncAllViews(false); scheduleDecorate(); };
  var boot = function () {
    installHooks();
    if (window.WSE_EZ_OFF_TABLE?.renderAll && !window.__WSE_EZ_OFF_BRIDGE__) window.WSE_EZ_OFF_TABLE.renderAll();
    syncAllViews(true);
    hydrateCanonical113();
  };
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot); else boot();
  setInterval(function () {
    var p = getActiveProfile(), k = p.email + '|' + p.badge + '|' + p.defaultTab;
    if (k !== lastProfileKey || !document.querySelector('#tierFilterBar [data-wse-tier]')) syncAllViews(k !== lastProfileKey);
  }, 600);
})();
/* === END OF wse_pyramid_enforcer.js === */ 
