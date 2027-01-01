/* ============================================================================
 * Wall St. Equalizer — Standalone Digital Twin (18-Node Infra + 15-Agent Mesh),
 * Pan/Zoom Canvas HUD, Flip #2 Agent Sync & Official Jan 1, 2027 Genesis Polish
 * Build: v5.0.13 (DB v1.8 · Logic v14.9.60 · Born 2027-01-01)
 * Separate Modular File — Load after wse_pyramid_enforcer.js (Zero File Merging)
 * ============================================================================ */
(function initWseTwinGenesis513() {
  'use strict';
  if (window.__WSE_TWIN_GENESIS_513__) return;
  window.__WSE_TWIN_GENESIS_513__ = '5.0.13';

  /* 1. 1-Standard Build Parity & Official Platform Birthday (January 1, 2027) */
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
    release: '5.0.13',
    app: '5.0.13',
    db: '1.8',
    logic: '14.9.60',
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

  /* 2. Lightweight Canvas Text Interceptor so Flip #2 Crop Circle Pills Render Live Registry Names */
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

  /* 3. Sync Static 2027 Labels, Data Directories & Flip #2 "Meet the Agents" Showcase */
  function syncDataObjectsAndStaticLabels() {
    var fDate = document.getElementById('flashDrawerDate');
    if (fDate) fDate.textContent = 'Jan 1, 2027 · Official Genesis';

    var mVal = document.getElementById('mhiValDateBadge');
    if (mVal && /Dec 26, 2026/i.test(mVal.textContent || '')) {
      mVal.textContent = '🎂 Fri, Jan 1, 2027 · GENESIS';
    }

    document.querySelectorAll('#ws-admin span, #ws-admin button, #ws-admin p, #ws-cfo h3, #ws-cfo p, #ws-cfo span, #memberProfileModal span').forEach(function (el) {
      if (el.children.length > 0) return;
      var t = el.textContent || '';
      if (t.indexOf('11-AGENT HIERARCHY SYNCED') !== -1) {
        el.textContent = '4 CORE HUMANS · 15 AI AGENTS · 3P HITM (1→' + getScaleX() + ') SYNCED';
      } else if (t.indexOf('CFO Modeler (5–200)') !== -1) {
        el.textContent = '📈 CFO Modeler (5–350) →';
      } else if (t.indexOf('Agents & Oracle Study') !== -1 || t.indexOf('Agents & OMNIS Study') !== -1) {
        el.textContent = '🤖 Agents & HAL Study';
      } else if (/2026 Production Stack|2026 Vendor|Real 2026 fixed|2026 Full Stack|FTC 2026|2026 FTC|TCPA 2026|GO-LIVE VENDOR STACK · 2026/.test(t)) {
        el.textContent = t.replace(/2026/g, '2027');
      }
    });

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

    if (typeof ARCH_LORE !== 'undefined' && ARCH_LORE && ARCH_LORE.ALIEN_CRAFT) {
      ARCH_LORE.ALIEN_CRAFT = {
        badge: '🛸 FULL DISCLOSURE SCOUT',
        title: 'Meet ' + agName('HAL', 'HAL') + ' & The 8 Blind Tier Agents',
        desc: agName('HAL', 'HAL') + ' (MKT Probability Analyzer & Fleet Commander) leads our 8 inter-agent-blind Tier Specialists: ' +
          [agName('L5','VALKYRIE-L5'), agName('L4','CASSANDRA-L4'), agName('L3','SOLARIS-L3'), agName('L2','GERTY-L2'), agName('L1','JARVIS-L1'), agName('E115','LAZARUS-C1'), agName('APOPHIS','MOTHER-C2'), agName('HALLEY','TRINITY-C3')].join(', ') + '.',
        calloutLabel: 'CLICK CRAFT TO EXPAND:',
        callout: 'Backed by Sentinel OS, REDLINE challenger validation, GUARDIAN L0 screening, BIG EAR 1420 MHz scouting, and ELARA + VERA HITM governance.'
      };
    }

    upgradeMeetAgentsShowcase();
  }

  function upgradeMeetAgentsShowcase() {
    var box = document.getElementById('meetAgentsBox');
    if (!box) return;
    var wasOpen = !!(window.WSE_MEET_AGENTS && window.WSE_MEET_AGENTS.expanded);
    var hal = agName('HAL', 'HAL');
    var mineral = [
      { name: agName('L5','VALKYRIE-L5'), emoji: '👑', tier: 'L5 · APEX', archId: 'APEX', role: 'Dedicated specialist for the 7-seat Apex Velocity Crown (reports to ' + hal + ').' },
      { name: agName('L4','CASSANDRA-L4'), emoji: '💎', tier: 'L4 · PLATINUM', archId: 'L4', role: 'Dedicated specialist for the L4 Platinum institutional ladder (reports to ' + hal + ').' },
      { name: agName('L3','SOLARIS-L3'), emoji: '🥇', tier: 'L3 · GOLD', archId: 'L3', role: 'Dedicated specialist for the L3 Gold Stage-2 markup stack (reports to ' + hal + ').' },
      { name: agName('L2','GERTY-L2'), emoji: '🥈', tier: 'L2 · SILVER', archId: 'L2', role: 'Dedicated specialist for the L2 Silver expansion tier (reports to ' + hal + ').' },
      { name: agName('L1','JARVIS-L1'), emoji: '🪨', tier: 'L1 · COPPER', archId: 'L1', role: 'Dedicated specialist for the L1 Copper foundational ladder (reports to ' + hal + ').' }
    ];
    var celestial = [
      { name: agName('E115','LAZARUS-C1'), emoji: '🛸', tier: 'ELEMENT 115', archId: 'E115', role: 'Dedicated specialist for Element 115 frontier velocity leaders (reports to ' + hal + ').' },
      { name: agName('APOPHIS','MOTHER-C2'), emoji: '☄️', tier: 'APOPHIS', archId: 'APOPHIS', role: 'Dedicated specialist for Apophis 24/7 crypto & treasury proxies (reports to ' + hal + ').' },
      { name: agName('HALLEY','TRINITY-C3'), emoji: '🌠', tier: "HALLEY'S COMET", archId: 'HALLEY', role: "Dedicated specialist for Halley's Comet asymmetric momentum (reports to " + hal + ")." }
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
          '<div class="flex flex-wrap gap-1.5 pt-0.5 text-[10px] font-mono-num text-slate-300">' +
            '<span class="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-200">👁️ ' + esc(hal) + '</span>' +
            '<span class="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-200">' + mineral.map(function (m) { return esc(m.name); }).join(' · ') + '</span>' +
            '<span class="px-2 py-0.5 rounded bg-purple-500/15 border border-purple-400/40 text-purple-200">' + celestial.map(function (c) { return esc(c.name); }).join(' · ') + '</span>' +
          '</div>' +
        '</div>' +
        '<span id="meetAgentsChevron" class="px-3.5 py-2 rounded-xl ' + (wasOpen ? 'bg-slate-800 border border-slate-600 text-slate-200' : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md') + ' text-xs font-extrabold shrink-0">' +
          (wasOpen ? 'Collapse Intro ▴' : 'Meet the Agents ▾') +
        '</span>' +
      '</button>' +
      '<div id="meetAgentsBody" class="' + (wasOpen ? '' : 'hidden ') + 'px-4 pb-4 pt-2 border-t border-slate-800/90 space-y-4">' +
        '<div class="text-[11.5px] text-slate-300 leading-relaxed">' +
          'Backed by <b class="text-sky-300">' + esc(agName('SENTINEL','Sentinel OS')) + '</b>, <b class="text-rose-300">' + esc(agName('REDLINE','REDLINE')) + '</b> challenger audits, <b class="text-emerald-300">' + esc(agName('GUARDIAN','GUARDIAN')) + '</b> L0 screening, and <b class="text-cyan-300">' + esc(agName('BIGEAR','BIG EAR')) + '</b> 1420 MHz scouting, every tier specialist runs under identical equal-allocation and Auto Stop-Loss rules—commanded by <b class="text-amber-200">' + esc(hal) + '</b>.' +
        '</div>' +
        renderGroup(hal + ' · MKT Probability Analyzer & Fleet Lead', 'text-amber-300', 'border-amber-400/50 bg-amber-950/20', 'bg-amber-500/20 text-amber-200 border-amber-400/50', 'grid-cols-1', [
          { name: hal, emoji: '👁️', tier: 'Fleet Lead & Brier Calibration', archId: 'MHI', role: 'Commands all 8 inter-agent-blind Tier Agents and scores 5D/10D/30D market sway, peer cohort probabilities, and Brier self-learning.' }
        ]) +
        renderGroup('Earth | Mineral Tier Agents (5 → ' + hal + ')', 'text-emerald-300', 'border-emerald-400/40 bg-emerald-950/15', 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50', 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3', mineral) +
        renderGroup('Celestial Velocity Tier Agents (3 → ' + hal + ')', 'text-purple-300', 'border-purple-400/45 bg-purple-950/20', 'bg-purple-500/20 text-purple-200 border-purple-400/50', 'grid-cols-1 sm:grid-cols-3', celestial) +
      '</div>';
  }

  /* 4. Two-Layer Digital Twin (2027 18-Node Infra + 15-Agent Mesh + Pan/Zoom HUD + Stage-11 Halos) */
  var TOPO_CAM = { scale: 1, tx: 0, ty: 0, min: 1, max: 3.5 };

  var INFRA_18 = [
    { id:'twelvedata',    col:0, row:0.0,  lbl:'Twelve Data API',    short:'Quotes',   proto:'HTTPS/JSON' },
    { id:'massive',       col:0, row:1.1,  lbl:'Massive Standby',    short:'Standby',  proto:'HTTPS/REST' },
    { id:'fred',          col:0, row:2.2,  lbl:'FRED DAAA Yield',    short:'FRED',     proto:'HTTPS/JSON' },
    { id:'gemini',        col:0, row:3.3,  lbl:'Google Gemini API',  short:'Gemini',   proto:'HTTPS/gRPC' },
    { id:'cron',          col:1, row:0.8,  lbl:'wse-quote-sync',     short:'Worker',   proto:'CF Worker/Cron' },
    { id:'sentinel',      col:1, row:2.4,  lbl:'Sentinel + HAL',     short:'Core',     proto:'REDLINE Audit' },
    { id:'supabase',      col:2, row:0.4,  lbl:'Supabase DB v1.8',   short:'DB v1.8',  proto:'RLS + Genesis' },
    { id:'hitm',          col:2, row:1.8,  lbl:'ELARA + VERA HITM',  short:'ELARA',    proto:'12H + 3P Hosts' },
    { id:'stripe',        col:2, row:3.2,  lbl:'Stripe + CFO Ledger',short:'Stripe',   proto:'mrr_cents Sync' },
    { id:'agents',        col:3, row:0.95, lbl:'8 Blind Tier Agents',short:'8 Agents', proto:'HAL Command' },
    { id:'edge_alert',    col:3, row:2.55, lbl:'send-trade-alert',   short:'Edge Fn',  proto:'Deno/Edge' },
    { id:'cloudflare',    col:4, row:0.4,  lbl:'Cloudflare Pages',   short:'Pages',    proto:'HTTP/3 v5.0.13' },
    { id:'wl_host_cloud', col:4, row:1.8,  lbl:'Host Cloud (1→X)',   short:'WL Cloud', proto:'80/20–70/30 WL' },
    { id:'comms',         col:4, row:3.2,  lbl:'Resend + Twilio',    short:'Comms',    proto:'SMTP / A2P SMS' },
    { id:'dns_edge',      col:5, row:0.75, lbl:'Cloudflare DNS',     short:'DNS',      proto:'DoH / Anycast' },
    { id:'www_globe',     col:5, row:2.25, lbl:'WWW Internet',       short:'WWW',      proto:'TLS 1.3 / BGP', isGlobe:true },
    { id:'member_hub',    col:6, row:0.85, lbl:'Member & WL Hubs',   short:'Clients',  proto:'Web / Mobile' },
    { id:'member_alerts', col:6, row:2.45, lbl:'Member Inbox / SMS', short:'Alerts',   proto:'Bell/Push/SMS' }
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
      { id:'AGT-GRD-L0',      col:0, row:0.35, lbl:agName('GUARDIAN','GUARDIAN'),    short:'GUARDIAN', group:'INTEL',     tierScope:'L0 Ocean 25k+', sl:'99.6% REJ',   role:'L0 25,000+ Universe Screener · S-3 Dilution & 14D9 Buyout Shield' },
      { id:'AGT-CHT-14D',     col:0, row:1.75, lbl:agName('BIGEAR','BIG EAR'),       short:'BIG EAR',  group:'INTEL',     tierScope:'1420 MHz Pulse',sl:'14D CHATTER', role:'14D Media & Retail Chatter Scout (CNBC, YouTube, X, TikTok)' },
      { id:'AGT-CHALLENGER',  col:0, row:3.15, lbl:agName('REDLINE','REDLINE'),      short:'REDLINE',  group:'INTEL',     tierScope:'Adversarial QA',sl:'CHALLENGER',  role:'Independent Challenger & Bear-Case Stress Validator (reports to Founder)' },
      { id:'AGT-SNT-00',      col:1, row:0.15, lbl:agName('SENTINEL','Sentinel OS'), short:'SENTINEL', group:'TRIAD',     tierScope:'Master OS',     sl:'100% PARITY', role:'Master Quantitative Pipeline & Kill-Switch Orchestrator' },
      { id:'AGT-ORC-01',      col:1, row:1.25, lbl:agName('HAL','HAL'),              short:'HAL',      group:'TRIAD',     tierScope:'Fleet Command', sl:'8-AGT LEAD',  role:'Fleet Commander of all 8 Blind Tier Agents & Brier Self-Learning Engine' },
      { id:'AGT-HITM-12H',    col:1, row:2.35, lbl:agName('ELARA','ELARA'),          short:'ELARA',    group:'TRIAD',     tierScope:'Dist & HITM',   sl:'12H + NEWS',  role:'Admin PA, HITM 12H Liaison, Monthly Newsletters & 4-Party Governance' },
      { id:'AGT-HOST-ASSIST', col:1, row:3.40, lbl:agName('HOST_ASSIST','VERA'),     short:'VERA',     group:'COUNCIL',   tierScope:'→ ELARA (3P)',  sl:'WL ASSIST',   role:'Reports to ELARA · Operational Co-Pilot for 3rd-Party Partner HITM Hosts (1→' + x + ')' },
      { id:'AGT-L5-APEX',     col:2, row:0.00, lbl:agName('L5','VALKYRIE-L5'),       short:'VALKYRIE', group:'EARTH',     tierScope:'L5 · APEX',     sl:'-8% STD',     role:'Dedicated L5 Apex Tier Specialist (reports to HAL · Inter-Agent Blind)' },
      { id:'AGT-L4-PLATINUM', col:2, row:0.85, lbl:agName('L4','CASSANDRA-L4'),      short:'CASSANDRA',group:'EARTH',     tierScope:'L4 · PLATINUM', sl:'-8% STD',     role:'Dedicated L4 Platinum Tier Specialist (reports to HAL · Inter-Agent Blind)' },
      { id:'AGT-L3-GOLD',     col:2, row:1.70, lbl:agName('L3','SOLARIS-L3'),        short:'SOLARIS',  group:'EARTH',     tierScope:'L3 · GOLD',     sl:'-8% STD',     role:'Dedicated L3 Gold Tier Specialist (reports to HAL · Inter-Agent Blind)' },
      { id:'AGT-L2-SILVER',   col:2, row:2.55, lbl:agName('L2','GERTY-L2'),          short:'GERTY',    group:'EARTH',     tierScope:'L2 · SILVER',   sl:'-8% STD',     role:'Dedicated L2 Silver Tier Specialist (reports to HAL · Inter-Agent Blind)' },
      { id:'AGT-L1-COPPER',   col:2, row:3.40, lbl:agName('L1','JARVIS-L1'),         short:'JARVIS',   group:'EARTH',     tierScope:'L1 · COPPER',   sl:'-8% STD',     role:'Dedicated L1 Copper Tier Specialist (reports to HAL · Inter-Agent Blind)' },
      { id:'AGT-E115',        col:3, row:0.55, lbl:agName('E115','LAZARUS-C1'),      short:'LAZARUS',  group:'CELESTIAL', tierScope:'ELEMENT 115',   sl:'-14% AGG',    role:'Dedicated Element 115 Frontier Specialist (reports to HAL · Inter-Agent Blind)' },
      { id:'AGT-APOPHIS',     col:3, row:1.70, lbl:agName('APOPHIS','MOTHER-C2'),    short:'MOTHER',   group:'CELESTIAL', tierScope:'APOPHIS',       sl:'-14% AGG',    role:'Dedicated Apophis 24/7 Crypto & Proxy Specialist (reports to HAL · Inter-Agent Blind)' },
      { id:'AGT-HALLEY',      col:3, row:2.85, lbl:agName('HALLEY','TRINITY-C3'),    short:'TRINITY',  group:'CELESTIAL', tierScope:"HALLEY'S COMET",sl:'-14% AGG',    role:"Dedicated Halley's Comet Momentum Specialist (reports to HAL · Inter-Agent Blind)" },
      { id:'WL-3P-HITM',      col:4, row:0.95, lbl:'3P HITM (1→' + x + ')',          short:'3P HITM',  group:'HOST',      tierScope:'Host Cloud WL', sl:'0% DILUTION', role:'External Partner HITM Operator Seats (1→' + x + ') · Commercial Rev-Share Only (0% Equity)' },
      { id:'MEM-CH-GATE',     col:4, row:2.45, lbl:'Member Gate',                    short:'LOCKED',   group:'LOCKED',    tierScope:'Admin-Only',    sl:'LOCKED',      role:'One-Way Sovereign Broadcast Valve (Member-to-Bot Chat Disabled)' }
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

  function statusColor(st) {
    if (st === 'ONLINE' || st === 'READY' || st === 'ACTIVE') return '#34d399';
    if (st === 'DEGRADED' || st === 'CHECKING' || st === 'PAUSED') return '#fbbf24';
    if (st === 'DOWN') return '#fb7185';
    if (st === 'HOST_SCALE') return '#22d3ee';
    if (st === 'LOCKED') return '#a78bfa';
    return '#64748b';
  }

  function statusBadgeCls(st) {
    if (st === 'ONLINE' || st === 'READY' || st === 'ACTIVE') return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50';
    if (st === 'DEGRADED' || st === 'CHECKING' || st === 'PAUSED') return 'bg-amber-500/20 text-amber-200 border-amber-400/50';
    if (st === 'DOWN') return 'bg-rose-500/20 text-rose-200 border-rose-400/60';
    if (st === 'HOST_SCALE') return 'bg-cyan-500/20 text-cyan-200 border-cyan-400/55';
    if (st === 'LOCKED') return 'bg-purple-500/20 text-purple-200 border-purple-400/55';
    return 'bg-slate-800 text-slate-300 border-slate-600';
  }

  function ensureExtraTwinNodes(twin) {
    if (!twin || !twin.nodes) return;
    var x = getScaleX();
    twin.nodes.edge_alert = twin.nodes.edge_alert || {
      status: 'READY',
      latency: twin.edgeLatencyMs || null,
      detail: 'Supabase Edge Function /functions/v1/send-trade-alert (Resend + Twilio SMS)',
      endpoint: window.WSE_ALERT_WEBHOOK_URL || '/functions/v1/send-trade-alert',
      proto: 'Deno/Edge'
    };
    twin.nodes.wl_host_cloud = {
      status: 'READY',
      latency: twin.edgeLatencyMs || null,
      detail: 'Equalizer Host Cloud (1→' + x + ' WL Tenants · 80/20–70/30 rev-share · 0% dilution)',
      endpoint: 'public.wl_tenants + WSE_CFO_WL',
      proto: 'Multi-Tenant RLS'
    };
  }

  function getInfraState513(twin, id) {
    ensureExtraTwinNodes(twin);
    var base = (twin && twin.nodes && twin.nodes[id]) || { status: 'ONLINE', latency: null, detail: '2027 Production Service', endpoint: id, proto: 'HTTPS' };
    var fault = (typeof STATE !== 'undefined' && STATE.topoFault) ? STATE.topoFault : 'none';
    if (fault === 'twelvedata' || fault === 'yahoo') {
      if (id === 'twelvedata') return Object.assign({}, base, { status: 'DOWN', detail: 'SIMULATED FAULT: Primary feed cut → Massive Standby promoted' });
      if (id === 'massive') return Object.assign({}, base, { status: 'ONLINE', detail: 'FAILOVER ACTIVE: Massive Standby serving quotes' });
    }
    if (fault === 'db' && id === 'supabase') {
      return Object.assign({}, base, { status: 'DEGRADED', latency: 640, detail: 'SIMULATED LATENCY SPIKE (640ms) · Cloudflare Edge shielding' });
    }
    return base;
  }

  function getAgentState513(twin, n) {
    var paused = twin && twin.pausedAgents && twin.pausedAgents.has(n.id);
    if (n.id === 'MEM-CH-GATE') {
      return { status: 'LOCKED', metric: 'ADMIN-ONLY', detail: n.role };
    }
    if (n.id === 'WL-3P-HITM') {
      return { status: 'HOST_SCALE', metric: '1→' + getScaleX() + ' HOSTS', detail: n.role };
    }
    if (paused) {
      return { status: 'PAUSED', metric: 'QUARANTINED', detail: n.role + ' · Paused by Operator.' };
    }
    if (n.id === 'AGT-ORC-01') {
      var brier = (typeof ORACLE_SELF_LEARNING !== 'undefined' && ORACLE_SELF_LEARNING.brierScore) || 0.118;
      return { status: 'ACTIVE', metric: 'BRIER ' + brier, detail: n.role };
    }
    if (typeof ARENA_STATE !== 'undefined' && Array.isArray(ARENA_STATE.agents)) {
      var ag = ARENA_STATE.agents.find(function (a) { return a.id === n.id; });
      if (ag) {
        return {
          status: 'READY',
          metric: '90D +' + Number(ag.g && ag.g['90D'] || 0).toFixed(1) + '%',
          detail: n.lbl + ' (' + ag.tier + ' · ' + ag.pool + ') · Reports to ' + agName('HAL','HAL') + ' · ' + ag.slSaves + ' SL Saves'
        };
      }
    }
    return { status: 'ACTIVE', metric: n.sl, detail: n.role };
  }

  /* Pan & Zoom Camera Controls on #e2eTopoCanvas */
  function clampTopoCam() {
    var c = document.getElementById('e2eTopoCanvas');
    if (!c) return;
    TOPO_CAM.scale = Math.max(TOPO_CAM.min, Math.min(TOPO_CAM.max, +TOPO_CAM.scale.toFixed(3)));
    var W = c.clientWidth || 640, H = c.clientHeight || 360;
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
    var W = c.clientWidth || 640, H = c.clientHeight || 360;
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
    hud.setAttribute('aria-label', 'Digital Twin Zoom Controls');
    hud.innerHTML =
      '<button type="button" onclick="adjustTopoZoom(-0.35)" title="Zoom Out">−</button>' +
      '<span id="topoZoomReadout" class="hero-zoom-badge" onclick="resetTopoZoom()" title="Reset Zoom">100%</span>' +
      '<button type="button" onclick="adjustTopoZoom(0.35)" title="Zoom In">+</button>' +
      '<button type="button" onclick="resetTopoZoom()" title="Fit / Reset">↺</button>';
    c.parentElement.appendChild(hud);

    var drag = false, moved = false, sx = 0, sy = 0, stx = 0, sty = 0, pDist = 0, pScale = 1;
    c.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && !e.metaKey && TOPO_CAM.scale <= 1.01) return;
      e.preventDefault();
      var r = c.getBoundingClientRect();
      window.adjustTopoZoom(e.deltaY < 0 ? 0.28 : -0.28, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });

    c.addEventListener('dblclick', function (e) {
      var r = c.getBoundingClientRect();
      if (TOPO_CAM.scale > 1.15) window.resetTopoZoom();
      else window.adjustTopoZoom(1.0, e.clientX - r.left, e.clientY - r.top);
    });

    c.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || TOPO_CAM.scale <= 1.01) return;
      drag = true; moved = false; sx = e.clientX; sy = e.clientY; stx = TOPO_CAM.tx; sty = TOPO_CAM.ty;
      if (c.parentElement) c.parentElement.style.cursor = 'grabbing';
    });
    window.addEventListener('mousemove', function (e) {
      if (!drag) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 4) moved = true;
      TOPO_CAM.tx = stx + dx; TOPO_CAM.ty = sty + dy; clampTopoCam();
    });
    window.addEventListener('mouseup', function () {
      if (!drag) return;
      drag = false;
      clampTopoCam();
      if (moved) { c.dataset.suppressClick = '1'; setTimeout(function () { c.dataset.suppressClick = ''; }, 120); }
    });
    c.addEventListener('click', function (e) {
      if (c.dataset.suppressClick === '1') { e.stopImmediatePropagation(); e.preventDefault(); }
    }, true);

    c.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        e.preventDefault();
        pDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        pScale = TOPO_CAM.scale;
      } else if (e.touches.length === 1 && TOPO_CAM.scale > 1.01) {
        drag = true; moved = false; sx = e.touches[0].clientX; sy = e.touches[0].clientY; stx = TOPO_CAM.tx; sty = TOPO_CAM.ty;
      }
    }, { passive: false });
    c.addEventListener('touchmove', function (e) {
      var r = c.getBoundingClientRect();
      if (e.touches.length === 2 && pDist > 10) {
        e.preventDefault();
        var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        var mx = ((e.touches[0].clientX + e.touches[1].clientX) * 0.5) - r.left;
        var my = ((e.touches[0].clientY + e.touches[1].clientY) * 0.5) - r.top;
        window.adjustTopoZoom((pScale * (d / pDist)) - TOPO_CAM.scale, mx, my);
      } else if (e.touches.length === 1 && drag && TOPO_CAM.scale > 1.01) {
        e.preventDefault();
        var dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
        if (Math.hypot(dx, dy) > 4) moved = true;
        TOPO_CAM.tx = stx + dx; TOPO_CAM.ty = sty + dy; clampTopoCam();
      }
    }, { passive: false });
    c.addEventListener('touchend', function () { drag = false; pDist = 0; }, { passive: true });
  }

  function syncA2ASelect513() {
    var sel = document.getElementById('a2aTarget');
    if (!sel) return;
    var nodes = buildAgent15Nodes().filter(function (n) { return n.id !== 'MEM-CH-GATE' && n.id !== 'WL-3P-HITM'; });
    var sig = nodes.map(function (n) { return n.lbl; }).join('|');
    if (sel.dataset.sig513 === sig) return;
    sel.dataset.sig513 = sig;
    var prev = sel.value || 'ALL';
    sel.innerHTML = '<option value="ALL">ALL 15 AI AGENTS</option>' +
      nodes.map(function (n) {
        return '<option value="' + n.id + '">' + esc(n.lbl) + ' (' + esc(n.tierScope) + ')</option>';
      }).join('');
    if (Array.from(sel.options).some(function (o) { return o.value === prev; })) sel.value = prev;
  }

  function syncTwinCardsAndInspector513() {
    var twin = window.WSE_LIVE_TWIN ? window.WSE_LIVE_TWIN.state : null;
    if (!twin) return;
    ensureExtraTwinNodes(twin);
    syncA2ASelect513();

    var b1 = document.getElementById('btnTwinLayerInfra');
    var b2 = document.getElementById('btnTwinLayerAgents');
    if (b1) b1.textContent = '🌐 Layer 1: 2027 Infra + Host Cloud (18 Nodes)';
    if (b2) b2.textContent = '🧠 Layer 2: 15 AI Agents + 3P HITM (1→' + getScaleX() + ')';

    var banner = document.getElementById('topoStatusBanner');
    var fault = (typeof STATE !== 'undefined' && STATE.topoFault) ? STATE.topoFault : 'none';
    if (banner && fault === 'none') {
      if (twin.layer === 'agents') {
        var pCnt = twin.pausedAgents ? twin.pausedAgents.size : 0;
        banner.innerHTML = '<span class="w-2.5 h-2.5 rounded-full ' + (pCnt ? 'bg-amber-400' : 'bg-emerald-400') + ' pulse-dot"></span>' +
          '<span class="' + (pCnt ? 'text-amber-300' : 'text-emerald-300') + '">2027 LAYER 2 · 4 CORE HUMANS + 15 AI AGENTS (6 COUNCIL · VERA · 8 HAL TIER AGENTS) + 3P HITM (1→' + getScaleX() + ') · ' + (15 - pCnt) + '/15 ACTIVE</span>';
      } else {
        banner.innerHTML = '<span class="w-2.5 h-2.5 rounded-full bg-emerald-400 pulse-dot"></span>' +
          '<span class="text-emerald-300">2027 PRODUCTION STACK NOMINAL · 18/18 E2E NODES + send-trade-alert + HOST CLOUD (1→' + getScaleX() + ') · DNS ' + (twin.dnsLatencyMs || '--') + 'ms · EDGE ' + (twin.edgeLatencyMs || '--') + 'ms</span>';
      }
    }

    var gridWrap = document.getElementById('twinLiveServiceGridWrap');
    if (!gridWrap) return;
    var tsStr = twin.lastPollAt ? twin.lastPollAt.toTimeString().slice(0, 8) : '--:--:--';

    if (twin.layer === 'agents') {
      var aNodes = buildAgent15Nodes();
      gridWrap.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-slate-400 px-0.5">' +
          '<span>🧠 CANONICAL 2027 ROSTER: 6 COUNCIL + VERA (→ ELARA) + 8 HAL BLIND TIER AGENTS + 3P HITM (1→' + getScaleX() + ')</span>' +
          '<span class="text-cyan-300">3P Host Dilution: <b>0.00%</b> · Member Gate: <b class="text-purple-300">ADMIN-ONLY</b></span>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">' +
          aNodes.map(function (n) {
            var st = getAgentState513(twin, n);
            var isSel = twin.selectedNodeId === n.id;
            var grpTone = n.group === 'TRIAD' ? 'border-amber-400/55 bg-amber-950/15'
              : n.group === 'HOST' ? 'border-cyan-400/55 bg-cyan-950/20'
              : n.group === 'CELESTIAL' ? 'border-purple-500/40'
              : n.group === 'EARTH' ? 'border-emerald-500/35'
              : n.group === 'LOCKED' ? 'border-purple-400/50 bg-purple-950/25'
              : 'border-sky-500/35';
            return '<button type="button" onclick="window.__selectTwinNode(\'' + n.id + '\')" ' +
              'class="text-left p-2.5 rounded-xl border transition-all ' + (isSel ? 'bg-slate-900 border-white' : 'bg-slate-950/90 ' + grpTone + ' hover:border-sky-400') + '">' +
              '<div class="flex items-center justify-between gap-1.5">' +
                '<span class="text-xs font-extrabold ' + (n.group === 'TRIAD' ? 'text-amber-200' : n.group === 'HOST' ? 'text-cyan-200' : 'text-white') + ' truncate">' + esc(n.lbl) + '</span>' +
                '<span class="px-1.5 py-0.5 rounded border text-[9.5px] font-mono-num font-extrabold shrink-0 ' + statusBadgeCls(st.status) + '">' + esc(st.status) + '</span>' +
              '</div>' +
              '<div class="text-[10px] font-mono-num text-sky-300 mt-0.5 truncate">' + esc(n.tierScope) + ' · ' + esc(n.sl) + '</div>' +
              '<div class="text-[10px] text-slate-400 mt-1 truncate">' + esc(st.detail) + '</div>' +
              '<div class="flex items-center justify-between text-[9.5px] font-mono-num text-slate-500 mt-1">' +
                '<span>' + esc(n.id) + '</span>' +
                '<span class="text-emerald-300 font-bold">' + esc(st.metric) + '</span>' +
              '</div>' +
            '</button>';
          }).join('') +
        '</div>';
    } else {
      gridWrap.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-slate-400 px-0.5">' +
          '<span>📡 ALL 18 E2E 2027 SERVICES, send-trade-alert EDGE FN, HOST CLOUD (1→' + getScaleX() + '), WWW GLOBE &amp; DNS</span>' +
          '<span class="text-sky-300">Last Poll: <b>' + tsStr + '</b> · DNS: <b>' + (twin.dnsLatencyMs || '--') + 'ms</b> · Edge: <b>' + (twin.edgeLatencyMs || '--') + 'ms</b></span>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">' +
          INFRA_18.map(function (n) {
            var st = getInfraState513(twin, n.id);
            var isSel = twin.selectedNodeId === n.id;
            var isHost = n.id === 'wl_host_cloud' || n.id === 'edge_alert';
            return '<button type="button" onclick="window.__selectTwinNode(\'' + n.id + '\')" ' +
              'class="text-left p-2.5 rounded-xl border transition-all ' + (isSel ? 'bg-slate-900 border-white' : isHost ? 'bg-emerald-950/25 border-emerald-500/45 hover:border-emerald-300' : 'bg-slate-950/90 border-slate-800 hover:border-sky-500/50') + '">' +
              '<div class="flex items-center justify-between gap-1.5">' +
                '<span class="text-xs font-extrabold ' + (isHost ? 'text-emerald-200' : 'text-white') + ' truncate">' + esc(n.lbl) + '</span>' +
                '<span class="px-1.5 py-0.5 rounded border text-[9.5px] font-mono-num font-extrabold shrink-0 ' + statusBadgeCls(st.status) + '">' + esc(st.status) + '</span>' +
              '</div>' +
              '<div class="text-[10px] font-mono-num text-slate-400 mt-1 truncate">' + esc(st.detail) + '</div>' +
              '<div class="flex items-center justify-between text-[9.5px] font-mono-num text-slate-500 mt-1">' +
                '<span>' + esc(st.proto || n.proto) + '</span>' +
                '<span class="text-sky-300">' + (st.latency != null ? st.latency + 'ms' : 'Active') + '</span>' +
              '</div>' +
            '</button>';
          }).join('') +
        '</div>';
    }
  }

  window.__selectTwinNode = function (nodeId) {
    var twin = window.WSE_LIVE_TWIN ? window.WSE_LIVE_TWIN.state : null;
    var insp = document.getElementById('topoNodeInspector');
    if (!twin || !insp) return;
    twin.selectedNodeId = nodeId;

    if (twin.layer === 'agents') {
      var n = buildAgent15Nodes().find(function (x) { return x.id === nodeId; });
      if (!n) return;
      var st = getAgentState513(twin, n);
      var isPaused = twin.pausedAgents && twin.pausedAgents.has(n.id);
      var controls = n.id === 'MEM-CH-GATE'
        ? '<span class="px-2 py-1 rounded-lg bg-purple-500/20 border border-purple-400/55 text-purple-200 text-[10.5px] font-bold">🔒 Admin-Only Valve</span>'
        : n.id === 'WL-3P-HITM'
          ? '<button type="button" onclick="window.WSE_CFO_WL && window.WSE_CFO_WL.open()" class="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/55 text-cyan-200 text-[10.5px] font-bold">🤝 Open Host Cloud Model</button>'
          : '<div class="flex items-center gap-1.5 shrink-0">' +
              '<button type="button" onclick="window.__pingAgentA2A513(\'' + n.id + '\')" class="px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/55 text-sky-200 text-[10.5px] font-bold">📡 A2A Ping</button>' +
              '<button type="button" onclick="window.__toggleAgentPause && window.__toggleAgentPause(\'' + n.id + '\'); window.__selectTwinNode(\'' + n.id + '\');" class="px-2.5 py-1 rounded-lg ' + (isPaused ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200' : 'bg-amber-500/20 border-amber-400/60 text-amber-200') + ' border text-[10.5px] font-bold">' + (isPaused ? '▶ Resume' : '⏸ Pause') + '</button>' +
            '</div>';

      var missionHtml = '';
      if (window.WSE_FLEET_MISSION && typeof window.WSE_FLEET_MISSION.getAgentMissionPlan === 'function' && n.id !== 'MEM-CH-GATE' && n.id !== 'WL-3P-HITM') {
        var plan = window.WSE_FLEET_MISSION.getAgentMissionPlan(n.id);
        if (plan) {
          missionHtml = '<div class="w-full pt-2 mt-1 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">' +
            '<div class="space-y-0.5">' +
              '<div><b class="text-emerald-300">NOW [' + esc(plan.phase) + ']:</b> <span class="text-slate-200">' + esc(plan.doingNow) + '</span></div>' +
              '<div><b class="text-sky-300">NEXT:</b> <span class="text-slate-300">' + esc(plan.plannedNext) + '</span></div>' +
            '</div>' +
          '</div>';
        }
      }

      insp.innerHTML =
        '<span><b class="text-white">' + esc(n.lbl) + '</b> (<span class="text-sky-300">' + esc(n.id) + '</span>) · ' +
        '<span class="px-1.5 py-0.5 rounded border text-[10px] font-extrabold ' + statusBadgeCls(st.status) + '">' + esc(st.status) + '</span> · ' +
        'Scope: <span class="text-emerald-300">' + esc(n.tierScope) + '</span> · ' + esc(st.detail) + '</span>' +
        controls + missionHtml;
    } else {
      var inf = INFRA_18.find(function (x) { return x.id === nodeId; });
      if (!inf) return;
      var ist = getInfraState513(twin, nodeId);
      var extraBtn = nodeId === 'wl_host_cloud'
        ? '<button type="button" onclick="window.WSE_CFO_WL && window.WSE_CFO_WL.open()" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/55 text-emerald-200 text-[10.5px] font-bold">🤝 Host Cloud Modeler</button>'
        : '<span class="text-amber-300 shrink-0">' + (ist.latency != null ? 'RTT: ' + ist.latency + 'ms' : 'Active') + ' · ' + esc(ist.proto || inf.proto) + '</span>';
      insp.innerHTML =
        '<span><b class="text-white">' + esc(inf.lbl) + '</b> · ' +
        '<span class="px-1.5 py-0.5 rounded border text-[10px] font-extrabold ' + statusBadgeCls(ist.status) + '">' + esc(ist.status) + '</span> · ' +
        'Endpoint: <span class="text-emerald-300">' + esc(ist.endpoint || inf.proto) + '</span> · ' + esc(ist.detail) + '</span>' +
        extraBtn;
    }
    syncTwinCardsAndInspector513();
  };

  window.__pingAgentA2A513 = function (agentId) {
    var n = buildAgent15Nodes().find(function (x) { return x.id === agentId; });
    if (!n) return;
    var twin = window.WSE_LIVE_TWIN ? window.WSE_LIVE_TWIN.state : null;
    var st = getAgentState513(twin, n);
    var ts = new Date().toTimeString().slice(0, 8);
    if (typeof STATE !== 'undefined' && Array.isArray(STATE.a2aLogs)) {
      STATE.a2aLogs.push({ from: 'ADMIN-OP', to: n.lbl, msg: 'PING · Report 2027 status, scope (' + n.tierScope + ') & parity check.', ts: ts });
      STATE.a2aLogs.push({ from: n.lbl, to: 'ADMIN-OP', msg: 'ACK [' + st.status + '] · ' + st.metric + ' · ' + st.detail, ts: ts });
      if (typeof renderA2AFeed === 'function') renderA2AFeed();
    }
    if (typeof showToast === 'function') showToast('📡 A2A Ping → ' + n.lbl, 'ACK [' + st.status + '] logged in A2A Open Comms Bus.');
  };

  var origSetTwinLayer = window.__setTwinLayer;
  window.__setTwinLayer = function (layer) {
    if (typeof origSetTwinLayer === 'function') origSetTwinLayer(layer);
    syncTwinCardsAndInspector513();
  };

  function drawGlobe513(ctx, cx, cy, r, t, strokeCol) {
    ctx.save();
    var grad = ctx.createRadialGradient(cx - r * 0.28, cy - r * 0.28, r * 0.1, cx, cy, r);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
    grad.addColorStop(0.65, 'rgba(14, 116, 144, 0.22)');
    grad.addColorStop(1, 'rgba(5, 16, 38, 0.94)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = strokeCol; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r - 0.6, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.52)'; ctx.lineWidth = 0.85;
    [-0.45, 0, 0.45].forEach(function (lat) {
      var ly = cy + lat * r, lw = Math.sqrt(Math.max(0.01, 1 - lat * lat)) * r;
      ctx.beginPath(); ctx.moveTo(cx - lw, ly); ctx.lineTo(cx + lw, ly); ctx.stroke();
    });
    var rot = (t * 0.00055) % Math.PI;
    [0, Math.PI / 3, (2 * Math.PI) / 3].forEach(function (off) {
      var rx = Math.max(1.2, Math.abs(Math.cos(rot + off)) * r);
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, r, 0, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.restore();
  }

  var lastGridSyncLayer = '';
  var lastGridSyncPoll = -1;

  window.drawE2ETopoCanvas = function (t) {
    ensureTopoZoomHud();
    var c = document.getElementById('e2eTopoCanvas');
    if (!c || c.offsetParent === null) return;
    if (typeof resizeCanvasById === 'function') resizeCanvasById('e2eTopoCanvas');

    var twin = window.WSE_LIVE_TWIN ? window.WSE_LIVE_TWIN.state : { layer: 'infra', pollCount: 0, burstUntil: 0, burstEdges: new Set(), rects: [], pausedAgents: new Set(), nodes: {} };
    if (twin.layer !== lastGridSyncLayer || twin.pollCount !== lastGridSyncPoll) {
      lastGridSyncLayer = twin.layer;
      lastGridSyncPoll = twin.pollCount;
      syncTwinCardsAndInspector513();
    }

    var ctx = c.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = c.width / dpr, H = c.height / dpr, isMob = W < 720;
    var isAgents = twin.layer === 'agents';
    var fault = (typeof STATE !== 'undefined' && STATE.topoFault) ? STATE.topoFault : 'none';
    var isBursting = t < (twin.burstUntil || 0);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#040a17';
    ctx.fillRect(0, 0, W, H);

    ctx.translate(TOPO_CAM.tx, TOPO_CAM.ty);
    ctx.scale(TOPO_CAM.scale, TOPO_CAM.scale);

    var cols = isAgents
      ? ['1. L0, WOW & RISK', '2. COUNCIL & VERA', '3. MINERAL (5→HAL)', '4. CELESTIAL (3→HAL)', '5. 3P HITM & GATE']
      : ['1. DATA & AI', '2. WORKER/CORE', '3. DB v1.8 & PAY', '4. FLEET & EDGE', '5. CLOUD & WL', '6. WWW & DNS', '7. CLIENTS'];
    var colW = W / cols.length;

    if (!isAgents) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.045)'; ctx.fillRect(colW * 4, 24, colW, H - 46);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.05)';  ctx.fillRect(colW * 5, 24, colW, H - 46);
      ctx.fillStyle = 'rgba(139, 92, 246, 0.055)'; ctx.fillRect(colW * 6, 24, colW, H - 46);
    } else {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.055)'; ctx.fillRect(colW * 1, 24, colW, H - 46);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.05)';  ctx.fillRect(colW * 4, 24, colW, H - 46);
    }

    cols.forEach(function (lbl, i) {
      ctx.fillStyle = (isAgents && i === 1) ? '#fde68a' : (isAgents && i === 4) ? '#67e8f9' : (!isAgents && i === 4) ? '#6ee7b7' : '#7dd3fc';
      ctx.font = '700 ' + (isMob ? 5.8 : 8.2) + 'px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, colW * i + colW / 2, 18);
    });

    var nodesList = isAgents ? buildAgent15Nodes() : INFRA_18;
    var edgesList = isAgents ? AGENT_15_EDGES : INFRA_18_EDGES;
    var nw = Math.min(colW - (isMob ? 6 : 14), isMob ? (isAgents ? 58 : 44) : (isAgents ? 138 : 116));
    var nh = isAgents ? (isMob ? 30 : 39) : (isMob ? 33 : 42);
    var nodePos = {};
    nodesList.forEach(function (n) {
      nodePos[n.id] = { x: colW * n.col + colW / 2, y: 44 + n.row * ((H - 76) / 3.45), n: n };
    });

    if (isAgents && nodePos['AGT-SNT-00'] && nodePos['AGT-HOST-ASSIST']) {
      var tx = nodePos['AGT-SNT-00'].x;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tx, nodePos['AGT-SNT-00'].y + nh / 2);
      ctx.lineTo(tx, nodePos['AGT-HOST-ASSIST'].y - nh / 2);
      ctx.stroke();
      ctx.restore();
    }

    var baseSpd = fault === 'peak' ? 0.0016 : (isBursting ? 0.0012 : 0.00055);
    edgesList.forEach(function (pair, idx) {
      var a = pair[0], b = pair[1];
      var p1 = nodePos[a], p2 = nodePos[b];
      if (!p1 || !p2) return;
      var stA = isAgents ? getAgentState513(twin, p1.n) : getInfraState513(twin, a);
      var stB = isAgents ? getAgentState513(twin, p2.n) : getInfraState513(twin, b);
      var isDead = stA.status === 'DOWN' || stB.status === 'DOWN';
      var isLocked = stB.status === 'LOCKED' || stA.status === 'PAUSED' || stB.status === 'PAUSED' || stA.status === 'STANDBY';
      var isHostEdge = b === 'WL-3P-HITM' || b === 'wl_host_cloud' || a === 'wl_host_cloud';
      var hw1 = p1.n.isGlobe ? (isMob ? 18 : 24) : nw / 2;
      var hw2 = p2.n.isGlobe ? (isMob ? 18 : 24) : nw / 2;
      var sx = p1.x + hw1, sy = p1.y, ex = p2.x - hw2, ey = p2.y;

      ctx.save();
      if (isDead) {
        ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(251,113,133,0.65)'; ctx.lineWidth = 1.6;
      } else if (isLocked) {
        ctx.setLineDash([3, 5]); ctx.strokeStyle = b === 'MEM-CH-GATE' ? 'rgba(167,139,250,0.30)' : 'rgba(100,116,139,0.35)'; ctx.lineWidth = 1.0;
      } else {
        ctx.strokeStyle = isHostEdge ? 'rgba(34,211,238,0.68)' : 'rgba(56,189,248,0.42)'; ctx.lineWidth = 1.25;
      }
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx + 16, sy, ex - 16, ey, ex, ey); ctx.stroke();
      ctx.restore();

      if (!isDead && !isLocked) {
        var u = (t * baseSpd + idx * 0.13) % 1, mu = 1 - u;
        var px = mu*mu*mu*sx + 3*mu*mu*u*(sx+16) + 3*mu*u*u*(ex-16) + u*u*u*ex;
        var py = mu*mu*mu*sy + 3*mu*mu*u*sy + 3*mu*u*u*ey + u*u*u*ey;
        ctx.fillStyle = isHostEdge ? '#22d3ee' : '#34d399';
        ctx.beginPath(); ctx.arc(px, py, 2.1, 0, Math.PI * 2); ctx.fill();
      }
    });

    var haloRgb = { emerald: '52, 211, 153', cyan: '34, 211, 238', amber: '251, 191, 36', pink: '244, 114, 182', violet: '167, 139, 250' };
    twin.rects = [];

    Object.keys(nodePos).forEach(function (id) {
      var p = nodePos[id], n = p.n;
      var st = isAgents ? getAgentState513(twin, n) : getInfraState513(twin, n.id);
      var col = statusColor(st.status);
      var isSel = twin.selectedNodeId === n.id;

      if (n.isGlobe) {
        var gr = isMob ? 18 : 24;
        drawGlobe513(ctx, p.x, p.y, gr, t, isSel ? '#ffffff' : col);
        ctx.fillStyle = '#e0f2fe'; ctx.font = '800 ' + (isMob ? 7.0 : 8.8) + 'px JetBrains Mono, monospace'; ctx.textAlign = 'center';
        ctx.fillText('WWW', p.x, p.y + 3);
        twin.rects.push({
          x: (p.x - gr - 4) * TOPO_CAM.scale + TOPO_CAM.tx,
          y: (p.y - gr - 4) * TOPO_CAM.scale + TOPO_CAM.ty,
          w: (gr + 4) * 2 * TOPO_CAM.scale,
          h: (gr + 4) * 2 * TOPO_CAM.scale,
          n: n
        });
        return;
      }

      var isTriad = isAgents && n.group === 'TRIAD';
      var isHost = n.group === 'HOST' || n.id === 'wl_host_cloud' || n.id === 'edge_alert';
      var isViolet = (!isAgents && n.col === 6) || (isAgents && (n.group === 'LOCKED' || n.group === 'CELESTIAL'));

      if (typeof roundRectPath === 'function') roundRectPath(ctx, p.x - nw / 2, p.y - nh / 2, nw, nh, 8);
      ctx.fillStyle = isSel ? '#0f2347' : isTriad ? '#1c170b' : isHost ? '#07222b' : isViolet ? '#171033' : '#09152c';
      ctx.fill();
      ctx.strokeStyle = isSel ? '#ffffff' : isTriad ? '#fbbf24' : isHost ? '#22d3ee' : col;
      ctx.lineWidth = isSel ? 2.1 : isTriad ? 1.7 : 1.35;
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(p.x - nw / 2 + 6, p.y - nh / 2 + 7.5, 2.3, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = isTriad ? '#fef08a' : isHost ? '#a5f3fc' : '#f8fafc';
      ctx.font = '800 ' + (isMob ? 5.9 : 8.1) + 'px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isMob ? n.short : n.lbl, p.x + 2, p.y - 2.5);

      var subTxt = isAgents ? (st.metric || n.sl) : (st.latency != null ? st.status + ' · ' + st.latency + 'ms' : st.status);
      ctx.fillStyle = col;
      ctx.font = '700 ' + (isMob ? 5.2 : 6.8) + 'px JetBrains Mono, monospace';
      ctx.fillText(subTxt, p.x, p.y + 9.5);

      /* Preserve Stage-11 Fleet Mission Control Live Activity Halos in Camera Space */
      if (isAgents && n.id !== 'MEM-CH-GATE' && n.id !== 'WL-3P-HITM' && window.WSE_FLEET_MISSION && typeof window.WSE_FLEET_MISSION.getAgentMissionPlan === 'function') {
        var plan = window.WSE_FLEET_MISSION.getAgentMissionPlan(n.id);
        if (plan && plan.phase !== 'PAUSED') {
          var rgb = haloRgb[plan.halo] || haloRgb.emerald;
          var pulse = 0.5 + 0.5 * Math.sin(t * 0.0055 + p.x * 0.02);
          var pad = 2.2 + pulse * 3.0;
          ctx.save();
          ctx.strokeStyle = 'rgba(' + rgb + ', ' + (0.28 + pulse * 0.48).toFixed(2) + ')';
          ctx.lineWidth = (plan.phase === 'TRADING' || plan.phase === 'ELARA ACK') ? 2.2 : 1.5;
          if (typeof roundRectPath === 'function') roundRectPath(ctx, p.x - nw / 2 - pad, p.y - nh / 2 - pad, nw + pad * 2, nh + pad * 2, 10);
          ctx.stroke();
          ctx.restore();
        }
      }

      twin.rects.push({
        x: (p.x - nw / 2) * TOPO_CAM.scale + TOPO_CAM.tx,
        y: (p.y - nh / 2) * TOPO_CAM.scale + TOPO_CAM.ty,
        w: nw * TOPO_CAM.scale,
        h: nh * TOPO_CAM.scale,
        n: n
      });
    });

    ctx.restore();

    /* Fixed Screen-Space Footer Telemetry Bar */
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = 'rgba(148,163,184,0.88)';
    ctx.font = '700 ' + (isMob ? 6.0 : 8.0) + 'px JetBrains Mono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      isAgents
        ? '2027 LAYER 2 · 4 CORE HUMANS + 15 AI AGENTS (6 COUNCIL · VERA · 8 HAL TIER AGENTS) + 3P HITM (1→' + getScaleX() + ') · PINCH / +− TO ZOOM'
        : '2027 LAYER 1 · 18-NODE E2E STACK + send-trade-alert EDGE FN + HOST CLOUD (1→' + getScaleX() + ' WL) · PINCH / +− TO ZOOM',
      10, H - 7
    );
    ctx.restore();
  };


  /* 5. A2A Open Comms Bus 15-Agent Canonical Responder (REDLINE, VERA, HAL & All 8 Tier Specialists) */
  var origSendA2APrompt = window.sendA2APrompt;
  if (typeof origSendA2APrompt === 'function') {
    window.sendA2APrompt = function (target, text) {
      if (target === 'AGT-CHALLENGER' || target === 'AGT-HOST-ASSIST') {
        var now = new Date().toTimeString().slice(0, 8);
        var label = target === 'AGT-CHALLENGER' ? agName('REDLINE', 'REDLINE') : agName('HOST_ASSIST', 'VERA');
        var reply = target === 'AGT-CHALLENGER'
          ? 'ACK [CHALLENGER QA] · Bear-case stress check & ZGap/S-3 dilution challenge clean across active 113-seat pyramid.'
          : 'ACK [→ ELARA · 3P HOST ASSIST] · Monitoring Equalizer Host Cloud (1→' + getScaleX() + ' WL Tenants) under Master HITM veto.';
        if (typeof STATE !== 'undefined' && Array.isArray(STATE.a2aLogs)) {
          STATE.a2aLogs.push({ from: 'ADMIN-OP', to: label, msg: text, ts: now });
          STATE.a2aLogs.push({ from: label, to: 'ADMIN-OP', msg: reply, ts: now });
          if (typeof renderA2AFeed === 'function') renderA2AFeed();
        }
        return;
      }
      return origSendA2APrompt.apply(this, arguments);
    };
  }

  function boot513Module() {
    syncDataObjectsAndStaticLabels();
    ensureTopoZoomHud();
    syncTwinCardsAndInspector513();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot513Module);
  } else {
    boot513Module();
  }
  window.addEventListener('load', function () {
    setTimeout(boot513Module, 120);
  });
  window.addEventListener('wse:agent-registry-updated', function () {
    lastGridSyncLayer = '';
    boot513Module();
  });
})();
