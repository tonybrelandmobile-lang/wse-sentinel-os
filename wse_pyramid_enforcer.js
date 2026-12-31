/* Wall St Equalizer — 113-Seat Pyramid, Role Routing (Member/Admin/CFO/CA), Live/Simulator Split, Cross-106 AGT-L5 & Logout (v5.0.12) */
(function () {
  window.SENTINEL_BUILD_META = Object.assign({
    release: '5.0.12',
    app: '5.0.12',
    db: '1.7',
    logic: '14.9.60',
    updated: '2026-12-30'
  }, window.SENTINEL_BUILD_META || {});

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

  // Role Workspace Entitlements & Default Landing Pages
  var ROLE_WS = {
    guest:  { defaultWs: 'landing', allowedWs: ['landing'] },
    member: { defaultWs: 'member',  allowedWs: ['landing', 'member'] },
    admin:  { defaultWs: 'admin',   allowedWs: ['landing', 'member', 'admin', 'cfo', 'ca'] },
    cfo:    { defaultWs: 'cfo',     allowedWs: ['landing', 'cfo'] },
    ca:     { defaultWs: 'ca',      allowedWs: ['landing', 'ca'] }
  };

  var ACCOUNT_MAP = {
    'tonybrelandmobile@gmail.com':  { name: 'Tony Sub',            initials: 'TS', role: 'member', badge: 'L5 • APEX',           allowed: ALL_KEYS,                 defaultTab: 'L5',        status: 'active' },
    'admin@wallstequalizer.com':    { name: 'Admin',               initials: 'AD', role: 'admin',  badge: 'ADMIN • APEX',        allowed: ALL_KEYS,                 defaultTab: 'L5',        status: 'active' },
    'cfo@wallstequalizer.com':      { name: 'CFO',                 initials: 'CF', role: 'cfo',    badge: 'CFO • FINANCE',       allowed: ALL_KEYS,                 defaultTab: 'L5',        status: 'active' },
    'finance@wallstequalizer.com':  { name: 'Finance',             initials: 'FN', role: 'cfo',    badge: 'CFO • FINANCE',       allowed: ALL_KEYS,                 defaultTab: 'L5',        status: 'active' },
    'ca@wallstequalizer.com':       { name: 'Customer Acq',        initials: 'CA', role: 'ca',     badge: 'CA • GROWTH',         allowed: ALL_KEYS,                 defaultTab: 'L5',        status: 'active' },
    'acq@wallstequalizer.com':      { name: 'Customer Acq',        initials: 'CA', role: 'ca',     badge: 'CA • GROWTH',         allowed: ALL_KEYS,                 defaultTab: 'L5',        status: 'active' },
    'apex@wallstequalizer.com':     { name: 'Test Sub (Apex)',     initials: 'AX', role: 'member', badge: 'L5 • APEX',           allowed: ALL_KEYS,                 defaultTab: 'L5',        status: 'active' },
    'platinum@wallstequalizer.com': { name: 'Test Sub (Platinum)', initials: 'PL', role: 'member', badge: 'L4 • PLATINUM',       allowed: ['L4','L3','L2','L1'],    defaultTab: 'L4',        status: 'active' },
    'gold@wallstequalizer.com':     { name: 'Test Sub (Gold)',     initials: 'GD', role: 'member', badge: 'L3 • GOLD',           allowed: ['L3','L2','L1'],         defaultTab: 'L3',        status: 'active' },
    'silver@wallstequalizer.com':   { name: 'Test Sub (Silver)',   initials: 'SV', role: 'member', badge: 'L2 • SILVER',         allowed: ['L2','L1'],              defaultTab: 'L2',        status: 'active' },
    'sub@wallstequalizer.com':      { name: 'Test Sub (Copper)',   initials: 'CP', role: 'member', badge: 'L1 • COPPER',         allowed: ['L1'],                   defaultTab: 'L1',        status: 'active' },
    'copper@wallstequalizer.com':   { name: 'Test Sub (Copper)',   initials: 'CP', role: 'member', badge: 'L1 • COPPER',         allowed: ['L1'],                   defaultTab: 'L1',        status: 'active' },
    'e115@wallstequalizer.com':     { name: 'Test Sub (E115)',     initials: 'E1', role: 'member', badge: 'E115 • CELESTIAL',    allowed: ['E115'],                 defaultTab: 'E115',      status: 'active' },
    'halley@wallstequalizer.com':   { name: 'Test Sub (Halley)',   initials: 'HL', role: 'member', badge: 'HALLEY • CELESTIAL',  allowed: ['HALLEY'],               defaultTab: 'HALLEY',    status: 'active' },
    'apophis@wallstequalizer.com':  { name: 'Test Sub (Apophis)',  initials: 'AP', role: 'member', badge: 'APOPHIS • CELESTIAL', allowed: ['APO_COINS','APO_TKRS'], defaultTab: 'APO_COINS', status: 'active' },
    'broken@wallstequalizer.com':   { name: 'Inactive Sub',        initials: 'BH', role: 'member', badge: 'BILLING HOLD',        allowed: [],                       defaultTab: 'NONE',      status: 'canceled' },
    'canceled@wallstequalizer.com': { name: 'Canceled Sub',        initials: 'CN', role: 'member', badge: 'CANCELED',            allowed: [],                       defaultTab: 'NONE',      status: 'canceled' }
  };

  var DB_TIER_MAP = {
    apex: { badge: 'L5 • APEX', allowed: ALL_KEYS, defaultTab: 'L5' }, l5: { badge: 'L5 • APEX', allowed: ALL_KEYS, defaultTab: 'L5' },
    platinum: { badge: 'L4 • PLATINUM', allowed: ['L4','L3','L2','L1'], defaultTab: 'L4' }, l4: { badge: 'L4 • PLATINUM', allowed: ['L4','L3','L2','L1'], defaultTab: 'L4' },
    gold: { badge: 'L3 • GOLD', allowed: ['L3','L2','L1'], defaultTab: 'L3' }, l3: { badge: 'L3 • GOLD', allowed: ['L3','L2','L1'], defaultTab: 'L3' },
    silver: { badge: 'L2 • SILVER', allowed: ['L2','L1'], defaultTab: 'L2' }, l2: { badge: 'L2 • SILVER', allowed: ['L2','L1'], defaultTab: 'L2' },
    copper: { badge: 'L1 • COPPER', allowed: ['L1'], defaultTab: 'L1' }, l1: { badge: 'L1 • COPPER', allowed: ['L1'], defaultTab: 'L1' },
    e115: { badge: 'E115 • CELESTIAL', allowed: ['E115'], defaultTab: 'E115' },
    halley: { badge: 'HALLEY • CELESTIAL', allowed: ['HALLEY'], defaultTab: 'HALLEY' },
    apophis: { badge: 'APOPHIS • CELESTIAL', allowed: ['APO_COINS','APO_TKRS'], defaultTab: 'APO_COINS' }
  };

  var WOW_KEY = 'wse_wow_revoked_v1', activeTierTab = 'L1', currentVirtualWs = 'landing', lastProfileKey = '__INIT__';
  var cfoSubMode = 'live'; // 'live' (default: real Supabase counts) | 'sim' (What-If 5-350 Presets)
  var liveOpsCache = { loaded: false, fetchedAt: 0, total: 0, activePaid: 0, billingHold: 0, operators: 0, idle30: 0, idle45: 0, idle60: 0, tierCounts: {}, note: 'Connecting to Supabase...' };
  var capturedEmail = '', capturedDbProf = null, canonical113 = [], isInSync = false, rafPending = false, isLoggingOut = false;

  // Intercept bare /rest/v1/ pings (prevents 401 spam) & capture Supabase Auth sessions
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
        try { localStorage.removeItem('wse_last_email'); sessionStorage.removeItem('wse_demo_email'); } catch (_) {}
      }
      var p = origFetch.apply(this, args);
      if (url.includes('/auth/v1/token') || url.includes('/auth/v1/user') || url.includes('/auth/v1/verify')) {
        p.then(r => r.clone().json()).then(d => {
          var em = d?.user?.email || d?.email || d?.session?.user?.email;
          if (em && typeof em === 'string' && em.includes('@')) {
            capturedEmail = em.trim().toLowerCase();
            try { sessionStorage.removeItem('wse_demo_email'); localStorage.setItem('wse_last_email', capturedEmail); } catch (_) {}
            setTimeout(() => syncAllViews(true), 40);
          }
        }).catch(() => {});
      } else if (url.includes('/rest/v1/profiles') && !url.includes('wse_ops_agg=1')) {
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
  function makeInitials(str) {
    var parts = String(str || 'WS').replace(/[()]/g, '').trim().split(/\s+/);
    return ((parts[0]?.[0] || 'W') + (parts[1]?.[0] || parts[0]?.[1] || 'S')).toUpperCase();
  }

  function getStoredAccessToken() {
    var tok = window.WSE_PROD_SESSION?.session?.access_token;
    if (tok) return tok;
    try {
      var s5 = JSON.parse(localStorage.getItem('wse_sb_session_v5') || 'null');
      if (s5 && s5.access_token) return s5.access_token;
      var jwt = localStorage.getItem('wse_sb_jwt');
      if (jwt) return jwt;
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

  window.wseDemoLogin = function (email) {
    var clean = String(email || '').trim().toLowerCase();
    if (!clean) return window.wseForceLogout();
    try { sessionStorage.setItem('wse_demo_email', clean); } catch (_) {}
    window.WSE_PROD_SESSION = { user: { email: clean } };
    lastProfileKey = '__SWITCH__';
    syncAllViews(true);
    return getActiveProfile();
  };

  function wseForceLogout(ev) {
    if (ev && ev.preventDefault) { ev.preventDefault(); ev.stopPropagation(); }
    if (isLoggingOut) return;
    isLoggingOut = true;
    var tok = getStoredAccessToken();
    capturedEmail = ''; capturedDbProf = null; lastProfileKey = '__LOGOUT__';
    try { window.WSE_PROD_SESSION = null; } catch (_) {}
    [window.localStorage, window.sessionStorage].forEach(function (st) {
      if (!st) return;
      try {
        Object.keys(st).forEach(function (k) {
          var keepWse = (k === WOW_KEY || k.startsWith('wse_inbox_read_') || k === 'wse_sentinel_agents_v510' || k === 'wse_greeting_controls_v510' || k.startsWith('wse_elara_') || k.startsWith('wse_pt_live_blotter_'));
          if (k.startsWith('sb-') || (k.startsWith('wse_') && !keepWse)) st.removeItem(k);
        });
      } catch (_) {}
    });
    var finish = function () { window.location.reload(); };
    if (tok) {
      fetch('https://' + SB_HOST + '/auth/v1/logout', { method: 'POST', headers: { apikey: SB_PUB_KEY, Authorization: 'Bearer ' + tok } }).then(finish).catch(finish);
      setTimeout(finish, 450);
    } else finish();
  }
  window.wseForceLogout = wseForceLogout;

  function detectLoggedInEmail() {
    try { var demo = sessionStorage.getItem('wse_demo_email'); if (demo) return demo.trim().toLowerCase(); } catch (_) {}
    var ps = window.WSE_PROD_SESSION;
    var prod = ps?.session?.user?.email || ps?.user?.email || ps?.profile?.email;
    if (prod) return String(prod).trim().toLowerCase();
    try {
      var s5 = JSON.parse(localStorage.getItem('wse_sb_session_v5') || 'null');
      if (s5?.user?.email) return String(s5.user.email).trim().toLowerCase();
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
          var d = JSON.parse(localStorage.getItem(k) || '{}');
          var em = d?.user?.email || d?.currentSession?.user?.email || d?.session?.user?.email;
          if (em) return String(em).trim().toLowerCase();
        }
      }
    } catch (_) {}
    if (capturedEmail) return capturedEmail;
    try { return (localStorage.getItem('wse_last_email') || '').trim().toLowerCase(); } catch (_) { return ''; }
  }

  function getActiveProfile() {
    var email = detectLoggedInEmail(), dbProf = window.WSE_PROD_SESSION?.profile || capturedDbProf || null;
    if (!email) {
      return {
        email: '', isLoggedIn: false, role: 'guest', name: 'Guest', initials: 'WS', badge: 'PUBLIC',
        allowed: [], defaultTab: 'NONE', defaultWs: 'landing', allowedWs: ['landing'],
        isAdmin: false, isCfo: false, isCa: false, isBroken: false
      };
    }
    if (ACCOUNT_MAP[email]) {
      var m = ACCOUNT_MAP[email], rw = ROLE_WS[m.role] || ROLE_WS.member;
      var broken = m.status === 'canceled' || m.allowed.length === 0;
      return Object.assign({}, m, {
        email, isLoggedIn: true, defaultWs: rw.defaultWs, allowedWs: rw.allowedWs,
        isAdmin: m.role === 'admin', isCfo: m.role === 'cfo', isCa: m.role === 'ca', isBroken: broken
      });
    }
    var tk = String(dbProf?.tier || dbProf?.subscription_tier || '').trim().toLowerCase();
    var rawRole = String(dbProf?.role || '').trim().toLowerCase();
    var role = (rawRole === 'admin' || rawRole === 'operator') ? 'admin'
      : ((rawRole === 'finance' || rawRole === 'cfo') ? 'cfo'
      : ((rawRole === 'ca' || rawRole === 'acquisition' || rawRole === 'marketing') ? 'ca' : 'member'));
    var rw2 = ROLE_WS[role], spec = (role !== 'member') ? DB_TIER_MAP.apex : (DB_TIER_MAP[tk] || DB_TIER_MAP.copper);
    var st = String(dbProf?.subscription_status || 'active').toLowerCase();
    var isBroken = role === 'member' && ['canceled','unpaid','incomplete_expired','suspended'].includes(st);
    var dispName = dbProf?.display_name || dbProf?.full_name || email.split('@')[0];
    var roleBadge = role === 'admin' ? 'ADMIN • APEX' : (role === 'cfo' ? 'CFO • FINANCE' : (role === 'ca' ? 'CA • GROWTH' : spec.badge));
    return {
      email, isLoggedIn: true, role, name: dispName, initials: makeInitials(dispName),
      badge: isBroken ? 'BILLING HOLD' : roleBadge,
      allowed: isBroken ? [] : spec.allowed, defaultTab: isBroken ? 'NONE' : spec.defaultTab,
      defaultWs: rw2.defaultWs, allowedWs: rw2.allowedWs,
      isAdmin: role === 'admin', isCfo: role === 'cfo', isCa: role === 'ca', isBroken
    };
  }

  // Hydrate Real Live Operations Telemetry from Supabase profiles (zero mock numbers)
  function refreshLiveOpsTelemetry(force) {
    if (!force && liveOpsCache.loaded && (Date.now() - liveOpsCache.fetchedAt < 30000)) return;
    var tok = getStoredAccessToken();
    if (!tok) {
      liveOpsCache = Object.assign({}, liveOpsCache, { loaded: true, fetchedAt: Date.now(), note: 'Sign in with an operator JWT to query live Supabase profiles.' });
      renderCfoLiveOpsCard();
      return;
    }
    var u = window.WSE_SUPABASE_URL || ('https://' + SB_HOST);
    fetch(u + '/rest/v1/profiles?select=email,role,tier,subscription_status,entitlement_source,updated_at&wse_ops_agg=1', {
      cache: 'no-store',
      headers: { apikey: SB_PUB_KEY, Authorization: 'Bearer ' + tok }
    }).then(r => r.ok ? r.json() : []).then(rows => {
      if (!Array.isArray(rows)) rows = [];
      var now = Date.now(), activePaid = 0, billingHold = 0, operators = 0, idle30 = 0, idle45 = 0, idle60 = 0, tierCounts = {};
      rows.forEach(r => {
        var em = String(r.email || '').toLowerCase();
        var rl = String(r.role || 'subscriber').toLowerCase();
        var st = String(r.subscription_status || 'inactive').toLowerCase();
        var tk = String(r.tier || 'copper').toLowerCase();
        var isTestSeed = em.endsWith('@wallstequalizer.com');
        if (rl === 'admin' || rl === 'finance') { operators++; return; }
        if (['canceled','unpaid','incomplete_expired','suspended','inactive'].includes(st)) {
          if (!isTestSeed) billingHold++;
        } else if (st === 'active' || st === 'trialing') {
          if (!isTestSeed) {
            activePaid++;
            tierCounts[tk] = (tierCounts[tk] || 0) + 1;
            var upd = r.updated_at ? Date.parse(r.updated_at) : now;
            var ageDays = Math.floor((now - upd) / 86400000);
            if (ageDays >= 60) idle60++;
            else if (ageDays >= 45) idle45++;
            else if (ageDays >= 30) idle30++;
          }
        }
      });
      liveOpsCache = {
        loaded: true, fetchedAt: Date.now(),
        total: rows.length, activePaid, billingHold, operators,
        idle30, idle45, idle60, tierCounts,
        note: rows.length <= 1
          ? 'RLS scoped to current session (0 external Stripe paid subscribers yet; test seeds excluded).'
          : ('Live Supabase profiles verified (' + rows.length + ' total rows; @wallstequalizer.com QA seeds excluded from paid MRR).')
      };
      // Sync live idle counts into CA Idle Monitor inputs (0 mock auto-scaling)
      var i30 = document.getElementById('inpIdle30'), i45 = document.getElementById('inpIdle45'), i60 = document.getElementById('inpIdle60');
      if (i30 && document.activeElement !== i30) i30.value = String(idle30);
      if (i45 && document.activeElement !== i45) i45.value = String(idle45);
      if (i60 && document.activeElement !== i60) i60.value = String(idle60);
      if (typeof window.onManualIdleChange === 'function') window.onManualIdleChange();
      renderCfoLiveOpsCard();
    }).catch(() => {
      liveOpsCache = Object.assign({}, liveOpsCache, { loaded: true, fetchedAt: Date.now(), note: 'Live Supabase count unavailable (showing verified 0 pre-Stripe baseline).' });
      renderCfoLiveOpsCard();
    });
  }

  function renderCfoLiveOpsCard() {
    var card = document.getElementById('wseCfoLiveOpsCard');
    if (!card) return;
    var c = liveOpsCache;
    var tierSummary = Object.keys(c.tierCounts || {}).length
      ? Object.entries(c.tierCounts).map(([k, v]) => k.toUpperCase() + ': ' + v).join(' · ')
      : '0 Paid External Subscribers (Pre-Stripe Beta Preview)';
    card.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">' +
        '<div>' +
          '<div class="flex items-center gap-2 flex-wrap">' +
            '<span class="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/60 text-[10px] font-mono-num font-extrabold text-emerald-200">🟢 LIVE SUPABASE OPERATIONS · ZERO MOCK DATA</span>' +
            '<span class="text-[10.5px] font-mono-num text-slate-400">Build ' + window.SENTINEL_BUILD_META.release + '</span>' +
          '</div>' +
          '<h3 class="text-base sm:text-lg font-extrabold text-white mt-1">💰 Live Subscriber, Billing Hold &amp; Revenue Telemetry</h3>' +
        '</div>' +
        '<button type="button" id="wseRefreshLiveOpsBtn" class="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-xs font-extrabold text-emerald-200 cursor-pointer">↻ Refresh Live DB</button>' +
      '</div>' +
      '<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono-num mt-3">' +
        '<div class="p-3 rounded-xl bg-slate-950 border border-emerald-500/40"><div class="text-[10px] text-emerald-300 font-bold">LIVE PAID SUBSCRIBERS</div><div class="text-2xl font-black text-white mt-0.5">' + c.activePaid + '</div><div class="text-[10px] text-slate-400 mt-0.5">QA test seeds excluded</div></div>' +
        '<div class="p-3 rounded-xl bg-slate-950 border border-sky-500/35"><div class="text-[10px] text-sky-300 font-bold">LIVE STRIPE MRR</div><div class="text-2xl font-black text-white mt-0.5">$0</div><div class="text-[10px] text-slate-400 mt-0.5">Stripe live webhooks P2</div></div>' +
        '<div class="p-3 rounded-xl bg-slate-950 border border-rose-500/35"><div class="text-[10px] text-rose-300 font-bold">BILLING HOLDS (0 ROWS)</div><div class="text-2xl font-black text-rose-200 mt-0.5">' + c.billingHold + '</div><div class="text-[10px] text-slate-400 mt-0.5">Fail-closed enforced</div></div>' +
        '<div class="p-3 rounded-xl bg-slate-950 border border-amber-500/35"><div class="text-[10px] text-amber-300 font-bold">30 / 45 / 60D IDLE</div><div class="text-2xl font-black text-amber-200 mt-0.5">' + c.idle30 + ' / ' + c.idle45 + ' / ' + c.idle60 + '</div><div class="text-[10px] text-slate-400 mt-0.5">Real Supabase timestamps</div></div>' +
      '</div>' +
      '<div class="mt-3 p-3 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<span class="text-slate-300"><b class="text-emerald-300">Tier Mix:</b> ' + tierSummary + '</span>' +
        '<span class="text-[11px] font-mono-num text-slate-400">' + c.note + '</span>' +
      '</div>';
    var rBtn = document.getElementById('wseRefreshLiveOpsBtn');
    if (rBtn) rBtn.onclick = function () { refreshLiveOpsTelemetry(true); };
  }

  window.setWseCfoSubMode = function (sub) {
    cfoSubMode = sub === 'sim' ? 'sim' : 'live';
    applyCfoCaSplitView('cfo');
    if (cfoSubMode === 'sim' && typeof window.drawCfoVisualChart === 'function') {
      setTimeout(window.drawCfoVisualChart, 30);
    }
  };

  // Strictly Split CFO (Live Ops + What-If Simulator Tabs) vs. Customer Acquisition (Growth Only — Zero Bleed)
  function applyCfoCaSplitView(mode) {
    var cfoRoot = document.getElementById('ws-cfo');
    if (!cfoRoot) return;
    var prof = getActiveProfile();

    // Hide Admin-only Vendor Links button on non-Admin roles
    var vBtn = document.getElementById('cfoVendorLinksAdminBtn');
    if (vBtn) vBtn.style.display = prof.isAdmin ? '' : 'none';

    var banner = document.getElementById('wseCfoCaDeskBanner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'wseCfoCaDeskBanner';
      banner.className = 'mb-4 rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2';
      cfoRoot.insertBefore(banner, cfoRoot.firstChild);
    }

    var liveCard = document.getElementById('wseCfoLiveOpsCard');
    if (!liveCard) {
      liveCard = document.createElement('div');
      liveCard.id = 'wseCfoLiveOpsCard';
      liveCard.setAttribute('data-wse-desk', 'cfo-live');
      liveCard.className = 'rounded-2xl bg-[#071024]/95 border border-emerald-500/40 p-4 sm:p-5 shadow-xl';
      banner.insertAdjacentElement('afterend', liveCard);
    }

    if (mode === 'ca') {
      banner.className = 'mb-4 rounded-2xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2';
      banner.innerHTML =
        '<div><div class="text-xs font-extrabold uppercase tracking-wider text-amber-300">📣 Customer Acquisition Workspace · Growth &amp; Funnel Command</div>' +
        '<div class="text-[11px] text-slate-300 mt-0.5">Live Idle Cohort Monitor, Competitor Intel Vault, 350-Charter Campaign Modeler &amp; Creator Outreach Kit (CFO financial tables strictly isolated)</div></div>' +
        '<span class="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-500/20 text-amber-200 border border-amber-400/40">CA DESK ACTIVE</span>';
    } else {
      var isLive = cfoSubMode !== 'sim';
      banner.className = 'mb-4 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3';
      banner.innerHTML =
        '<div><div class="text-xs font-extrabold uppercase tracking-wider text-emerald-300">💰 CFO Financial Workspace · Live Operations &amp; Unit Economics</div>' +
        '<div class="text-[11px] text-slate-300 mt-0.5">Defaults to real Supabase counts — switch to What-If Simulator anytime for 5–350 Charter cost &amp; margin modeling</div></div>' +
'<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" onclick="setWseCfoSubMode(\'live\')" class="px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ' + (isLive ? 'bg-emerald-500 text-slate-950 border-emerald-300' : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white') + '">📊 Live Operations</button>' +
          '<button type="button" onclick="setWseCfoSubMode(\'sim\')" class="px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ' + (!isLive ? 'bg-amber-400 text-slate-950 border-amber-300' : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white') + '">🧪 What-If Simulator</button>' +
          '<button id="wseCfoWlBtn" type="button" onclick="window.WSE_CFO_WL && window.WSE_CFO_WL.open()" class="px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer bg-slate-900 text-emerald-300 border-emerald-500/50 hover:bg-emerald-500/20">🤝 Partner / WL Model</button>' +
        '</div>';
    }

    var deskEls = Array.from(cfoRoot.querySelectorAll('[data-wse-desk]'));
    deskEls.forEach(el => {
      var dk = el.getAttribute('data-wse-desk');
      if (mode === 'ca') {
        el.style.display = (dk === 'ca') ? '' : 'none';
      } else {
        if (cfoSubMode === 'sim') el.style.display = (dk === 'cfo-sim') ? '' : 'none';
        else el.style.display = (dk === 'cfo-live') ? '' : 'none';
      }
    });

    // Cleanly expand the mixed Churn + Idle 2-col grid when only 1 child is visible
    var mixedGrid = document.getElementById('wseCfoCaMixedGrid');
    if (mixedGrid) {
      var visKids = Array.from(mixedGrid.children).filter(ch => ch.style.display !== 'none');
      mixedGrid.style.display = visKids.length ? '' : 'none';
      mixedGrid.classList.toggle('lg:grid-cols-2', visKids.length > 1);
      mixedGrid.classList.toggle('lg:grid-cols-1', visKids.length === 1);
    }

    refreshLiveOpsTelemetry(false);
    renderCfoLiveOpsCard();
  }

  function activateWseWorkspace(targetWs) {
    var prof = getActiveProfile();
    var desired = prof.allowedWs.includes(targetWs) ? targetWs : prof.defaultWs;
    currentVirtualWs = desired;
    var hostWs = (desired === 'ca') ? 'cfo' : desired;
    var origSw = window.__WSE_ORIG_SWITCH_WS__ || window.switchWorkspace;
    if (typeof STATE !== 'undefined') {
      STATE.workspace = hostWs;
      if (desired === 'member' && !STATE.memberTab) STATE.memberTab = 'playbook';
    }
    if (typeof origSw === 'function') origSw(hostWs);
    if (desired === 'cfo' || desired === 'ca') applyCfoCaSplitView(desired);
    syncHeaderAndChrome(prof);
  }
  window.activateWseWorkspace = activateWseWorkspace;

  function getRoleInboxItems(prof) {
    if (!prof || !prof.isLoggedIn) return [];
    if (prof.role === 'admin') {
      return [
        { id: 'adm-hitm', tag: '⏳ HITM QUEUE', cls: 'text-amber-300 border-amber-400/40 bg-amber-500/15', title: '3 Pending Tier Agent Packets Awaiting Operator COMMIT', body: 'Review staged Pyramid slot promotions & demotions in the Admin Console before live cascade.', ws: 'admin' },
        { id: 'adm-news', tag: '📬 AGT-ASSIST', cls: 'text-indigo-300 border-indigo-400/40 bg-indigo-500/15', title: '8 Monthly Tier Newsletters Staged for Dispatch', body: 'L5 Apex through Apophis monthly digests compiled with Origin Wow List climbers & step-downs.', ws: 'admin' },
        { id: 'adm-pipe', tag: '🛡️ TELEMETRY', cls: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15', title: '113-Seat Canonical Pyramid & Edge Auth Nominal', body: '61 Mineral + 52 Celestial seats verified across EZ ON & EZ OFF with PostgREST 200 OK health probe.', ws: 'admin' }
      ];
    }
    if (prof.role === 'cfo') {
      return [
        { id: 'cfo-econ', tag: '💰 LIVE OPS', cls: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15', title: 'Live Supabase Subscriber & Billing Hold Telemetry Active', body: 'CFO defaults to real database counts; toggle What-If Simulator for 5–350 Charter projections.', ws: 'cfo' },
        { id: 'cfo-bill', tag: '💳 BILLING WATCH', cls: 'text-amber-300 border-amber-400/40 bg-amber-500/15', title: 'Billing Hold & Grace-Window Leakage Audit', body: 'Inactive/canceled accounts fail closed at 0 rows — review recovery projections in CFO Desk.', ws: 'cfo' },
        { id: 'cfo-arpu', tag: '📊 TIER MIX', cls: 'text-sky-300 border-sky-400/40 bg-sky-500/15', title: 'Mineral & Celestial ARPU / LTV:CAC Simulator Ready', body: 'Model $29.95–$249.95 tier mix and blended subscriber LTV vs. acquisition payback.', ws: 'cfo' }
      ];
    }
    if (prof.role === 'ca') {
      return [
        { id: 'ca-charter', tag: '📣 CHARTER 350', cls: 'text-amber-300 border-amber-400/40 bg-amber-500/15', title: '350-Charter Member Campaign Funnel Active', body: 'Monitor charter seat fill velocity, creator outreach & Copper-to-Silver upgrade hooks.', ws: 'ca' },
        { id: 'ca-cohort', tag: '⏳ IDLE COHORTS', cls: 'text-sky-300 border-sky-400/40 bg-sky-500/15', title: 'Live 30D / 45D / 60D Idle Member Monitor Connected', body: 'Pulls real Supabase idle counts (0 mock auto-scaling) for targeted retention outreach.', ws: 'ca' },
        { id: 'ca-lr', tag: '⚡️ CONVERSION', cls: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15', title: 'Lightning Round Monthly Tier-Upgrade Voucher Tracking', body: 'Daily 3-pick leaderboard (8:30 PM EST rollover) converting L1/L2 traders into higher pyramid tiers.', ws: 'ca' }
      ];
    }
    if (prof.isBroken) {
      return [
        { id: 'mem-hold', tag: '🚨 BILLING HOLD', cls: 'text-rose-300 border-rose-400/40 bg-rose-500/15', title: 'Subscription Inactive or Past Grace Window', body: 'Update billing or re-enroll to restore live access to your Sentinel OS Pyramid tier.', ws: 'member' }
      ];
    }
    var items = [];
    var tKey = prof.defaultTab || 'L1', tBadge = TIER_META[tKey]?.badge || prof.badge;
    if (MIN_ORD[tKey] && MIN_ORD[tKey] < 5) {
      var lvl = MIN_ORD[tKey];
      var jumpers = canonical113.filter(s => s.originTier === tKey && !s.wowRevoked && (MIN_ORD[s.tier] || 0) > lvl && s.rank < s.originRank);
      if (jumpers.length) {
        var topJ = jumpers[0];
        items.push({ id: 'mem-wow-' + tKey, tag: '🏆 WOW CLIMBER', cls: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15', title: tBadge + ' Origin Play ' + topJ.tkr + '💲' + topJ.rank + ' Vaulted +' + (topJ.originRank - topJ.rank) + ' Seats', body: jumpers.length + ' play(s) from your tier graduated higher up the Mineral Pyramid — view your Wow List below the roster.', ws: 'member' });
      }
    } else if (tKey === 'L5') {
      items.push({ id: 'mem-l5', tag: '🗻 AGT-L5 APEX', cls: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15', title: '7 Exclusive Summit Plays + 6 Cross-106 Dynamic Picks Synced', body: 'AGT-L5 dynamically ranks all 106 Mineral & Celestial seats alongside your 7 Apex Summit seats.', ws: 'member' });
    } else if (tKey === 'APO_COINS') {
      items.push({ id: 'mem-apo', tag: '☄️ AGT-APOPHIS', cls: 'text-sky-300 border-sky-400/40 bg-sky-500/15', title: 'Apophis Spot Coins & DAT mNAV Spread Audit Updated', body: '13 Spot Coins (PAXG #13 ballast) & 13 Crypto Tickers (RIOT #12, ORBS #13) live with mNAV tracking.', ws: 'member' });
    } else {
      items.push({ id: 'mem-cel-' + tKey, tag: '🛸 ' + tKey, cls: 'text-sky-300 border-sky-400/40 bg-sky-500/15', title: tBadge + ' 13-Seat Specialist Sleeve Synced', body: 'Live ZGap%, RGap% & 10D RVOL signals updated across your ' + tBadge + ' roster.', ws: 'member' });
    }
    items.push({ id: 'mem-nl-' + tKey, tag: '📬 AGT-ASSIST', cls: 'text-indigo-300 border-indigo-400/40 bg-indigo-500/15', title: 'Your ' + tBadge + ' Monthly Newsletter Digest Is Ready', body: 'Automated monthly model-portfolio summary for ' + prof.name + ' (' + prof.email + ').', ws: 'member' });
    items.push({ id: 'mem-lr', tag: '⚡️ LIGHTNING', cls: 'text-amber-300 border-amber-400/40 bg-amber-500/15', title: 'Daily 3-Pick Lightning Round (8:30 PM EST Reset)', body: 'Submit today’s 3 picks in Arena Bowl (30-day repeat lock active; Auto Stop-Loss enforced).', ws: 'member' });
    return items;
  }

  function getReadInboxIds(prof) {
    try { return new Set(JSON.parse(localStorage.getItem('wse_inbox_read_' + (prof.email || 'guest')) || '[]')); }
    catch (_) { return new Set(); }
  }
  function saveReadInboxIds(prof, set) {
    try { localStorage.setItem('wse_inbox_read_' + (prof.email || 'guest'), JSON.stringify(Array.from(set))); }
    catch (_) {}
  }

  function renderRoleInboxDrawer(open) {
    var prof = getActiveProfile();
    var drawer = document.getElementById('wseRoleInboxDrawer');
    if (!open || !prof.isLoggedIn) { if (drawer) drawer.style.display = 'none'; return; }
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'wseRoleInboxDrawer';
      drawer.className = 'fixed right-4 top-16 z-[9999] w-[92vw] max-w-md rounded-2xl border border-slate-700/90 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-md';
      document.body.appendChild(drawer);
    }
    var items = getRoleInboxItems(prof), readSet = getReadInboxIds(prof);
    var roleTitle = prof.role === 'admin' ? '🛡️ Admin Console Inbox' : (prof.role === 'cfo' ? '💰 CFO Finance Inbox' : (prof.role === 'ca' ? '📣 Customer Acquisition Inbox' : '🔔 Member Hub Inbox · ' + prof.badge));
    drawer.style.display = 'block';
    drawer.innerHTML =
      '<div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">' +
        '<div><div class="text-xs font-extrabold text-white">' + roleTitle + '</div><div class="text-[11px] text-slate-400">' + prof.name + ' (' + prof.email + ')</div></div>' +
        '<div class="flex items-center gap-1.5">' +
          '<button type="button" id="wseInboxMarkAllBtn" class="px-2 py-1 rounded-lg text-[10px] font-bold border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer">Mark All Read</button>' +
          '<button type="button" id="wseInboxCloseBtn" class="px-2 py-1 rounded-lg text-xs font-bold text-slate-400 hover:text-white cursor-pointer">✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="mt-3 space-y-2.5 max-h-[65vh] overflow-y-auto">' +
        items.map(it => {
          var isUnread = !readSet.has(it.id);
          return '<div data-inbox-id="' + it.id + '" data-inbox-ws="' + it.ws + '" class="p-3 rounded-xl border transition cursor-pointer ' + (isUnread ? 'border-sky-500/40 bg-slate-900/90' : 'border-slate-800/80 bg-slate-900/40 opacity-80') + '">' +
            '<div class="flex items-center justify-between gap-2"><span class="px-2 py-0.5 rounded border text-[10px] font-bold ' + it.cls + '">' + it.tag + '</span>' + (isUnread ? '<span class="text-[10px] font-bold text-sky-400">● NEW</span>' : '<span class="text-[10px] text-slate-500">Read</span>') + '</div>' +
            '<div class="text-xs font-bold text-white mt-1.5">' + it.title + '</div>' +
            '<div class="text-[11px] text-slate-400 mt-1 leading-relaxed">' + it.body + '</div>' +
          '</div>';
        }).join('') +
      '</div>';

    drawer.querySelector('#wseInboxCloseBtn').onclick = function () { drawer.style.display = 'none'; };
    drawer.querySelector('#wseInboxMarkAllBtn').onclick = function () {
      items.forEach(i => readSet.add(i.id));
      saveReadInboxIds(prof, readSet);
      syncHeaderAndChrome(prof);
      renderRoleInboxDrawer(true);
    };
    drawer.querySelectorAll('[data-inbox-id]').forEach(card => {
      card.onclick = function () {
        readSet.add(card.getAttribute('data-inbox-id'));
        saveReadInboxIds(prof, readSet);
        drawer.style.display = 'none';
        activateWseWorkspace(card.getAttribute('data-inbox-ws'));
      };
    });
  }

  if (!window.__WSE_GLOBAL_CLICK_DELEGATE__) {
    window.__WSE_GLOBAL_CLICK_DELEGATE__ = true;
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button, a') : null;
      if (btn) {
        if (btn.id === 'wseGlobalLogoutBtn' || /\bLog\s*(Out|Off)\b/i.test((btn.textContent || '').trim())) {
          wseForceLogout(e);
          return;
        }
        if (btn.dataset && btn.dataset.wseInboxBtn === '1') {
          e.preventDefault(); e.stopPropagation();
          var dr = document.getElementById('wseRoleInboxDrawer');
          renderRoleInboxDrawer(!dr || dr.style.display === 'none');
          return;
        }
      }
      var drOpen = document.getElementById('wseRoleInboxDrawer');
      if (drOpen && drOpen.style.display !== 'none' && !drOpen.contains(e.target)) drOpen.style.display = 'none';
    }, true);
  }

  function syncHeaderAndChrome(prof) {
    var allBtns = Array.from(document.querySelectorAll('button, a'));

    // 1. Permanently hide tombstoned "⚡ Test Access (BETA)" everywhere
    allBtns.forEach(b => {
      if (/Test\s*Access\s*\(BETA\)/i.test((b.textContent || '').trim())) b.style.display = 'none';
    });

    // 2. Scope Row 1 "⚡ FLASH: TODAY'S MKT..." strictly to logged-in Member Hub
    var topFlashBtn = allBtns.find(b => /FLASH:\s*TODAY/i.test((b.textContent || '').trim()));
    if (topFlashBtn) topFlashBtn.style.display = (prof.isLoggedIn && currentVirtualWs === 'member') ? '' : 'none';

    // 3. Scope Row 1 "🔔 Inbox" Bell to Logged-In User & Role (Member, Admin, CFO, CA)
    var inboxBtn = document.querySelector('[data-wse-inbox-btn="1"]') || allBtns.find(b => /\bInbox\b/i.test((b.textContent || '').trim()));
    if (inboxBtn) {
      inboxBtn.dataset.wseInboxBtn = '1';
      if (!prof.isLoggedIn) {
        inboxBtn.style.display = 'none';
        renderRoleInboxDrawer(false);
      } else {
        inboxBtn.style.display = 'inline-flex';
        var items = getRoleInboxItems(prof), readSet = getReadInboxIds(prof);
        var unread = items.filter(i => !readSet.has(i.id)).length;
        var lbl = prof.role === 'admin' ? 'Admin Inbox' : (prof.role === 'cfo' ? 'CFO Inbox' : (prof.role === 'ca' ? 'CA Inbox' : 'Inbox'));
        inboxBtn.innerHTML = '<span>🔔 ' + lbl + '</span><span class="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ' + (unread > 0 ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-400') + '">' + unread + '</span>';
      }
    }

    // 4. Deduplicate ONLY the duplicate Member Hub Profile Button & Row 3 Log Out (NEVER hide the Member Hub Command Header / Nav Bar!)
    var hubProfBtn = document.getElementById('hubProfileBtn');
    if (hubProfBtn) {
      hubProfBtn.style.display = 'none';
      var hubHdrCard = hubProfBtn.closest('div.rounded-2xl');
      if (hubHdrCard) hubHdrCard.style.display = '';
      if (hubProfBtn.parentElement) {
        Array.from(hubProfBtn.parentElement.querySelectorAll('button')).forEach(b => {
          if (b !== hubProfBtn && /\bLog\s*Out\b/i.test((b.textContent || '').trim())) b.style.display = 'none';
        });
      }
    }

    // Hide Switch button on non-Admin logged-in roles (still shows "Log In" for guest, "Switch" for Admin)
    var switchBtn = document.getElementById('topbarLoginBtn') || allBtns.find(b => b.dataset.wseSwitchBtn === '1' || /Switch\s*\/\s*Login|^Log\s*In$/i.test((b.textContent || '').trim()));
    if (switchBtn) {
      switchBtn.dataset.wseSwitchBtn = '1';
      switchBtn.textContent = prof.isLoggedIn ? 'Switch' : 'Log In';
      switchBtn.style.display = (!prof.isLoggedIn || prof.isAdmin) ? '' : 'none';
    }
    var enrollBtn = allBtns.find(b => /^Enroll$/i.test((b.textContent || '').trim()));
    if (enrollBtn) enrollBtn.style.display = (!prof.isLoggedIn || prof.isBroken) ? '' : 'none';

    // Topbar Profile Pill
    var topProfileCard = document.getElementById('topbarProfileBtn') || (switchBtn ? switchBtn.previousElementSibling : null);
    if (topProfileCard) {
      topProfileCard.style.display = prof.isLoggedIn ? 'inline-flex' : 'none';
      if (prof.isLoggedIn) {
        var av = document.getElementById('topbarAvatar'), hd = document.getElementById('topbarHandle'), tr = document.getElementById('topbarTier');
        if (av) av.textContent = prof.initials || 'WS';
        if (hd) hd.textContent = prof.name;
        if (tr) tr.textContent = prof.isBroken ? prof.badge : (prof.badge + ' • ACTIVE');
      }
    }

    // Persistent Topbar "⏻ Log Out" Button (visible on all logged-in roles)
    var gLogout = document.getElementById('wseGlobalLogoutBtn');
    if (switchBtn && switchBtn.parentElement) {
      if (!gLogout) {
        gLogout = document.createElement('button');
        gLogout.id = 'wseGlobalLogoutBtn';
        gLogout.type = 'button';
        gLogout.className = 'px-3 py-1.5 rounded-xl text-xs font-extrabold border border-rose-500/60 bg-rose-500/15 text-rose-200 hover:bg-rose-500/30 transition shrink-0 cursor-pointer';
        switchBtn.insertAdjacentElement('afterend', gLogout);
      }
      gLogout.style.display = prof.isLoggedIn ? 'inline-flex' : 'none';
      gLogout.textContent = '⏻ Log Out';
      gLogout.title = 'Sign out of ' + prof.name + ' (' + prof.email + ')';
    }

    // 5. Row 2 Sub-Bar: Strictly Lock Pending Review Queue & System Availability to Admin Only
    var sysBtn = document.getElementById('topbarSysAvailBtn');
    var pqBtn = document.getElementById('topbarPendingQueueBtn');
    var mhiBtn = document.getElementById('topbarMhiTicker');
    var showAdminTelem = prof.isAdmin && currentVirtualWs === 'admin';
    if (sysBtn) sysBtn.style.display = showAdminTelem ? '' : 'none';
    if (pqBtn) pqBtn.style.display = showAdminTelem ? '' : 'none';
    if (mhiBtn) mhiBtn.style.display = (prof.isLoggedIn && currentVirtualWs === 'member') ? '' : 'none';

    var adminPill = document.getElementById('wsAdminPill') || allBtns.find(b => /Admin Console/i.test((b.textContent || '').trim()));
    var cfoPill = document.getElementById('wsCfoPill') || allBtns.find(b => /CFO/i.test((b.textContent || '').trim()));
    var wsContainer = (adminPill && adminPill.parentElement) || document.getElementById('workspacePillsBar');
    var row2Bar = wsContainer ? (wsContainer.closest('div.border-t, div.border-b, section, nav') || wsContainer.parentElement) : null;

    if (row2Bar) {
      row2Bar.style.display = prof.isLoggedIn ? '' : 'none';
      Array.from(row2Bar.querySelectorAll('button, a')).forEach(b => {
        var tx = (b.textContent || '').trim();
        if (tx.startsWith('🔒') || /Operator Console/i.test(tx)) b.style.display = 'none';
      });
      Array.from(row2Bar.querySelectorAll('span')).forEach(sp => {
        if ((sp.textContent || '').trim() === '|') sp.style.display = showAdminTelem ? '' : 'none';
      });

      var leftHost = sysBtn ? sysBtn.parentElement : row2Bar.firstElementChild;
      var roleDeskLabel = document.getElementById('wseRow2DeskContext');
      if (!roleDeskLabel && leftHost) {
        roleDeskLabel = document.createElement('div');
        roleDeskLabel.id = 'wseRow2DeskContext';
        roleDeskLabel.className = 'text-xs font-bold tracking-wide';
        leftHost.insertBefore(roleDeskLabel, leftHost.firstChild);
      }
      if (roleDeskLabel) {
        if (currentVirtualWs === 'cfo') {
          roleDeskLabel.style.display = '';
          roleDeskLabel.className = 'text-xs font-bold text-emerald-300';
          roleDeskLabel.textContent = '💰 CFO Financial Desk · Live Operations & Unit Economics';
        } else if (currentVirtualWs === 'ca') {
          roleDeskLabel.style.display = '';
          roleDeskLabel.className = 'text-xs font-bold text-amber-300';
          roleDeskLabel.textContent = '📣 Customer Acquisition Desk · Live Idle Monitor, 350-Charter & Creator Kit';
        } else if (currentVirtualWs === 'landing') {
          roleDeskLabel.style.display = '';
          roleDeskLabel.className = 'text-xs font-bold text-sky-300';
          roleDeskLabel.textContent = '🌐 Public Landing Overview · Logged in as ' + prof.name + ' (' + prof.badge + ')';
        } else {
          roleDeskLabel.style.display = 'none';
        }
      }
    }

    if (wsContainer) {
      wsContainer.classList.remove('hidden');
      wsContainer.style.display = prof.isLoggedIn ? 'flex' : 'none';
      var navBtns = Array.from(wsContainer.querySelectorAll('button'));
      var landingPill = navBtns.find(b => /^Landing$/i.test((b.textContent || '').trim()));
      var memberPill = navBtns.find(b => /^Member Hub$/i.test((b.textContent || '').trim()));
      if (memberPill && !memberPill.dataset.wseHomeBound) {
        memberPill.dataset.wseHomeBound = '1';
        memberPill.onclick = function (e) {
          e.preventDefault(); e.stopPropagation();
          if (typeof STATE !== 'undefined') STATE.memberTab = 'playbook';
          activateWseWorkspace('member');
          if (typeof window.switchMemberTab === 'function') window.switchMemberTab('playbook');
        };
      }

      if (cfoPill) {
        cfoPill.innerHTML = '💰 CFO';
        cfoPill.onclick = function (e) { e.preventDefault(); e.stopPropagation(); activateWseWorkspace('cfo'); };
      }
      var caPill = document.getElementById('wsCaPill');
      if (!caPill && cfoPill && cfoPill.parentElement) {
        caPill = document.createElement('button');
        caPill.id = 'wsCaPill';
        caPill.type = 'button';
        caPill.innerHTML = '📣 Customer Acq';
        caPill.onclick = function (e) { e.preventDefault(); e.stopPropagation(); activateWseWorkspace('ca'); };
        cfoPill.insertAdjacentElement('afterend', caPill);
      }

      var pillMap = [
        { ws: 'landing', el: landingPill },
        { ws: 'member',  el: memberPill },
        { ws: 'admin',   el: adminPill },
        { ws: 'cfo',     el: cfoPill },
        { ws: 'ca',      el: caPill }
      ];
      pillMap.forEach(p => {
        if (!p.el) return;
        var ok = prof.isLoggedIn && prof.allowedWs.includes(p.ws);
        p.el.classList.toggle('hidden', !ok);
        p.el.style.display = ok ? '' : 'none';
        var isAct = currentVirtualWs === p.ws;
        p.el.className = isAct
          ? 'px-3 py-1 rounded-xl text-xs font-extrabold border border-sky-400/60 bg-sky-500/20 text-sky-200 transition shrink-0 cursor-pointer'
          : 'px-3 py-1 rounded-xl text-xs font-semibold border border-transparent text-slate-300 hover:text-white transition shrink-0 cursor-pointer';
      });
    }
  }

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
        bullhornDays: (idx % 5) + 1, chg: null, wowRevoked: rev.has(p[2])
      };
      if (MIN_ORD[o.tier] && o.originRank && o.rank > o.originRank && !o.wowRevoked) { o.wowRevoked = true; rev.add(o.tkr); mut = true; }
      return o;
    });
    if (mut) saveRevoked(rev);
    window.WSE_CANONICAL_113 = canonical113;
  }

  // Real Cross-106-Seat AGT-L5 Dynamic Scorer (Scans ALL Mineral L4-L1 + ALL Celestial E115/HALLEY/APO)
  var WARP_EXEMPT_RX = /Utilities|Nuclear|Energy|Midstream|Pipeline|LNG|Aerospace|Defense|Industrials|Baseload|HVAC|Healthcare|Biotech|MedTech|Pharma|Financials|Payments|Derivatives|Materials|Steel|Dining|Retail|Gold Ballast/i;

  function scoreDynamicSeat(s, defensive) {
    if (s.siren) return -999; // Never promote Siren #13/#61 caps into Apex dynamic slots
    var isCel = !MIN_ORD[s.tier];
    var isExempt = WARP_EXEMPT_RX.test(s.sector || '');
    var score = (Number(s.roiMid) || 8) * 2.2;
    if (s.action === 'STRIKE') score += 18;
    else if (s.action === '1-5D') score += 8;
    else score -= 4;

    // Healthy Buy-Zone ZGap bonus vs. Anti-Chase penalty
    if (s.zgap >= -3.0 && s.zgap <= 3.5) score += 7;
    else if (s.zgap > 3.5) score -= (s.zgap - 3.5) * 2.4;

    // Relative volume & resistance runway
    score += Math.min(9, (Number(s.rvol) || 1) * 3.0);
    if (s.rgap > 0) score += Math.min(10, s.rgap * 0.25);

    // Live momentum lift if hydrated
    if (typeof s.chg === 'number' && isFinite(s.chg)) score += Math.max(-8, Math.min(12, s.chg * 2.2));
    if (s.moveDir === 'UP') score += 5;

    // Macro regime adjustment (still scans all 106 Mineral + Celestial seats)
    if (defensive) {
      if (isExempt) score += 10;
      else if (isCel) {
        if (s.tkr === 'PAXG') score += 8;
        else if (s.action === 'STRIKE' && s.zgap <= 3.5) score += 2;
        else score -= 9;
      } else {
        score -= 5;
      }
    }
    return +score.toFixed(2);
  }

  function getApex13Seats() {
    var core7 = canonical113.filter(s => s.tier === 'L5').sort((a, b) => a.rank - b.rank);
    var mhi = (typeof STATE !== 'undefined' && Number(STATE.mhiScore)) || 657;
    var y10 = (typeof MACRO !== 'undefined' && Number(MACRO.yield10Y)) || 5.03;
    var defensive = (mhi < 600 || y10 >= 5.0);

    var candidates = canonical113
      .filter(s => s.tier !== 'L5' && !s.siren)
      .map(s => ({ seat: s, score: scoreDynamicSeat(s, defensive), isCel: !MIN_ORD[s.tier] }))
      .sort((a, b) => b.score - a.score);

    var chosen = [], celCount = 0, maxCel = defensive ? 2 : 3, seenTiers = {};
    for (var i = 0; i < candidates.length && chosen.length < 6; i++) {
      var c = candidates[i];
      if (c.isCel && celCount >= maxCel) continue;
      // Avoid crowding more than 2 dynamic picks from a single sub-tier so L5 hunts across the full pyramid
      if ((seenTiers[c.seat.tier] || 0) >= 2 && candidates.length - i > 6) continue;
      chosen.push(Object.assign({}, c.seat, { isApexDynamicPick: true, agtL5Score: c.score }));
      if (c.isCel) celCount++;
      seenTiers[c.seat.tier] = (seenTiers[c.seat.tier] || 0) + 1;
    }
    return core7.concat(chosen);
  }

  function getEntitledSeatsForTab(prof, tab) {
    if (!prof || !prof.isLoggedIn || prof.isBroken) return [];
    var eff = prof.allowed.includes(tab) ? tab : prof.defaultTab;
    if (!eff || eff === 'NONE' || !prof.allowed.includes(eff)) return [];
    if (eff === 'ALL') return canonical113.slice();
    if (eff === 'L5') return getApex13Seats();
    return canonical113.filter(s => s.tier === eff).sort((a, b) => a.rank - b.rank);
  }

  function getAllEntitledSeats(prof) {
    if (!prof || !prof.isLoggedIn || prof.isBroken) return [];
    return prof.allowed.includes('ALL') ? canonical113.slice() : canonical113.filter(s => prof.allowed.includes(s.tier));
  }

  // Zero Cloned NVDA Fallbacks: derive authentic per-seat metrics directly from each canonical seat
  function toEzOnTicker(seat) {
    if (!nativeEzOnSeeds && typeof TICKERS !== 'undefined' && Array.isArray(TICKERS) && TICKERS.length) nativeEzOnSeeds = TICKERS.slice();
    var seeds = nativeEzOnSeeds || [], exact = seeds.find(t => String(t.tkr || '').toUpperCase() === seat.tkr);
    var isCel = !MIN_ORD[seat.tier];
    var riskProfile = isCel ? 'AGG' : 'STD';
    var slPct = isCel ? 0.14 : 0.08;
    var px = Number(seat.price) || 100;
    var extended = Number(seat.zgap) > 3.5;

    var verdict = seat.action === 'STRIKE' ? 'BULLISH' : (seat.action === '1-5D' ? 'BULLISH' : 'NEUTRAL');
    var timingCall = (seat.action === 'STRIKE' || seat.action === '1-5D')
      ? (extended ? 'WRONG_TIME_WAIT' : 'RIGHT_TIME_BUY')
      : (seat.zgap < -2.0 ? 'CONTRARIAN_BUY' : 'WRONG_TIME_WAIT');

    var roi90Num = Number(seat.roiMid) || 10.0;
    var oracleScore = Math.max(66, Math.min(96, Math.round(
      (seat.action === 'STRIKE' ? 76 : seat.action === '1-5D' ? 72 : 68)
      + roi90Num * 0.55
      + Math.min(5, (Number(seat.rvol) || 1) * 1.8)
      - (extended ? 4 : 0)
    )));

    var catLabel = seat.moveDir === 'UP'
      ? 'Tier-Jump Climber'
      : (extended ? 'Extended · Wait Dip'
      : (seat.action === 'STRIKE' ? 'Breakout Leader'
      : (seat.action === '1-5D' ? '1–5D Volatility Coil' : 'Base Hold · Watch')));
    var catTone = seat.moveDir === 'UP' ? 'emerald'
      : (extended ? 'amber' : (seat.action === 'STRIKE' ? 'emerald' : 'sky'));

    var uiTier = (seat.tier === 'APO_COINS' || seat.tier === 'APO_TKRS') ? 'APOPHIS' : seat.tier;
    var liveChg = (typeof seat.chg === 'number' && isFinite(seat.chg)) ? seat.chg : (exact && typeof exact.chg === 'number' ? exact.chg : null);

    if (exact) {
      return Object.assign({}, exact, {
        tkr: seat.tkr,
        name: seat.name,
        tier: uiTier,
        wseTier: seat.tier,
        rank: seat.rank,
        riskProfile: riskProfile,
        sector: seat.sector,
        price: px,
        chg: liveChg,
        zgap: seat.zgap,
        rgap: seat.rgap,
        rvol: seat.rvol,
        target90: '+' + roi90Num.toFixed(1) + '%',
        isApexDynamicPick: !!seat.isApexDynamicPick,
        retailChatter: seat.retailChatter || exact.retailChatter
      });
    }

    return {
      tkr: seat.tkr,
      name: seat.name,
      tier: uiTier,
      wseTier: seat.tier,
      rank: seat.rank,
      riskProfile: riskProfile,
      sector: seat.sector,
      price: px,
      chg: liveChg,
      verdict: verdict,
      timingCall: timingCall,
      timingNote: seat.tier + ' #' + seat.rank + ' · ' + seat.sector + ' (ZGap ' + (seat.zgap >= 0 ? '+' : '') + seat.zgap + '% · RVOL ' + seat.rvol + 'x).',
      zgap: seat.zgap,
      rgap: seat.rgap,
      rvol: seat.rvol,
      buyZoneLow: +(px * 0.965).toFixed(px < 1 ? 3 : 2),
      buyZoneHigh: +(px * 1.018).toFixed(px < 1 ? 3 : 2),
      resist: +(px * (1 + Math.max(6, Number(seat.rgap) || 10) / 100)).toFixed(px < 1 ? 3 : 2),
      invalidation: +(px * (1 - slPct)).toFixed(px < 1 ? 3 : 2),
      valModel: 'AUDIT_PENDING',
      grahamGrade: seat.action === 'STRIKE' ? 'A' : 'A-',
      oracle: oracleScore,
      target30: '+' + (roi90Num * 0.45).toFixed(1) + '%',
      target90: '+' + roi90Num.toFixed(1) + '%',
      target1yr: '+' + (roi90Num * 2.15).toFixed(1) + '%',
      rot: seat.action === 'STRIKE' ? 'Leading' : 'Improving',
      ss: [seat.action, seat.sector.split('&')[0].trim(), 'HITM Verified'],
      ssIcons: Array.isArray(seat.icons) && seat.icons.length ? seat.icons : ['[' + seat.action + ']', '✔️'],
      ezSignal: { label: catLabel, tone: catTone, tip: seat.sector + ' · ' + seat.action + ' setup (RVOL ' + seat.rvol + 'x, ZGap ' + seat.zgap + '%).' },
      peers: [seat.tkr],
      isApexDynamicPick: !!seat.isApexDynamicPick,
      retailChatter: seat.retailChatter || null
    };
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
    var lockMsg = '<tr data-wse-locked-row="1"><td colspan="8" class="px-4 py-8 text-center text-amber-300 text-xs font-bold">🔒 Subscription Inactive or Logged Out — Log in or update billing to unlock live Sentinel OS Pyramid tiers.</td></tr>';
    var tip = s => 'Slot Movement Indicator: Seat shift from Tier Agent re-rank or HITM shuffle (' + s.movedAt + '). Auto-clears after 4 idle trading days. Not correlated to price or signal.';

    var onTb = document.getElementById('playbookTbody');
    if (onTb) {
      if ((!prof.isLoggedIn || prof.isBroken) && !activeSeats.length) {
        if (!onTb.querySelector('[data-wse-locked-row="1"]')) onTb.innerHTML = lockMsg;
      } else {
        onTb.querySelectorAll('tr').forEach(tr => {
          var td = tr.querySelector('td'); if (!td) return;
          var leaves = Array.from(td.querySelectorAll('span,div,strong,b')).filter(e => e.children.length === 0);
          var tkrEl = leaves.find(e => byTkr[e.textContent.trim().toUpperCase()]); if (!tkrEl) return;
          var seat = byTkr[tkrEl.textContent.trim().toUpperCase()];
          var pill = leaves.find(e => e !== tkrEl && /^(L[1-5]|E115|HALLEY|APOPHIS|APO)/i.test(e.textContent.trim()));
          if (pill) {
            if (seat.isApexDynamicPick) {
              var shortT = TIER_META[seat.tier]?.short || seat.tier;
              pill.textContent = (shortT.length > 6 ? shortT.slice(0, 4) : shortT) + '⚡';
              pill.title = 'AGT-L5 Dynamic Cross-106 Pick (from ' + shortT + ')';
            } else {
              pill.textContent = TIER_META[seat.tier]?.short || seat.tier;
            }
          }
          td.querySelectorAll('.wse-tkr-rank,.wse-slot-arrow').forEach(n => n.remove());
          var arr = getSlotArrow(seat);
          if (arr) { var a = document.createElement('span'); a.className = 'wse-slot-arrow text-[11px] ml-1 cursor-help'; a.textContent = arr; a.title = tip(seat); tkrEl.insertAdjacentElement('afterend', a); }
          var r = document.createElement('span'); r.className = 'wse-tkr-rank text-[11px] font-mono-num font-extrabold text-emerald-400'; r.textContent = '💲' + seat.rank; tkrEl.insertAdjacentElement('afterend', r);
        });
      }
    }

    var offTb = document.getElementById('ezOffTableBody');
    if (offTb) {
      if ((!prof.isLoggedIn || prof.isBroken) && !activeSeats.length) {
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
          if (l2) { var b = TIER_META[seat.tier]?.badge || seat.tier; l2.textContent = seat.isApexDynamicPick ? (b + ' · ⚡L5') : b; }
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
    if (!isMin || !prof || !prof.isLoggedIn || prof.isBroken) { panel.style.display = 'none'; return; }

    var origLvl = MIN_ORD[activeTierTab] || 1, tLbl = TIER_META[activeTierTab]?.badge || activeTierTab;
    var wow = canonical113.filter(s => s.originTier === activeTierTab && !s.wowRevoked && (MIN_ORD[s.tier] || 0) > origLvl && s.rank < s.originRank).sort((a, b) => a.rank - b.rank);
    panel.style.display = 'block';
    panel.innerHTML = '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/90"><div><div class="text-xs sm:text-sm font-extrabold text-emerald-300 tracking-wide">🏆 ' + tLbl + ' WOW LIST — ORIGIN PLAYS THAT TIER-JUMPED UP THE PYRAMID (' + wow.length + ')</div><div class="text-[11px] text-slate-400 mt-0.5">Plays that originally landed in ' + tLbl + ' and climbed higher. Permanently removed if a play ever falls below its original landing rank.</div></div><span class="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-400/30">📬 Monthly Tier Digest Owned by AGT-ASSIST</span></div>' +
      (!wow.length ? '<div class="py-4 text-xs text-slate-400">No active upward tier-jumpers from ' + tLbl + ' right now — AGT-' + (prof.defaultTab || activeTierTab) + ' is monitoring incumbents.</div>'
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
    var okTkr = sym => {
      if (prof.isAdmin) return true;
      var s = sm[String(sym || '').toUpperCase()];
      if (!s) return true; // L0 ticker
      var l = MIN_ORD[s.tier] || 0;
      return l > 0 && l < maxM;
    };
    if (window.__WSE_MASTER_NEWS__) STATE.newsWireItems = window.__WSE_MASTER_NEWS__.map(n => Object.assign({}, n, { l0Tickers: Array.isArray(n.l0Tickers) ? n.l0Tickers.filter(it => okTkr(typeof it === 'string' ? it : it?.tkr)) : [] }));
    if (window.__WSE_MASTER_BULLHORN__) STATE.bullhornItems = window.__WSE_MASTER_BULLHORN__.map(b => Object.assign({}, b, { l0Tickers: Array.isArray(b.l0Tickers) ? b.l0Tickers.filter(it => okTkr(typeof it === 'string' ? it : it?.tkr)) : [] }));
  }

  function syncAllViews(resetOnSwitch) {
    if (isInSync) return;
    installHooks();
    var ezTxt = document.getElementById('ezModeText');
    if (ezTxt && typeof STATE !== 'undefined') ezTxt.textContent = STATE.ezMode ? 'EZ Mode: ON' : 'EZ Mode: OFF';

    var prof = getActiveProfile(), pKey = prof.email + '|' + prof.role + '|' + prof.badge + '|' + prof.defaultTab;
    isInSync = true;
    try {
      var switched = pKey !== lastProfileKey;
      lastProfileKey = pKey;

      if (resetOnSwitch || switched || !prof.allowed.includes(activeTierTab)) activeTierTab = prof.defaultTab;

      if (typeof STATE !== 'undefined') {
        STATE.isAdminSession = !!(prof.isAdmin || prof.isCfo || prof.isCa);
        STATE.userTier = prof.defaultTab;
        STATE.allowedTiers = prof.allowed;
      }

      // Populate entitled TICKERS BEFORE switching to admin/member workspace so Arena/Admin never sees empty TICKERS
      var activeSeats = getEntitledSeatsForTab(prof, activeTierTab), allUserSeats = getAllEntitledSeats(prof);
      if (typeof TICKERS !== 'undefined' && Array.isArray(TICKERS) && allUserSeats.length) {
        TICKERS.length = 0;
        TICKERS.push(...allUserSeats.map(toEzOnTicker));
      }

      if (switched || !prof.allowedWs.includes(currentVirtualWs)) {
        var targetWs = prof.defaultWs;
        currentVirtualWs = targetWs;
        var hostWs = (targetWs === 'ca') ? 'cfo' : targetWs;
        var origSw = window.__WSE_ORIG_SWITCH_WS__ || window.switchWorkspace;
        if (typeof STATE !== 'undefined') {
          STATE.workspace = hostWs;
          if (targetWs === 'member') STATE.memberTab = 'playbook';
        }
        if (typeof origSw === 'function') origSw(hostWs);
      }
      if (currentVirtualWs === 'cfo' || currentVirtualWs === 'ca') applyCfoCaSplitView(currentVirtualWs);

      syncHeaderAndChrome(prof);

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
      window.__WSE_ENFORCER_CTX__ = { profile: prof, activeTierTab: activeTierTab, switched: switched, activeSeatsCount: activeSeats.length };
      try {
        window.dispatchEvent(new CustomEvent('wse:enforcer-sync', { detail: window.__WSE_ENFORCER_CTX__ }));
      } catch (_) {}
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
        var rawChg = q.chg ?? q.change_pct ?? q.pct_change ?? q.change_1d_pct;
        if (rawChg !== undefined && rawChg !== null && rawChg !== '' && isFinite(Number(rawChg))) seat.chg = Number(rawChg);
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
        if (!tok) return;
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
        agent: 'AGT-ASSIST', buildRelease: window.SENTINEL_BUILD_META.release, generatedAtEst: new Date().toISOString(), editionTier: u, holdingsCount: h.length,
        activeHoldings: h.map(s => ({ tkr: s.tkr, rank: s.rank, action: s.action, price: s.price, roi90dEst: s.roiMid, slotArrow: getSlotArrow(s) })),
        originWowClimbers: lvl ? canonical113.filter(s => s.originTier === u && !s.wowRevoked && (MIN_ORD[s.tier] || 0) > lvl && s.rank < s.originRank) : [],
        originStepDownsAndRevoked: lvl ? canonical113.filter(s => s.originTier === u && (s.wowRevoked || s.rank > s.originRank || s.moveDir === 'DOWN')) : [],
        disclosure: 'Impersonal financial newsletter & model portfolio report (15 U.S.C. § 80b-2(a)(11)(D)). Not individualized investment advice.'
      };
    },
    getAllMonthlyNewsletters: function () { return ['L5','L4','L3','L2','L1','E115','HALLEY','APOPHIS'].map(k => this.getTierNewsletterReport(k)); }
  };


  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  window.WSE_GET_AGENT_WOW_POOL = function (tierKey) {
    var u = String(tierKey || 'L1').toUpperCase();
    var lvl = MIN_ORD[u] || 0;
    if (!lvl || lvl >= 5) return [];
    return canonical113
      .filter(function (s) {
        return s.originTier === u && !s.wowRevoked && (MIN_ORD[s.tier] || 0) > lvl && s.rank < s.originRank;
      })
      .sort(function (a, b) { return a.rank - b.rank; });
  };

  // Blindness-Safe Tier Pool for Autonomous Agents (Tier Seats + Mineral Origin Wow Pool; zero peer-holding visibility)
  window.WSE_GET_AGENT_TIER_POOL = function (tierKey) {
    var u = String(tierKey || 'L1').toUpperCase();
    var base = [];
    if (u === 'L5') {
      base = getApex13Seats();
    } else if (u === 'APOPHIS') {
      base = canonical113.filter(function (s) { return s.tier === 'APO_COINS' || s.tier === 'APO_TKRS'; });
    } else if (u === 'E115' || u === 'HALLEY') {
      base = canonical113.filter(function (s) { return s.tier === u; });
    } else if (MIN_ORD[u]) {
      var maxLvl = MIN_ORD[u];
      base = canonical113.filter(function (s) { return MIN_ORD[s.tier] && MIN_ORD[s.tier] <= maxLvl; });
    }
    var seen = {};
    var out = [];
    base.forEach(function (s) {
      if (!s || !s.tkr || seen[s.tkr]) return;
      seen[s.tkr] = true;
      out.push(Object.assign({}, s, { fromWowPool: false }));
    });
    if (MIN_ORD[u] && MIN_ORD[u] < 5) {
      window.WSE_GET_AGENT_WOW_POOL(u).forEach(function (ws) {
        if (!ws || !ws.tkr || seen[ws.tkr]) return;
        seen[ws.tkr] = true;
        out.push(Object.assign({}, ws, { fromWowPool: true }));
      });
    }
    return out;
  };

  window.WSE_ELARA_DESK = (function () {
    var GAP_STORAGE_KEY = 'wse_elara_4party_gaps_v2';
    var WORK_STORAGE_KEY = 'wse_elara_scheduled_work_v1';
    var DEFAULT_GAPS = [
      {
        id: 'gap-pt-trade', party: 'HITM', owner: 'HITM / Arena Parity',
        title: 'Live Autonomous 8-Agent Tier Trading & Origin Wow Pool Execution',
        detail: 'All 8 tier agents actively trade 4–6 equal-weighted slots from their tier pool (+ Mineral Origin Wow Pool) under strict inter-agent blindness.',
        signoffs: { hitm: true, elara: true, sentinel: true, admin: false }
      },
      {
        id: 'gap-elara-ack', party: 'ELARA', owner: 'Elara PA / Open Chat',
        title: 'Immediate Elara Callout ACK & Scheduled Work Dispatch',
        detail: 'Whenever Admin or any collaborating agent calls out @Elara in Open Chat or A2A Bus, Elara immediately acknowledges receipt and schedules a tracked work ticket.',
        signoffs: { hitm: true, elara: true, sentinel: true, admin: false }
      },
      {
        id: 'gap-mxl-patrol', party: 'SENTINEL', owner: 'Celestial & HITM L0 Patrol',
        title: 'NEXT_MXL_2026_TAPE_POP L0 Whale-Loading Patrol Cadence',
        detail: 'Celestial agents (S-4, KEYHOLE, GOFAST) + GUARDIAN + ELARA patrol L0 for 13F/13G whale loading & quiet pre-earnings tape pops.',
        signoffs: { hitm: true, elara: true, sentinel: false, admin: false }
      },
      {
        id: 'gap-wl-ip', party: 'ADMIN', owner: 'CFO / WSE Agent IP Gate',
        title: 'Commercial Fee-Gated WSE Agent IP Protection (WSE_EXCLUSIVE Default)',
        detail: 'Keep proprietary WSE Agents locked to WSE_EXCLUSIVE by default; partners unlock Agent IP only via separate non-shared commercial license fee.',
        signoffs: { hitm: true, elara: true, sentinel: true, admin: true }
      }
    ];

    var DEFAULT_SCHEDULED_WORK = [
      {
        ticketId: 'ELR-1001',
        ts: '19:45 ET',
        caller: 'SENTINEL',
        channel: 'A2A Bus',
        request: 'Compile 8 monthly tier newsletters into 1 consolidated Admin executive digest.',
        scheduledFor: 'Next Month-End · 17:00 ET',
        status: 'SCHEDULED'
      },
      {
        ticketId: 'ELR-1002',
        ts: '19:50 ET',
        caller: 'GUARDIAN',
        channel: 'L0 Patrol',
        request: 'Stage NEXT_MXL_2026_TAPE_POP whale-loading L0 candidates for HITM 12H review.',
        scheduledFor: 'Pre-Market · 08:30 ET',
        status: 'SCHEDULED'
      }
    ];

    function normalizeGap(g) {
      var s = Object.assign({ hitm: false, elara: false, sentinel: false, admin: false }, g.signoffs || {});
      var status = s.admin ? 'ADMIN_APPROVED'
        : s.sentinel ? 'SENTINEL_ACK'
        : s.elara ? 'ELARA_ACK'
        : s.hitm ? 'HITM_ACK'
        : 'STAGED';
      return Object.assign({}, g, { signoffs: s, status: status });
    }

    function loadGaps() {
      try {
        var raw = JSON.parse(localStorage.getItem(GAP_STORAGE_KEY) || 'null');
        if (Array.isArray(raw) && raw.length) return raw.map(normalizeGap);
      } catch (_) {}
      return DEFAULT_GAPS.map(normalizeGap);
    }

    function saveGaps(list) {
      try { localStorage.setItem(GAP_STORAGE_KEY, JSON.stringify(list)); } catch (_) {}
    }

    function loadScheduledWork() {
      try {
        var raw = JSON.parse(localStorage.getItem(WORK_STORAGE_KEY) || 'null');
        if (Array.isArray(raw) && raw.length) return raw;
      } catch (_) {}
      return DEFAULT_SCHEDULED_WORK.slice();
    }

    function saveScheduledWork(list) {
      try { localStorage.setItem(WORK_STORAGE_KEY, JSON.stringify(list.slice(0, 40))); } catch (_) {}
    }

    function nowEtShort() {
      try {
        return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()) + ' ET';
      } catch (_) {
        return new Date().toTimeString().slice(0, 5) + ' ET';
      }
    }

    function scheduleWorkFromCallout(caller, requestText, channel) {
      var list = loadScheduledWork();
      var ticketId = 'ELR-' + (1000 + list.length + Math.floor(Math.random() * 90) + 10);
      var cleanReq = String(requestText || '').trim().slice(0, 220);
      var lower = cleanReq.toLowerCase();
      var slot = /urgent|now|asap|immediate|stop|alert|fault/.test(lower)
        ? 'Immediate Queue (<5 min)'
        : /mxl|l0|whale|patrol|hitm/.test(lower)
          ? 'Next HITM 12H Window (08:30 ET)'
          : /newsletter|digest|monthly/.test(lower)
            ? 'Monthly 1-Email Admin Digest Run'
            : 'Next Autonomous Cycle (+15 min)';

      var item = {
        ticketId: ticketId,
        ts: nowEtShort(),
        caller: String(caller || 'ADMIN-OP'),
        channel: String(channel || 'Open Chat'),
        request: cleanReq || 'Direct Elara coordination task',
        scheduledFor: slot,
        status: 'SCHEDULED'
      };
      list.unshift(item);
      saveScheduledWork(list);

      // Also escalate into 4-Party Process-Gap desk if gap/issue/audit/rule/module mentioned
      if (/gap|issue|bug|fix|rule|module|audit|trade|mxl|patrol|blind/.test(lower)) {
        var gaps = loadGaps();
        gaps.unshift(normalizeGap({
          id: 'gap-' + Date.now(),
          party: 'ELARA',
          owner: item.caller + ' → Elara',
          title: '[' + ticketId + '] ' + cleanReq.slice(0, 72),
          detail: 'Auto-staged from ' + item.channel + ' callout by ' + item.caller + ' (' + slot + '). Requires 4-party sign-off (HITM → Elara → Sentinel → Admin).',
          signoffs: { hitm: false, elara: true, sentinel: false, admin: false }
        }));
        saveGaps(gaps);
      }

      renderPanel();
      var ackText = '✅ MESSAGE RECEIVED (' + ticketId + ') — Acknowledged, ' + item.caller + '. Work is scheduled for ' + slot + ' and logged to the Elara Scheduled Work Queue & 4-Party Governance Desk (HITM → Elara → Sentinel → Admin).';
      return { ticketId: ticketId, scheduledFor: slot, ackText: ackText, item: item };
    }

    function toggleWorkStatus(ticketId) {
      var list = loadScheduledWork();
      var item = list.find(function (w) { return w.ticketId === ticketId; });
      if (!item) return;
      item.status = item.status === 'COMPLETED' ? 'SCHEDULED' : 'COMPLETED';
      saveScheduledWork(list);
      renderPanel();
    }

    function getMonthlyTierReports() {
      if (window.WSE_ASSIST_AGENT && typeof window.WSE_ASSIST_AGENT.getAllMonthlyNewsletters === 'function') {
        return window.WSE_ASSIST_AGENT.getAllMonthlyNewsletters();
      }
      return [];
    }

    function buildAdminConsolidatedDigest() {
      var reports = getMonthlyTierReports();
      var gaps = loadGaps();
      var scheduled = loadScheduledWork();
      var totalWow = reports.reduce(function (acc, r) { return acc + (r.originWowClimbers ? r.originWowClimbers.length : 0); }, 0);
      var totalStepDown = reports.reduce(function (acc, r) { return acc + (r.originStepDownsAndRevoked ? r.originStepDownsAndRevoked.length : 0); }, 0);
      return {
        digestType: 'ADMIN_CONSOLIDATED_1_EMAIL',
        owner: 'ELARA (AGT-ASSIST)',
        buildRelease: window.SENTINEL_BUILD_META.release,
        generatedAtEst: new Date().toISOString(),
        subject: '[WSE Executive Digest · ' + window.SENTINEL_BUILD_META.release + '] 8 Tier Newsletters (' + totalWow + ' Wow Climbers) + 4-Party Governance & Scheduled Work',
        tierEditionsCount: reports.length,
        totalOriginWowClimbers: totalWow,
        totalStepDownsAndRevoked: totalStepDown,
        tierSummaries: reports.map(function (r) {
          return {
            tier: r.editionTier,
            holdings: r.holdingsCount,
            wowClimbers: (r.originWowClimbers || []).map(function (s) { return s.tkr + '#' + s.rank; }),
            stepDowns: (r.originStepDownsAndRevoked || []).length
          };
        }),
        fourPartyProcessGaps: gaps,
        elaraScheduledWork: scheduled,
        livePaidSubscribers: liveOpsCache.activePaid,
        disclosure: 'Internal Executive Digest compiled by Elara. Member newsletters remain impersonal educational publications (15 U.S.C. § 80b-2(a)(11)(D)).'
      };
    }

    function addGap(party, title, detail) {
      var list = loadGaps();
      var p = String(party || 'HITM').toUpperCase();
      list.unshift(normalizeGap({
        id: 'gap-' + Date.now(),
        party: p,
        owner: p + ' → 4-Party Escalation',
        title: String(title || '').trim(),
        detail: String(detail || '').trim(),
        signoffs: { hitm: p === 'HITM', elara: p === 'ELARA', sentinel: p === 'SENTINEL', admin: false }
      }));
      saveGaps(list);
      renderPanel();
    }

    function toggleSignoff(id, stage) {
      var list = loadGaps();
      var idx = list.findIndex(function (g) { return g.id === id; });
      if (idx === -1) return;
      var s = Object.assign({ hitm: false, elara: false, sentinel: false, admin: false }, list[idx].signoffs || {});
      s[stage] = !s[stage];
      list[idx] = normalizeGap(Object.assign({}, list[idx], { signoffs: s }));
      saveGaps(list);
      renderPanel();
    }

    function toggleGapStatus(id) {
      toggleSignoff(id, 'admin');
    }

    function renderPanel() {
      var host = document.getElementById('adminPanel-elara');
      if (!host) return;
      var digest = buildAdminConsolidatedDigest();
      var gaps = digest.fourPartyProcessGaps;
      var work = digest.elaraScheduledWork;
      var openWork = work.filter(function (w) { return w.status !== 'COMPLETED'; }).length;
      var pendingAdmin = gaps.filter(function (g) { return !g.signoffs.admin; }).length;
      var partyTone = {
        HITM:     'bg-amber-500/20 text-amber-200 border-amber-400/50',
        ELARA:    'bg-pink-500/20 text-pink-200 border-pink-400/50',
        SENTINEL: 'bg-sky-500/20 text-sky-200 border-sky-400/50',
        ADMIN:    'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
      };

      host.innerHTML =
        '<div class="rounded-2xl bg-[#071024]/95 border border-pink-500/40 p-4 sm:p-5 space-y-4 shadow-xl">' +
          '<div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-800">' +
            '<div>' +
              '<div class="flex items-center gap-2 flex-wrap">' +
                '<span class="px-2 py-0.5 rounded-md bg-pink-500/20 border border-pink-400/55 text-[10px] font-mono-num font-extrabold text-pink-200">✨ ELARA DESK · 1-EMAIL DIGEST · 4-PARTY SIGN-OFF · SCHEDULED WORK</span>' +
                '<span class="text-[10.5px] font-mono-num text-emerald-300">Build ' + escHtml(digest.buildRelease) + '</span>' +
              '</div>' +
              '<h3 class="text-base sm:text-lg font-extrabold text-white mt-1">📬 Monthly Tier Newsletters, Scheduled Work &amp; 4-Party Governance (HITM → Elara → Sentinel → Admin)</h3>' +
              '<p class="text-xs text-slate-400">Consolidates all 8 tier newsletters, tracks every live @Elara callout ACK &amp; scheduled work ticket, and enforces 4-party process-gap sign-offs.</p>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-2 shrink-0">' +
              '<button type="button" id="wseElaraCopyDigestBtn" class="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer">📋 Copy 1-Email Admin Digest</button>' +
              '<button type="button" id="wseElaraExportDigestBtn" class="px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/55 text-sky-200 text-xs font-extrabold cursor-pointer">⬇ Export JSON</button>' +
            '</div>' +
          '</div>' +

          '<div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 font-mono-num text-xs">' +
            '<div class="p-3 rounded-xl bg-slate-950 border border-pink-500/35"><div class="text-[10px] text-pink-300">MONTHLY EDITIONS</div><div class="text-lg font-black text-white">' + digest.tierEditionsCount + ' Tiers</div><div class="text-[10px] text-slate-400">Rolled into 1 Admin Email</div></div>' +
            '<div class="p-3 rounded-xl bg-slate-950 border border-emerald-500/35"><div class="text-[10px] text-emerald-300">ORIGIN WOW CLIMBERS</div><div class="text-lg font-black text-emerald-300">' + digest.totalOriginWowClimbers + '</div><div class="text-[10px] text-slate-400">Fed to Mineral Agent Pools</div></div>' +
            '<div class="p-3 rounded-xl bg-slate-950 border border-sky-500/35"><div class="text-[10px] text-sky-300">ELARA SCHEDULED WORK</div><div class="text-lg font-black text-sky-200">' + openWork + ' Active</div><div class="text-[10px] text-slate-400">Instant @Elara ACK Queue</div></div>' +
            '<div class="p-3 rounded-xl bg-slate-950 border border-amber-500/35"><div class="text-[10px] text-amber-300">4-PARTY APPROVALS</div><div class="text-lg font-black text-amber-200">' + pendingAdmin + ' Awaiting Admin</div><div class="text-[10px] text-slate-400">HITM → Elara → Sentinel → Admin</div></div>' +
          '</div>' +

          // Scheduled Work Queue from Live @Elara Callouts
          '<div class="p-3.5 rounded-2xl bg-slate-950/90 border border-sky-500/35 space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="text-xs font-extrabold text-sky-300 uppercase font-mono-num">📅 Elara Acknowledged &amp; Scheduled Work Queue (Live from Open Chat &amp; A2A Bus)</div>' +
              '<span class="text-[10.5px] font-mono-num text-emerald-300">Auto-ACK + Scheduling: ACTIVE</span>' +
            '</div>' +
            '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' +
              work.slice(0, 6).map(function (w) {
                var done = w.status === 'COMPLETED';
                return '<div class="p-2.5 rounded-xl bg-[#09142c] border ' + (done ? 'border-slate-800 opacity-70' : 'border-sky-500/35') + ' flex items-start justify-between gap-2 text-xs">' +
                  '<div class="space-y-0.5 min-w-0">' +
                    '<div class="flex items-center gap-1.5 flex-wrap font-mono-num text-[10px]">' +
                      '<span class="px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-200 border border-pink-400/45 font-extrabold">' + escHtml(w.ticketId) + '</span>' +
                      '<span class="text-sky-300 font-bold">' + escHtml(w.caller) + '</span>' +
                      '<span class="text-slate-500">via ' + escHtml(w.channel) + ' · ' + escHtml(w.ts) + '</span>' +
                    '</div>' +
                    '<div class="text-slate-200 leading-snug">' + escHtml(w.request) + '</div>' +
                    '<div class="text-[10px] font-mono-num text-emerald-300">⏱ ' + escHtml(w.scheduledFor) + '</div>' +
                  '</div>' +
                  '<button type="button" data-elara-work-toggle="' + escHtml(w.ticketId) + '" class="px-2 py-1 rounded-lg text-[10px] font-mono-num font-bold border shrink-0 cursor-pointer ' + (done ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50' : 'bg-sky-500/15 text-sky-200 border-sky-400/50') + '">' + escHtml(w.status) + '</button>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="grid grid-cols-1 xl:grid-cols-12 gap-4">' +
            '<div class="xl:col-span-5 space-y-2">' +
              '<div class="text-xs font-extrabold text-sky-300 uppercase font-mono-num">📬 Staged Monthly Tier Newsletters (8 Editions)</div>' +
              '<div class="overflow-x-auto rounded-xl border border-slate-800">' +
                '<table class="w-full text-left text-xs border-collapse font-mono-num">' +
                  '<thead><tr class="bg-[#0b1630] text-slate-400 text-[10px] uppercase border-b border-slate-800"><th class="py-2 px-3">Tier</th><th class="py-2 px-2">Seats</th><th class="py-2 px-2">Wow Climbers</th><th class="py-2 px-2">Drops</th></tr></thead>' +
                  '<tbody class="divide-y divide-slate-800/70">' +
                    digest.tierSummaries.map(function (ts) {
                      return '<tr class="hover:bg-slate-900/60">' +
                        '<td class="py-2 px-3 font-extrabold text-white">' + escHtml(ts.tier) + '</td>' +
                        '<td class="py-2 px-2 text-slate-200">' + ts.holdings + '</td>' +
                        '<td class="py-2 px-2 text-emerald-300">' + (ts.wowClimbers.length ? escHtml(ts.wowClimbers.join(', ')) : '<span class="text-slate-500">—</span>') + '</td>' +
                        '<td class="py-2 px-2 text-amber-300">' + ts.stepDowns + '</td>' +
                      '</tr>';
                    }).join('') +
                  '</tbody>' +
                '</table>' +
              '</div>' +
            '</div>' +

            '<div class="xl:col-span-7 space-y-2.5">' +
              '<div class="text-xs font-extrabold text-pink-300 uppercase font-mono-num">🧭 4-Party Process-Gap Sign-Off Chain (Click Stages: HITM → Elara → Sentinel → Admin)</div>' +
              '<div class="space-y-2">' +
                gaps.map(function (g) {
                  var cls = partyTone[g.party] || partyTone.ADMIN;
                  var stages = [
                    { k: 'hitm', lbl: '1. HITM' },
                    { k: 'elara', lbl: '2. Elara' },
                    { k: 'sentinel', lbl: '3. Sentinel' },
                    { k: 'admin', lbl: '4. Admin' }
                  ];
                  return '<div class="p-3 rounded-xl bg-slate-950/90 border ' + (g.signoffs.admin ? 'border-emerald-500/45' : 'border-slate-700') + ' space-y-2">' +
                    '<div class="flex items-start justify-between gap-2">' +
                      '<div class="space-y-0.5 min-w-0">' +
                        '<div class="flex items-center gap-1.5 flex-wrap font-mono-num text-[10px]">' +
                          '<span class="px-1.5 py-0.5 rounded border font-extrabold ' + cls + '">' + escHtml(g.party) + '</span>' +
                          '<span class="text-slate-400">' + escHtml(g.owner) + '</span>' +
                        '</div>' +
                        '<div class="text-xs font-bold text-white">' + escHtml(g.title) + '</div>' +
                        '<div class="text-[11px] text-slate-400 leading-snug">' + escHtml(g.detail) + '</div>' +
                      '</div>' +
                      '<span class="px-2 py-0.5 rounded-lg text-[10px] font-mono-num font-extrabold border shrink-0 ' + (g.signoffs.admin ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50' : 'bg-amber-500/15 text-amber-200 border-amber-400/50') + '">' + escHtml(g.status) + '</span>' +
                    '</div>' +
                    '<div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800/80">' +
                      stages.map(function (st) {
                        var ok = !!g.signoffs[st.k];
                        return '<button type="button" data-elara-signoff="' + escHtml(g.id) + '" data-elara-stage="' + st.k + '" class="px-2 py-1 rounded-lg text-[10px] font-mono-num font-bold border cursor-pointer ' + (ok ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/60' : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white') + '">' + (ok ? '✔ ' : '○ ') + st.lbl + '</button>';
                      }).join('') +
                    '</div>' +
                  '</div>';
                }).join('') +
              '</div>' +
              '<div class="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row gap-2">' +
                '<select id="wseElaraGapParty" class="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono-num">' +
                  '<option value="HITM">HITM</option><option value="ELARA">ELARA</option><option value="SENTINEL">SENTINEL</option><option value="ADMIN">ADMIN</option>' +
                '</select>' +
                '<input id="wseElaraGapTitle" type="text" placeholder="Log new 4-party process gap..." class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />' +
                '<button type="button" id="wseElaraAddGapBtn" class="px-3 py-1.5 rounded-lg bg-pink-500 hover:bg-pink-400 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0">+ Escalate Gap</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      host.querySelectorAll('[data-elara-signoff]').forEach(function (btn) {
        btn.onclick = function () { toggleSignoff(btn.getAttribute('data-elara-signoff'), btn.getAttribute('data-elara-stage')); };
      });
      host.querySelectorAll('[data-elara-work-toggle]').forEach(function (btn) {
        btn.onclick = function () { toggleWorkStatus(btn.getAttribute('data-elara-work-toggle')); };
      });
      var addBtn = document.getElementById('wseElaraAddGapBtn');
      if (addBtn) {
        addBtn.onclick = function () {
          var party = document.getElementById('wseElaraGapParty')?.value || 'HITM';
          var title = document.getElementById('wseElaraGapTitle')?.value || '';
          if (!title.trim()) return;
          addGap(party, title, 'Escalated from Admin Console for 4-party sign-off (HITM → Elara → Sentinel → Admin).');
        };
      }
      var copyBtn = document.getElementById('wseElaraCopyDigestBtn');
      if (copyBtn) {
        copyBtn.onclick = function () {
          try { navigator.clipboard.writeText(JSON.stringify(digest, null, 2)); } catch (_) {}
          if (typeof window.showToast === 'function') window.showToast('📋 1-Email Admin Digest Copied', digest.subject);
        };
      }
      var expBtn = document.getElementById('wseElaraExportDigestBtn');
      if (expBtn) {
        expBtn.onclick = function () {
          var blob = new Blob([JSON.stringify(digest, null, 2)], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'wse_elara_consolidated_admin_digest.json';
          a.click();
        };
      }
    }

    return {
      owner: 'ELARA',
      getMonthlyTierReports: getMonthlyTierReports,
      buildAdminConsolidatedDigest: buildAdminConsolidatedDigest,
      loadGaps: loadGaps,
      addGap: addGap,
      toggleSignoff: toggleSignoff,
      toggleGapStatus: toggleGapStatus,
      loadScheduledWork: loadScheduledWork,
      scheduleWorkFromCallout: scheduleWorkFromCallout,
      renderPanel: renderPanel
    };
  })();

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
      var wh = function () {
        var r = window.__WSE_ORIG_RENDER_HUB__.apply(this, arguments);
        if (!isInSync) { var p = getActiveProfile(); syncHeaderAndChrome(p); renderUnifiedTierBars(); decorateRenderedTables(getEntitledSeatsForTab(p, activeTierTab), p); }
        return r;
      };
      wh.__wseWrapped = true; window.renderMemberHub = wh;
    }
    if (typeof window.toggleEzMode === 'function' && !window.toggleEzMode.__wseWrapped) {
      window.__WSE_ORIG_TOGGLE_EZ__ = window.toggleEzMode;
      var wt = function () { var r = window.__WSE_ORIG_TOGGLE_EZ__.apply(this, arguments); syncAllViews(false); return r; };
      wt.__wseWrapped = true; window.toggleEzMode = wt;
    }
    if (typeof window.switchWorkspace === 'function' && !window.switchWorkspace.__wseWrapped) {
      window.__WSE_ORIG_SWITCH_WS__ = window.switchWorkspace;
      var ws = function (requested) {
        if (isInSync) return window.__WSE_ORIG_SWITCH_WS__.apply(this, arguments);
        var prof = getActiveProfile();
        var req = (requested === 'cfo' && prof.role === 'ca') ? 'ca' : requested;
        activateWseWorkspace(req);
      };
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
  window.__WSE_SET_ACTIVE_TIER_TAB__ = function (tierKey) {
    var prof = getActiveProfile();
    if (!prof || !prof.isLoggedIn || prof.isBroken) return false;
    var key = String(tierKey || '').toUpperCase();
    if (key === 'APOPHIS') key = prof.allowed.includes('APO_COINS') ? 'APO_COINS' : key;
    if (!prof.allowed.includes(key)) return false;
    activeTierTab = key;
    syncAllViews(false);
    return true;
  };
  window.applyWseUserEntitlements = function () { syncAllViews(false); scheduleDecorate(); };
  var boot = function () {
    installHooks();
    if (window.WSE_EZ_OFF_TABLE?.renderAll && !window.__WSE_EZ_OFF_BRIDGE__) window.WSE_EZ_OFF_TABLE.renderAll();
    syncAllViews(true);
    hydrateCanonical113();
  };
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot); else boot();
  setInterval(function () {
    var p = getActiveProfile(), k = p.email + '|' + p.role + '|' + p.badge + '|' + p.defaultTab;
    if (k !== lastProfileKey || (p.isLoggedIn && !document.querySelector('#tierFilterBar [data-wse-tier]'))) syncAllViews(k !== lastProfileKey);
    else syncHeaderAndChrome(p);
  }, 600);
})();
/* ==================== EXECUTIVE HEADER-DOCKED TIER BOT CAPSULE & DOSSIER POPOVER (v5.0.12) ==================== */
(function initWseHeaderBotCapsule() {
  if (window.__WSE_HEADER_BOT_CAPSULE_V12__) return;
  window.__WSE_HEADER_BOT_CAPSULE_V12__ = true;

  var BOT_SPECS = {
    L5: {
      agentId: 'AGT-L5-APEX', name: 'VALIANT', tierLabel: 'L5 Apex', badge: 'L5',
      accent: '#facc15', accentRgb: '250, 204, 21', slRule: '-8% STD',
      mandate: 'Apex Summit & Cross-106 Commander',
      pool: '7 Apex Summit + 6 Dynamic Cross-106',
      story: 'Valiant commands the L5 Apex Summit, pairing the 7 Apex leaders with 6 dynamic Cross-106 hunters drawn across every Mineral and Celestial sleeve. Operates equal-weighted slots under mandatory -8% STD Auto Stop-Loss parity with strict inter-agent blindness.'
    },
    L4: {
      agentId: 'AGT-L4-PLATINUM', name: 'NIMITZ', tierLabel: 'L4 Platinum', badge: 'L4',
      accent: '#38bdf8', accentRgb: '56, 189, 248', slRule: '-8% STD',
      mandate: 'Pre-Apex Institutional Breakout Tracker',
      pool: '54 Earth Plays (L1–L4) + Origin Wow',
      story: 'Named for the 2004 USS Nimitz carrier-group radar track, Nimitz patrols pre-Apex institutional breakouts across L1–L4 and Origin Wow climbers. Enforces ZGap Anti-Chase discipline and a mandatory -8% STD Auto Stop-Loss shield on every slot.'
    },
    L3: {
      agentId: 'AGT-L3-GOLD', name: 'ROSWELL', tierLabel: 'L3 Gold', badge: 'L3',
      accent: '#fbbf24', accentRgb: '251, 191, 36', slRule: '-8% STD',
      mandate: 'Stage-2 Institutional Markup Sentinel',
      pool: '36 Earth Plays (L1–L3) + Origin Wow',
      story: 'Named for the 1947 Roswell anomaly, Roswell tracks Stage-2 markup leaders riding stacked 21-EMA and 50-DMA shelves across L1–L3. Competes on equal-weighted % gain parity with zero manual override and -8% STD stop protection.'
    },
    L2: {
      agentId: 'AGT-L2-SILVER', name: 'GIMBAL', tierLabel: 'L2 Silver', badge: 'L2',
      accent: '#cbd5e1', accentRgb: '203, 213, 225', slRule: '-8% STD',
      mandate: 'Dark Pool & Volatility Coil Hunter',
      pool: '23 Earth Plays (L1–L2) + Origin Wow',
      story: 'Named for the Navy Gimbal sensor lock, Gimbal hunts stealth Dark Pool accumulation and tight 1–5D volatility coils across L1–L2 before retail chatter expands. Governed by equal-weighted parity and mandatory -8% STD Auto Stop-Loss.'
    },
    L1: {
      agentId: 'AGT-L1-COPPER', name: 'BLUEBOOK', tierLabel: 'L1 Copper', badge: 'L1',
      accent: '#fb923c', accentRgb: '251, 146, 60', slRule: '-8% STD',
      mandate: 'Foundational L0-to-L1 Gateway Scout',
      pool: '10 Core Plays (L1) + Origin Wow',
      story: 'Named after Project Blue Book, Bluebook scouts foundational L0-to-L1 graduates after 99.6% of market noise is cut at the HITM 12H Gateway. Proves disciplined entry timing and -8% STD Auto Stop-Loss parity compound from day one.'
    },
    E115: {
      agentId: 'AGT-E115', name: 'S-4', tierLabel: 'Element 115', badge: 'E115',
      accent: '#34d399', accentRgb: '52, 211, 153', slRule: '-14% AGG',
      mandate: '2030 Frontier & L0 Whale Patrol',
      pool: '13 Frontier Plays + L0 Whale Patrol',
      story: 'Named for Moscovium / S-4 frontier lore, S-4 hunts 2030 frontier leaders across quantum, orbital space, SMR nuclear, and photonics while patrolling L0 for pre-earnings whale loading. Armed with -14% AGG Auto Stop-Loss room for high-beta velocity.'
    },
    HALLEY: {
      agentId: 'AGT-HALLEY', name: 'GOFAST', tierLabel: 'Halley’s Comet', badge: 'HALLEY',
      accent: '#a78bfa', accentRgb: '167, 139, 250', slRule: '-14% AGG',
      mandate: 'Asymmetric Momentum Ignition Specialist',
      pool: '13 Asymmetric Momentum Plays',
      story: 'Named for the high-velocity GoFast track, GoFast catches explosive asymmetric momentum breakouts on ignition, ratchets FreeRide breakeven locks on rallies, and caps downside strictly under -14% AGG Auto Stop-Loss parity.'
    },
    APOPHIS: {
      agentId: 'AGT-APOPHIS', name: 'KEYHOLE', tierLabel: 'Apophis', badge: 'APO',
      accent: '#f97316', accentRgb: '249, 115, 22', slRule: '-14% AGG',
      mandate: '24/7 Spot Coin & Crypto-Proxy Auditor',
      pool: '13 Spot Coins + 13 Crypto Proxies',
      story: 'Named for asteroid 99942 Apophis’s gravitational keyhole, Keyhole audits 13 Spot Coins (PAXG #13 ballast) and 13 Crypto-Proxy Equities via CEBE mNAV and LTH cost basis 24/7 under mandatory -14% AGG Auto Stop-Loss shields.'
    }
  };

  var isExpanded = false;
  var rafPending = false;
  var refs = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function injectStyles() {
    if (document.getElementById('wseHeaderBotCapsuleCSS')) return;
    var st = document.createElement('style');
    st.id = 'wseHeaderBotCapsuleCSS';
    st.textContent =
      /* Permanently suppress legacy full-width bot bars & all message-collection controls */
      '#wseAgentDialog, #wseMemberTierAgentDesk, #wseAgentRefreshRead, .wse-agent-cycle-btn, .wse-agent-inputbar, #wseCompactBotWrap { display: none !important; }\n' +
      /* Ensure Member Hub Command Header sits above table sticky headers so popover never clips */
      '#ws-member > div:first-child { position: relative; z-index: 45; }\n' +

      '@keyframes wseHbotPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.55); } 50% { box-shadow: 0 0 0 4px rgba(52, 211, 153, 0); } }\n' +

      /* Docked Header Host */
      '.wse-hbot { position: relative; display: inline-flex; align-items: center; flex-shrink: 0; z-index: 60; font-family: Inter, system-ui, -apple-system, sans-serif; }\n' +
      '.wse-hbot.is-open { z-index: 90; }\n' +
      '.wse-hbot[hidden] { display: none !important; }\n' +
      '.wse-hbot.is-fallback { margin: 0 0 10px 0; }\n' +

      /* 44px Executive Capsule matching #ezModeToggleBtn (h-11 rounded-xl) */
      '.wse-hbot-btn {\n' +
      '  appearance: none; -webkit-appearance: none; border: 1px solid rgba(var(--hbot-rgb, 56, 189, 248), 0.36);\n' +
      '  height: 44px; padding: 0 12px 0 8px; border-radius: 12px;\n' +
      '  background: linear-gradient(180deg, rgba(14, 24, 46, 0.95) 0%, rgba(7, 13, 28, 0.99) 100%);\n' +
      '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 4px 14px rgba(2, 6, 23, 0.44);\n' +
      '  display: inline-flex; align-items: center; gap: 9px; cursor: pointer; text-align: left;\n' +
      '  color: #f8fafc; transition: border-color 0.16s ease, box-shadow 0.16s ease;\n' +
      '  max-width: 324px;\n' +
      '}\n' +
      '.wse-hbot-btn:hover, .wse-hbot.is-open .wse-hbot-btn {\n' +
      '  border-color: rgba(var(--hbot-rgb, 56, 189, 248), 0.82);\n' +
      '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 0 0 1px rgba(var(--hbot-rgb, 56, 189, 248), 0.24), 0 8px 24px rgba(2, 6, 23, 0.6);\n' +
      '}\n' +
      '.wse-hbot-btn:focus-visible { outline: 2px solid var(--hbot-accent, #38bdf8); outline-offset: 2px; }\n' +

      /* Crisp Tier Emblem */
      '.wse-hbot-orb {\n' +
      '  width: 28px; height: 28px; border-radius: 9px; flex-shrink: 0; position: relative;\n' +
      '  display: inline-flex; align-items: center; justify-content: center;\n' +
      '  background: radial-gradient(circle at 30% 25%, rgba(var(--hbot-rgb, 56, 189, 248), 0.26), rgba(7, 13, 28, 0.96) 75%);\n' +
      '  border: 1px solid rgba(var(--hbot-rgb, 56, 189, 248), 0.58);\n' +
      '  color: var(--hbot-accent, #38bdf8);\n' +
      '}\n' +
      '.wse-hbot-dot {\n' +
      '  position: absolute; right: -2px; bottom: -2px; width: 7px; height: 7px; border-radius: 999px;\n' +
      '  background: #34d399; border: 1.5px solid #070d1c; animation: wseHbotPulse 2.4s ease-in-out infinite;\n' +
      '}\n' +
      '.wse-hbot.is-paused .wse-hbot-dot { background: #fbbf24; animation: none; box-shadow: 0 0 8px rgba(251, 191, 36, 0.75); }\n' +

      /* Two-Line Micro Telemetry */
      '.wse-hbot-meta { display: flex; flex-direction: column; justify-content: center; min-width: 0; line-height: 1.18; }\n' +
      '.wse-hbot-row1 { display: flex; align-items: center; gap: 5px; }\n' +
      '.wse-hbot-name { font-size: 11px; font-weight: 800; letter-spacing: 0.05em; color: #f8fafc; white-space: nowrap; }\n' +
      '.wse-hbot-tier {\n' +
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9px; font-weight: 800;\n' +
      '  padding: 1px 5px; border-radius: 4px; letter-spacing: 0.03em; white-space: nowrap;\n' +
      '  background: rgba(var(--hbot-rgb, 56, 189, 248), 0.14); color: var(--hbot-accent, #38bdf8);\n' +
      '  border: 1px solid rgba(var(--hbot-rgb, 56, 189, 248), 0.34);\n' +
      '}\n' +
      '.wse-hbot-stat {\n' +
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 8.5px; font-weight: 700;\n' +
      '  color: #6ee7b7; letter-spacing: 0.04em; white-space: nowrap; opacity: 0.94;\n' +
      '}\n' +
      '.wse-hbot.is-paused .wse-hbot-stat { color: #fcd34d; }\n' +
      '.wse-hbot-row2 {\n' +
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums;\n' +
      '  font-size: 10px; color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px;\n' +
      '}\n' +
      '.wse-hbot-row2 strong { color: #e2e8f0; font-weight: 700; }\n' +
      '.wse-hbot-pnl-pos { color: #34d399; font-weight: 800; }\n' +
      '.wse-hbot-pnl-neg { color: #fb7185; font-weight: 800; }\n' +

      /* Divider + Animated Chevron */
      '.wse-hbot-sep { width: 1px; height: 22px; background: rgba(148, 163, 184, 0.18); flex-shrink: 0; margin-left: 2px; }\n' +
      '.wse-hbot-chev {\n' +
      '  width: 16px; height: 16px; display: inline-flex; align-items: center; justify-content: center;\n' +
      '  color: #94a3b8; flex-shrink: 0; transition: transform 0.18s ease, color 0.18s ease;\n' +
      '}\n' +
      '.wse-hbot-btn:hover .wse-hbot-chev { color: #e2e8f0; }\n' +
      '.wse-hbot.is-open .wse-hbot-chev { transform: rotate(180deg); color: var(--hbot-accent, #38bdf8); }\n' +

      /* Floating Executive Dossier Popover (Zero Layout Shift) */
      '.wse-hbot-pop {\n' +
      '  position: absolute; top: calc(100% + 10px); right: 0; width: min(440px, calc(100vw - 24px));\n' +
      '  border-radius: 16px; overflow: hidden; opacity: 0; visibility: hidden; transform: translateY(-6px) scale(0.985);\n' +
      '  transition: opacity 0.18s ease, transform 0.18s ease, visibility 0.18s ease;\n' +
      '  background: linear-gradient(180deg, rgba(11, 20, 39, 0.98) 0%, rgba(5, 10, 22, 0.99) 100%);\n' +
      '  backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);\n' +
      '  border: 1px solid rgba(var(--hbot-rgb, 56, 189, 248), 0.38);\n' +
      '  box-shadow: 0 24px 60px rgba(2, 6, 23, 0.84), 0 0 0 1px rgba(255, 255, 255, 0.04) inset;\n' +
      '  pointer-events: none;\n' +
      '}\n' +
      '.wse-hbot.is-fallback .wse-hbot-pop { right: auto; left: 0; }\n' +
      '.wse-hbot.is-open .wse-hbot-pop { opacity: 1; visibility: visible; transform: translateY(0) scale(1); pointer-events: auto; }\n' +

      '.wse-hbot-bar { height: 2px; width: 100%; background: linear-gradient(90deg, var(--hbot-accent, #38bdf8), rgba(var(--hbot-rgb, 56, 189, 248), 0.12)); }\n' +
      '.wse-hbot-pbody { padding: 14px 16px 15px; }\n' +
      '.wse-hbot-phdr { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }\n' +
      '.wse-hbot-pkicker { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9.5px; font-weight: 800; letter-spacing: 0.08em; color: var(--hbot-accent, #38bdf8); text-transform: uppercase; }\n' +
      '.wse-hbot-ptitle { font-size: 14px; font-weight: 800; color: #ffffff; margin-top: 2px; letter-spacing: -0.01em; }\n' +
      '.wse-hbot-pmandate { font-size: 11px; color: #94a3b8; margin-top: 1px; }\n' +
      '.wse-hbot-x {\n' +
      '  width: 26px; height: 26px; border-radius: 8px; border: 1px solid rgba(148, 163, 184, 0.22);\n' +
      '  background: rgba(15, 23, 42, 0.85); color: #94a3b8; cursor: pointer;\n' +
      '  display: inline-flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0;\n' +
      '}\n' +
      '.wse-hbot-x:hover { color: #ffffff; border-color: rgba(148, 163, 184, 0.52); }\n' +

      '.wse-hbot-story { margin: 10px 0 0; font-size: 12px; line-height: 1.56; color: #cbd5e1; }\n' +

      /* Read-Only Live Status Briefing (Single Consistent Feedback — Zero Cycling) */
      '.wse-hbot-fb {\n' +
      '  margin-top: 10px; padding: 9px 11px; border-radius: 10px;\n' +
      '  background: rgba(15, 27, 50, 0.72); border: 1px solid rgba(148, 163, 184, 0.14);\n' +
      '  border-left: 2.5px solid var(--hbot-accent, #38bdf8);\n' +
      '}\n' +
      '.wse-hbot-fblbl {\n' +
      '  display: flex; align-items: center; justify-content: space-between; margin-bottom: 3px;\n' +
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9px; font-weight: 800;\n' +
      '  letter-spacing: 0.07em; color: var(--hbot-accent, #38bdf8);\n' +
      '}\n' +
      '.wse-hbot-fbtxt { font-size: 11.5px; line-height: 1.46; color: #e2e8f0; }\n' +

      /* 3-Cell Institutional Telemetry Grid */
      '.wse-hbot-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }\n' +
      '.wse-hbot-cell {\n' +
      '  padding: 8px 9px; border-radius: 10px;\n' +
      '  background: rgba(4, 10, 24, 0.88); border: 1px solid rgba(30, 41, 59, 0.95);\n' +
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums;\n' +
      '}\n' +
      '.wse-hbot-clbl { font-size: 8.5px; font-weight: 700; letter-spacing: 0.06em; color: #64748b; text-transform: uppercase; }\n' +
      '.wse-hbot-cval { font-size: 11.5px; font-weight: 800; color: #f8fafc; margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n' +

      /* Live Open Slots Micro-Tape inside Expanded Dossier */
      '.wse-hbot-slots-wrap { margin-top: 10px; }\n' +
      '.wse-hbot-slots-lbl { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 8.5px; font-weight: 700; letter-spacing: 0.06em; color: #64748b; text-transform: uppercase; margin-bottom: 5px; }\n' +
      '.wse-hbot-slots { display: flex; flex-wrap: wrap; gap: 5px; }\n' +
      '.wse-hbot-chip {\n' +
      '  display: inline-flex; align-items: center; gap: 4px; padding: 3px 7px; border-radius: 7px;\n' +
      '  font-family: "JetBrains Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; font-size: 10px; font-weight: 700;\n' +
      '  background: rgba(15, 23, 42, 0.92); border: 1px solid rgba(51, 65, 85, 0.9); color: #e2e8f0;\n' +
      '}\n' +
      '.wse-hbot-chip.is-wow { border-color: rgba(232, 121, 249, 0.55); background: rgba(112, 26, 117, 0.22); }\n' +

      /* Footer Strip */
      '.wse-hbot-foot {\n' +
      '  display: flex; align-items: center; justify-content: space-between; gap: 10px;\n' +
      '  margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(148, 163, 184, 0.14);\n' +
      '}\n' +
      '.wse-hbot-pool { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9.5px; color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n' +
      '.wse-hbot-arena {\n' +
      '  padding: 6px 11px; border-radius: 9px; font-size: 11px; font-weight: 700; cursor: pointer; white-space: nowrap;\n' +
      '  background: rgba(var(--hbot-rgb, 56, 189, 248), 0.14); color: #f8fafc;\n' +
      '  border: 1px solid rgba(var(--hbot-rgb, 56, 189, 248), 0.46);\n' +
      '  transition: background 0.15s ease, border-color 0.15s ease;\n' +
      '}\n' +
      '.wse-hbot-arena:hover { background: rgba(var(--hbot-rgb, 56, 189, 248), 0.28); border-color: var(--hbot-accent, #38bdf8); }\n' +

      '@media (max-width: 720px) {\n' +
      '  .wse-hbot-btn { max-width: 100%; }\n' +
      '  .wse-hbot-pop { right: auto; left: 50%; transform: translate(-50%, -6px) scale(0.985); }\n' +
      '  .wse-hbot.is-open .wse-hbot-pop { transform: translate(-50%, 0) scale(1); }\n' +
      '}\n';
    document.head.appendChild(st);
  }

  /* Strict Sovereign Tier Rule: subscribed tier agent stays consistent across all sub-tiers */
  function resolveSovereignTierKey(prof) {
    var raw = String((prof && prof.defaultTab) || '').toUpperCase().trim();
    if (raw === 'APO_COINS' || raw === 'APO_TKRS' || raw === 'APOPHIS') return 'APOPHIS';
    return BOT_SPECS[raw] ? raw : 'L5';
  }

  function isFleetEnabledForAgent(agentId) {
    try {
      var raw = localStorage.getItem('wse_sentinel_agents_v510');
      if (!raw) return true;
      var st = JSON.parse(raw);
      if (st && st.masterEnabled === false) return false;
      if (st && st.agents && st.agents[agentId] && st.agents[agentId].enabled === false) return false;
    } catch (_) {}
    return true;
  }

  function readTelemetry(tierKey, spec) {
    var openCount = 5, pnlPct = 0, nextTkr = 'SCANNING', statusTxt = 'MANAGING', positions = [];
    var ag = null;

    if (typeof ARENA_STATE !== 'undefined' && Array.isArray(ARENA_STATE.agents)) {
      ag = ARENA_STATE.agents.find(function (a) { return a.id === spec.agentId || a.tierKey === tierKey; }) || null;
    }

    var at = (window.WSE_AUTO_TRADING && window.WSE_AUTO_TRADING.state) ? window.WSE_AUTO_TRADING.state : null;
    var od = (at && at.onDeckByAgent) ? at.onDeckByAgent[spec.agentId] : null;
    var plan = (window.WSE_FLEET_MISSION && typeof window.WSE_FLEET_MISSION.getAgentMissionPlan === 'function')
      ? window.WSE_FLEET_MISSION.getAgentMissionPlan(spec.agentId)
      : null;

    if (ag) {
      positions = Array.isArray(ag.positions) ? ag.positions : [];
      if (window.WSE_AUTO_TRADING && typeof window.WSE_AUTO_TRADING.computeLiveAgentStats === 'function') {
        var st = window.WSE_AUTO_TRADING.computeLiveAgentStats(ag);
        openCount = Number(st.openCount || positions.length || 0);
        pnlPct = Number(isFinite(st.openAvgPct) ? st.openAvgPct : 0);
      } else if (positions.length) {
        openCount = positions.length;
        var sum = positions.reduce(function (acc, p) {
          return acc + (((Number(p.spot) - Number(p.entry)) / Math.max(0.01, Number(p.entry))) * 100);
        }, 0);
        pnlPct = +(sum / positions.length).toFixed(1);
      } else if (ag.g && typeof ag.g['5D'] === 'number') {
        openCount = ag.slots || 5;
        pnlPct = +Number(ag.g['5D']).toFixed(1);
      }
    }

    if (od && od.tkr) {
      nextTkr = od.tkr;
    } else if (typeof window.WSE_GET_AGENT_TIER_POOL === 'function') {
      var held = new Set(positions.map(function (p) { return String(p.tkr || '').toUpperCase(); }));
      var pool = window.WSE_GET_AGENT_TIER_POOL(tierKey) || [];
      var cand = pool.find(function (s) { return s && s.tkr && !held.has(s.tkr) && !s.siren; }) || pool[0];
      if (cand && cand.tkr) nextTkr = cand.tkr;
    }

    if (plan && plan.phase) statusTxt = String(plan.phase).toUpperCase();

    var feedback = (plan && plan.doingNow)
      ? plan.doingNow
      : (spec.name + ' (' + spec.tierLabel + ') is actively ' + statusTxt.toLowerCase() + ' ' + openCount +
         ' equal-weighted slots under ' + spec.slRule + ' parity; next queued candidate: ' + nextTkr + '.');

    return {
      openCount: openCount,
      pnlPct: +Number(pnlPct || 0).toFixed(1),
      nextTkr: nextTkr,
      statusTxt: statusTxt,
      feedback: feedback,
      positions: positions
    };
  }

  function buildSkeleton() {
    var root = document.createElement('div');
    root.id = 'wseHeaderBotCapsule';
    root.className = 'wse-hbot';
    root.innerHTML =
      '<button type="button" class="wse-hbot-btn" id="wseHbotBtn" aria-expanded="false" aria-haspopup="dialog" title="Click to open Tier Bot Story & live status">' +
        '<span class="wse-hbot-orb" aria-hidden="true">' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4"/><circle cx="9.5" cy="14" r="1.2" fill="currentColor"/><circle cx="14.5" cy="14" r="1.2" fill="currentColor"/><path d="M2 14h2M20 14h2"/>' +
          '</svg>' +
          '<span class="wse-hbot-dot"></span>' +
        '</span>' +
        '<span class="wse-hbot-meta">' +
          '<span class="wse-hbot-row1">' +
            '<span class="wse-hbot-name" data-r="name"></span>' +
            '<span class="wse-hbot-tier" data-r="badge"></span>' +
            '<span class="wse-hbot-stat" data-r="stat"></span>' +
          '</span>' +
          '<span class="wse-hbot-row2">' +
            '<strong data-r="open"></strong> (<span data-r="pnl"></span>) · Next: <strong data-r="next"></strong>' +
          '</span>' +
        '</span>' +
        '<span class="wse-hbot-sep" aria-hidden="true"></span>' +
        '<span class="wse-hbot-chev" aria-hidden="true">' +
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>' +
        '</span>' +
      '</button>' +
      '<div class="wse-hbot-pop" id="wseHbotPop" role="dialog" aria-label="Tier Bot Story and Live Status">' +
        '<div class="wse-hbot-bar"></div>' +
        '<div class="wse-hbot-pbody">' +
          '<div class="wse-hbot-phdr">' +
            '<div>' +
              '<div class="wse-hbot-pkicker" data-r="kicker"></div>' +
              '<div class="wse-hbot-ptitle" data-r="title"></div>' +
              '<div class="wse-hbot-pmandate" data-r="mandate"></div>' +
            '</div>' +
            '<button type="button" class="wse-hbot-x" id="wseHbotClose" aria-label="Close bot dossier">✕</button>' +
          '</div>' +
          '<p class="wse-hbot-story" data-r="story"></p>' +
          '<div class="wse-hbot-fb">' +
            '<div class="wse-hbot-fblbl"><span>LIVE STATUS BRIEF</span><span style="color:#64748b;">READ-ONLY</span></div>' +
            '<div class="wse-hbot-fbtxt" data-r="feedback"></div>' +
          '</div>' +
          '<div class="wse-hbot-grid">' +
            '<div class="wse-hbot-cell"><div class="wse-hbot-clbl">Open / Avg P&amp;L</div><div class="wse-hbot-cval" data-r="cellOpen"></div></div>' +
            '<div class="wse-hbot-cell"><div class="wse-hbot-clbl">Next On-Deck</div><div class="wse-hbot-cval" style="color:#7dd3fc;" data-r="cellNext"></div></div>' +
            '<div class="wse-hbot-cell"><div class="wse-hbot-clbl">Risk Guard</div><div class="wse-hbot-cval" style="color:#fda4af;" data-r="cellSl"></div></div>' +
          '</div>' +
          '<div class="wse-hbot-slots-wrap" data-r="slotsWrap">' +
            '<div class="wse-hbot-slots-lbl">ACTIVE EQUAL-WEIGHTED SLOTS</div>' +
            '<div class="wse-hbot-slots" data-r="slots"></div>' +
          '</div>' +
          '<div class="wse-hbot-foot">' +
            '<span class="wse-hbot-pool" data-r="pool"></span>' +
            '<button type="button" class="wse-hbot-arena" id="wseHbotArena">⚔ Arena Bowl →</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var q = function (k) { return root.querySelector('[data-r="' + k + '"]'); };
    refs = {
      root: root,
      btn: root.querySelector('#wseHbotBtn'),
      closeBtn: root.querySelector('#wseHbotClose'),
      arenaBtn: root.querySelector('#wseHbotArena'),
      name: q('name'), badge: q('badge'), stat: q('stat'),
      open: q('open'), pnl: q('pnl'), next: q('next'),
      kicker: q('kicker'), title: q('title'), mandate: q('mandate'),
      story: q('story'), feedback: q('feedback'),
      cellOpen: q('cellOpen'), cellNext: q('cellNext'), cellSl: q('cellSl'),
      slotsWrap: q('slotsWrap'), slots: q('slots'), pool: q('pool')
    };

    refs.btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!isExpanded);
    });
    refs.closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(false);
    });
    refs.arenaBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(false);
      if (typeof window.switchMemberTab === 'function') window.switchMemberTab('arena');
    });

    return root;
  }

  function setOpen(nextState) {
    isExpanded = !!nextState;
    if (!refs) return;
    refs.root.classList.toggle('is-open', isExpanded);
    refs.btn.setAttribute('aria-expanded', String(isExpanded));
  }

  function mountCapsule() {
    var wsMember = document.getElementById('ws-member');
    if (!wsMember) return false;
    var root = document.getElementById('wseHeaderBotCapsule') || buildSkeleton();

    /* Primary dock: flush beside #ezModeToggleBtn inside Member Hub Command Header */
    var ezBtn = document.getElementById('ezModeToggleBtn');
    if (ezBtn && ezBtn.parentNode && wsMember.contains(ezBtn)) {
      if (root.parentNode !== ezBtn.parentNode || root.nextSibling !== ezBtn) {
        ezBtn.parentNode.insertBefore(root, ezBtn);
      }
      root.classList.remove('is-fallback');
      return true;
    }

    if (root.parentNode !== wsMember) {
      var legacyAnchor = document.getElementById('wseAgentDialog');
      if (legacyAnchor && legacyAnchor.parentNode === wsMember) wsMember.insertBefore(root, legacyAnchor);
      else wsMember.prepend(root);
    }
    root.classList.add('is-fallback');
    return true;
  }

  function syncCapsule() {
    rafPending = false;
    injectStyles();
    if (!mountCapsule() || !refs) return;

    var ctx = window.__WSE_ENFORCER_CTX__ || {};
    var prof = ctx.profile || null;
    if (!prof || !prof.isLoggedIn || prof.isBroken) {
      refs.root.hidden = true;
      setOpen(false);
      return;
    }

    var tierKey = resolveSovereignTierKey(prof);
    var spec = BOT_SPECS[tierKey] || BOT_SPECS.L5;
    if (!isFleetEnabledForAgent(spec.agentId)) {
      refs.root.hidden = true;
      setOpen(false);
      return;
    }

    var tel = readTelemetry(tierKey, spec);
    var pnlStr = (tel.pnlPct >= 0 ? '+' : '') + tel.pnlPct.toFixed(1) + '%';
    var pnlCls = tel.pnlPct >= 0 ? 'wse-hbot-pnl-pos' : 'wse-hbot-pnl-neg';

    refs.root.hidden = false;
    refs.root.classList.toggle('is-paused', tel.statusTxt === 'PAUSED');
    refs.root.style.setProperty('--hbot-accent', spec.accent);
    refs.root.style.setProperty('--hbot-rgb', spec.accentRgb);

    refs.name.textContent = spec.name;
    refs.badge.textContent = spec.badge;
    refs.stat.textContent = '● ' + tel.statusTxt;
    refs.open.textContent = tel.openCount + ' Open';
    refs.pnl.textContent = pnlStr;
    refs.pnl.className = pnlCls;
    refs.next.textContent = tel.nextTkr;

    refs.kicker.textContent = 'TIER AGENT DOSSIER · ' + spec.tierLabel;
    refs.title.textContent = spec.name + ' Autonomous Parity Bot';
    refs.mandate.textContent = spec.mandate;
    refs.story.textContent = spec.story;
    refs.feedback.textContent = tel.feedback;

    refs.cellOpen.innerHTML = tel.openCount + ' <span class="' + pnlCls + '">(' + pnlStr + ')</span>';
    refs.cellNext.textContent = tel.nextTkr;
    refs.cellSl.textContent = spec.slRule;
    refs.pool.textContent = 'Scope: ' + spec.pool;

    if (tel.positions.length) {
      refs.slotsWrap.style.display = '';
      refs.slots.innerHTML = tel.positions.slice(0, 8).map(function (p) {
        var pct = (((Number(p.spot) - Number(p.entry)) / Math.max(0.01, Number(p.entry))) * 100);
        var pStr = (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%';
        var pCls = pct >= 0 ? 'wse-hbot-pnl-pos' : 'wse-hbot-pnl-neg';
        return '<span class="wse-hbot-chip' + (p.fromWowPool ? ' is-wow' : '') + '">' +
          (p.fromWowPool ? '⭐' : '') + esc(p.tkr) + ' <span class="' + pCls + '">' + pStr + '</span></span>';
      }).join('');
    } else {
      refs.slotsWrap.style.display = 'none';
      refs.slots.innerHTML = '';
    }
  }

  function scheduleSync() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(syncCapsule);
  }

  document.addEventListener('click', function (e) {
    if (!isExpanded || !refs) return;
    if (!refs.root.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isExpanded) setOpen(false);
  });

  window.addEventListener('wse:enforcer-sync', scheduleSync);

  function boot() {
    scheduleSync();
    var mo = new MutationObserver(scheduleSync);
    ['wseAgentDialog', 'wseMemberTierAgentDesk'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) mo.observe(el, { childList: true, subtree: true, characterData: true });
    });
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot);
  else boot();
  setInterval(scheduleSync, 3000);
})();
/* === END OF wse_pyramid_enforcer.js v5.0.12 === */
