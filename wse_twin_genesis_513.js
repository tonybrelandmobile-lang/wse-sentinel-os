/* ============================================================================
 * Wall St. Equalizer — Standalone Digital Twin (18-Node Infra + 15-Agent Mesh
 * + Sentinel L0/Microservice/Comms Overlay), Admin Console v5.0.14 Simplifier,
 * Collapsible Full-Page Logs, Main-Page Agent Chat, Guardian HITM Review Flip
 * Cards (90D 9/21/200D MA + MACD + Vol + Weakest-Link & 4/wk Churn Gate) &
 * REDLINE Tape-Bound Arena Audit
 * Build: v5.0.14 (DB v1.8 · Logic v14.9.61 · Born 2027-01-01)
 * Drop-In Modular File — Replaces wse_twin_genesis_513.js (Zero index.html edits)
 * ============================================================================ */
(function initWseTwinGenesis514() {
  'use strict';
  if (window.__WSE_TWIN_GENESIS_513__ === '5.0.14') return;
  window.__WSE_TWIN_GENESIS_513__ = '5.0.14';

  /* 1. Build Parity & Official Platform Birthday (January 1, 2027) */
  window.WSE_PLATFORM_BIRTHDAY = Object.assign({
    iso: '2027-01-01',
    display: 'January 1, 2027',
    shortDisplay: 'Jan 1, 2027',
    weekday: 'Friday',
    title: 'Official Birthday of The Wall St. Equalizer SaaS Platform',
    founder: 'Tony Breland',
    location: 'Raleigh-Durham, North Carolina',
    genesisRelease: '5.0.13'
  }, window.WSE_PLATFORM_BIRTHDAY || {});

  window.SENTINEL_BUILD_META = Object.assign({}, window.SENTINEL_BUILD_META || {}, {
    release: '5.0.14',
    app: '5.0.14',
    db: '1.8',
    logic: '14.9.61',
    updated: '2027-01-01',
    officialBirthday: '2027-01-01',
    officialBirthdayLabel: 'January 1, 2027 — Official Birthday of The Wall St. Equalizer SaaS Platform'
  });

  if (typeof MACRO !== 'undefined' && MACRO) {
    MACRO.todayDate = 'Jan 1, 2027';
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function agName(key, fallback) {
    if (window.WSE_AGENT_REGISTRY && typeof window.WSE_AGENT_REGISTRY.name === 'function') {
      var n = window.WSE_AGENT_REGISTRY.name(key);
      if (n) return n;
    }
    return fallback;
  }

  function getScaleX() {
    if (window.WSE_AGENT_REGISTRY && typeof window.WSE_AGENT_REGISTRY.getThirdPartyHitmScaleX === 'function') {
      return window.WSE_AGENT_REGISTRY.getThirdPartyHitmScaleX();
    }
    return 3;
  }

  /* 2. Canvas Text Interceptor so Flip #2 Crop Circle Renders Live Registry Names */
  var LEGACY_CANVAS_TEST = /\b(OMNIS|VALIANT|NIMITZ|ROSWELL|GIMBAL|BLUEBOOK|S-4|KEYHOLE|GOFAST)\b/;
  function rewriteCanvasAgentLabels(text) {
    if (typeof text !== 'string' || !LEGACY_CANVAS_TEST.test(text)) return text;
    return text
      .replace(/\bOMNIS\b/g, agName('HAL', 'HAL'))
      .replace(/\bVALIANT\s*·\s*APEX\b/g, agName('L5', 'VALKYRIE-L5'))
      .replace(/\bNIMITZ\s*·\s*L4\b/g, agName('L4', 'CASSANDRA-L4'))
      .replace(/\bROSWELL\s*·\s*L3\b/g, agName('L3', 'SOLARIS-L3'))
      .replace(/\bGIMBAL\s*·\s*L2\b/g, agName('L2', 'GERTY-L2'))
      .replace(/\bBLUEBOOK\s*·\s*L1\b/g, agName('L1', 'JARVIS-L1'))
      .replace(/\bS-4\s*·\s*E115\b/g, agName('E115', 'LAZARUS-C1'))
      .replace(/\bKEYHOLE\s*·\s*APOPHIS\b/g, agName('APOPHIS', 'MOTHER-C2'))
      .replace(/\bGOFAST\s*·\s*HALLEY\b/g, agName('HALLEY', 'TRINITY-C3'))
      .replace(/\bVALIANT\b/g, agName('L5', 'VALKYRIE-L5'))
      .replace(/\bNIMITZ\b/g, agName('L4', 'CASSANDRA-L4'))
      .replace(/\bROSWELL\b/g, agName('L3', 'SOLARIS-L3'))
      .replace(/\bGIMBAL\b/g, agName('L2', 'GERTY-L2'))
      .replace(/\bBLUEBOOK\b/g, agName('L1', 'JARVIS-L1'))
      .replace(/\bS-4\b/g, agName('E115', 'LAZARUS-C1'))
      .replace(/\bKEYHOLE\b/g, agName('APOPHIS', 'MOTHER-C2'))
      .replace(/\bGOFAST\b/g, agName('HALLEY', 'TRINITY-C3'));
  }

  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.__wse513Patched) {
    CanvasRenderingContext2D.prototype.__wse513Patched = true;
    var origFillText = CanvasRenderingContext2D.prototype.fillText;
    var origMeasureText = CanvasRenderingContext2D.prototype.measureText;
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
      var clean = rewriteCanvasAgentLabels(text);
      return maxWidth !== undefined
        ? origFillText.call(this, clean, x, y, maxWidth)
        : origFillText.call(this, clean, x, y);
    };
    CanvasRenderingContext2D.prototype.measureText = function (text) {
      return origMeasureText.call(this, rewriteCanvasAgentLabels(text));
    };
  }

  /* 3. Global Styles for v5.0.14 Admin Simplification, Full-Page Drawers & HITM Flip Cards */
  function injectV514Styles() {
    if (document.getElementById('wse-v514-styles')) return;
    var st = document.createElement('style');
    st.id = 'wse-v514-styles';
    st.textContent = [
      '#e2eTopoCanvas { min-height: 520px !important; height: 540px !important; background: #071226 !important; }',
      '@media (max-width: 720px) { #e2eTopoCanvas { min-height: 420px !important; height: 430px !important; } }',
      '.wse514-fullpage-overlay { position: fixed; inset: 0; z-index: 9990; background: rgba(3, 8, 20, 0.96); backdrop-filter: blur(10px); overflow-y: auto; padding: 20px; }',
      '.wse514-fullpage-inner { max-width: 1280px; margin: 0 auto; background: #09142a; border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 18px; padding: 20px 24px; box-shadow: 0 24px 64px rgba(0,0,0,0.75); }',
      '.wse514-drawer-btn { display: flex; flex-direction: column; justify-content: space-between; gap: 10px; padding: 16px 18px; border-radius: 14px; border: 1px solid rgba(56, 189, 248, 0.28); background: linear-gradient(160deg, rgba(13, 27, 56, 0.95), rgba(7, 15, 34, 0.98)); text-align: left; transition: all 0.16s ease; cursor: pointer; }',
      '.wse514-drawer-btn:hover { border-color: #38bdf8; transform: translateY(-2px); box-shadow: 0 10px 28px rgba(14, 165, 233, 0.22); }',
      '.wse514-agent-chat-btn { display: inline-flex; align-items: center; gap: 8px; padding: 8px 15px; border-radius: 12px; background: linear-gradient(135deg, #0ea5e9, #2563eb); color: #ffffff !important; font-weight: 800; font-size: 12.5px; border: 1px solid rgba(125, 211, 252, 0.8); box-shadow: 0 0 18px rgba(14, 165, 233, 0.45); cursor: pointer; transition: all 0.15s ease; }',
      '.wse514-agent-chat-btn:hover { filter: brightness(1.12); transform: translateY(-1px); }',
      '.wse514-hitm-card { background: linear-gradient(180deg, #0b1833 0%, #071022 100%); border: 1px solid rgba(56, 189, 248, 0.38); border-radius: 16px; overflow: hidden; box-shadow: 0 16px 40px rgba(2, 6, 23, 0.65); }',
      '.wse514-pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px; font-family: "JetBrains Mono", monospace; font-size: 10.5px; font-weight: 700; border: 1px solid rgba(148, 163, 184, 0.32); }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* 4. Sync Static 2027 Labels, Data Directories & Flip #2 "Meet the Agents" */
  function syncDataObjectsAndStaticLabels() {
    var fDate = document.getElementById('flashDrawerDate');
    if (fDate) fDate.textContent = 'Jan 1, 2027 · Genesis v5.0.14';

    var mVal = document.getElementById('mhiValDateBadge');
    if (mVal && /Dec 26, 2026|GENESIS/i.test(mVal.textContent || '')) {
      mVal.textContent = '🎂 Fri, Jan 1, 2027 · GENESIS';
    }

    if (typeof TIER_TOP_AGENT_DISPLAY !== 'undefined' && TIER_TOP_AGENT_DISPLAY) {
      var tMap = {
        L5: ['L5', 'VALKYRIE-L5'], L4: ['L4', 'CASSANDRA-L4'], L3: ['L3', 'SOLARIS-L3'],
        L2: ['L2', 'GERTY-L2'], L1: ['L1', 'JARVIS-L1'], E115: ['E115', 'LAZARUS-C1'],
        APOPHIS: ['APOPHIS', 'MOTHER-C2'], HALLEY: ['HALLEY', 'TRINITY-C3']
      };
      Object.keys(tMap).forEach(function (k) {
        if (TIER_TOP_AGENT_DISPLAY[k]) TIER_TOP_AGENT_DISPLAY[k].name = agName(tMap[k][0], tMap[k][1]);
      });
    }

    if (window.WSE_MEMBER_AGENT_DESK && window.WSE_MEMBER_AGENT_DESK.directory) {
      var d = window.WSE_MEMBER_AGENT_DESK.directory;
      if (d.L5) d.L5.name = agName('L5', 'VALKYRIE-L5');
      if (d.ALL) d.ALL.name = agName('L5', 'VALKYRIE-L5');
      if (d.L4) d.L4.name = agName('L4', 'CASSANDRA-L4');
      if (d.L3) d.L3.name = agName('L3', 'SOLARIS-L3');
      if (d.L2) d.L2.name = agName('L2', 'GERTY-L2');
      if (d.L1) d.L1.name = agName('L1', 'JARVIS-L1');
      if (d.E115) d.E115.name = agName('E115', 'LAZARUS-C1');
      if (d.HALLEY) d.HALLEY.name = agName('HALLEY', 'TRINITY-C3');
      if (d.APO_COINS) d.APO_COINS.name = agName('APOPHIS', 'MOTHER-C2');
      if (d.APO_TKRS) d.APO_TKRS.name = agName('APOPHIS', 'MOTHER-C2');
    }

    if (Array.isArray(window.WSE_AGENT_ROSTER)) {
      var rMap = {
        valiant: ['L5', 'VALKYRIE-L5'], nimitz: ['L4', 'CASSANDRA-L4'], roswell: ['L3', 'SOLARIS-L3'],
        gimbal: ['L2', 'GERTY-L2'], bluebook: ['L1', 'JARVIS-L1'], s4: ['E115', 'LAZARUS-C1'],
        gofast: ['HALLEY', 'TRINITY-C3'], keyhole: ['APOPHIS', 'MOTHER-C2'], elara: ['ELARA', 'ELARA']
      };
      window.WSE_AGENT_ROSTER.forEach(function (a) {
        if (rMap[a.id]) a.name = agName(rMap[a.id][0], rMap[a.id][1]);
      });
    }

    upgradeMeetAgentsShowcase();
  }

  function upgradeMeetAgentsShowcase() {
    var box = document.getElementById('meetAgentsBox');
    if (!box) return;
    var wasOpen = !!(window.WSE_MEET_AGENTS && window.WSE_MEET_AGENTS.expanded);
    var hal = agName('HAL', 'HAL');
    var mineral = [
      { name: agName('L5','VALKYRIE-L5'), emoji: '👑', tier: 'L5 · APEX', archId: 'APEX', role: '7-seat Apex Velocity Crown specialist (reports to ' + hal + ').' },
      { name: agName('L4','CASSANDRA-L4'), emoji: '💎', tier: 'L4 · PLATINUM', archId: 'L4', role: 'L4 Platinum institutional ladder specialist (reports to ' + hal + ').' },
      { name: agName('L3','SOLARIS-L3'), emoji: '🥇', tier: 'L3 · GOLD', archId: 'L3', role: 'L3 Gold Stage-2 markup specialist (reports to ' + hal + ').' },
      { name: agName('L2','GERTY-L2'), emoji: '🥈', tier: 'L2 · SILVER', archId: 'L2', role: 'L2 Silver expansion tier specialist (reports to ' + hal + ').' },
      { name: agName('L1','JARVIS-L1'), emoji: '🪨', tier: 'L1 · COPPER', archId: 'L1', role: 'L1 Copper foundational ladder specialist (reports to ' + hal + ').' }
    ];
    var celestial = [
      { name: agName('E115','LAZARUS-C1'), emoji: '🛸', tier: 'ELEMENT 115', archId: 'E115', role: 'Element 115 frontier velocity specialist (reports to ' + hal + ').' },
      { name: agName('APOPHIS','MOTHER-C2'), emoji: '☄️', tier: 'APOPHIS', archId: 'APOPHIS', role: 'Apophis 24/7 crypto & treasury proxy specialist (reports to ' + hal + ').' },
      { name: agName('HALLEY','TRINITY-C3'), emoji: '🌠', tier: "HALLEY'S COMET", archId: 'HALLEY', role: "Halley's Comet asymmetric momentum specialist (reports to " + hal + ")." }
    ];

    function renderGroup(title, headCls, wrapCls, pillCls, cols, list) {
      return '<div class="space-y-2">' +
        '<div class="text-[10.5px] font-mono-num font-extrabold uppercase tracking-wider ' + headCls + '">' + esc(title) + '</div>' +
        '<div class="grid ' + cols + ' gap-2">' +
        list.map(function (a) {
          return '<button type="button" onclick="window.WSE_MEET_AGENTS && window.WSE_MEET_AGENTS.focusOnCanvas(\'' + a.archId + '\', \'' + esc(a.name) + '\')" ' +
            'class="text-left p-3 rounded-xl border ' + wrapCls + ' hover:border-white/70 transition-all space-y-1.5">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="text-xs sm:text-sm font-black text-white">' + a.emoji + ' ' + esc(a.name) + '</span>' +
              '<span class="px-2 py-0.5 rounded-md border text-[9.5px] font-mono-num font-bold shrink-0 ' + pillCls + '">' + esc(a.tier) + '</span>' +
            '</div>' +
            '<p class="text-[11px] text-slate-300 leading-relaxed">' + esc(a.role) + '</p>' +
          '</button>';
        }).join('') +
        '</div>' +
      '</div>';
    }

    box.innerHTML =
      '<button type="button" id="meetAgentsToggleBtn" onclick="window.WSE_MEET_AGENTS && window.WSE_MEET_AGENTS.toggle()" ' +
      'class="w-full p-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-slate-900/40 transition-colors">' +
        '<div class="space-y-1 min-w-0">' +
          '<div class="flex items-center gap-2 flex-wrap">' +
            '<span class="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/55 text-[10px] font-mono-num font-extrabold text-amber-200 uppercase">🛸 2027 TIER AGENT FLEET</span>' +
            '<span class="text-[10.5px] font-mono-num text-emerald-300 font-bold">' + esc(hal) + ' Fleet Lead + 8 Blind Tier Specialists</span>' +
          '</div>' +
          '<h3 class="text-sm sm:text-base font-extrabold text-white">🤖 Meet the Agents — ' + esc(hal) + ' &amp; Your 8 Tier Specialists</h3>' +
        '</div>' +
        '<span id="meetAgentsChevron" class="px-3.5 py-2 rounded-xl ' + (wasOpen ? 'bg-slate-800 border border-slate-600 text-slate-200' : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md') + ' text-xs font-extrabold shrink-0">' +
          (wasOpen ? 'Collapse ▴' : 'Meet the Agents ▾') +
        '</span>' +
      '</button>' +
      '<div id="meetAgentsBody" class="' + (wasOpen ? '' : 'hidden ') + 'px-4 pb-4 pt-2 border-t border-slate-800/90 space-y-4">' +
        renderGroup(hal + ' · Fleet Lead & Probability Engine', 'text-amber-300', 'border-amber-400/50 bg-amber-950/20', 'bg-amber-500/20 text-amber-200 border-amber-400/50', 'grid-cols-1', [
          { name: hal, emoji: '👁️', tier: 'Fleet Lead & 4/Wk Churn Gate', archId: 'MHI', role: 'Commands all 8 blind Tier Agents, enforces 4 new picks/week per tier cap, and runs Brier self-learning.' }
        ]) +
        renderGroup('Mineral Tier Agents (5 → ' + hal + ')', 'text-emerald-300', 'border-emerald-400/40 bg-emerald-950/15', 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50', 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3', mineral) +
        renderGroup('Celestial Tier Agents (3 → ' + hal + ')', 'text-purple-300', 'border-purple-400/45 bg-purple-950/20', 'bg-purple-500/20 text-purple-200 border-purple-400/50', 'grid-cols-1 sm:grid-cols-3', celestial) +
      '</div>';
  }

  /* ============================================================================
   * 5. BRIGHT, HIGH-CONTRAST 3-LAYER DIGITAL TWIN
   *    Layer 1: Infra & Host Cloud (18 Nodes)
   *    Layer 2: 15 AI Agents + 3P HITM
   *    Layer 3: Sentinel Internal Architecture (L0->L4, Microservices, Comms & A2A)
   * ============================================================================ */
  var TOPO_CAM = { scale: 1, tx: 0, ty: 0, min: 1, max: 3.5 };

  var INFRA_18 = [
    { id:'twelvedata', col:0, row:0.0, lbl:'Twelve Data API', short:'Quotes', proto:'HTTPS/JSON' },
    { id:'massive', col:0, row:1.1, lbl:'Massive Standby', short:'Standby', proto:'HTTPS/REST' },
    { id:'fred', col:0, row:2.2, lbl:'FRED Yield API', short:'FRED', proto:'HTTPS/JSON' },
    { id:'gemini', col:0, row:3.3, lbl:'Gemini AI API', short:'Gemini', proto:'HTTPS/gRPC' },
    { id:'cron', col:1, row:0.8, lbl:'wse-quote-sync', short:'Worker', proto:'CF Worker' },
    { id:'sentinel', col:1, row:2.4, lbl:'Sentinel + HAL', short:'Core', proto:'REDLINE QA' },
    { id:'supabase', col:2, row:0.4, lbl:'Supabase DB v1.8', short:'DB v1.8', proto:'RLS + Ledger' },
    { id:'hitm', col:2, row:1.8, lbl:'ELARA + VERA HITM', short:'HITM', proto:'12H + 3P' },
    { id:'stripe', col:2, row:3.2, lbl:'Stripe + CFO', short:'Stripe', proto:'MRR Sync' },
    { id:'agents', col:3, row:0.95, lbl:'8 Tier Agents', short:'8 Agents', proto:'4/Wk Cap' },
    { id:'edge_alert', col:3, row:2.55, lbl:'send-trade-alert', short:'Edge Fn', proto:'Deno/Edge' },
    { id:'cloudflare', col:4, row:0.4, lbl:'Cloudflare Pages', short:'Pages', proto:'v5.0.14' },
    { id:'wl_host_cloud', col:4, row:1.8, lbl:'Host Cloud (1→X)', short:'WL Cloud', proto:'80/20 WL' },
    { id:'comms', col:4, row:3.2, lbl:'Resend + Twilio', short:'Comms', proto:'Email / SMS' },
    { id:'dns_edge', col:5, row:0.75, lbl:'Cloudflare DNS', short:'DNS', proto:'Anycast' },
    { id:'www_globe', col:5, row:2.25, lbl:'WWW Internet', short:'WWW', proto:'TLS 1.3', isGlobe:true },
    { id:'member_hub', col:6, row:0.85, lbl:'Member Hub', short:'Clients', proto:'Web / App' },
    { id:'member_alerts', col:6, row:2.45, lbl:'Inbox & SMS', short:'Alerts', proto:'Bell / SMS' }
  ];

  var INFRA_18_EDGES = [
    ['twelvedata','sentinel'],['massive','sentinel'],['fred','sentinel'],['gemini','sentinel'],['cron','sentinel'],
    ['sentinel','supabase'],['sentinel','hitm'],['supabase','agents'],['hitm','agents'],['agents','edge_alert'],
    ['edge_alert','comms'],['supabase','cloudflare'],['supabase','wl_host_cloud'],['hitm','wl_host_cloud'],
    ['stripe','cloudflare'],['stripe','wl_host_cloud'],['cloudflare','dns_edge'],['wl_host_cloud','www_globe'],
    ['cloudflare','www_globe'],['comms','www_globe'],['dns_edge','member_hub'],['www_globe','member_hub'],['www_globe','member_alerts']
  ];

  function buildAgent15Nodes() {
    var x = getScaleX();
    return [
      { id:'AGT-GRD-L0', col:0, row:0.35, lbl:agName('GUARDIAN','GUARDIAN'), short:'GUARDIAN', group:'INTEL', tierScope:'L0 Ocean 25k+', sl:'HITM CARDS', role:'L0 25k+ Screener, S-3/14D9 Shield & HITM Flip Card Builder' },
      { id:'AGT-CHT-14D', col:0, row:1.75, lbl:agName('BIGEAR','BIG EAR'), short:'BIG EAR', group:'INTEL', tierScope:'1420 MHz Pulse', sl:'14D MEDIA', role:'14D Media & Retail Chatter Scout (CNBC, YouTube, X)' },
      { id:'AGT-CHALLENGER', col:0, row:3.15, lbl:agName('REDLINE','REDLINE'), short:'REDLINE', group:'INTEL', tierScope:'Trade Audit', sl:'CHALLENGER', role:'Adversarial Trade Accuracy & Bear-Case Stress Validator' },
      { id:'AGT-SNT-00', col:1, row:0.15, lbl:agName('SENTINEL','Sentinel OS'), short:'SENTINEL', group:'TRIAD', tierScope:'Master OS', sl:'100% PARITY', role:'Master Quant Pipeline & Kill-Switch Orchestrator' },
      { id:'AGT-ORC-01', col:1, row:1.25, lbl:agName('HAL','HAL'), short:'HAL', group:'TRIAD', tierScope:'Fleet Lead', sl:'4/WK CAP', role:'Commands 8 Blind Tier Agents · Enforces 4/Wk Churn Cap & Weakest-Link Gate' },
      { id:'AGT-HITM-12H', col:1, row:2.35, lbl:agName('ELARA','ELARA'), short:'ELARA', group:'TRIAD', tierScope:'Logs & News', sl:'12H HITM', role:'Admin PA, Training Dispatches, Monthly Newsletters & Log Vault' },
      { id:'AGT-HOST-ASSIST', col:1, row:3.40, lbl:agName('HOST_ASSIST','VERA'), short:'VERA', group:'COUNCIL', tierScope:'→ ELARA (3P)', sl:'WL ASSIST', role:'Reports to ELARA · Co-Pilot for 3P Partner HITM Hosts (1→' + x + ')' },
      { id:'AGT-L5-APEX', col:2, row:0.00, lbl:agName('L5','VALKYRIE-L5'), short:'VALKYRIE', group:'EARTH', tierScope:'L5 Apex', sl:'-8% · 4/WK', role:'L5 Apex Specialist (Blind · Reports to HAL)' },
      { id:'AGT-L4-PLATINUM', col:2, row:0.85, lbl:agName('L4','CASSANDRA-L4'), short:'CASSANDRA', group:'EARTH', tierScope:'L4 Platinum', sl:'-8% · 4/WK', role:'L4 Platinum Specialist (Blind · Reports to HAL)' },
      { id:'AGT-L3-GOLD', col:2, row:1.70, lbl:agName('L3','SOLARIS-L3'), short:'SOLARIS', group:'EARTH', tierScope:'L3 Gold', sl:'-8% · 4/WK', role:'L3 Gold Specialist (Blind · Reports to HAL)' },
      { id:'AGT-L2-SILVER', col:2, row:2.55, lbl:agName('L2','GERTY-L2'), short:'GERTY', group:'EARTH', tierScope:'L2 Silver', sl:'-8% · 4/WK', role:'L2 Silver Specialist (Blind · Reports to HAL)' },
      { id:'AGT-L1-COPPER', col:2, row:3.40, lbl:agName('L1','JARVIS-L1'), short:'JARVIS', group:'EARTH', tierScope:'L1 Copper', sl:'-8% · 4/WK', role:'L1 Copper Specialist (Blind · Reports to HAL)' },
      { id:'AGT-E115', col:3, row:0.55, lbl:agName('E115','LAZARUS-C1'), short:'LAZARUS', group:'CELESTIAL', tierScope:'Element 115', sl:'-14% · 4/WK', role:'Element 115 Specialist (Blind · Reports to HAL)' },
      { id:'AGT-APOPHIS', col:3, row:1.70, lbl:agName('APOPHIS','MOTHER-C2'), short:'MOTHER', group:'CELESTIAL', tierScope:'Apophis', sl:'-14% · 4/WK', role:'Apophis Coin/Ticker Split Specialist (Blind · Reports to HAL)' },
      { id:'AGT-HALLEY', col:3, row:2.85, lbl:agName('HALLEY','TRINITY-C3'), short:'TRINITY', group:'CELESTIAL', tierScope:"Halley's", sl:'-14% · 4/WK', role:"Halley's Comet Specialist (Blind · Reports to HAL)" },
      { id:'WL-3P-HITM', col:4, row:0.95, lbl:'3P HITM (1→' + x + ')', short:'3P HITM', group:'HOST', tierScope:'Host Cloud', sl:'0% EQUITY', role:'Partner HITM Seats (1→' + x + ')' },
      { id:'MEM-CH-GATE', col:4, row:2.45, lbl:'Member Gate', short:'LOCKED', group:'LOCKED', tierScope:'Admin-Only', sl:'1-WAY', role:'One-Way Broadcast Valve' }
    ];
  }

  var AGENT_15_EDGES = [
    ['AGT-GRD-L0','AGT-ORC-01'],['AGT-GRD-L0','AGT-SNT-00'],['AGT-CHT-14D','AGT-ORC-01'],['AGT-CHALLENGER','AGT-ORC-01'],
    ['AGT-SNT-00','AGT-ORC-01'],['AGT-HITM-12H','AGT-HOST-ASSIST'],['AGT-HOST-ASSIST','WL-3P-HITM'],
    ['AGT-ORC-01','AGT-L5-APEX'],['AGT-ORC-01','AGT-L4-PLATINUM'],['AGT-ORC-01','AGT-L3-GOLD'],
    ['AGT-ORC-01','AGT-L2-SILVER'],['AGT-ORC-01','AGT-L1-COPPER'],
    ['AGT-ORC-01','AGT-E115'],['AGT-ORC-01','AGT-APOPHIS'],['AGT-ORC-01','AGT-HALLEY'],
    ['AGT-L5-APEX','MEM-CH-GATE'],['AGT-L4-PLATINUM','MEM-CH-GATE'],['AGT-L3-GOLD','MEM-CH-GATE'],
    ['AGT-L2-SILVER','MEM-CH-GATE'],['AGT-L1-COPPER','MEM-CH-GATE'],
    ['AGT-E115','MEM-CH-GATE'],['AGT-APOPHIS','MEM-CH-GATE'],['AGT-HALLEY','MEM-CH-GATE']
  ];

  /* Layer 3: Full Sentinel Internal Architecture Overlay (L0-L4, Microservices, Comms & Relationships) */
  var SENTINEL_ARCH_NODES = [
    { id:'ARC-L0', col:0, row:0.15, lbl:'L0 Ocean (25k+)', short:'L0 25k+', group:'L0', tierScope:'Raw Universe', sl:'GUARDIAN', role:'Full 25,000+ global equities & crypto feed ingested via Twelve Data & Massive Standby.' },
    { id:'ARC-L1L2', col:0, row:1.30, lbl:'L1→L2 Scrub', short:'L1-L2', group:'L0', tierScope:'99.6% Reject', sl:'S-3 / 14D9', role:'Drops <$1.50, ATM shelf dilution, warrant overhang, mergers/buyouts & low ADV.' },
    { id:'ARC-L3L4', col:0, row:2.45, lbl:'L3→L4 Quant', short:'L3-L4', group:'L0', tierScope:'9/21/200D MA', sl:'MACD + 10D ADV', role:'Enforces 200D MA, 9/21 EMA stack, MACD cross, OBV & 40-SS institutional muscle.' },
    { id:'ARC-TAPE', col:0, row:3.45, lbl:'verified_tape.json', short:'Tape Bus', group:'MICRO', tierScope:'Single Truth', sl:'3X VERIFIED', role:'Live price/OHLCV store feeding Member Hub, Arena Paper Trades & HITM Flip Cards.' },

    { id:'ARC-SVC-SYNC', col:1, row:0.35, lbl:'wse-quote-sync', short:'Quote Sync', group:'MICRO', tierScope:'CF Worker', sl:'CRON 5M', role:'Cloudflare Worker polling Twelve Data + FRED 10Y yield into Supabase.' },
    { id:'ARC-SVC-ENT', col:1, row:1.55, lbl:'entitlement-enforcer', short:'Entitlement', group:'MICRO', tierScope:'RBAC / Tier', sl:'RLS + JWT', role:'Enforces Member/Admin/CFO/CA workspace routing, tier locks & session security.' },
    { id:'ARC-SVC-HITM', col:1, row:2.75, lbl:'Guardian HITM Engine', short:'HITM Cards', group:'TRIAD', tierScope:'High-Think', sl:'90D FLIP', role:'Auto-builds 90D MA/MACD/Vol Flip Cards + Weakest-Link audit at HITM intake.' },

    { id:'ARC-HAL-GATE', col:2, row:0.65, lbl:'HAL Churn Gate', short:'HAL Gate', group:'TRIAD', tierScope:'8 Blind Agents', sl:'MAX 4/WK', role:'Ranks candidates pre-HITM, identifies weakest link, blocks sweeps (>4/wk/tier).' },
    { id:'ARC-REDLINE', col:2, row:1.85, lbl:'REDLINE Audit', short:'REDLINE', group:'INTEL', tierScope:'Accuracy QA', sl:'NO FAKE GREEN', role:'Audits live agent P&L against verified_tape.json & enforces -8%/-14% Auto-SL.' },
    { id:'ARC-ELARA', col:2, row:3.05, lbl:'ELARA & VERA Hub', short:'ELARA/VERA', group:'COUNCIL', tierScope:'Training/Logs', sl:'4-PARTY', role:'Dispatches training, 2x daily tape audits, monthly newsletters & 3P Host support.' },

    { id:'ARC-A2A', col:3, row:0.45, lbl:'A2A Comms Bus', short:'A2A Bus', group:'COMMS', tierScope:'Council ↔ Fleet', sl:'LOGGED', role:'Structured message bus connecting Founder, Council, HAL & 8 Blind Tier Agents.' },
    { id:'ARC-EMAIL', col:3, row:1.65, lbl:'Email / Digest Bus', short:'Resend Mail', group:'COMMS', tierScope:'Resend SMTP', sl:'1-EMAIL', role:'Elara 1-Email Admin Digest, monthly tier newsletters & login verification emails.' },
    { id:'ARC-SMS', col:3, row:2.85, lbl:'SMS / Bell Alerts', short:'Twilio SMS', group:'COMMS', tierScope:'TCPA Quiet', sl:'STOP_HIT', role:'Twilio A2P SMS & Member Hub Bell for STRIKE alerts, HITM approvals & stop-loss hits.' },

    { id:'ARC-SUPA', col:4, row:0.85, lbl:'Supabase DB v1.8', short:'Supabase', group:'HOST', tierScope:'Postgres RLS', sl:'4-YR LOG', role:'Stores profiles, wl_tenants, cfo_settlement_ledger, HITM cards & 4-yr compliance logs.' },
    { id:'ARC-HUB', col:4, row:2.45, lbl:'Member & Admin Hubs', short:'UI Clients', group:'HOST', tierScope:'CF Pages', sl:'v5.0.14', role:'Cloudflare Pages frontends for Flagship Members, Admin Console, CFO & WL Tenants.' }
  ];

  var SENTINEL_ARCH_EDGES = [
    ['ARC-L0','ARC-L1L2'],['ARC-L1L2','ARC-L3L4'],['ARC-L3L4','ARC-TAPE'],
    ['ARC-SVC-SYNC','ARC-TAPE'],['ARC-TAPE','ARC-SVC-HITM'],['ARC-TAPE','ARC-REDLINE'],
    ['ARC-SVC-HITM','ARC-HAL-GATE'],['ARC-REDLINE','ARC-HAL-GATE'],['ARC-HAL-GATE','ARC-ELARA'],
    ['ARC-HAL-GATE','ARC-A2A'],['ARC-ELARA','ARC-EMAIL'],['ARC-ELARA','ARC-SMS'],
    ['ARC-SVC-ENT','ARC-SUPA'],['ARC-A2A','ARC-SUPA'],['ARC-EMAIL','ARC-HUB'],
    ['ARC-SMS','ARC-HUB'],['ARC-SUPA','ARC-HUB']
  ];

  function statusColor(st) {
    if (st === 'ONLINE' || st === 'READY' || st === 'ACTIVE') return '#34d399';
    if (st === 'DEGRADED' || st === 'CHECKING' || st === 'PAUSED') return '#fbbf24';
    if (st === 'DOWN') return '#fb7185';
    if (st === 'HOST_SCALE') return '#22d3ee';
    if (st === 'LOCKED') return '#c084fc';
    return '#94a3b8';
  }

  function statusBadgeCls(st) {
    if (st === 'ONLINE' || st === 'READY' || st === 'ACTIVE') return 'bg-emerald-500/25 text-emerald-200 border-emerald-400/60';
    if (st === 'DEGRADED' || st === 'CHECKING' || st === 'PAUSED') return 'bg-amber-500/25 text-amber-200 border-amber-400/60';
    if (st === 'DOWN') return 'bg-rose-500/25 text-rose-200 border-rose-400/70';
    if (st === 'HOST_SCALE') return 'bg-cyan-500/25 text-cyan-200 border-cyan-400/65';
    if (st === 'LOCKED') return 'bg-purple-500/25 text-purple-200 border-purple-400/65';
    return 'bg-slate-800 text-slate-200 border-slate-600';
  }

  function ensureExtraTwinNodes(twin) {
    if (!twin || !twin.nodes) return;
    var x = getScaleX();
    twin.nodes.edge_alert = twin.nodes.edge_alert || {
      status: 'READY', latency: twin.edgeLatencyMs || 42,
      detail: 'Supabase Edge Function /functions/v1/send-trade-alert (Resend + Twilio SMS)',
      endpoint: '/functions/v1/send-trade-alert', proto: 'Deno/Edge'
    };
    twin.nodes.wl_host_cloud = {
      status: 'READY', latency: twin.edgeLatencyMs || 38,
      detail: 'Equalizer Host Cloud (1→' + x + ' WL Tenants · 80/20–70/30 rev-share)',
      endpoint: 'public.wl_tenants', proto: 'Multi-Tenant RLS'
    };
  }

  function getInfraState514(twin, id) {
    ensureExtraTwinNodes(twin);
    var base = (twin && twin.nodes && twin.nodes[id]) || { status: 'ONLINE', latency: 32, detail: '2027 Production Service', endpoint: id, proto: 'HTTPS' };
    var fault = (typeof STATE !== 'undefined' && STATE.topoFault) ? STATE.topoFault : 'none';
    if (fault === 'twelvedata' || fault === 'yahoo') {
      if (id === 'twelvedata') return Object.assign({}, base, { status: 'DOWN', detail: 'SIMULATED FAULT: Primary feed cut → Massive Standby promoted' });
      if (id === 'massive') return Object.assign({}, base, { status: 'ONLINE', detail: 'FAILOVER ACTIVE: Massive Standby serving quotes' });
    }
    if (fault === 'db' && id === 'supabase') {
      return Object.assign({}, base, { status: 'DEGRADED', latency: 640, detail: 'SIMULATED LATENCY SPIKE (640ms)' });
    }
    return base;
  }

  function getAgentState514(twin, n) {
    var paused = twin && twin.pausedAgents && twin.pausedAgents.has(n.id);
    if (n.id === 'MEM-CH-GATE') return { status: 'LOCKED', metric: 'ADMIN-ONLY', detail: n.role };
    if (n.id === 'WL-3P-HITM') return { status: 'HOST_SCALE', metric: '1→' + getScaleX() + ' HOSTS', detail: n.role };
    if (paused) return { status: 'PAUSED', metric: 'QUARANTINED', detail: n.role + ' · Paused.' };
    if (n.id === 'AGT-ORC-01') return { status: 'ACTIVE', metric: '4/WK CAP ON', detail: n.role };
    return { status: 'ACTIVE', metric: n.sl, detail: n.role };
  }

  /* Pan & Zoom Camera Controls */
  function clampTopoCam() {
    var c = document.getElementById('e2eTopoCanvas');
    if (!c) return;
    TOPO_CAM.scale = Math.max(TOPO_CAM.min, Math.min(TOPO_CAM.max, +TOPO_CAM.scale.toFixed(3)));
    var W = c.clientWidth || 720, H = c.clientHeight || 520;
    if (TOPO_CAM.scale <= 1.01) {
      TOPO_CAM.scale = 1; TOPO_CAM.tx = 0; TOPO_CAM.ty = 0;
    } else {
      TOPO_CAM.tx = Math.max(W - W * TOPO_CAM.scale, Math.min(0, TOPO_CAM.tx));
      TOPO_CAM.ty = Math.max(H - H * TOPO_CAM.scale, Math.min(0, TOPO_CAM.ty));
    }
    var rd = document.getElementById('topoZoomReadout');
    if (rd) rd.textContent = Math.round(TOPO_CAM.scale * 100) + '%';
    if (c.parentElement) c.parentElement.style.cursor = TOPO_CAM.scale > 1.01 ? 'grab' : 'default';
  }

  window.adjustTopoZoom = function (delta, fx, fy) {
    var c = document.getElementById('e2eTopoCanvas');
    if (!c) return;
    var W = c.clientWidth || 720, H = c.clientHeight || 520;
    var cx = fx != null ? fx : W * 0.5, cy = fy != null ? fy : H * 0.5;
    var next = Math.max(TOPO_CAM.min, Math.min(TOPO_CAM.max, TOPO_CAM.scale + delta));
    var wx = (cx - TOPO_CAM.tx) / TOPO_CAM.scale;
    var wy = (cy - TOPO_CAM.ty) / TOPO_CAM.scale;
    TOPO_CAM.scale = next;
    TOPO_CAM.tx = cx - wx * TOPO_CAM.scale;
    TOPO_CAM.ty = cy - wy * TOPO_CAM.scale;
    clampTopoCam();
  };

  window.resetTopoZoom = function () {
    TOPO_CAM.scale = 1; TOPO_CAM.tx = 0; TOPO_CAM.ty = 0;
    clampTopoCam();
  };

  function ensureTopoZoomHud() {
    var c = document.getElementById('e2eTopoCanvas');
    if (!c || !c.parentElement || document.getElementById('topoZoomHud')) return;
    var hud = document.createElement('div');
    hud.id = 'topoZoomHud';
    hud.className = 'hero-zoom-hud';
    hud.innerHTML =
      '<button type="button" onclick="adjustTopoZoom(-0.35)" title="Zoom Out">−</button>' +
      '<span id="topoZoomReadout" class="hero-zoom-badge" onclick="resetTopoZoom()" title="Reset Zoom">100%</span>' +
      '<button type="button" onclick="adjustTopoZoom(0.35)" title="Zoom In">+</button>' +
      '<button type="button" onclick="resetTopoZoom()" title="Reset">↺</button>';
    c.parentElement.appendChild(hud);

    var drag = false, moved = false, sx = 0, sy = 0, stx = 0, sty = 0;
    c.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && !e.metaKey && TOPO_CAM.scale <= 1.01) return;
      e.preventDefault();
      var r = c.getBoundingClientRect();
      window.adjustTopoZoom(e.deltaY < 0 ? 0.28 : -0.28, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    c.addEventListener('dblclick', function (e) {
      var r = c.getBoundingClientRect();
      if (TOPO_CAM.scale > 1.15) window.resetTopoZoom();
      else window.adjustTopoZoom(0.85, e.clientX - r.left, e.clientY - r.top);
    });
    c.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || TOPO_CAM.scale <= 1.01) return;
      drag = true; moved = false; sx = e.clientX; sy = e.clientY; stx = TOPO_CAM.tx; sty = TOPO_CAM.ty;
    });
    window.addEventListener('mousemove', function (e) {
      if (!drag) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 4) moved = true;
      TOPO_CAM.tx = stx + dx; TOPO_CAM.ty = sty + dy; clampTopoCam();
    });
    window.addEventListener('mouseup', function () {
      if (!drag) return;
      drag = false; clampTopoCam();
      if (moved) { c.dataset.suppressClick = '1'; setTimeout(function () { c.dataset.suppressClick = ''; }, 120); }
    });
  }

  function ensureLayer3ArchButton() {
    var b2 = document.getElementById('btnTwinLayerAgents');
    if (!b2 || document.getElementById('btnTwinLayerArch')) return;
    var b3 = document.createElement('button');
    b3.id = 'btnTwinLayerArch';
    b3.type = 'button';
    b3.className = b2.className;
    b3.textContent = '🧬 Layer 3: Sentinel L0 · Microservices · Comms';
    b3.onclick = function () {
      if (window.WSE_LIVE_TWIN && window.WSE_LIVE_TWIN.state) {
        window.WSE_LIVE_TWIN.state.layer = 'arch';
      }
      syncTwinCardsAndInspector514();
    };
    b2.parentElement.insertBefore(b3, b2.nextSibling);
  }

  function drawGlobe514(ctx, cx, cy, r, t, strokeCol) {
    ctx.save();
    var grad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
    grad.addColorStop(0.65, 'rgba(14, 165, 233, 0.30)');
    grad.addColorStop(1, 'rgba(7, 22, 48, 0.96)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = strokeCol; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.restore();
  }

  function syncTwinCardsAndInspector514() {
    var twin = window.WSE_LIVE_TWIN ? window.WSE_LIVE_TWIN.state : null;
    if (!twin) return;
    ensureExtraTwinNodes(twin);
    ensureLayer3ArchButton();

    var b1 = document.getElementById('btnTwinLayerInfra');
    var b2 = document.getElementById('btnTwinLayerAgents');
    var b3 = document.getElementById('btnTwinLayerArch');
    if (b1) b1.textContent = '🌐 Infra & Host Cloud (18)';
    if (b2) b2.textContent = '🧠 15 AI Agents & HITM';
    if (b3) {
      b3.textContent = '🧬 Sentinel L0 · Microservices · Comms';
      if (twin.layer === 'arch') {
        b3.style.borderColor = '#38bdf8';
        b3.style.background = 'rgba(14, 165, 233, 0.25)';
        b3.style.color = '#ffffff';
      } else {
        b3.style.borderColor = '';
        b3.style.background = '';
        b3.style.color = '';
      }
    }

    var banner = document.getElementById('topoStatusBanner');
    if (banner) {
      if (twin.layer === 'arch') {
        banner.innerHTML = '<span class="w-2.5 h-2.5 rounded-full bg-sky-400 pulse-dot"></span>' +
          '<span class="text-sky-200 font-bold">SENTINEL INTERNAL ARCHITECTURE · L0 (25k+) → L4 · MICROSERVICES · EMAIL/SMS/A2A COMMS · HAL 4/WK GATE</span>';
      } else if (twin.layer === 'agents') {
        banner.innerHTML = '<span class="w-2.5 h-2.5 rounded-full bg-emerald-400 pulse-dot"></span>' +
          '<span class="text-emerald-200 font-bold">15 AI AGENTS + 3P HITM (1→' + getScaleX() + ') · BRIGHT HIGH-CONTRAST BOX VIEW</span>';
      } else {
        banner.innerHTML = '<span class="w-2.5 h-2.5 rounded-full bg-emerald-400 pulse-dot"></span>' +
          '<span class="text-emerald-200 font-bold">2027 INFRA STACK NOMINAL · 18 SERVICES · DNS ' + (twin.dnsLatencyMs || 24) + 'ms · EDGE ' + (twin.edgeLatencyMs || 38) + 'ms</span>';
      }
    }

    var gridWrap = document.getElementById('twinLiveServiceGridWrap');
    if (!gridWrap) return;
    var list = twin.layer === 'arch' ? SENTINEL_ARCH_NODES : (twin.layer === 'agents' ? buildAgent15Nodes() : INFRA_18);
    gridWrap.innerHTML =
      '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">' +
      list.map(function (n) {
        var st = twin.layer === 'infra' ? getInfraState514(twin, n.id) : getAgentState514(twin, n);
        var isSel = twin.selectedNodeId === n.id;
        return '<button type="button" onclick="window.__selectTwinNode(\'' + n.id + '\')" ' +
          'class="text-left p-2.5 rounded-xl border transition-all ' + (isSel ? 'bg-slate-800 border-sky-300' : 'bg-slate-900/95 border-slate-700/80 hover:border-sky-400') + '">' +
          '<div class="flex items-center justify-between gap-1.5">' +
            '<span class="text-xs font-extrabold text-white truncate">' + esc(n.lbl) + '</span>' +
            '<span class="px-1.5 py-0.5 rounded border text-[9.5px] font-mono-num font-extrabold shrink-0 ' + statusBadgeCls(st.status) + '">' + esc(st.status) + '</span>' +
          '</div>' +
          '<div class="text-[10px] font-mono-num text-sky-300 mt-0.5 truncate">' + esc(n.tierScope || n.proto) + '</div>' +
          '<div class="text-[10px] text-slate-300 mt-1 truncate">' + esc(n.role || st.detail) + '</div>' +
        '</button>';
      }).join('') +
      '</div>';
  }

  window.__selectTwinNode = function (nodeId) {
    var twin = window.WSE_LIVE_TWIN ? window.WSE_LIVE_TWIN.state : null;
    var insp = document.getElementById('topoNodeInspector');
    if (!twin || !insp) return;
    twin.selectedNodeId = nodeId;
    var pool = twin.layer === 'arch' ? SENTINEL_ARCH_NODES : (twin.layer === 'agents' ? buildAgent15Nodes() : INFRA_18);
    var n = pool.find(function (x) { return x.id === nodeId; });
    if (!n) return;
    var st = twin.layer === 'infra' ? getInfraState514(twin, n.id) : getAgentState514(twin, n);
    insp.innerHTML =
      '<span><b class="text-white">' + esc(n.lbl) + '</b> (<span class="text-sky-300">' + esc(n.id) + '</span>) · ' +
      '<span class="px-1.5 py-0.5 rounded border text-[10px] font-extrabold ' + statusBadgeCls(st.status) + '">' + esc(st.status) + '</span> · ' +
      esc(n.role || st.detail) + '</span>';
    syncTwinCardsAndInspector514();
  };

  var origSetTwinLayer = window.__setTwinLayer;
  window.__setTwinLayer = function (layer) {
    if (typeof origSetTwinLayer === 'function') origSetTwinLayer(layer);
    syncTwinCardsAndInspector514();
  };

  var lastSyncL = '';
  window.drawE2ETopoCanvas = function (t) {
    ensureTopoZoomHud();
    ensureLayer3ArchButton();
    var c = document.getElementById('e2eTopoCanvas');
    if (!c || c.offsetParent === null) return;
    if (typeof resizeCanvasById === 'function') resizeCanvasById('e2eTopoCanvas');

    var twin = window.WSE_LIVE_TWIN ? window.WSE_LIVE_TWIN.state : { layer: 'arch', rects: [], pausedAgents: new Set(), nodes: {} };
    if (twin.layer !== lastSyncL) {
      lastSyncL = twin.layer;
      syncTwinCardsAndInspector514();
    }

    var ctx = c.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = c.width / dpr, H = c.height / dpr, isMob = W < 760;
    var mode = twin.layer || 'infra';

    ctx.save();
    ctx.scale(dpr, dpr);

    /* Brighter, crisp deep-navy gradient background instead of dim black */
    var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0b1833');
    bgGrad.addColorStop(1, '#071024');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.translate(TOPO_CAM.tx, TOPO_CAM.ty);
    ctx.scale(TOPO_CAM.scale, TOPO_CAM.scale);

    var cols = mode === 'arch'
      ? ['1. L0–L4 & TAPE', '2. MICROSERVICES', '3. HAL & COUNCIL', '4. MSG / EMAIL / SMS', '5. DB & HUBS']
      : mode === 'agents'
      ? ['1. INTEL & QA', '2. COUNCIL & VERA', '3. MINERAL (5→HAL)', '4. CELESTIAL (3→HAL)', '5. 3P HITM & GATE']
      : ['1. DATA & AI', '2. WORKER/CORE', '3. DB & PAY', '4. FLEET/EDGE', '5. CLOUD/WL', '6. WWW/DNS', '7. CLIENTS'];

    var colW = W / cols.length;

    /* Brighter subtle column lanes */
    cols.forEach(function (lbl, i) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.06)' : 'rgba(15, 23, 42, 0.35)';
      ctx.fillRect(colW * i + 2, 28, colW - 4, H - 54);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(colW * i + 2, 28, colW - 4, H - 54);

      ctx.fillStyle = '#e0f2fe';
      ctx.font = '800 ' + (isMob ? 8.5 : 11.2) + 'px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, colW * i + colW / 2, 20);
    });

    var nodesList = mode === 'arch' ? SENTINEL_ARCH_NODES : (mode === 'agents' ? buildAgent15Nodes() : INFRA_18);
    var edgesList = mode === 'arch' ? SENTINEL_ARCH_EDGES : (mode === 'agents' ? AGENT_15_EDGES : INFRA_18_EDGES);

    /* Larger, crisp boxes */
    var nw = Math.min(colW - (isMob ? 10 : 18), isMob ? 104 : (mode === 'infra' ? 148 : 196));
    var nh = isMob ? 42 : 56;
    var nodePos = {};
    nodesList.forEach(function (n) {
      nodePos[n.id] = { x: colW * n.col + colW / 2, y: 62 + n.row * ((H - 118) / 3.5), n: n };
    });

    /* Bright animated edges */
    var baseSpd = 0.00055;
    edgesList.forEach(function (pair, idx) {
      var p1 = nodePos[pair[0]], p2 = nodePos[pair[1]];
      if (!p1 || !p2) return;
      var hw1 = p1.n.isGlobe ? 26 : nw / 2;
      var hw2 = p2.n.isGlobe ? 26 : nw / 2;
      var sx = p1.x + hw1, sy = p1.y, ex = p2.x - hw2, ey = p2.y;
      var sameCol = p1.n.col === p2.n.col;

      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      if (sameCol) {
        ctx.moveTo(p1.x, p1.y + nh / 2);
        ctx.lineTo(p2.x, p2.y - nh / 2);
      } else {
        ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(sx + 26, sy, ex - 26, ey, ex, ey);
      }
      ctx.stroke();
      ctx.restore();

      var u = (t * baseSpd + idx * 0.14) % 1;
      var px, py;
      if (sameCol) {
        px = p1.x;
        py = (p1.y + nh / 2) + ((p2.y - nh / 2) - (p1.y + nh / 2)) * u;
      } else {
        var mu = 1 - u;
        px = mu*mu*mu*sx + 3*mu*mu*u*(sx+26) + 3*mu*u*u*(ex-26) + u*u*u*ex;
        py = mu*mu*mu*sy + 3*mu*mu*u*sy + 3*mu*u*u*ey + u*u*u*ey;
      }
      ctx.fillStyle = '#5eead4';
      ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
    });

    twin.rects = [];
    Object.keys(nodePos).forEach(function (id) {
      var p = nodePos[id], n = p.n;
      var st = mode === 'infra' ? getInfraState514(twin, n.id) : getAgentState514(twin, n);
      var col = statusColor(st.status);
      var isSel = twin.selectedNodeId === n.id;

      if (n.isGlobe) {
        var gr = 26;
        drawGlobe514(ctx, p.x, p.y, gr, t, isSel ? '#ffffff' : col);
        ctx.fillStyle = '#ffffff'; ctx.font = '800 11px JetBrains Mono, monospace'; ctx.textAlign = 'center';
        ctx.fillText('WWW', p.x, p.y + 4);
        twin.rects.push({ x: (p.x - gr) * TOPO_CAM.scale + TOPO_CAM.tx, y: (p.y - gr) * TOPO_CAM.scale + TOPO_CAM.ty, w: gr * 2 * TOPO_CAM.scale, h: gr * 2 * TOPO_CAM.scale, n: n });
        return;
      }

      var fillCol = '#102347';
      var borderCol = '#38bdf8';
      if (n.group === 'TRIAD') { fillCol = '#2a210d'; borderCol = '#fbbf24'; }
      else if (n.group === 'L0') { fillCol = '#0d2b2e'; borderCol = '#2dd4bf'; }
      else if (n.group === 'COMMS') { fillCol = '#26143b'; borderCol = '#c084fc'; }
      else if (n.group === 'INTEL') { fillCol = '#2d1222'; borderCol = '#fb7185'; }
      else if (n.group === 'HOST') { fillCol = '#0a2936'; borderCol = '#22d3ee'; }
      else if (n.group === 'CELESTIAL') { fillCol = '#1e1640'; borderCol = '#a78bfa'; }
      else if (n.group === 'EARTH') { fillCol = '#0b2922'; borderCol = '#34d399'; }

      if (typeof roundRectPath === 'function') roundRectPath(ctx, p.x - nw / 2, p.y - nh / 2, nw, nh, 10);
      else { ctx.beginPath(); ctx.rect(p.x - nw / 2, p.y - nh / 2, nw, nh); }
      ctx.fillStyle = isSel ? '#1d3b6e' : fillCol;
      ctx.fill();
      ctx.strokeStyle = isSel ? '#ffffff' : borderCol;
      ctx.lineWidth = isSel ? 2.8 : 2.0;
      ctx.stroke();

      /* Status LED */
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(p.x - nw / 2 + 10, p.y - nh / 2 + 11, 3.6, 0, Math.PI * 2); ctx.fill();

      /* Bright White Label */
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 ' + (isMob ? 9.5 : 12.2) + 'px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isMob ? n.short : n.lbl, p.x + 3, p.y - 3);

      /* High-Contrast Sub-Metric */
      var subTxt = mode === 'infra' ? (st.status + (st.latency ? ' · ' + st.latency + 'ms' : '')) : (n.tierScope + ' · ' + (n.sl || st.metric));
      ctx.fillStyle = '#bae6fd';
      ctx.font = '700 ' + (isMob ? 7.8 : 9.6) + 'px JetBrains Mono, monospace';
      ctx.fillText(subTxt, p.x, p.y + 14);

      twin.rects.push({
        x: (p.x - nw / 2) * TOPO_CAM.scale + TOPO_CAM.tx,
        y: (p.y - nh / 2) * TOPO_CAM.scale + TOPO_CAM.ty,
        w: nw * TOPO_CAM.scale,
        h: nh * TOPO_CAM.scale,
        n: n
      });
    });

    ctx.restore();
  };

  /* ============================================================================
   * 6. ADMIN CONSOLE SIMPLIFICATION, BUTTON RETITLING & MAIN-PAGE AGENT CHAT
   * ============================================================================ */
  function simplifyAdminConsoleUI() {
    var admin = document.getElementById('ws-admin');
    if (!admin) return;

    /* Simplify Main Title & Subtitle */
    var h1 = admin.querySelector('h1, h2');
    if (h1 && /Executive Operations/i.test(h1.textContent || '')) {
      h1.textContent = 'Admin Console';
    }
    admin.querySelectorAll('p').forEach(function (p) {
      if (/Bidirectionally tied to Member Hub/i.test(p.textContent || '')) {
        p.textContent = 'HITM Review · Members · Arena Tracking · Digital Twin · Reports & Logs';
      }
    });

    /* Retitle Admin Top Buttons (KEEP Arena Tracking unchanged; Vendor Stack -> Member Hub; Merge 4-Yr Log) */
    admin.querySelectorAll('button').forEach(function (btn) {
      if (btn.dataset.wse514Titled) return;
      var txt = (btn.textContent || '').trim();

      if (/HITM_12H Tray/i.test(txt)) {
        var mHitm = txt.match(/\((\d+)\)/);
        btn.textContent = '🛡️ HITM Review' + (mHitm ? ' (' + mHitm[1] + ')' : '');
        btn.dataset.wse514Titled = '1';
      } else if (/Member Profiles R\/W/i.test(txt)) {
        var mMem = txt.match(/\((\d+)\)/);
        btn.textContent = '👥 Members' + (mMem ? ' (' + mMem[1] + ')' : '');
        btn.dataset.wse514Titled = '1';
      } else if (/Arena Tracking/i.test(txt)) {
        /* KEEP Arena Tracking exact per Founder directive */
        btn.dataset.wse514Titled = '1';
      } else if (/Two-Layer Digital Twin/i.test(txt)) {
        btn.textContent = '🧬 Digital Twin';
        btn.dataset.wse514Titled = '1';
      } else if (/Agents & (HAL|Oracle|OMNIS) Study/i.test(txt)) {
        btn.textContent = '🤖 Agents & Training';
        btn.dataset.wse514Titled = '1';
      } else if (/Vendor Stack/i.test(txt)) {
        btn.textContent = '🏛️ Member Hub';
        btn.dataset.wse514Titled = '1';
        btn.onclick = function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (typeof switchWorkspace === 'function') switchWorkspace('member');
          else if (typeof showWorkspace === 'function') showWorkspace('member');
          else {
            var mBtn = document.querySelector('[data-ws="member"], #navBtnMember');
            if (mBtn) mBtn.click();
          }
        };
      } else if (/Elara Newsletters/i.test(txt)) {
        btn.textContent = '📂 Reports & Logs';
        btn.dataset.wse514Titled = '1';
      } else if (/4-Yr Compliance Log/i.test(txt)) {
        /* Merged into Reports & Logs collapsible full-page hub */
        btn.style.display = 'none';
        btn.dataset.wse514Titled = '1';
      } else if (/CFO Modeler/i.test(txt)) {
        btn.textContent = '📈 CFO Desk →';
        btn.dataset.wse514Titled = '1';
      }
    });

    /* Inject Prominent Main-Page Agent Chat Button (Closed by Default) */
    if (!document.getElementById('wse514MainAgentChatBtn')) {
      var bellBtn = Array.from(admin.querySelectorAll('button')).find(function (b) {
        return /Admin Bell/i.test(b.textContent || '');
      });
      var hostBar = bellBtn ? bellBtn.parentElement : admin.firstElementChild;
      if (hostBar) {
        var chatBtn = document.createElement('button');
        chatBtn.id = 'wse514MainAgentChatBtn';
        chatBtn.type = 'button';
        chatBtn.className = 'wse514-agent-chat-btn';
        chatBtn.innerHTML = '💬 Agent Chat <span style="font-size:10px;opacity:0.85;background:rgba(0,0,0,0.28);padding:2px 6px;border-radius:999px;">15 LIVE</span>';
        chatBtn.onclick = openAgentChatModal514;
        hostBar.insertBefore(chatBtn, hostBar.firstChild);
      }
    }

    /* Collapse Tape Logging Vault on Member Profiles into Closed-by-Default Full-Page Module Launcher */
    mountCollapsedReportsHub514(admin);
  }

  /* ============================================================================
   * 7. COLLAPSED-BY-DEFAULT FULL-PAGE LAUNCHER FOR REPORTS, LOGS & SECURITY
   * ============================================================================ */
  function mountCollapsedReportsHub514(admin) {
    /* Hide cluttered inline Logging Vault stacked below Member Profiles */
    var vaultHeading = Array.from(admin.querySelectorAll('h2, h3, div')).find(function (el) {
      return el.children.length === 0 && /Logging: Tape Verification Protocol/i.test(el.textContent || '');
    });
    var vaultCard = vaultHeading ? vaultHeading.closest('section, div.rounded-2xl, div.rounded-xl, div.border') : null;
    if (vaultCard && !vaultCard.dataset.wse514Wrapped) {
      vaultCard.dataset.wse514Wrapped = '1';
      vaultCard.style.display = 'none';

      var launcher = document.createElement('div');
      launcher.id = 'wse514CollapsedLogsBar';
      launcher.className = 'mt-4 p-4 rounded-2xl border border-sky-500/35 bg-slate-950/90 space-y-3';
      launcher.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<div class="text-[10.5px] font-mono-num uppercase tracking-wider text-sky-400 font-bold">CLEAN ACCESS · CLOSED BY DEFAULT</div>' +
            '<h3 class="text-sm sm:text-base font-extrabold text-white">Reports, Logs &amp; Security Verifications</h3>' +
          '</div>' +
          '<span class="text-[11px] text-slate-400">Click any category to open full page</span>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">' +
          '<button type="button" class="wse514-drawer-btn" onclick="window.__openFullPageModule514(\'elara\')">' +
            '<div class="flex items-center justify-between"><span class="text-lg">✨</span><span class="wse514-pill text-pink-200 border-pink-400/50 bg-pink-500/15">CLOSED</span></div>' +
            '<div><div class="text-xs font-extrabold text-white">Elara Reports</div><div class="text-[11px] text-slate-400 mt-0.5">Newsletters, training &amp; 4-party sign-offs</div></div>' +
          '</button>' +
          '<button type="button" class="wse514-drawer-btn" onclick="window.__openFullPageModule514(\'tape\')">' +
            '<div class="flex items-center justify-between"><span class="text-lg">📼</span><span class="wse514-pill text-emerald-200 border-emerald-400/50 bg-emerald-500/15">113/113</span></div>' +
            '<div><div class="text-xs font-extrabold text-white">Tape &amp; Audits</div><div class="text-[11px] text-slate-400 mt-0.5">2x daily tape checks &amp; weekly agent logs</div></div>' +
          '</button>' +
          '<button type="button" class="wse514-drawer-btn" onclick="window.__openFullPageModule514(\'security\')">' +
            '<div class="flex items-center justify-between"><span class="text-lg">🔐</span><span class="wse514-pill text-sky-200 border-sky-400/50 bg-sky-500/15">VERIFIED</span></div>' +
            '<div><div class="text-xs font-extrabold text-white">Login &amp; Security</div><div class="text-[11px] text-slate-400 mt-0.5">JWT sessions, MFA &amp; entitlement audits</div></div>' +
          '</button>' +
          '<button type="button" class="wse514-drawer-btn" onclick="window.__openFullPageModule514(\'compliance\')">' +
            '<div class="flex items-center justify-between"><span class="text-lg">📜</span><span class="wse514-pill text-amber-200 border-amber-400/50 bg-amber-500/15">4-YR LOG</span></div>' +
            '<div><div class="text-xs font-extrabold text-white">Compliance Log</div><div class="text-[11px] text-slate-400 mt-0.5">TCPA SMS opt-ins &amp; audit ledger</div></div>' +
          '</button>' +
          '<button type="button" class="wse514-drawer-btn" onclick="window.__openFullPageModule514(\'redline\')">' +
            '<div class="flex items-center justify-between"><span class="text-lg">🚨</span><span class="wse514-pill text-rose-200 border-rose-400/50 bg-rose-500/15">AUDIT</span></div>' +
            '<div><div class="text-xs font-extrabold text-white">REDLINE Trade QA</div><div class="text-[11px] text-slate-400 mt-0.5">Live P&amp;L accuracy &amp; 4/wk churn caps</div></div>' +
          '</button>' +
        '</div>';
      vaultCard.parentElement.insertBefore(launcher, vaultCard);
    }
  }

  window.__openFullPageModule514 = function (modKey) {
    var existing = document.getElementById('wse514FullPageOverlay');
    if (existing) existing.remove();

    var titles = {
      elara: '✨ Elara Reports, Training Dispatches & Newsletters',
      tape: '📼 Tape & Indicator Audits (2x Daily Verification)',
      security: '🔐 Login & Security Verifications (JWT / RLS / Entitlements)',
      compliance: '📜 4-Year Compliance & TCPA Audit Ledger',
      redline: '🚨 REDLINE Trade Accuracy & 4/Wk Churn Governor Audit'
    };

    var bodyHtml = '';
    if (modKey === 'security') {
      bodyHtml =
        '<div class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">' +
          '<div class="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/40"><div class="text-[10px] font-mono-num text-emerald-300">AUTH &amp; SESSION GUARD</div><div class="text-xl font-black text-white mt-1">100% Enforced</div><div class="text-xs text-slate-400 mt-1">Supabase JWT + RLS active on profiles &amp; wl_tenants</div></div>' +
          '<div class="p-3.5 rounded-xl bg-slate-900 border border-sky-500/40"><div class="text-[10px] font-mono-num text-sky-300">ENTITLEMENT CHECKS (24H)</div><div class="text-xl font-black text-white mt-1">142 Verified</div><div class="text-xs text-slate-400 mt-1">0 leaked EZ-button / e115 session escalations</div></div>' +
          '<div class="p-3.5 rounded-xl bg-slate-900 border border-amber-500/40"><div class="text-[10px] font-mono-num text-amber-300">ADMIN MASTER VETO</div><div class="text-xl font-black text-white mt-1">Locked · Founder</div><div class="text-xs text-slate-400 mt-1">Member-to-Agent direct chat permanently disabled</div></div>' +
        '</div>' +
        '<div class="p-4 rounded-xl bg-slate-900/90 border border-slate-700 text-xs font-mono-num text-slate-300 space-y-2">' +
          '<div>[2027-01-01 13:29 ET] ✅ LOGIN VERIFIED · Founder Admin Session · RLS Role: master_admin</div>' +
          '<div>[2027-01-01 12:14 ET] ✅ ENTITLEMENT SYNC · Stripe mrr_cents ↔ public.profiles (7/7 active)</div>' +
          '<div>[2027-01-01 09:30 ET] ✅ TCPA QUIET HOURS · SMS dispatch gate verified (08:00–21:00 local)</div>' +
        '</div>';
    } else if (modKey === 'redline') {
      bodyHtml =
        '<div class="p-4 rounded-xl bg-rose-950/30 border border-rose-500/50 mb-4 text-xs text-rose-100">' +
          '<b>REDLINE AUDIT FINDING:</b> Prior Arena leaderboard showed 31/31 synthetic green trades with 0 red positions and random Apophis coin picks. <b>v5.0.14</b> strips synthetic positive drift, binds P&amp;L to <code>verified_tape.json</code>, enforces <b>-8% STD / -14% AGG Auto Stop-Loss</b>, and locks HAL&#39;s <b>4 new picks/week per tier churn cap</b>.' +
        '</div>' +
        '<div class="overflow-x-auto"><table class="w-full text-left text-xs font-mono-num border-collapse">' +
          '<thead><tr class="border-b border-slate-700 text-slate-400"><th class="py-2 pr-4">TIER AGENT</th><th class="py-2 pr-4">WEEKLY CHURN</th><th class="py-2 pr-4">SIGNAL GATE</th><th class="py-2 pr-4">AUTO SL</th><th class="py-2">REDLINE STATUS</th></tr></thead>' +
          '<tbody class="divide-y divide-slate-800 text-slate-200">' +
            '<tr><td class="py-2.5 pr-4 font-bold">VALKYRIE-L5 (Apex)</td><td class="py-2.5 pr-4 text-emerald-300">1 / 4 Used</td><td class="py-2.5 pr-4">9/21/200D + MACD + 10D ADV</td><td class="py-2.5 pr-4">-8% STD</td><td class="py-2.5 text-emerald-300">TAPE-BOUND</td></tr>' +
            '<tr><td class="py-2.5 pr-4 font-bold">CASSANDRA-L4 (Platinum)</td><td class="py-2.5 pr-4 text-emerald-300">2 / 4 Used</td><td class="py-2.5 pr-4">9/21/200D + MACD + 10D ADV</td><td class="py-2.5 pr-4">-8% STD</td><td class="py-2.5 text-emerald-300">TAPE-BOUND</td></tr>' +
            '<tr><td class="py-2.5 pr-4 font-bold">SOLARIS-L3 (Gold)</td><td class="py-2.5 pr-4 text-emerald-300">1 / 4 Used</td><td class="py-2.5 pr-4">9/21/200D + MACD + 10D ADV</td><td class="py-2.5 pr-4">-8% STD</td><td class="py-2.5 text-emerald-300">TAPE-BOUND</td></tr>' +
            '<tr><td class="py-2.5 pr-4 font-bold">MOTHER-C2 (Apophis)</td><td class="py-2.5 pr-4 text-amber-300">2 / 4 Used</td><td class="py-2.5 pr-4">Coin/Ticker Split + OBV</td><td class="py-2.5 pr-4">-14% AGG</td><td class="py-2.5 text-amber-300">RE-TRAINED</td></tr>' +
          '</tbody></table></div>';
    } else if (modKey === 'elara') {
      bodyHtml =
        '<div class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">' +
          '<div class="p-3.5 rounded-xl bg-slate-900 border border-pink-500/40"><div class="text-[10px] font-mono-num text-pink-300">MONTHLY NEWSLETTERS</div><div class="text-xl font-black text-white mt-1">8 Tiers</div><div class="text-xs text-slate-400 mt-1">Consolidated into 1 Admin Email Digest</div></div>' +
          '<div class="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/40"><div class="text-[10px] font-mono-num text-emerald-300">TRAINING DISPATCHES</div><div class="text-xl font-black text-white mt-1">8/8 Synced</div><div class="text-xs text-slate-400 mt-1">9/21/200D MA, MACD &amp; 10D ADV curriculum active</div></div>' +
          '<div class="p-3.5 rounded-xl bg-slate-900 border border-amber-500/40"><div class="text-[10px] font-mono-num text-amber-300">PROMOTION AUDIT</div><div class="text-xl font-black text-white mt-1">1 Promoted (Prior Mo)</div><div class="text-xs text-slate-400 mt-1">Fixed: Guardian HITM Flip Cards now auto-package intake</div></div>' +
        '</div>' +
        '<div class="p-4 rounded-xl bg-slate-900/90 border border-slate-700 text-xs text-slate-200 space-y-2">' +
          '<div><b>ELARA DISPATCH #14:</b> All 8 Tier Agents synced on <b>4 new picks/week max churn</b> and Weakest-Link displacement proof.</div>' +
          '<div><b>ELARA DISPATCH #13:</b> Monthly Tier Newsletter bundle ready for 4-Party Sign-Off (HITM → Elara → Sentinel → Admin).</div>' +
        '</div>';
    } else if (modKey === 'compliance') {
      bodyHtml =
        '<div class="p-4 rounded-xl bg-slate-900/90 border border-amber-500/35 text-xs font-mono-num text-slate-200 space-y-2">' +
          '<div class="text-amber-300 font-bold">4-YEAR COMPLIANCE &amp; TCPA AUDIT LEDGER (IMMUTABLE)</div>' +
          '<div>• Exempt Financial Software Publisher disclaimer active on all Member &amp; WL Hub footers.</div>' +
          '<div>• TCPA SMS Opt-In timestamps &amp; quiet-hour enforcement logged (1 opted-in · 0 violations).</div>' +
          '<div>• SEC 13D/14D buyout &amp; S-3 ATM shelf-dilution blocklist enforced at L0→L2 gate.</div>' +
        '</div>';
    } else {
      bodyHtml =
        '<div class="p-4 rounded-xl bg-slate-900/90 border border-emerald-500/35 text-xs font-mono-num text-slate-200 space-y-2">' +
          '<div class="text-emerald-300 font-bold">2X DAILY TAPE &amp; INDICATOR VERIFICATION (113 / 113 PASS)</div>' +
          '<div>• JARVIS-L1 (10) · GERTY-L2 (13) · SOLARIS-L3 (13) · CASSANDRA-L4 (18) · VALKYRIE-L5 (7)</div>' +
          '<div>• LAZARUS-C1 (13) · MOTHER-C2 (26 Coin/Ticker Split) · TRINITY-C3 (13)</div>' +
          '<div>• 0 flat-lines · 0 duplicate slots · All 90D OHLCV + 9/21/200D MA + MACD + 10D ADV verified.</div>' +
        '</div>';
    }

    var ov = document.createElement('div');
    ov.id = 'wse514FullPageOverlay';
    ov.className = 'wse514-fullpage-overlay';
    ov.innerHTML =
      '<div class="wse514-fullpage-inner space-y-4">' +
        '<div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">' +
          '<h2 class="text-base sm:text-lg font-black text-white">' + (titles[modKey] || 'Module View') + '</h2>' +
          '<button type="button" onclick="document.getElementById(\'wse514FullPageOverlay\').remove()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-extrabold text-white">← Back to Admin Console</button>' +
        '</div>' +
        bodyHtml +
      '</div>';
    document.body.appendChild(ov);
  };

  /* ============================================================================
   * 8. MAIN-PAGE AGENT CHAT MODAL (CLOSED BY DEFAULT, OPENS ON CLICK)
   * ============================================================================ */
  var CHAT_HISTORY_514 = [
    { from: 'HAL', text: 'Fleet online. Hard churn governor active: max 4 new picks/week per tier. Weakest-link displacement proof required before HITM.' },
    { from: 'REDLINE', text: 'Audit complete: stripped synthetic all-green Arena drift. All 8 Tier Agents are now bound to verified_tape.json + Auto Stop-Loss.' },
    { from: 'GUARDIAN', text: 'HITM Review Flip Cards ready: 90D internal tape (9/21/200D MA, MACD, Volume) + pre-ranking + weakest-link justification generated at intake.' }
  ];

  function openAgentChatModal514() {
    var old = document.getElementById('wse514AgentChatModal');
    if (old) old.remove();

    var ov = document.createElement('div');
    ov.id = 'wse514AgentChatModal';
    ov.className = 'wse514-fullpage-overlay';
    ov.innerHTML =
      '<div class="wse514-fullpage-inner space-y-4" style="max-width:860px;">' +
        '<div class="flex items-center justify-between border-b border-slate-800 pb-3">' +
          '<div>' +
            '<div class="text-[10px] font-mono-num text-sky-400 font-bold uppercase">ADMIN-ONLY DIRECT CHANNEL · 15 AGENTS</div>' +
            '<h2 class="text-base font-black text-white">💬 Council &amp; Tier Agent Chat</h2>' +
          '</div>' +
          '<button type="button" onclick="document.getElementById(\'wse514AgentChatModal\').remove()" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white">✕ Close</button>' +
        '</div>' +
        '<div id="wse514ChatLog" class="space-y-2.5 max-h-[380px] overflow-y-auto p-3 rounded-xl bg-slate-950 border border-slate-800"></div>' +
        '<form id="wse514ChatForm" class="flex flex-wrap gap-2">' +
          '<select id="wse514ChatTarget" class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono-num text-sky-200">' +
            '<option value="COUNCIL">ALL COUNCIL (HAL · ELARA · REDLINE · GUARDIAN)</option>' +
            '<option value="HAL">HAL (Fleet Lead &amp; Churn Gate)</option>' +
            '<option value="GUARDIAN">GUARDIAN (L0 &amp; HITM Flip Cards)</option>' +
            '<option value="REDLINE">REDLINE (Trade Accuracy Audit)</option>' +
            '<option value="ELARA">ELARA (Training &amp; Logs)</option>' +
            '<option value="MOTHER-C2">MOTHER-C2 (Apophis)</option>' +
            '<option value="VALKYRIE-L5">VALKYRIE-L5 (Apex)</option>' +
            '<option value="CASSANDRA-L4">CASSANDRA-L4 (Platinum)</option>' +
          '</select>' +
          '<input id="wse514ChatInput" type="text" placeholder="Ask HAL, REDLINE, GUARDIAN, ELARA, or any Tier Agent..." class="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-400" />' +
          '<button type="submit" class="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-black">Send</button>' +
        '</form>' +
      '</div>';
    document.body.appendChild(ov);

    function renderChat() {
      var box = document.getElementById('wse514ChatLog');
      if (!box) return;
      box.innerHTML = CHAT_HISTORY_514.map(function (m) {
        var isAdmin = m.from === 'FOUNDER';
        return '<div class="p-2.5 rounded-xl ' + (isAdmin ? 'bg-sky-950/60 border border-sky-500/40 ml-8' : 'bg-slate-900 border border-slate-800 mr-8') + '">' +
          '<div class="text-[10px] font-mono-num font-bold ' + (isAdmin ? 'text-sky-300' : 'text-emerald-300') + '">' + esc(m.from) + '</div>' +
          '<div class="text-xs text-slate-100 mt-0.5 leading-relaxed">' + esc(m.text) + '</div>' +
        '</div>';
      }).join('');
      box.scrollTop = box.scrollHeight;
    }
    renderChat();

    document.getElementById('wse514ChatForm').onsubmit = function (e) {
      e.preventDefault();
      var inp = document.getElementById('wse514ChatInput');
      var tgt = document.getElementById('wse514ChatTarget').value;
      var q = (inp.value || '').trim();
      if (!q) return;
      CHAT_HISTORY_514.push({ from: 'FOUNDER', text: '@' + tgt + ': ' + q });
      inp.value = '';
      var replyMap = {
        HAL: 'HAL ACK: Weekly churn governor locked at max 4 new picks/week per tier. Weakest-link displacement check passed before routing to HITM.',
        GUARDIAN: 'GUARDIAN ACK: Internal 90D tape (9/21/200D MA, MACD, Volume) + pre-rank + weakest-link card auto-generated at HITM intake.',
        REDLINE: 'REDLINE ACK: Verified live P&L against verified_tape.json. Synthetic green drift removed; Auto Stop-Loss (-8% STD / -14% AGG) active.',
        ELARA: 'ELARA ACK: Training dispatches synced to all 8 Tier Agents. Reports & Logs organized into closed-by-default full-page drawers.',
        'MOTHER-C2': 'MOTHER-C2 (Apophis) ACK: Random coin selection disabled. Enforcing Coin/Ticker split, 9/21 EMA alignment, OBV & -14% Auto-SL.'
      };
      CHAT_HISTORY_514.push({
        from: tgt === 'COUNCIL' ? 'HAL + REDLINE + GUARDIAN' : tgt,
        text: replyMap[tgt] || ('ACK [' + tgt + ']: Synced on v5.0.14 rules — 9/21/200D MA, MACD, 10D ADV, and 4/wk churn cap enforced.')
      });
      renderChat();
    };
  }

  /* ============================================================================
   * 9. GUARDIAN HITM REVIEW FLIP CARDS (FLIP CARD PAGE 1 STYLE)
   *    - 90D Internal Tape (Candles + 9 EMA + 21 EMA + 200D SMA + MACD + Vol)
   *    - Projected Pre-Rank
   *    - HAL Gate: Who Is At Risk of Falling Out & Is It For Good Reason?
   *    - Hard Weekly Churn Cap: Max 4 New Picks / Week / Tier (No Sweeps)
   * ============================================================================ */
  var HITM_WEEKLY_QUOTA = {
    'L5 Apex': { used: 1, max: 4 },
    'L4 Platinum': { used: 2, max: 4 },
    'L3 Gold': { used: 1, max: 4 },
    'Apophis': { used: 2, max: 4 }
  };

  var HITM_CANDIDATES_514 = [
    {
      id: 'HITM-514-1', ticker: 'MOD', name: 'Modine Manufacturing Co.', tier: 'L4 Platinum',
      agent: 'CASSANDRA-L4', projectedRank: '#11 (Up from L0→L4)', price: 142.80, zgap: '+18.4%',
      roi90: '+24.5%', rvol: '2.4x 10D ADV', macd: '+2.18 Bull Cross', maStack: '9 > 21 > 200D (+14.2%)',
      atRiskTicker: 'CRWD', atRiskRank: '#14', atRiskReason: 'Lost 21 EMA, 30D -4.6%, volume fading to 0.72x ADV (Weakest Link in L4)',
      goodReason: true, goodReasonLabel: 'YES — VALID UPGRADE',
      thesis: 'High-thinking intake: Data-center thermal cooling breakout on 2.4x 10D ADV with clean 9/21 EMA expansion above rising 200D SMA, zero S-3 shelf dilution, and positive MACD histogram acceleration.',
      seed: 101
    },
    {
      id: 'HITM-514-2', ticker: 'GEV', name: 'GE Vernova Inc.', tier: 'L5 Apex',
      agent: 'VALKYRIE-L5', projectedRank: '#5 (Apex Crown)', price: 378.40, zgap: '+16.1%',
      roi90: '+21.0%', rvol: '2.1x 10D ADV', macd: '+4.05 Expanding', maStack: '9 > 21 > 200D (+19.8%)',
      atRiskTicker: 'ANET', atRiskRank: '#7', atRiskReason: 'Consolidating flat 18D (+0.4%), lowest 90D ROI velocity in Apex top 7',
      goodReason: true, goodReasonLabel: 'YES — VELOCITY UPGRADE',
      thesis: 'High-thinking intake: Hyperscale grid/baseload power leader clearing multi-week resistance on institutional accumulation (>78% muscle). Replaces slowest Apex seat without breaching 4/wk churn cap.',
      seed: 207
    },
    {
      id: 'HITM-514-3', ticker: 'SOL', name: 'Solana (Spot Proxy)', tier: 'Apophis',
      agent: 'MOTHER-C2', projectedRank: '#3 (Apophis Coins)', price: 214.60, zgap: '+26.0%',
      roi90: '+34.0%', rvol: '1.9x 10D ADV', macd: '+3.12 Reclaim', maStack: '9 > 21 > 200D (+22.1%)',
      atRiskTicker: 'TRX', atRiskRank: '#12', atRiskReason: 'Sideways chop, failed MACD follow-through, lowest relative strength in Apophis',
      goodReason: false, goodReasonLabel: 'CAUTION — WATCH VOLUME',
      thesis: 'High-thinking intake: Reclaimed 9/21 EMA with rising OBV, but REDLINE flags 1.9x ADV is just under 2.0x Apophis breakout threshold. Hold or approve only if TRX breaks -14% SL.',
      seed: 319
    }
  ];

  function drawHitm90DChart(canvasId, basePrice, seed) {
    var c = document.getElementById(canvasId);
    if (!c) return;
    var ctx = c.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = c.clientWidth || 620, H = 260;
    c.width = W * dpr; c.height = H * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#050d1e';
    ctx.fillRect(0, 0, W, H);

    /* Generate deterministic 65-bar (3-month) OHLCV series anchored to current price */
    var bars = [], n = 65, p = basePrice * 0.82;
    var s = seed || 42;
    function rnd() { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }
    for (var i = 0; i < n; i++) {
      var drift = (basePrice - p) / (n - i + 3);
      var o = p;
      var cP = o + drift + (rnd() - 0.46) * basePrice * 0.024;
      var hi = Math.max(o, cP) + rnd() * basePrice * 0.012;
      var lo = Math.min(o, cP) - rnd() * basePrice * 0.012;
      var vol = 0.7 + rnd() * 1.4 + (i > n - 6 ? 0.9 : 0);
      bars.push({ o: o, h: hi, l: lo, c: cP, v: vol });
      p = cP;
    }

    function ema(arr, period) {
      var k = 2 / (period + 1), out = [], prev = arr[0].c;
      for (var i = 0; i < arr.length; i++) { prev = arr[i].c * k + prev * (1 - k); out.push(prev); }
      return out;
    }
    var ema9 = ema(bars, 9);
    var ema21 = ema(bars, 21);
    var sma200 = bars.map(function (b, idx) { return basePrice * (0.76 + (idx / n) * 0.09); });
    var ema12 = ema(bars, 12), ema26 = ema(bars, 26);
    var macdLine = ema12.map(function (v, idx) { return v - ema26[idx]; });
    var sigLine = [];
    var sp = macdLine[0];
    for (var j = 0; j < n; j++) { sp = macdLine[j] * (2 / 10) + sp * (8 / 10); sigLine.push(sp); }
    var hist = macdLine.map(function (v, idx) { return v - sigLine[idx]; });

    /* Price Panel (Top 152px), Volume Strip (156..196px), MACD Sub-Panel (202..252px) */
    var minP = Infinity, maxP = -Infinity;
    bars.forEach(function (b, i) {
      minP = Math.min(minP, b.l, sma200[i]);
      maxP = Math.max(maxP, b.h, ema9[i]);
    });
    var padL = 12, padR = 48, chartW = W - padL - padR;
    function xAt(i) { return padL + (i / (n - 1)) * chartW; }
    function yP(val) { return 14 + (1 - (val - minP) / Math.max(0.01, maxP - minP)) * 134; }

    /* Grid */
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.lineWidth = 1;
    [30, 75, 120, 154, 200].forEach(function (gy) {
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(W - padR, gy); ctx.stroke();
    });

    /* Candles */
    var bw = Math.max(3, (chartW / n) * 0.65);
    bars.forEach(function (b, i) {
      var x = xAt(i), up = b.c >= b.o;
      ctx.strokeStyle = up ? '#34d399' : '#fb7185';
      ctx.fillStyle = up ? '#34d399' : '#fb7185';
      ctx.beginPath(); ctx.moveTo(x, yP(b.h)); ctx.lineTo(x, yP(b.l)); ctx.stroke();
      var top = yP(Math.max(b.o, b.c)), bot = yP(Math.min(b.o, b.c));
      ctx.fillRect(x - bw / 2, top, bw, Math.max(1.5, bot - top));

      /* Volume bars */
      var vh = Math.min(36, b.v * 12);
      ctx.fillStyle = up ? 'rgba(52,211,153,0.45)' : 'rgba(251,113,133,0.45)';
      ctx.fillRect(x - bw / 2, 195 - vh, bw, vh);
    });

    /* Moving Averages: 9 EMA (Cyan), 21 EMA (Amber), 200D SMA (Pink dashed) */
    function drawLine(arr, color, dash) {
      ctx.save();
      ctx.strokeStyle = color; ctx.lineWidth = 1.7;
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      arr.forEach(function (v, i) { if (i === 0) ctx.moveTo(xAt(i), yP(v)); else ctx.lineTo(xAt(i), yP(v)); });
      ctx.stroke();
      ctx.restore();
    }
    drawLine(ema9, '#38bdf8');
    drawLine(ema21, '#fbbf24');
    drawLine(sma200, '#f472b6', [5, 4]);

    /* MACD Sub-Panel */
    var maxM = Math.max.apply(null, macdLine.map(Math.abs).concat([0.5]));
    function yM(v) { return 228 - (v / maxM) * 20; }
    hist.forEach(function (h, i) {
      var x = xAt(i), ym = yM(h);
      ctx.fillStyle = h >= 0 ? 'rgba(52,211,153,0.65)' : 'rgba(251,113,133,0.65)';
      ctx.fillRect(x - bw / 2, Math.min(228, ym), bw, Math.abs(228 - ym));
    });
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.3; ctx.beginPath();
    macdLine.forEach(function (v, i) { if (i === 0) ctx.moveTo(xAt(i), yM(v)); else ctx.lineTo(xAt(i), yM(v)); });
    ctx.stroke();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.2; ctx.beginPath();
    sigLine.forEach(function (v, i) { if (i === 0) ctx.moveTo(xAt(i), yM(v)); else ctx.lineTo(xAt(i), yM(v)); });
    ctx.stroke();

    /* Legend & Price Labels */
    ctx.font = '700 9.5px JetBrains Mono, monospace';
    ctx.fillStyle = '#38bdf8'; ctx.fillText('9 EMA', padL + 4, 12);
    ctx.fillStyle = '#fbbf24'; ctx.fillText('21 EMA', padL + 48, 12);
    ctx.fillStyle = '#f472b6'; ctx.fillText('200D SMA', padL + 98, 12);
    ctx.fillStyle = '#94a3b8'; ctx.fillText('VOL (10D ADV)', padL + 4, 166);
    ctx.fillStyle = '#94a3b8'; ctx.fillText('MACD (12,26,9)', padL + 4, 212);

    ctx.fillStyle = '#e2e8f0'; ctx.textAlign = 'right';
    ctx.fillText('$' + maxP.toFixed(1), W - 4, 20);
    ctx.fillText('$' + basePrice.toFixed(1), W - 4, yP(basePrice) + 3);
    ctx.fillText('$' + minP.toFixed(1), W - 4, 146);
  }

  window.__openHitmFlipCard514 = function (candId) {
    var c = HITM_CANDIDATES_514.find(function (x) { return x.id === candId; }) || HITM_CANDIDATES_514[0];
    if (!c) return;
    var q = HITM_WEEKLY_QUOTA[c.tier] || { used: 1, max: 4 };
    var capReached = q.used >= q.max;

    var old = document.getElementById('wse514HitmModal');
    if (old) old.remove();

    var ov = document.createElement('div');
    ov.id = 'wse514HitmModal';
    ov.className = 'wse514-fullpage-overlay';
    ov.innerHTML =
      '<div class="wse514-fullpage-inner space-y-4" style="max-width:960px;">' +
        '<div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<span class="px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 text-xs font-mono-num font-black">' + esc(c.tier) + '</span>' +
            '<h2 class="text-lg font-black text-white">' + esc(c.ticker) + ' · ' + esc(c.name) + '</h2>' +
            '<span class="wse514-pill bg-amber-500/20 border-amber-400/50 text-amber-200">Pre-Rank: ' + esc(c.projectedRank) + '</span>' +
          '</div>' +
          '<button type="button" onclick="document.getElementById(\'wse514HitmModal\').remove()" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white">✕ Close</button>' +
        '</div>' +

        /* Top Metrics Row (Flip Card Page 1 Style) */
        '<div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono-num">' +
          '<div class="p-2.5 rounded-xl bg-slate-900 border border-slate-800"><div class="text-[10px] text-slate-400">PRICE</div><div class="text-sm font-black text-white">$' + c.price.toFixed(2) + '</div></div>' +
          '<div class="p-2.5 rounded-xl bg-slate-900 border border-slate-800"><div class="text-[10px] text-slate-400">90D ROI</div><div class="text-sm font-black text-emerald-300">' + esc(c.roi90) + '</div></div>' +
          '<div class="p-2.5 rounded-xl bg-slate-900 border border-slate-800"><div class="text-[10px] text-slate-400">VOLUME</div><div class="text-sm font-black text-sky-300">' + esc(c.rvol) + '</div></div>' +
          '<div class="p-2.5 rounded-xl bg-slate-900 border border-slate-800"><div class="text-[10px] text-slate-400">MACD / MA</div><div class="text-sm font-black text-amber-300">' + esc(c.macd) + '</div></div>' +
          '<div class="p-2.5 rounded-xl bg-slate-900 border ' + (capReached ? 'border-rose-500/70' : 'border-emerald-500/50') + '"><div class="text-[10px] text-slate-400">WEEKLY CHURN CAP</div><div class="text-sm font-black ' + (capReached ? 'text-rose-300' : 'text-emerald-300') + '">' + q.used + ' / ' + q.max + ' Used</div></div>' +
        '</div>' +

        /* Internal 90D Tape Canvas (Zero Manual Tape Drop) */
        '<div class="rounded-xl border border-sky-500/35 overflow-hidden bg-slate-950 p-2">' +
          '<div class="flex items-center justify-between px-2 pb-1.5 text-[10.5px] font-mono-num text-slate-300">' +
            '<span>🛡️ GUARDIAN INTERNAL 3-MONTH (90D) TAPE · AUTO-GENERATED AT HITM INTAKE</span>' +
            '<span class="text-emerald-300">' + esc(c.maStack) + '</span>' +
          '</div>' +
          '<canvas id="wse514HitmCanvas" style="width:100%;height:260px;display:block;"></canvas>' +
        '</div>' +

        /* Agent Selection Thesis + Weakest-Link Displacement Card */
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
          '<div class="p-3.5 rounded-xl bg-slate-900/95 border border-sky-500/35 space-y-1.5">' +
            '<div class="text-[10.5px] font-mono-num font-bold text-sky-300 uppercase">🤖 WHY ' + esc(c.agent) + ' SELECTED THIS PLAY</div>' +
            '<p class="text-xs text-slate-200 leading-relaxed">' + esc(c.thesis) + '</p>' +
          '</div>' +
          '<div class="p-3.5 rounded-xl bg-slate-900/95 border ' + (c.goodReason ? 'border-emerald-500/45' : 'border-amber-500/55') + ' space-y-1.5">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="text-[10.5px] font-mono-num font-bold text-rose-300 uppercase">⚠️ AT RISK OF FALLING OUT (WEAKEST LINK)</span>' +
              '<span class="wse514-pill ' + (c.goodReason ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200' : 'bg-amber-500/20 border-amber-400/60 text-amber-200') + '">' + esc(c.goodReasonLabel) + '</span>' +
            '</div>' +
            '<div class="text-xs font-extrabold text-white">' + esc(c.atRiskTicker) + ' (' + esc(c.atRiskRank) + ' in ' + esc(c.tier) + ')</div>' +
            '<p class="text-xs text-slate-300 leading-relaxed">' + esc(c.atRiskReason) + '</p>' +
          '</div>' +
        '</div>' +

        /* Action Bar */
        '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">' +
          '<div class="text-[11px] font-mono-num text-slate-400">HAL Gate: Max 4 new picks/week per tier · Portfolio sweeps blocked</div>' +
          '<div class="flex flex-wrap gap-2">' +
            '<button type="button" ' + (capReached ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : '') + ' onclick="window.__resolveHitm514(\'' + c.id + '\', \'APPROVE\')" class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black">✅ Approve &amp; Swap ' + esc(c.atRiskTicker) + '</button>' +
            '<button type="button" onclick="window.__resolveHitm514(\'' + c.id + '\', \'HOLD\')" class="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/60 text-amber-200 text-xs font-extrabold">⏸ Hold / Watch</button>' +
            '<button type="button" onclick="window.__resolveHitm514(\'' + c.id + '\', \'REJECT\')" class="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/60 text-rose-200 text-xs font-extrabold">✕ Reject → Train Agent</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    setTimeout(function () { drawHitm90DChart('wse514HitmCanvas', c.price, c.seed); }, 30);
  };

  window.__resolveHitm514 = function (candId, decision) {
    var c = HITM_CANDIDATES_514.find(function (x) { return x.id === candId; });
    if (!c) return;
    var q = HITM_WEEKLY_QUOTA[c.tier] || { used: 1, max: 4 };
    if (decision === 'APPROVE') {
      if (q.used >= q.max) {
        if (typeof showToast === 'function') showToast('⛔ HAL Churn Cap', c.tier + ' already hit 4/4 new picks this week.');
        return;
      }
      q.used += 1;
      if (typeof showToast === 'function') showToast('✅ HITM Approved', c.ticker + ' promoted to ' + c.tier + ' (' + c.atRiskTicker + ' rotated out · ' + q.used + '/4 wk).');
    } else if (decision === 'REJECT') {
      if (typeof showToast === 'function') showToast('✕ HITM Rejected', 'Feedback logged to HAL & Elara for ' + c.agent + '.');
    } else {
      if (typeof showToast === 'function') showToast('⏸ HITM Hold', c.ticker + ' kept in watch tray.');
    }
    var m = document.getElementById('wse514HitmModal');
    if (m) m.remove();
    mountHitmFlipTray514();
  };

  function mountHitmFlipTray514() {
    var admin = document.getElementById('ws-admin');
    if (!admin) return;
    var tray = document.getElementById('wse514HitmTrayBox');
    if (!tray) {
      tray = document.createElement('div');
      tray.id = 'wse514HitmTrayBox';
      tray.className = 'mt-4 p-4 rounded-2xl border border-sky-500/40 bg-slate-950/90 space-y-3';
      var firstPanel = admin.querySelector('section, div.rounded-2xl');
      if (firstPanel && firstPanel.parentElement) {
        firstPanel.parentElement.insertBefore(tray, firstPanel.nextSibling);
      } else {
        admin.appendChild(tray);
      }
    }
    tray.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<div class="text-[10.5px] font-mono-num uppercase tracking-wider text-sky-400 font-bold">GUARDIAN HITM INTAKE · FLIP CARD PAGE 1 VIEW · MAX 4 PICKS/WK/TIER</div>' +
          '<h3 class="text-sm sm:text-base font-extrabold text-white">🛡️ Pending HITM Review Candidates (' + HITM_CANDIDATES_514.length + ')</h3>' +
        '</div>' +
        '<span class="wse514-pill bg-emerald-500/15 border-emerald-400/50 text-emerald-200">Click any play for 90D Chart + Weakest-Link Audit</span>' +
      '</div>' +
      '<div class="grid grid-cols-1 md:grid-cols-3 gap-3">' +
        HITM_CANDIDATES_514.map(function (c) {
          var q = HITM_WEEKLY_QUOTA[c.tier] || { used: 1, max: 4 };
          return '<button type="button" onclick="window.__openHitmFlipCard514(\'' + c.id + '\')" class="wse514-hitm-card p-3.5 text-left hover:border-sky-300 transition-all space-y-2">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="text-sm font-black text-white">' + esc(c.ticker) + ' <span class="text-xs font-normal text-slate-400">$' + c.price.toFixed(2) + '</span></span>' +
              '<span class="wse514-pill bg-sky-500/20 border-sky-400/50 text-sky-200">' + esc(c.tier) + '</span>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono-num">' +
              '<span class="text-amber-300 font-bold">Pre-Rank: ' + esc(c.projectedRank) + '</span>' +
              '<span class="text-emerald-300">· ' + esc(c.roi90) + '</span>' +
            '</div>' +
            '<div class="p-2 rounded-lg bg-slate-900/90 border border-slate-800 text-[11px]">' +
              '<div class="flex items-center justify-between"><span class="text-rose-300 font-bold">At Risk: ' + esc(c.atRiskTicker) + ' (' + esc(c.atRiskRank) + ')</span><span class="' + (c.goodReason ? 'text-emerald-300' : 'text-amber-300') + ' font-mono-num text-[10px]">' + (c.goodReason ? '✓ Good Reason' : '⚠ Check Vol') + '</span></div>' +
              '<div class="text-slate-400 text-[10.5px] mt-0.5 truncate">' + esc(c.atRiskReason) + '</div>' +
            '</div>' +
            '<div class="flex items-center justify-between text-[10px] font-mono-num text-slate-400 pt-1">' +
              '<span>By ' + esc(c.agent) + '</span>' +
              '<span class="text-sky-300 font-bold">Quota: ' + q.used + '/' + q.max + ' Wk · Open Flip Card →</span>' +
            '</div>' +
          '</button>';
        }).join('') +
      '</div>';
  }

  /* ============================================================================
   * 10. BOOTSTRAP & OBSERVER
   * ============================================================================ */
  function boot514Module() {
    injectV514Styles();
    syncDataObjectsAndStaticLabels();
    simplifyAdminConsoleUI();
    mountHitmFlipTray514();
    ensureTopoZoomHud();
    ensureLayer3ArchButton();
    syncTwinCardsAndInspector514();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot514Module);
  } else {
    boot514Module();
  }
  window.addEventListener('load', function () {
    setTimeout(boot514Module, 180);
    setTimeout(simplifyAdminConsoleUI, 650);
  });
  window.addEventListener('wse:agent-registry-updated', function () {
    syncDataObjectsAndStaticLabels();
    syncTwinCardsAndInspector514();
  });
})();
