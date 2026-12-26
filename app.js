/* Air Boss v1.1.1 by Decision Height · reactive demo app, no dependencies */
(function () {
  "use strict";

  var VERSION = "1.1.1";
  var STORE_KEY = "air-boss-state-v1.1";

  var ROLES = {
    principal: { label: "Principal", side: "Owner", tag: "Full v1", desc: "Say it or type it, decide, and see where the program stands." },
    ea: { label: "EA", side: "Owner", tag: "Demo Mode", desc: "Flight coordinator: manifests, passports, and ground handoffs." },
    cfo: { label: "CFO", side: "Owner", tag: "Demo Mode", desc: "Finance: invoice reconciliation, SIFL tags, and exports." },
    crew: { label: "Crew / Mgmt Co.", side: "Receiver", tag: "Full Receiver v1", desc: "Chief pilot or management company account manager." },
    dom: { label: "DOM / Shop", side: "Receiver", tag: "Demo Mode", desc: "Director of maintenance or MRO shop updates." },
    security: { label: "Security", side: "Receiver", tag: "Demo Mode", desc: "Close protection ramp and tail-privacy brief." },
    flyer: { label: "Spouse · Flyer", side: "Owner", tag: "Request Only", desc: "Authorized flyer: request trips, no finance access." }
  };

  var PLACES = [
    { name: "Teterboro", icao: "KTEB", keys: ["teterboro", "kteb"] },
    { name: "Le Bourget", icao: "LFPB", keys: ["le bourget", "bourget", "lfpb"] },
    { name: "Cannes", icao: "LFMD", keys: ["cannes", "lfmd"] },
    { name: "Paris", icao: "LFPB", keys: ["paris"] },
    { name: "Geneva", icao: "LSGG", keys: ["geneva", "lsgg"] },
    { name: "Nice", icao: "LFMN", keys: ["nice", "lfmn"] },
    { name: "London", icao: "EGGW", keys: ["london", "luton", "farnborough", "eggw"] },
    { name: "Palm Beach", icao: "KPBI", keys: ["palm beach", "kpbi"] },
    { name: "Miami", icao: "KOPF", keys: ["miami", "opf", "kopf"] },
    { name: "Aspen", icao: "KASE", keys: ["aspen", "kase"] },
    { name: "Van Nuys", icao: "KVNY", keys: ["van nuys", "los angeles", "kvny"] },
    { name: "Nantucket", icao: "KACK", keys: ["nantucket", "kack"] },
    { name: "Savannah", icao: "KSAV", keys: ["savannah", "ksav"] },
    { name: "Zurich", icao: "LSZH", keys: ["zurich", "lszh"] },
    { name: "Milan", icao: "LIML", keys: ["milan", "linate", "liml"] },
    { name: "Rome", icao: "LIRA", keys: ["rome", "ciampino", "lira"] },
    { name: "Washington", icao: "KIAD", keys: ["washington", "dulles", "kiad"] },
    { name: "Nassau", icao: "MYNN", keys: ["nassau", "mynn"] },
    { name: "White Plains", icao: "KHPN", keys: ["white plains", "westchester", "khpn"] },
    { name: "Boston", icao: "KBED", keys: ["boston", "bedford", "kbed"] },
    { name: "Chicago", icao: "KPWK", keys: ["chicago", "palwaukee", "kpwk"] },
    { name: "Dallas", icao: "KDAL", keys: ["dallas", "love field", "kdal"] },
    { name: "Madrid", icao: "LEMD", keys: ["madrid", "lemd"] },
    { name: "Lisbon", icao: "LPPT", keys: ["lisbon", "lppt"] },
    { name: "Dublin", icao: "EIDW", keys: ["dublin", "eidw"] },
    { name: "Ibiza", icao: "LEIB", keys: ["ibiza", "leib"] },
    { name: "St. Barts", icao: "TFFJ", keys: ["st barts", "saint barts", "st. barts", "tffj"] }
  ];
  var HOME = { name: "Teterboro", icao: "KTEB" };

  var SAMPLES = {
    dispatch: "Call my pilots to be ready for a 0730 departure to Le Bourget, 5 pax, next day to Cannes",
    maintenance: "What's the status of my plane's inspection? When is it back from the shop?",
    billing: "Summarize bills for this trip"
  };

  /* ---------- State ---------- */
  function freshState() {
    return {
      version: VERSION,
      role: "principal",
      tab: "command",
      draft: "",
      answer: null,
      seq: 100,
      tail: "N884DH",
      aircraft: {
        status: "Ready",
        type: "Gulfstream G450",
        facility: "Savannah Service Center",
        inspection: "24-Month Inspection",
        phaseIndex: 2,
        phases: ["Induction", "Teardown", "Squawk Review", "Reassembly", "RTS"],
        rts: "Jan 8",
        rtsNote: "On Track",
        approved: 42000,
        projected: 48500,
        overrunApproved: false
      },
      finance: { baseHours: 142, baseSpend: 142 * 7840, planRate: 8000 },
      trips: [
        {
          id: "T-01", title: "Palm Beach Weekend", status: "confirmed", source: "schedule",
          legs: [
            { day: "Jan 15", time: "0900", from: HOME, to: { name: "Palm Beach", icao: "KPBI" }, pax: 4 },
            { day: "Jan 18", time: "1600", from: { name: "Palm Beach", icao: "KPBI" }, to: HOME, pax: 4 }
          ],
          pax: 4, estCost: 38400, estHours: 5.2, crew: "Capt. R. Hale · F/O M. Ortiz",
          flags: [], verdict: "Crew and aircraft confirmed. Nothing needed from you.",
          manifest: [
            { name: "Principal", passport: true },
            { name: "Spouse", passport: true },
            { name: "Guest 1", passport: true },
            { name: "Guest 2", passport: false }
          ],
          handoffs: { fbo: true, catering: true, car: false },
          rampShared: false, rampSharedAt: null, use: "Personal", billApproved: false, flagNote: null
        }
      ],
      decisions: [
        {
          id: "D-01", kind: "squawk", title: "Savannah Shop · $18,400 Avionics Squawk",
          detail: "Standby attitude indicator failed bench test during the 24-month inspection. Parts are on hand.",
          verdict: "Fair labor rate and in line with the last two quotes. Recommend Approve.",
          amount: 18400, status: "pending", priority: false
        },
        {
          id: "D-02", kind: "charter", title: "Supplemental Charter · Geneva, Jan 22",
          detail: "Two vetted operators. Desk pick: Citation XLS+ at $31,200 all-in. Alternate: Hawker 900XP at $34,900.",
          verdict: "Desk pick has the cleaner crew duty window and confirmed Geneva slot. Recommend Approve.",
          amount: 31200, status: "pending", priority: false
        }
      ],
      bills: [
        {
          id: "B-01", kind: "trip", title: "Palm Beach Weekend · Trip Bills", tripId: "T-01",
          lines: [
            { label: "Fuel (2 uplifts)", amount: 14260 },
            { label: "FBO and handling", amount: 3850 },
            { label: "Crew hotels and per diem", amount: 2210 },
            { label: "Landing, customs, and ramp fees", amount: 1480 },
            { label: "Catering and ground cars", amount: 1960 }
          ],
          estimate: 20360, audit: "disputed",
          auditNote: "Flagged. A $3,400 duplicate FBO handling fee at KPBI is under review with the FBO.",
          status: "open", source: "operator"
        },
        {
          id: "B-02", kind: "repair", title: "Savannah 24-Month Inspection · Repair Bills",
          lines: [
            { label: "Scheduled inspection labor", amount: 21400 },
            { label: "Parts and consumables", amount: 12850 },
            { label: "Avionics squawk (pending decision)", amount: 18400 },
            { label: "Shop fees and test flight", amount: 2950 }
          ],
          estimate: 54000, audit: "clean",
          auditNote: "Clean. Labor hours match the work order and parts are billed at cost plus the agreed markup.",
          status: "open", source: "shop"
        }
      ],
      invoices: [
        { id: "INV-01", vendor: "Contract Fuel Card", period: "December", category: "Fuel", billed: 96400, contract: 96400, note: "All uplifts at the contracted into-plane rate. Clean.", status: "open" },
        { id: "INV-02", vendor: "Savannah Service Center", period: "December", category: "MRO", billed: 54800, contract: 48500, note: "Unapproved overtime labor of $6,300 billed on the squawk. Push back to the quoted rate.", status: "open" },
        { id: "INV-03", vendor: "Palm Beach FBO", period: "December", category: "Handling", billed: 7250, contract: 3850, note: "Duplicate handling fee of $3,400 billed twice on the same turnaround.", status: "open" },
        { id: "INV-04", vendor: "Hull and Liability Underwriter", period: "Annual", category: "Insurance", billed: 142000, contract: 142000, note: "Renewal matches the bound quote. Clean.", status: "open" }
      ],
      savingsBase: 24600,
      flyerSubmitted: false,
      history: [
        {
          id: "T-00", title: "Washington Day Trip", status: "completed", date: "Dec 12",
          legs: [{ day: "Dec 12", time: "0745", from: HOME, to: { name: "Washington", icao: "KIAD" }, pax: 3 }],
          pax: 3, estHours: 2.0, actualHours: 2.1, crew: "Capt. R. Hale · F/O M. Ortiz", use: "Business"
        }
      ],
      crewInboxCleared: [],
      activity: []
    };
  }

  var state = load();
  var ui = { menu: false, overlay: null, listening: false, flagTrip: null, flagChoice: null, toastTimer: null, voiceNote: "" };

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.version === VERSION) return s;
      }
    } catch (e) { /* storage unavailable, fall back to fresh state */ }
    return freshState();
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function nextId(prefix) { state.seq += 1; return prefix + "-" + state.seq; }
  function log(text) { state.activity.unshift({ t: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text: text }); state.activity = state.activity.slice(0, 12); }

  /* ---------- Helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function findTrip(id) { return state.trips.filter(function (t) { return t.id === id; })[0]; }
  function findDecision(id) { return state.decisions.filter(function (d) { return d.id === id; })[0]; }
  function findBill(id) { return state.bills.filter(function (b) { return b.id === id; })[0]; }
  function billTotal(b) { return b.lines.reduce(function (a, l) { return a + l.amount; }, 0); }
  function pendingDecisions() { return state.decisions.filter(function (d) { return d.status === "pending"; }); }
  function crewPending() { return state.trips.filter(function (t) { return t.status === "awaiting" || t.status === "flagged"; }); }
  function statusLabel(s) {
    return { awaiting: "Awaiting Crew", confirmed: "Crew Confirmed", flagged: "Crew Flagged", scheduled: "Scheduled", completed: "Completed" }[s] || s;
  }
  function statusClass(s) { return s === "confirmed" ? "green" : s === "flagged" ? "red" : "amber"; }

  function findInvoice(id) { return (state.invoices || []).filter(function (b) { return b.id === id; })[0]; }
  function savingsCaptured() {
    var n = state.savingsBase || 0;
    (state.invoices || []).forEach(function (inv) { if (inv.status === "pushback") n += Math.max(0, inv.billed - inv.contract); });
    return n;
  }
  function tailStatus() {
    var air = state.trips.some(function (t) { return t.flightPhase === "airborne"; });
    if (air) return "Airborne";
    var landed = state.trips.some(function (t) { return t.flightPhase === "landed"; });
    if (landed && state.aircraft.status !== "In Shop") return "Landed";
    return state.aircraft.status;
  }
  function flightLabel(t) {
    return { preflight: "Preflight", airborne: "Airborne", landed: "Landed" }[t.flightPhase] || "Preflight";
  }
  function isSchengen(t) {
    return t.legs.some(function (l) { return /^(LF|LS|LI|LE|LP|ED|EH|EB|LO|LG)/.test(l.to.icao) || /^(LF|LS|LI|LE|LP)/.test(l.from.icao); });
  }

  function financeSummary() {
    var hours = state.finance.baseHours, spend = state.finance.baseSpend;
    state.trips.forEach(function (t) { if (t.counted) { hours += t.estHours; spend += t.estCost; } });
    state.decisions.forEach(function (d) { if (d.status === "approved") { spend += d.amount; if (d.kind === "charter") hours += 3.4; } });
    state.bills.forEach(function (b) { if (b.status === "approved" && b.extra) spend += billTotal(b); });
    return { hours: hours, spend: spend, rate: spend / hours, plan: state.finance.planRate };
  }

  var ICON = {
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/><path d="M9 21h6"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    command: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
    trips: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3L3 10.5l7.5 3L13.5 21z"/><path d="M21 3l-10.5 10.5"/></svg>',
    aircraft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5c.9 0 1.5 1.2 1.5 2.8v3.2l7.5 4.3v2l-7.5-2.2v4.6l2.3 1.7v1.6L12 19.6l-3.8.9v-1.6l2.3-1.7v-4.6L3 14.8v-2l7.5-4.3V5.3c0-1.6.6-2.8 1.5-2.8z"/></svg>',
    finance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h16"/><rect x="5.5" y="11" width="3.2" height="6.5" rx=".6"/><rect x="10.4" y="7" width="3.2" height="10.5" rx=".6"/><rect x="15.3" y="4" width="3.2" height="13.5" rx=".6"/></svg>'
  };

  function verdictHtml(text, kind) {
    return '<div class="verdict ' + (kind || "") + '">' + ICON.shield + '<div><b>Desk Verdict:</b> ' + esc(text) + '</div></div>';
  }

  /* ---------- Natural language parsing ---------- */
  function findPlaces(text) {
    var lower = " " + text.toLowerCase().replace(/[’']/g, "") + " ";
    var hits = [];
    PLACES.forEach(function (p) {
      p.keys.forEach(function (k) {
        var re = new RegExp("[^a-z]" + k.replace(/[.*+?^$\{\}()|[\]\\]/g, "\\$&") + "[^a-z]", "g");
        var m;
        while ((m = re.exec(lower))) {
          hits.push({ idx: m.index, place: { name: p.name, icao: p.icao } });
          re.lastIndex = m.index + 1;
        }
      });
    });
    hits.sort(function (a, b) { return a.idx - b.idx; });
    var out = [];
    hits.forEach(function (h) {
      var last = out[out.length - 1];
      if (last && (h.idx - last.idx < 3 || (last.place.icao === h.place.icao && h.idx - last.idx < 14))) return;
      out.push(h);
    });
    return out;
  }

  function parseTime(text) {
    var m = text.match(/\b(\d{1,2})(?::([0-5]\d))?\s*(a\.?m\.?|p\.?m\.?)(?![a-z])/i);
    if (m) {
      var h = parseInt(m[1], 10) % 12;
      if (/p/i.test(m[3])) h += 12;
      return ("0" + h).slice(-2) + (m[2] || "00");
    }
    m = text.match(/\b([01]?\d|2[0-3])[:h\.]([0-5]\d)\b/);
    if (m) return ("0" + m[1]).slice(-2) + m[2];
    m = text.match(/\b([01]\d|2[0-3])([0-5]\d)\b(?!\s*(pax|passengers|people))/);
    if (m && !(m[0] >= "1900" && m[0] <= "2099" && !/departure|depart|at|ready/.test(text.toLowerCase()))) return m[0];
    if (/\bnoon\b/i.test(text)) return "1200";
    if (/\bmidnight\b/i.test(text)) return "0000";
    return null;
  }

  function parsePax(text) {
    var m = text.match(/\b(\d{1,2})\s*(pax|passengers|people|guests|souls|adults)\b/i);
    if (m) return parseInt(m[1], 10);
    var words = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
    m = text.toLowerCase().match(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\s*(pax|passengers|people|guests)\b/);
    return m ? words[m[1]] : null;
  }

  function detectIntent(text) {
    var t = text.toLowerCase();
    if (/\b(bill|bills|invoice|invoices|spend|spent|cost|costs|charges?|statement)\b/.test(t) && !/depart|flight to|ready for/.test(t)) return "billing";
    if (/\b(inspection|shop|maintenance|squawk|repair|rts|return to service|aog|back from)\b/.test(t)) return "maintenance";
    if (/\b(bill|bills|invoice)\b/.test(t)) return "billing";
    return "dispatch";
  }

  function flagsFor(place) {
    var map = {
      LFPB: { text: "Le Bourget slot and PPR", tone: "amber" },
      LFMD: { text: "Cannes wingspan and noise check", tone: "amber" },
      LSGG: { text: "Geneva slot coordination", tone: "amber" },
      LFMN: { text: "Nice slot request", tone: "amber" },
      KASE: { text: "Aspen mountain approach and weather window", tone: "amber" },
      EGGL: null
    };
    return map[place.icao] || null;
  }

  function buildDispatch(text) {
    var hits = findPlaces(text);
    var time = parseTime(text) || "0900";
    var pax = parsePax(text) || 2;
    var lower = text.toLowerCase();
    var origin = HOME, dests = [];
    if (hits.length >= 2 && /\bfrom\b/.test(lower)) {
      var fromIdx = lower.indexOf("from");
      if (hits[0].idx > fromIdx && hits[0].idx - fromIdx < 8) { origin = hits[0].place; dests = hits.slice(1).map(function (h) { return h.place; }); }
      else dests = hits.map(function (h) { return h.place; });
    } else {
      dests = hits.map(function (h) { return h.place; });
    }
    var unknown = false;
    if (!dests.length) {
      var m = text.match(/\bto\s+([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?)/);
      if (m) dests = [{ name: m[1], icao: "TBD" }];
      else { dests = [{ name: "Destination to confirm", icao: "TBD" }]; unknown = true; }
    }
    if (!parseTime(text) && /\bafternoon\b/i.test(text)) time = "1400";
    if (!parseTime(text) && /\bmorning\b/i.test(text)) time = "0900";
    var legs = [];
    var prev = origin;
    var dayWords = [];
    dests.forEach(function (d, i) {
      var day = i === 0 ? "Tomorrow" : "Next day";
      if (i === 0 && /\btoday|tonight\b/.test(lower)) day = "Today";
      var wd = lower.match(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/);
      if (i === 0 && wd) day = wd[1].charAt(0).toUpperCase() + wd[1].slice(1);
      if (i > 0 && /next day|following day|day after|next morning/.test(lower)) day = "Next day";
      legs.push({ day: day, time: i === 0 ? time : "1000", from: prev, to: d, pax: pax });
      prev = d;
    });
    if (/\b(return|back home|round trip|and back)\b/.test(lower) && dests.length === 1) {
      legs.push({ day: /next day/.test(lower) ? "Next day" : "Return", time: "1600", from: dests[0], to: origin, pax: pax });
    }
    var flags = [];
    legs.forEach(function (l) { var f = flagsFor(l.to); if (f && !flags.some(function (x) { return x.text === f.text; })) flags.push(f); });
    flags.push({ text: "Tail " + state.tail + " " + (state.aircraft.status === "In Shop" ? "in shop, check RTS" : "available"), tone: state.aircraft.status === "In Shop" ? "red" : "green" });
    flags.push({ text: "Crew duty window fits", tone: "green" });
    var hours = legs.length * 1.7 + (legs.some(function (l) { return /LF|EG|LS|LI|LE|LP|EI/.test(l.to.icao) || /LF|EG|LS|LI|LE|LP|EI/.test(l.from.icao); }) ? legs.length * 3.4 : 0);
    hours = Math.round(hours * 10) / 10;
    var est = Math.round((hours * 6900 + legs.length * 2400 + pax * 180) / 100) * 100;
    var intl = legs.some(function (l) { return l.to.icao.charAt(0) !== "K" && l.to.icao !== "TBD"; });
    var verdict = intl
      ? "Feasible. Slots and handling are routine for your crew. Recommend Approve and Send to Crew."
      : "Feasible with your aircraft and crew. Recommend Approve and Send to Crew.";
    if (state.aircraft.status === "In Shop") verdict = "Your aircraft is in the shop. The Desk can line up vetted supplemental lift if the RTS slips. Ask the Desk first.";
    if (unknown) verdict = "The Desk could not read a destination. Add the city, or ask the Desk to confirm.";
    var ans = { kind: "dispatch", text: text, legs: legs, pax: pax, flags: flags, estCost: est, estHours: hours, verdict: verdict, sent: false, asked: false, intl: intl };
    var wantsCompare = /\b(charter|compare|comparison)\b/.test(lower);
    if ((wantsCompare || state.aircraft.status === "In Shop") && !unknown) attachCompare(ans);
    return ans;
  }

  function attachCompare(ans) {
    var inShop = state.aircraft.status === "In Shop";
    var charterCost = Math.max(ans.estCost, 18600);
    var ownCost = charterCost + 14200;
    ans.compare = {
      ownCost: ownCost,
      charterCost: charterCost,
      deadhead: 3.5,
      operator: "Wyvern Wingman · ARGUS Platinum super-midsize",
      inShop: inShop,
      verdict: inShop ? "Own tail is in shop – vetted charter keeps your schedule intact" : "Charter wins by $14,200 – saves 3.5 hrs deadhead",
      choice: null
    };
  }

  function parsePrompt(text) {
    if (/\b(savings|quarterly letter)\b/i.test(text)) return { kind: "savings", text: text };
    var intent = detectIntent(text);
    if (intent === "maintenance") return { kind: "maintenance", text: text, asked: false };
    if (intent === "billing") return { kind: "billing", text: text, scope: /repair|shop|maintenance|inspection|squawk/i.test(text) ? "repair" : "trip", acted: null };
    return buildDispatch(text);
  }

  /* ---------- Trip creation ---------- */
  function manifestFor(pax) {
    var names = ["Principal", "Spouse", "CFO", "Guest 1", "Guest 2", "Guest 3", "Guest 4", "Guest 5", "Guest 6", "Guest 7"];
    var out = [];
    for (var i = 0; i < Math.min(pax, names.length); i++) out.push({ name: names[i], passport: names[i] !== "Guest 2" });
    return out;
  }
  function tripTitle(legs) {
    var names = legs.map(function (l) { return l.to.name; }).filter(function (n) { return n !== HOME.name; });
    return (names.length ? names.join(" and ") : legs[legs.length - 1].to.name) + " Trip";
  }
  function addTripFromAnswer(a, source) {
    var trip = {
      id: nextId("T"), title: tripTitle(a.legs), status: "awaiting", source: source || "principal",
      legs: a.legs, pax: a.pax, estCost: a.estCost, estHours: a.estHours,
      crew: "Capt. R. Hale · F/O M. Ortiz", flags: a.flags, verdict: a.verdict,
      manifest: manifestFor(a.pax), handoffs: { fbo: false, catering: false, car: false },
      rampShared: false, rampSharedAt: null, use: a.intl ? "Business" : "Personal", billApproved: false, flagNote: null, counted: true,
      flightPhase: null, ready: { duty: false, slots: false, weather: false, fuel: false }
    };
    state.trips.unshift(trip);
    log("Trip brief sent to crew: " + trip.title);
    return trip;
  }

  /* ---------- Rendering: chrome ---------- */
  var $ = function (id) { return document.getElementById(id); };

  var SHORT_ROLE = { principal: "Principal", ea: "EA", cfo: "CFO", crew: "Crew", dom: "DOM", security: "Security", flyer: "Flyer" };

  function renderChrome() {
    var ts = tailStatus();
    var cls = ts === "In Shop" ? " shop" : (ts === "Airborne" || ts === "Landed") ? " air" : "";
    $("tailPill").className = "topchip" + cls;
    $("chipTail").textContent = state.tail;
    var r = ROLES[state.role];
    $("roleLabel").textContent = SHORT_ROLE[state.role] || r.label;
    $("topToggle").setAttribute("aria-expanded", ui.menu ? "true" : "false");
    $("topToggle").setAttribute("aria-label", "Air Boss menu, " + state.tail + " " + ts + ", " + r.label + ". Call Desk, Tour, Demo, aircraft, and role");
    $("topbar").classList.toggle("tucked", !!tour.active);
    $("phone").classList.toggle("touring", !!tour.active);
    renderDrawer();

    var pd = pendingDecisions().length, cp = crewPending().length;
    var tabs = [["command", "Command", pd], ["trips", "Trips", cp], ["aircraft", "Aircraft", 0], ["finance", "Finance", 0]];
    $("tabbar").innerHTML = tabs.map(function (t) {
      return '<button class="navitem' + (state.tab === t[0] ? " active" : "") + '" data-action="tab" data-tab="' + t[0] + '" data-testid="tab-' + t[0] + '" aria-label="' + t[1] + '">' +
        ICON[t[0]] + "<span>" + t[1] + "</span>" + (t[2] ? '<span class="badge" data-testid="badge-' + t[0] + '">' + t[2] + "</span>" : "") + "</button>";
    }).join("");
    autosizeCmd();
  }

  function autosizeCmd() {
    var inp = $("cmdInput");
    if (!inp || inp.tagName !== "TEXTAREA") return;
    inp.style.height = "auto";
    inp.style.height = Math.max(26, inp.scrollHeight) + "px";
  }

  function renderDrawer() {
    var d = $("topdrawer");
    var scrim = $("menuscrim");
    if (!ui.menu || tour.active) {
      d.hidden = true; d.innerHTML = "";
      if (scrim) scrim.hidden = true;
      return;
    }
    var ts = tailStatus();
    var stCls = ts === "In Shop" ? " shop" : (ts === "Airborne" || ts === "Landed") ? " air" : "";
    function rp(k) {
      return '<button type="button" class="rolepill' + (state.role === k ? " on" : "") + '" data-action="set-role" data-role="' + k + '" data-testid="menu-role-' + k + '" aria-pressed="' + (state.role === k ? "true" : "false") + '">' + esc(ROLES[k].label) + "</button>";
    }
    d.innerHTML =
      '<div class="drawactions">' +
      '<button type="button" class="calldesk" data-action="open-desk" data-testid="call-desk" aria-label="Call My Desk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h3.5l1.8 4.4-2.2 1.4a11 11 0 0 0 5.1 5.1l1.4-2.2L19 14.5V18a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg><span>Call Desk</span></button>' +
      '<button type="button" class="tourbtn" data-action="tour-start-auto" data-testid="tour-btn" aria-label="Demo It For Me"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg><span>Tour</span></button>' +
      '<button type="button" class="demobtn" data-action="open-demo" data-testid="demo-btn" aria-label="Open Live Demo Controls">Demo</button>' +
      "</div>" +
      '<div class="drawlabel"><span>Aircraft</span><span class="st' + stCls + '" data-testid="tail-status">' + esc(ts) + "</span></div>" +
      '<div class="airsel" role="group" aria-label="Aircraft"><button type="button" class="airopt on" data-action="pick-aircraft" data-tail="' + esc(state.tail) + '" data-testid="aircraft-opt" aria-pressed="true"><span>' + esc(state.tail) + '</span><span class="at">' + esc(state.aircraft.type) + "</span></button></div>" +
      '<div class="drawlabel"><span>Owner Side</span></div>' +
      '<div class="rolegrid" role="group" aria-label="Owner Side roles">' + rp("principal") + rp("ea") + rp("cfo") + "</div>" +
      '<div class="rolegrid" style="margin-top:8px" role="group" aria-label="Authorized Flyer">' + rp("flyer") + "</div>" +
      '<div class="drawlabel"><span>Receiver Side</span></div>' +
      '<div class="rolegrid" role="group" aria-label="Receiver Side roles">' + rp("crew") + rp("dom") + rp("security") + "</div>";
    d.hidden = false;
    if (scrim) scrim.hidden = false;
  }

  function closeMenu() {
    if (!ui.menu) return;
    ui.menu = false;
    $("topToggle").setAttribute("aria-expanded", "false");
    renderDrawer();
  }

  /* ---------- Cards ---------- */
  function legsHtml(legs) {
    return '<div class="legs">' + legs.map(function (l, i) {
      return '<div class="leg"><div class="legno">' + (i + 1) + '</div><div><div class="legline"><b class="num">' + esc(l.time) + '</b> <span class="arr">→</span> ' + esc(l.to.name) + ' <span class="muted num">(' + esc(l.to.icao) + ')</span></div>' +
        '<div class="legsub">' + esc(l.day) + " · from " + esc(l.from.name) + " · " + esc(l.pax) + " pax</div></div></div>";
    }).join("") + "</div>";
  }

  function compareHtml(a) {
    var c = a.compare;
    var booked = c.choice === "charter";
    var dest = a.legs[0].to.name;
    var actions;
    if (booked) {
      actions = '<div class="actions"><button class="btn done grow" disabled data-testid="charter-booked">Vetted Charter Approved · Added to Trips</button></div>';
    } else {
      actions = '<div class="actions"><button class="btn primary grow" data-action="approve-charter" data-testid="approve-charter">Approve Vetted Charter</button></div>' +
        '<div class="actions" style="margin-top:8px"><button class="btn secondary grow" data-action="use-own-tail" data-testid="use-own-tail">Use Own Tail Instead</button>' +
        '<button class="btn secondary" data-action="ask-desk-answer" data-testid="ask-desk">' + (a.asked ? "Desk Asked" : "Ask Desk") + "</button></div>";
    }
    return '<section class="card hi" data-testid="card-compare"><div class="cardtop"><span class="eyebrow">Own Tail vs. Charter</span><span class="tag gold">' + esc(dest) + " · " + esc(a.legs[0].day) + " " + esc(a.legs[0].time) + '</span></div>' +
      legsHtml(a.legs) +
      '<div class="compare" data-testid="compare-grid">' +
      '<div class="cmp"><div class="k">Own Tail</div><div class="who">' + esc(state.tail) + '</div><div class="sub">' + esc(state.aircraft.type) + (c.inShop ? " · In Shop" : "") + '</div>' +
      '<div class="amt num">' + money(c.ownCost) + '</div><div class="sub">all-in, incl. ' + c.deadhead + ' hrs reposition</div></div>' +
      '<div class="cmp win"><div class="k">Vetted Charter</div><div class="who">Supplemental</div><div class="sub">' + esc(c.operator) + '</div>' +
      '<div class="amt num">' + money(c.charterCost) + '</div><div class="sub">all-in, no deadhead</div></div>' +
      '</div>' +
      '<div class="savestrip" data-testid="save-strip"><div class="saveline"><span class="sv">Saves ' + money(c.ownCost - c.charterCost) + '</span><span class="dh"><span class="fdot green"></span>' + c.deadhead + ' hrs deadhead saved</span></div>' +
      '<div class="savebar" aria-hidden="true"><span style="width:' + Math.round(100 * (c.ownCost - c.charterCost) / c.ownCost) + '%"></span></div></div>' +
      verdictHtml(c.verdict) + actions +
      (a.asked && !booked ? '<p class="note" data-testid="asked-note">Your Desk has the comparison and will call you shortly.</p>' : "") +
      '<p class="note">A charter operator holds operational control of a supplemental flight. The Desk vets the operator before you approve.</p></section>';
  }

  function answerHtml() {
    var a = state.answer;
    if (!a) return "";
    if (a.kind === "dispatch" && a.compare && a.compare.choice !== "own") {
      return compareHtml(a);
    }
    if (a.kind === "dispatch") {
      var flags = a.flags.map(function (f) { return '<span class="flag"><i class="fdot ' + f.tone + '"></i>' + esc(f.text) + "</span>"; }).join("");
      var actions;
      if (a.sent) {
        var trip = findTrip(a.tripId);
        actions = '<div class="actions"><button class="btn done grow" disabled data-testid="sent-state">' + (trip && trip.status === "confirmed" ? "Crew Confirmed" : trip && trip.status === "flagged" ? "Crew Flagged an Issue" : "Sent to Crew · Awaiting Confirmation") + "</button></div>";
      } else {
        actions = '<div class="actions"><button class="btn primary grow" data-action="approve-send" data-testid="approve-send">Approve &amp; Send to Crew</button>' +
          '<button class="btn secondary" data-action="ask-desk-answer" data-testid="ask-desk">' + (a.asked ? "Desk Asked" : "Ask Desk") + "</button></div>";
      }
      return '<section class="card hi" data-testid="card-dispatch"><div class="cardtop"><span class="eyebrow">Trip Brief &amp; Confirmation</span><span class="tag gold">' + a.legs.length + (a.legs.length > 1 ? " legs" : " leg") + " · " + a.pax + ' pax</span></div>' +
        legsHtml(a.legs) + '<div class="flags">' + flags + '<span class="flag est">Est. ' + money(a.estCost) + " all-in</span></div>" +
        verdictHtml(a.verdict) + actions +
        '<p class="note">Air Boss briefs your crew. Your chief pilot or operator accepts operational control and dispatches the flight.</p>' +
        (a.asked ? '<p class="note" data-testid="asked-note">Your Desk has the brief and will call you shortly.</p>' : "") + "</section>";
    }
    if (a.kind === "maintenance") {
      var ac = state.aircraft;
      var pct = Math.round(((ac.phaseIndex + 1) / ac.phases.length) * 100);
      var over = ac.projected - ac.approved;
      var inShop = ac.status === "In Shop";
      var v = ac.overrunApproved ? "Overrun approved by you. The shop is cleared to finish the squawk work." :
        (over > 0 ? "Projected spend is " + money(over) + " over the approved quote, mostly the avionics squawk. Review the squawk decision below before approving more." : "On budget and on schedule. Nothing needed from you.");
      return '<section class="card hi" data-testid="card-maintenance"><div class="cardtop"><span class="eyebrow">Shop Status Brief</span><span class="tag ' + (ac.rtsNote === "On Track" ? "green" : "amber") + '">' + esc(ac.rtsNote) + "</span></div>" +
        '<h2 class="title">' + esc(ac.facility) + "</h2>" +
        '<p class="small muted">' + esc(ac.inspection) + " · " + esc(state.tail) + " · " + (inShop ? "In Shop" : "Scheduled induction Jan 4") + "</p>" +
        '<div class="steps">' + ac.phases.map(function (p, i) { return '<i class="' + (i <= ac.phaseIndex ? "on" : "") + '"></i>'; }).join("") + "</div>" +
        '<p class="small" style="margin-top:6px">Phase ' + (ac.phaseIndex + 1) + " of " + ac.phases.length + " · <b>" + esc(ac.phases[ac.phaseIndex]) + "</b> · " + pct + "% complete</p>" +
        '<dl class="kv"><dt>Estimated return to service</dt><dd>' + esc(ac.rts) + "</dd><dt>Approved spend</dt><dd>" + money(ac.approved) + "</dd><dt>Projected spend</dt><dd>" + money(ac.projected) + "</dd></dl>" +
        verdictHtml(v, over > 0 && !ac.overrunApproved ? "flagged" : "") +
        '<div class="actions"><button class="btn primary grow" data-action="approve-overrun" data-testid="approve-overrun"' + (ac.overrunApproved ? " disabled" : "") + ">" + (ac.overrunApproved ? "Overrun Approved" : "Approve Overrun") + '</button><button class="btn secondary" data-action="call-dom" data-testid="call-dom">Call DOM</button></div></section>';
    }
    if (a.kind === "savings") {
      var f = financeSummary();
      var pushed = (state.invoices || []).filter(function (i) { return i.status === "pushback"; }).length;
      return '<section class="card hi" data-testid="card-savings"><div class="cardtop"><span class="eyebrow">Program Summary &amp; Savings</span><span class="tag gold">Year to Date</span></div>' +
        '<div class="pulse" style="margin-top:10px"><div class="stat"><div class="k">Desk Savings Captured YTD</div><div class="v num" data-testid="savings-card-value">' + money(savingsCaptured()) + '</div><div class="s good">' + pushed + ' pushback' + (pushed === 1 ? "" : "s") + ' authorized this cycle</div></div>' +
        '<div class="stat"><div class="k">True All-In Cost / Hr</div><div class="v num">' + money(f.rate) + '/hr</div><div class="s">Plan ' + money(f.plan) + '/hr</div></div></div>' +
        verdictHtml("Recovered on a duplicate FBO handling fee and unapproved shop overtime. Two flagged December invoices are still open for pushback.") +
        '<div class="actions"><button class="btn primary grow" data-action="open-letter" data-testid="savings-open-letter">Read the Candid Quarterly Letter</button></div></section>';
    }
    if (a.kind === "billing") {
      var bills = state.bills.filter(function (b) { return b.kind === a.scope; });
      if (!bills.length) bills = state.bills.slice(0, 1);
      var b = bills[0];
      var total = billTotal(b);
      var variance = total - b.estimate;
      var lines = b.lines.map(function (l) { return '<div class="row"><span class="l">' + esc(l.label) + '</span><span class="r">' + money(l.amount) + "</span></div>"; }).join("");
      var label = b.status === "approved" ? "Approved for CFO Payment" : b.status === "sent" ? "Sent to CFO" : null;
      return '<section class="card hi" data-testid="card-billing"><div class="cardtop"><span class="eyebrow">Cost &amp; Audit Summary</span><span class="tag ' + (b.audit === "clean" ? "green" : "red") + '">' + (b.audit === "clean" ? "Audit Clean" : "Audit Flagged") + "</span></div>" +
        '<h2 class="title">' + esc(b.title) + "</h2>" +
        '<div style="margin-top:6px">' + lines + '<div class="row"><span class="l"><b>Total billed</b></span><span class="r">' + money(total) + "</span></div>" +
        '<div class="row"><span class="l">Variance vs. estimate of ' + money(b.estimate) + '</span><span class="r" style="color:' + (variance > 0 ? "var(--amber)" : "var(--greentext)") + '">' + (variance > 0 ? "+" : "") + money(variance) + "</span></div></div>" +
        verdictHtml(b.auditNote, b.audit === "clean" ? "" : "disputed") +
        (label ? '<div class="actions"><button class="btn done grow" disabled data-testid="bill-acted">' + label + "</button></div>" :
          '<div class="actions"><button class="btn primary grow" data-action="bill-approve" data-id="' + b.id + '" data-testid="bill-approve">Approve for CFO Payment</button><button class="btn secondary" data-action="bill-send" data-id="' + b.id + '" data-testid="bill-send">Send to CFO</button></div>') +
        "</section>";
    }
    return "";
  }

  function decisionHtml(d) {
    var body = '<div class="dectitle">' + esc(d.title) + "</div>" +
      (d.detail ? '<div class="decdetail">' + esc(d.detail) + "</div>" : "") +
      '<div class="decverdict"><b>Desk:</b> ' + esc(d.verdict) + "</div>";
    if (d.status === "pending") {
      body += '<div class="decbtns"><button class="btn small primary" data-action="decide" data-id="' + d.id + '" data-choice="approved" data-testid="approve-' + d.id + '">Approve</button>' +
        (d.kind === "flyer"
          ? '<button class="btn small secondary" data-action="decide" data-id="' + d.id + '" data-choice="declined" data-testid="decline-' + d.id + '">Decline</button>'
          : '<button class="btn small secondary" data-action="decide" data-id="' + d.id + '" data-choice="held" data-testid="hold-' + d.id + '">Hold</button>') +
        '<button class="btn small secondary" data-action="call-desk-decision" style="flex:.7">Call Me</button></div>';
    } else {
      body += '<div class="decstate ' + d.status + '" data-testid="state-' + d.id + '">' + (d.status === "approved" ? "Approved by you" : d.status === "declined" ? "Declined · request closed" : "On hold · Desk following up") + "</div>";
    }
    return '<article class="card decision' + (d.priority && d.status === "pending" ? " priority" : "") + '" data-testid="decision-' + d.id + '">' +
      (d.priority && d.kind !== "flyer" ? '<div class="cardtop" style="margin-bottom:6px"><span class="eyebrow">High Priority</span><span class="tag red">Crew or Shop Flag</span></div>' : "") +
      (d.kind === "flyer" ? '<div class="cardtop" style="margin-bottom:6px"><span class="eyebrow">Authorized Flyer Request</span><span class="tag gold">Spouse</span></div>' : "") + body + "</article>";
  }

  function pulseHtml() {
    var f = financeSummary();
    var diff = f.plan - f.rate;
    return '<div class="sechead">Program Pulse</div><div class="pulse" data-testid="pulse">' +
      '<div class="stat"><div class="k">Tail Readiness</div><div class="v">' + esc(state.aircraft.status) + '</div><div class="s">' + esc(state.tail) + " · " + esc(state.aircraft.type) + "</div></div>" +
      '<div class="stat"><div class="k">YTD Hours</div><div class="v num" data-testid="pulse-hours">' + (Math.round(f.hours * 10) / 10) + ' hrs</div><div class="s">Plan 150 hrs</div></div>' +
      '<div class="stat"><div class="k">True All-In Cost / Hr</div><div class="v num" data-testid="pulse-rate">' + money(f.rate) + '/hr</div><div class="s ' + (diff >= 0 ? "good" : "warn") + '">vs. ' + money(f.plan) + " plan</div></div>" +
      '<button class="stat letter" data-action="open-letter" data-testid="open-letter"><div class="k">Quarterly Letter</div><div class="v">Candid Quarterly Letter</div><div class="s">Q4 · Read in one tap</div></button>' +
      '<div class="stat wide savings" data-testid="pulse-savings"><div class="k">Desk Savings Captured YTD</div><div class="v num" data-testid="savings-ytd">' + money(savingsCaptured()) + '</div><div class="s good">Recovered by your Desk on audited invoices</div></div>' +
      "</div>";
  }

  function commandBarHtml() {
    return '<form class="cmd' + (ui.listening ? " listening" : "") + '" id="cmdForm" autocomplete="off">' +
      '<div class="cmdtext"><span class="cmdlabel">' + (ui.listening ? "Listening..." : "Say it or type it") + '</span>' +
      '<textarea id="cmdInput" data-testid="cmd-input" rows="1" enterkeyhint="send" placeholder="“Le Bourget, 5 pax...”" aria-label="Ask Air Boss">' + esc(state.draft) + "</textarea></div>" +
      '<button type="submit" class="cmdgo' + (state.draft ? " show" : "") + '" id="cmdGo" aria-label="Send">' + ICON.send + "</button>" +
      '<button type="button" class="mic' + (ui.listening ? " listening" : "") + '" data-action="mic" data-testid="mic" aria-label="Hold to talk">' + ICON.mic + "</button></form>" +
      '<div class="chips" aria-label="Sample prompts">' +
      '<button class="chip" data-action="sample" data-sample="dispatch" data-testid="chip-dispatch"><b>Trip</b> 0730 to Le Bourget</button>' +
      '<button class="chip" data-action="sample" data-sample="maintenance" data-testid="chip-maintenance"><b>Shop</b> Inspection status</button>' +
      '<button class="chip" data-action="sample" data-sample="billing" data-testid="chip-billing"><b>Bills</b> Summarize this trip</button>' +
      '<button class="chip" data-action="sample-repair" data-testid="chip-repair"><b>Bills</b> Summarize this repair</button>' +
      '<button class="chip" data-action="sample-charter" data-testid="chip-charter"><b>Compare</b> Aspen or charter?</button>' +
      '<button class="chip" data-action="sample-savings" data-testid="chip-savings"><b>Savings</b> YTD and quarterly letter</button>' +
      "</div>" + (ui.voiceNote ? '<p class="hint" data-testid="voice-note">' + esc(ui.voiceNote) + "</p>" : "");
  }

  /* ---------- Principal views ---------- */
  function principalCommand() {
    var pend = pendingDecisions();
    var decided = state.decisions.filter(function (d) { return d.status !== "pending"; });
    var ordered = pend.filter(function (d) { return d.priority; }).concat(pend.filter(function (d) { return !d.priority; })).concat(decided);
    return '<div class="stack">' + commandBarHtml() + answerHtml() +
      '<div class="sechead">Decisions Waiting on You' + (pend.length ? '<span class="badge" data-testid="decisions-count">' + pend.length + "</span>" : "") + "</div>" +
      (ordered.length ? ordered.map(decisionHtml).join("") : '<div class="card empty">Nothing waiting on you. Your Desk is watching the rest.</div>') +
      pulseHtml() + "</div>";
  }

  function tripCardHtml(t, opts) {
    opts = opts || {};
    return '<article class="card" data-testid="trip-' + t.id + '"><div class="cardtop"><span class="eyebrow">' + esc(t.title) + '</span><span class="tag ' + statusClass(t.status) + '" data-testid="trip-status-' + t.id + '">' + statusLabel(t.status) + "</span></div>" +
      legsHtml(t.legs) +
      '<dl class="kv"><dt>Crew</dt><dd>' + esc(t.crew) + "</dd><dt>Passengers</dt><dd>" + t.pax + "</dd><dt>Estimated all-in</dt><dd>" + money(t.estCost) + "</dd></dl>" +
      (t.flagNote ? '<div class="verdict flagged">' + ICON.shield + "<div><b>Crew flag:</b> " + esc(t.flagNote) + "</div></div>" : "") +
      (opts.extra || "") + "</article>";
  }

  function historyHtml(h) {
    return '<article class="card" data-testid="history-' + h.id + '"><div class="cardtop"><span class="eyebrow">' + esc(h.title) + '</span><span class="tag green">Completed</span></div>' +
      legsHtml(h.legs) + '<dl class="kv"><dt>Block time</dt><dd data-testid="history-block">' + h.actualHours.toFixed(1) + " hrs actual vs " + h.estHours.toFixed(1) + " hrs est</dd><dt>Crew</dt><dd>" + esc(h.crew) + "</dd><dt>Use</dt><dd>" + esc(h.use) + "</dd></dl></article>";
  }

  function principalTrips() {
    return '<div class="stack"><div class="sechead">Upcoming Trips<span class="spacer"></span><span>' + state.trips.length + "</span></div>" +
      state.trips.map(function (t) { return tripCardHtml(t, { extra: t.flightPhase ? '<p class="small" style="margin-top:8px">Flight status · <b>' + flightLabel(t) + "</b></p>" : (t.source === "charter" ? '<p class="small muted" style="margin-top:8px">Supplemental charter · ' + esc(t.crew) + "</p>" : "") }); }).join("") +
      '<div class="sechead">Completed</div>' + (state.history || []).map(historyHtml).join("") +
      '<p class="note">Approved trip briefs appear here the moment you send them to crew. Status turns green when the operator confirms.</p></div>';
  }

  function aircraftCardHtml() {
    var ac = state.aircraft;
    return '<section class="card" data-testid="aircraft-card"><div class="cardtop"><span class="eyebrow">Aircraft</span><span class="tag ' + (ac.status === "Ready" ? "green" : ac.status === "In Shop" ? "amber" : "gold") + '">' + esc(ac.status) + "</span></div>" +
      '<h2 class="title">' + esc(state.tail) + " · " + esc(ac.type) + "</h2>" +
      '<dl class="kv"><dt>Facility</dt><dd>' + esc(ac.facility) + "</dd><dt>Inspection</dt><dd>" + esc(ac.inspection) + "</dd><dt>Phase</dt><dd>" + esc(ac.phases[ac.phaseIndex]) + "</dd><dt>Estimated RTS</dt><dd>" + esc(ac.rts) + " · " + esc(ac.rtsNote) + "</dd><dt>Approved vs. projected</dt><dd>" + money(ac.approved) + " vs. " + money(ac.projected) + "</dd></dl>" +
      '<div class="steps">' + ac.phases.map(function (p, i) { return '<i class="' + (i <= ac.phaseIndex ? "on" : "") + '"></i>'; }).join("") + "</div></section>";
  }

  function principalAircraft() {
    var squawks = state.decisions.filter(function (d) { return d.kind === "squawk" || d.kind === "overrun"; });
    return '<div class="stack">' + aircraftCardHtml() +
      '<div class="sechead">Open Squawks &amp; Overruns</div>' +
      (squawks.length ? squawks.map(function (d) {
        return '<div class="card"><div class="dectitle">' + esc(d.title) + '</div><div class="decverdict"><b>Desk:</b> ' + esc(d.verdict) + '</div><div class="decstate ' + (d.status === "approved" ? "approved" : d.status === "held" ? "held" : "") + '">' + (d.status === "pending" ? "Waiting on your decision in Command" : d.status === "approved" ? "Approved" : "On hold") + "</div></div>";
      }).join("") : '<div class="card empty">No open squawks.</div>') +
      '<div class="mode placeholder">Phase 2 placeholder: maintenance tracking sync, work-order line audit, and DOM inspection photos.</div></div>';
  }

  function billRowHtml(b, withActions) {
    var total = billTotal(b);
    return '<article class="card" data-testid="bill-' + b.id + '"><div class="cardtop"><span class="eyebrow">' + (b.kind === "repair" ? "Repair" : "Trip") + " Bill</span><span class=\"tag " + (b.audit === "clean" ? "green" : "red") + '">Desk Audit: ' + (b.audit === "clean" ? "Clean" : "Disputed") + "</span></div>" +
      '<h3 class="sub" style="margin-top:6px">' + esc(b.title) + "</h3>" +
      '<div style="margin-top:4px">' + b.lines.map(function (l) { return '<div class="row"><span class="l">' + esc(l.label) + '</span><span class="r">' + money(l.amount) + "</span></div>"; }).join("") +
      '<div class="row"><span class="l"><b>Total</b></span><span class="r">' + money(total) + "</span></div></div>" +
      '<p class="small muted" style="margin-top:6px">' + esc(b.auditNote) + "</p>" +
      (b.status !== "open" ? '<div class="decstate approved">' + (b.status === "approved" ? "Approved for CFO payment" : "Sent to CFO for review") + "</div>" :
        withActions ? '<div class="decbtns"><button class="btn small primary" data-action="bill-approve" data-id="' + b.id + '">Approve for CFO Payment</button><button class="btn small secondary" data-action="bill-send" data-id="' + b.id + '">Send to CFO</button></div>' : "") +
      "</article>";
  }

  function invoiceHtml(inv, canAct) {
    var diff = inv.billed - inv.contract;
    var flagged = diff > 0;
    var statusTag = inv.status === "pushback" ? '<span class="tag amber" data-testid="inv-status-' + inv.id + '">Pushback Active</span>' :
      inv.status === "released" ? '<span class="tag green" data-testid="inv-status-' + inv.id + '">Released for Payment</span>' :
      '<span class="tag ' + (flagged ? "red" : "green") + '" data-testid="inv-status-' + inv.id + '">' + (flagged ? "Desk Audit: Flagged" : "Desk Audit: Clean") + "</span>";
    var detail = "";
    if (flagged) {
      detail = '<div class="auditline"><div class="row"><span class="l">Billed</span><span class="r">' + money(inv.billed) + '</span></div>' +
        '<div class="row"><span class="l">Contract rate</span><span class="r">' + money(inv.contract) + '</span></div>' +
        '<div class="row"><span class="l">Desk audit pushback note</span><span class="r"></span></div>' +
        '<p class="small" style="margin-top:-4px">' + esc(inv.note) + "</p>" +
        '<div class="row"><span class="l"><b>Recoverable savings</b></span><span class="r" style="color:var(--goldtext)">' + money(diff) + "</span></div></div>";
    } else {
      detail = '<div class="row"><span class="l">Billed · matches contract</span><span class="r">' + money(inv.billed) + "</span></div><p class=\"small muted\" style=\"margin-top:6px\">" + esc(inv.note) + "</p>";
    }
    var btns = "";
    if (canAct && inv.status === "open") {
      btns = '<div class="decbtns">' + (flagged ? '<button class="btn small primary" data-action="invoice-pushback" data-id="' + inv.id + '" data-testid="pushback-' + inv.id + '">Authorize Pushback</button>' : "") +
        '<button class="btn small secondary" data-action="invoice-release" data-id="' + inv.id + '" data-testid="release-' + inv.id + '">Release Payment</button></div>';
    } else if (inv.status === "pushback") {
      btns = '<div class="decstate held" data-testid="pushback-note-' + inv.id + '">Pushback active · ' + money(diff) + " added to Desk Savings Captured</div>";
    } else if (inv.status === "released") {
      btns = '<div class="decstate approved">Released for payment</div>';
    }
    return '<article class="card" data-testid="invoice-' + inv.id + '"><div class="cardtop"><span class="eyebrow">' + esc(inv.category) + " · " + esc(inv.period) + "</span>" + statusTag + "</div>" +
      '<h3 class="sub" style="margin-top:6px">' + esc(inv.vendor) + "</h3>" + detail + btns + "</article>";
  }

  function savingsStatHtml() {
    return '<div class="stat wide savings" data-testid="finance-savings"><div class="k">Desk Savings Captured YTD</div><div class="v num">' + money(savingsCaptured()) + '</div><div class="s good">Baseline ' + money(state.savingsBase) + " plus authorized pushbacks</div></div>";
  }

  function principalFinance() {
    var f = financeSummary();
    return '<div class="stack"><section class="card"><div class="cardtop"><span class="eyebrow">True All-In Cost</span><span class="tag">Year to Date</span></div>' +
      '<div class="pulse" style="margin-top:10px"><div class="stat"><div class="k">Cost / Hr</div><div class="v num">' + money(f.rate) + '</div><div class="s">Plan ' + money(f.plan) + '/hr</div></div>' +
      '<div class="stat"><div class="k">YTD Spend</div><div class="v num">' + money(f.spend) + '</div><div class="s num">' + (Math.round(f.hours * 10) / 10) + " hrs flown</div></div>" + savingsStatHtml() + "</div></section>" +
      '<div class="sechead">Monthly Invoices · Desk Audit</div>' + state.invoices.map(function (inv) { return invoiceHtml(inv, true); }).join("") +
      '<div class="sechead">Trip &amp; Repair Bills</div>' + state.bills.map(function (b) { return billRowHtml(b, true); }).join("") +
      '<button class="btn secondary" data-action="open-letter">Read the Candid Quarterly Letter</button></div>';
  }

  /* ---------- Crew views ---------- */
  function readyHtml(t) {
    if (!t.ready) t.ready = { duty: false, slots: false, weather: false, fuel: false };
    var items = [["duty", "Crew Duty OK"], ["slots", "Slots / PPR"], ["weather", "Weather / Alternates"], ["fuel", "Fuel Release"]];
    var done = items.filter(function (it) { return t.ready[it[0]]; }).length;
    return '<div class="sechead" style="padding-left:0;margin-top:12px">Pre-Flight Release · ' + done + '/4</div><div class="readygrid" data-testid="ready-' + t.id + '">' +
      items.map(function (it) {
        return '<button class="ready' + (t.ready[it[0]] ? " on" : "") + '" data-action="crew-ready" data-id="' + t.id + '" data-key="' + it[0] + '" data-testid="ready-' + t.id + "-" + it[0] + '"><span class="box">' + ICON.check + "</span>" + it[1] + "</button>";
      }).join("") + "</div>";
  }
  function flightCtlHtml(t) {
    if (!t.flightPhase) t.flightPhase = "preflight";
    var steps = [["preflight", "Preflight"], ["airborne", "Airborne"], ["landed", "Landed"]];
    return '<div class="sechead" style="padding-left:0;margin-top:12px">Live Flight Status</div><div class="seg flightseg" data-testid="flight-' + t.id + '">' +
      steps.map(function (st) {
        return '<button class="' + (t.flightPhase === st[0] ? "on" : "") + '" data-action="crew-flight" data-id="' + t.id + '" data-phase="' + st[0] + '" data-testid="flight-' + t.id + "-" + st[0] + '">' + st[1] + "</button>";
      }).join("") + "</div>";
  }

  function crewBriefHtml(t) {
    var extra = "";
    if (t.status === "awaiting" || t.status === "flagged") {
      extra = readyHtml(t) + '<div class="actions"><button class="btn primary grow" data-action="crew-accept" data-id="' + t.id + '" data-testid="crew-accept-' + t.id + '">Accept Operational Control &amp; Confirm</button></div>' +
        (t.status === "awaiting" ? '<div class="actions" style="margin-top:8px"><button class="btn danger grow" data-action="crew-flag-open" data-id="' + t.id + '" data-testid="crew-flag-' + t.id + '">Flag Issue to Desk</button></div>' : "");
    } else if (t.source === "charter") {
      extra = '<div class="actions"><button class="btn done grow" disabled>Charter Operator Holds Operational Control</button></div>';
    } else {
      extra = '<div class="actions"><button class="btn done grow" disabled>Operational Control Accepted</button></div>' + (t.status === "confirmed" ? flightCtlHtml(t) : "");
    }
    if (t.status === "awaiting" || t.status === "flagged") extra += '<p class="note">By accepting, the operator or captain confirms it holds FAA Part 91/135 operational control for this flight. Air Boss and the Desk only relay the brief.</p>';
    else extra += '<p class="note">Operational control accepted by the operator or captain. Air Boss and the Desk only relayed the brief.</p>';
    return tripCardHtml(t, { extra: extra });
  }

  function receiptFormHtml() {
    var opts = state.trips.map(function (t) { return '<option value="' + t.id + '">' + esc(t.title) + "</option>"; }).join("");
    return '<form class="card formcard" id="receiptForm" data-testid="receipt-form"><div class="cardtop"><span class="eyebrow">Submit Trip / FBO Receipt</span></div>' +
      '<div class="field"><label>Trip</label><select name="trip">' + opts + "</select></div>" +
      '<div class="grid2"><div class="field"><label>Category</label><select name="cat"><option>FBO and handling</option><option>Fuel</option><option>Catering</option><option>Crew hotel</option><option>Ground transport</option></select></div>' +
      '<div class="field"><label>Amount (USD)</label><input name="amount" inputmode="decimal" placeholder="1,250" value="1,250"></div></div>' +
      '<div class="field"><label>Vendor</label><input name="vendor" value="Signature LFPB"></div>' +
      '<div class="actions"><button class="btn primary grow" type="submit" data-testid="receipt-submit">Send Receipt to Finance</button></div></form>';
  }

  function crewView() {
    if (state.tab === "command" || state.tab === "trips") {
      var inbox = state.trips.filter(function (t) { return t.source !== "schedule" || t.status !== "confirmed"; });
      var waiting = crewPending();
      var done = state.trips.filter(function (t) { return t.status === "confirmed"; });
      return '<div class="stack"><div class="sechead">Incoming Briefs' + (waiting.length ? '<span class="badge">' + waiting.length + "</span>" : "") + "</div>" +
        (waiting.length ? waiting.map(crewBriefHtml).join("") : '<div class="card empty" data-testid="crew-empty">No briefs waiting. Approved Principal briefs land here.</div>') +
        (state.tab === "trips" ? receiptFormHtml() : "") +
        '<div class="sechead">Confirmed Flights</div>' + (done.length ? done.map(crewBriefHtml).join("") : '<div class="card empty">None yet.</div>') +
        '<div class="sechead">Completed</div>' + (state.history || []).map(historyHtml).join("") + "</div>";
    }
    if (state.tab === "aircraft") return '<div class="stack">' + aircraftCardHtml() + '<div class="mode placeholder">Crew can view aircraft readiness here. Shop updates come from the DOM / Shop role.</div></div>';
    return '<div class="stack">' + receiptFormHtml() + '<div class="sechead">Bills in Finance</div>' + state.bills.map(function (b) { return billRowHtml(b, false); }).join("") + "</div>";
  }

  /* ---------- EA views ---------- */
  function checkHtml(action, id, key, label, on, meta) {
    return '<button class="check' + (on ? " on" : "") + '" data-action="' + action + '" data-id="' + id + '" data-key="' + key + '" data-testid="' + action + "-" + id + "-" + key + '"><span class="box">' + ICON.check + "</span><span>" + esc(label) + '</span><span class="meta">' + esc(meta || (on ? "Done" : "Open")) + "</span></button>";
  }
  function vendorFor(t) {
    var dest = t.legs[0].to.icao;
    var map = {
      LFPB: { fbo: "Signature Le Bourget", catering: "Lenotre Paris", car: "Blacklane Paris" },
      LFMD: { fbo: "Swissport Cannes", catering: "Lenotre Riviera", car: "Blacklane Nice" },
      KPBI: { fbo: "Atlantic Aviation KPBI", catering: "Palm Beach Flight Catering", car: "Carey Palm Beach" },
      KASE: { fbo: "Atlantic Aviation Aspen", catering: "Aspen Flight Catering", car: "Aspen Chauffeur" },
      KACK: { fbo: "Nantucket Memorial FBO", catering: "Island Flight Catering", car: "Nantucket Car Service" }
    };
    return map[dest] || { fbo: dest + " handling", catering: "Local flight catering", car: "Local chauffeur" };
  }
  function tripSheetText(t) {
    var v = vendorFor(t);
    var lines = ["Air Boss Trip Sheet · " + t.title, "Tail " + state.tail + " · " + statusLabel(t.status), ""];
    t.legs.forEach(function (l, i) {
      lines.push("Leg " + (i + 1) + ": " + l.day + " " + l.time + " · " + l.from.name + " (" + l.from.icao + ") to " + l.to.name + " (" + l.to.icao + ") · " + l.pax + " pax");
    });
    lines.push("");
    lines.push("Passengers: " + t.manifest.map(function (p) { return p.name; }).join(", "));
    lines.push("FBO: " + v.fbo);
    lines.push("Catering: " + v.catering);
    lines.push("Ground car: " + v.car);
    if (t.flightPhase) lines.push("Flight status: " + flightLabel(t));
    lines.push("");
    lines.push("Prepared by the EA for Decision Height.");
    return lines.join("\n");
  }

  function eaView() {
    var banner = '<div class="mode">Demo Mode · EA / Flight Coordinator. Trip cards fill in automatically from Principal approvals.</div>';
    if (state.tab === "finance") return '<div class="stack">' + banner + '<div class="card empty">Finance detail lives with the CFO role. The EA sees catering and ground invoices only in Phase 2.</div></div>';
    if (state.tab === "aircraft") return '<div class="stack">' + banner + aircraftCardHtml() + "</div>";
    var cards = state.trips.map(function (t) {
      var paxDone = t.manifest.filter(function (p) { return p.passport; }).length;
      var schengen = isSchengen(t);
      var vendors = vendorFor(t);
      return '<article class="card" data-testid="ea-trip-' + t.id + '"><div class="cardtop"><span class="eyebrow">' + esc(t.title) + '</span><span class="tag ' + statusClass(t.status) + '">' + statusLabel(t.status) + "</span></div>" +
        legsHtml(t.legs) +
        (t.flightPhase ? '<p class="small" style="margin-top:8px" data-testid="ea-flight-' + t.id + '">Crew flight status · <b>' + flightLabel(t) + "</b></p>" : "") +
        '<div class="sechead" style="padding-left:0;margin-top:10px">Passenger Manifest · APIS ' + paxDone + "/" + t.manifest.length + "</div>" +
        t.manifest.map(function (p, i) {
          var warn = p.name === "Guest 2" && schengen;
          return checkHtml("ea-pax", t.id, String(i), p.name, p.passport, p.passport ? "Passport verified" : "Passport needed") +
            (warn ? '<div class="warnbadge" data-testid="schengen-warn-' + t.id + '">Passport expires in 4 months – Schengen requires 3+ months beyond departure</div>' : "");
        }).join("") +
        '<div class="sechead" style="padding-left:0;margin-top:10px">Handoffs to Operator</div>' +
        checkHtml("ea-handoff", t.id, "fbo", "FBO · " + vendors.fbo, t.handoffs.fbo) +
        checkHtml("ea-handoff", t.id, "catering", "Catering · " + vendors.catering, t.handoffs.catering) +
        checkHtml("ea-handoff", t.id, "car", "Ground car · " + vendors.car, t.handoffs.car) +
        '<div class="actions"><button class="btn secondary grow" data-action="ea-copy" data-id="' + t.id + '" data-testid="ea-copy-' + t.id + '">Copy Trip Sheet</button>' +
        '<button class="btn ' + (t.rampShared ? "done" : "primary") + ' grow" data-action="ea-share" data-id="' + t.id + '" data-testid="ea-share-' + t.id + '">' + (t.rampShared ? "Ramp Brief Shared" : "Share Ramp Brief to Security") + "</button></div></article>";
    }).join("");
    return '<div class="stack">' + banner + '<div class="sechead">Trip Logistics</div>' + cards +
      '<div class="mode placeholder">Placeholder: passport vault, customs eAPIS filing, and catering menus arrive in Phase 2.</div></div>';
  }

  /* ---------- CFO views ---------- */
  function cfoView() {
    var banner = '<div class="mode">Demo Mode · CFO / Family Office Finance. Figures recalculate live as trips and bills are approved.</div>';
    if (state.tab === "aircraft") return '<div class="stack">' + banner + aircraftCardHtml() + "</div>";
    if (state.tab === "trips") {
      return '<div class="stack">' + banner + '<div class="sechead">Trips · Personal / Business (SIFL)</div>' + state.trips.map(function (t) {
        return '<article class="card" data-testid="cfo-trip-' + t.id + '"><div class="cardtop"><span class="eyebrow">' + esc(t.title) + '</span><span class="tag ' + statusClass(t.status) + '">' + statusLabel(t.status) + "</span></div>" +
          '<dl class="kv"><dt>Estimated all-in</dt><dd>' + money(t.estCost) + "</dd><dt>Passengers</dt><dd>" + t.pax + "</dd></dl>" +
          '<div class="seg" style="margin-top:10px"><button class="' + (t.use === "Business" ? "on" : "") + '" data-action="sifl" data-id="' + t.id + '" data-use="Business" data-testid="sifl-business-' + t.id + '">Business</button>' +
          '<button class="' + (t.use === "Personal" ? "on" : "") + '" data-action="sifl" data-id="' + t.id + '" data-use="Personal" data-testid="sifl-personal-' + t.id + '">Personal (SIFL)</button></div></article>';
      }).join("") + "</div>";
    }
    var f = financeSummary();
    var folders = [["Acquisition and Closing", "4 files"], ["Leases and Management Agreements", "3 files"], ["Insurance Certificates", "2 files"], ["Maintenance Records", "18 files"], ["Tax and SIFL Logs", "6 files"], ["Candid Quarterly Letters", "4 files"]];
    return '<div class="stack">' + banner +
      '<section class="card"><div class="cardtop"><span class="eyebrow">YTD True All-In Cost / Hr</span><span class="tag">vs. Budget</span></div>' +
      '<div class="pulse" style="margin-top:10px"><div class="stat"><div class="k">Actual</div><div class="v num" data-testid="cfo-rate">' + money(f.rate) + '/hr</div><div class="s ' + (f.rate <= f.plan ? "good" : "warn") + '">Plan ' + money(f.plan) + '/hr</div></div>' +
      '<div class="stat"><div class="k">YTD Spend</div><div class="v num">' + money(f.spend) + '</div><div class="s num">' + (Math.round(f.hours * 10) / 10) + " hrs</div></div></div></section>" +
      '<div class="sechead">Invoice Reconciliation</div>' + state.bills.map(function (b) { return billRowHtml(b, false); }).join("") +
      '<div class="sechead">Committed Trip Estimates</div>' + state.trips.map(function (t) {
        return '<div class="card"><div class="row"><span class="l">' + esc(t.title) + '<span class="sub">' + statusLabel(t.status) + " · " + esc(t.use) + (t.use === "Personal" ? " (SIFL)" : "") + '</span></span><span class="r">' + money(t.estCost) + "</span></div></div>";
      }).join("") +
      '<div class="sechead">Monthly Invoices · Desk Audit</div>' + state.invoices.map(function (inv) { return invoiceHtml(inv, true); }).join("") +
      savingsStatHtml() +
      '<button class="btn primary" data-action="export-csv" data-testid="export-csv">Export SIFL / Trip CSV</button>' +
      '<button class="btn secondary" data-action="open-export" data-testid="open-export">Tax / Legal / Insurance Audit Export</button>' +
      '<div class="sechead">Document Room · Client-Owned</div><div class="card placeholder" data-testid="doc-room">' + folders.map(function (x) { return '<div class="folder">' + ICON.folder + "<span>" + x[0] + '</span><span class="meta">' + x[1] + "</span></div>"; }).join("") + "</div></div>";
  }

  /* ---------- DOM and Security ---------- */
  function stageBarHtml() {
    var ac = state.aircraft;
    var conf = ["Induction logged", "Teardown underway", "Squawk review open", "Reassembly in progress", "Returned to service"];
    return '<section class="card" data-testid="stage-bar"><div class="cardtop"><span class="eyebrow">24-Month Inspection</span><span class="tag gold" data-testid="rts-confidence">' + esc(conf[ac.phaseIndex]) + '</span></div>' +
      '<div class="stagebar">' + ac.phases.map(function (ph, i) {
        return '<button class="stage' + (i <= ac.phaseIndex ? " on" : "") + (i === ac.phaseIndex ? " now" : "") + '" data-action="dom-stage" data-stage="' + i + '" data-testid="dom-stage-' + i + '"><i></i><span>' + esc(ph) + "</span></button>";
      }).join("") + "</div>" +
      '<p class="small muted" style="margin-top:8px">Phase ' + (ac.phaseIndex + 1) + " of " + ac.phases.length + " · RTS " + esc(ac.rts) + " · " + esc(ac.rtsNote) + "</p></section>";
  }
  function squawkDetailHtml() {
    return '<section class="card" data-testid="squawk-detail"><div class="cardtop"><span class="eyebrow">Squawk Detail</span><span class="tag amber">Over Threshold</span></div>' +
      '<h3 class="sub" style="margin-top:6px">Standby attitude indicator</h3>' +
      '<dl class="kv"><dt>Found</dt><dd>Bench test during teardown</dd><dt>Quote</dt><dd>$18,400</dd><dt>Parts</dt><dd>On hand</dd><dt>Labor</dt><dd>14 hrs quoted</dd><dt>Desk</dt><dd>Fair rate · recommend Approve</dd></dl></section>';
  }

  function domView() {
    var ac = state.aircraft;
    var banner = '<div class="mode">Demo Mode · DOM / MRO Shop. Tap a stage to update inspection phase and RTS confidence across the app.</div>';
    if (state.tab === "finance") return '<div class="stack">' + banner + state.bills.filter(function (b) { return b.kind === "repair"; }).map(function (b) { return billRowHtml(b, false); }).join("") + "</div>";
    return '<div class="stack">' + banner + aircraftCardHtml() + stageBarHtml() + squawkDetailHtml() +
      '<section class="card formcard"><div class="cardtop"><span class="eyebrow">Update Inspection</span></div>' +
      '<div class="field"><label>Phase</label><select id="domPhase" data-testid="dom-phase">' + ac.phases.map(function (p, i) { return '<option value="' + i + '"' + (i === ac.phaseIndex ? " selected" : "") + ">" + (i + 1) + " · " + esc(p) + "</option>"; }).join("") + "</select></div>" +
      '<div class="grid2"><div class="field"><label>RTS date</label><input id="domRts" data-testid="dom-rts" value="' + esc(ac.rts) + '"></div>' +
      '<div class="field"><label>Schedule</label><select id="domNote"><option' + (ac.rtsNote === "On Track" ? " selected" : "") + '>On Track</option><option' + (ac.rtsNote !== "On Track" ? " selected" : "") + ">Slipping 2 Days</option></select></div></div>" +
      '<div class="actions"><button class="btn primary grow" data-action="dom-update" data-testid="dom-update">Push Shop Update</button></div></section>' +
      '<section class="card formcard"><div class="cardtop"><span class="eyebrow">Push Over-Threshold Squawk</span></div>' +
      '<div class="field"><label>Squawk</label><input id="domSquawk" value="Nose wheel steering actuator leak"></div>' +
      '<div class="field"><label>Quote (USD)</label><input id="domAmount" inputmode="decimal" value="12,750"></div>' +
      '<div class="actions"><button class="btn secondary grow" data-action="dom-squawk" data-testid="dom-squawk">Send to Principal Decisions</button></div></section></div>';
  }

  function securityView() {
    var shared = state.trips.filter(function (t) { return t.rampShared; });
    var banner = '<div class="mode">Demo Mode · Security / Close Protection. Read-only brief shared from the EA, synced to crew flight status.</div>';
    if (!shared.length) return '<div class="stack">' + banner + '<div class="card empty" data-testid="security-empty">No ramp brief shared yet. When the EA taps Share Ramp Brief to Security, it appears here.</div></div>';
    return '<div class="stack">' + banner + shared.map(function (t) {
      var first = t.legs[0], last = t.legs[t.legs.length - 1];
      var phase = t.flightPhase ? flightLabel(t) : "Preflight";
      return '<article class="card" data-testid="security-brief-' + t.id + '"><div class="cardtop"><span class="eyebrow">Ramp &amp; Tail-Privacy Brief</span><span class="tag green">PIA / LADD Active</span></div>' +
        '<h2 class="title">' + esc(t.title) + "</h2>" + legsHtml(t.legs) +
        '<dl class="kv"><dt>Departure FBO</dt><dd>' + esc(first.from.name) + ' · report 30 min prior</dd><dt>Arrival</dt><dd>' + esc(last.to.name) + ' · ' + esc(last.day) + '</dd><dt>Passengers</dt><dd>' + t.pax + '</dd><dt>Tail display</dt><dd>PIA / LADD Active · blocked on public trackers</dd><dt>Ramp-to-car clearance</dt><dd>' + (t.handoffs.car ? 'Tail-to-car clearance confirmed' : 'Tail-to-car clearance pending') + '</dd><dt>Local EP contact</dt><dd>EP lead · +1 202 555 0148</dd><dt>Flight status</dt><dd data-testid="security-flight-' + t.id + '">' + esc(phase) + '</dd><dt>Shared by EA</dt><dd>' + esc(t.rampSharedAt || '') + '</dd></dl></article>';
    }).join("") + "</div>";
  }

  function flyerView() {
    var banner = '<div class="mode">Authorized Flyer · Spouse. You can request a trip. Finance stays with the Principal and CFO.</div>';
    if (state.tab === "finance") return '<div class="stack">' + banner + '<div class="card empty" data-testid="flyer-no-finance">Finance is not available to authorized flyers.</div></div>';
    var pending = state.decisions.filter(function (d) { return d.kind === "flyer"; });
    return '<div class="stack">' + banner +
      '<section class="card hi" data-testid="flyer-card"><div class="cardtop"><span class="eyebrow">Request a Trip</span><span class="tag gold">Needs Principal Approval</span></div>' +
      '<h2 class="title">Nantucket Friday 1600, 4 pax</h2>' +
      '<p class="body" style="margin-top:6px">Sends a request to the Principal with an estimated cost and a schedule conflict check. Nothing is booked until the Principal approves.</p>' +
      '<div class="actions"><button class="btn primary grow" data-action="flyer-request" data-testid="flyer-request"' + (state.flyerSubmitted ? " disabled" : "") + ">" + (state.flyerSubmitted ? "Request Sent to Principal" : "Submit Nantucket Request") + "</button></div></section>" +
      (pending.length ? '<div class="sechead">Your Requests</div>' + pending.map(function (d) {
        return '<div class="card"><div class="dectitle">' + esc(d.title) + '</div><div class="decstate ' + d.status + '">' + (d.status === "pending" ? "Waiting on the Principal" : d.status === "approved" ? "Approved" : d.status === "declined" ? "Declined" : "On hold") + "</div></div>";
      }).join("") : "") + "</div>";
  }

  /* ---------- Main render ---------- */
  function renderView() {
    var html;
    var r = state.role;
    if (r === "principal") html = { command: principalCommand, trips: principalTrips, aircraft: principalAircraft, finance: principalFinance }[state.tab]();
    else if (r === "crew") html = crewView();
    else if (r === "ea") html = eaView();
    else if (r === "cfo") html = cfoView();
    else if (r === "dom") html = domView();
    else if (r === "flyer") html = flyerView();
    else html = securityView();
    $("view").innerHTML = html;
  }

  function render(keepScroll) {
    var y = $("view").scrollTop;
    renderChrome();
    renderView();
    $("view").scrollTop = keepScroll ? y : 0;
    renderOverlay();
    renderNarrator();
    save();
  }

  /* ---------- Overlays ---------- */
  function sheet(title, body, testid) {
    return '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '" data-testid="' + testid + '"><div class="grab"></div>' +
      '<div class="sheethead"><h2>' + esc(title) + '</h2><button class="iconbtn" data-action="close-overlay" data-testid="close-overlay" aria-label="Close">×</button></div>' +
      '<div class="sheetbody">' + body + "</div></div>";
  }

  function rolesSheet() {
    function opt(k) {
      var r = ROLES[k];
      var cls = r.tag === "Full v1" || r.tag === "Full Receiver v1" ? "green" : "gold";
      return '<button class="roleopt' + (state.role === k ? " on" : "") + '" data-action="set-role" data-role="' + k + '" data-testid="role-' + k + '"><span><span class="rn">' + esc(r.label) + '</span><span class="rd" style="display:block">' + esc(r.desc) + '</span></span><span class="rt tag ' + cls + '">' + esc(r.tag) + "</span></button>";
    }
    return sheet("Switch Role", '<div class="rolesec">Owner Side</div>' + opt("principal") + opt("ea") + opt("cfo") + opt("flyer") +
      '<div class="rolesec">Receiver Side</div>' + opt("crew") + opt("dom") + opt("security") +
      '<p class="note">Same live data for every role. Switch roles during a demo to watch one approval re-render every view.</p>', "roles-sheet");
  }

  function deskSheet() {
    return sheet("Call My Desk", '<section class="card"><div class="cardtop"><span class="eyebrow">Decision Height Aviation Desk</span><span class="tag green">Principal on call</span></div>' +
      '<h3 class="sub" style="margin-top:8px">A real person, never a chatbot.</h3>' +
      '<p class="body" style="margin-top:6px">Your Desk principal answers directly for decisions, trip changes, shop questions, and anything that needs judgment.</p>' +
      '<dl class="kv"><dt>Desk line</dt><dd>Shared in your Mandate Letter</dd><dt>Hours</dt><dd>24/7 for AOG and trip changes</dd><dt>Response</dt><dd>Under 15 minutes</dd></dl></section>' +
      '<form class="card formcard" id="callbackForm" style="margin-top:12px"><div class="cardtop"><span class="eyebrow">Quick Callback Request</span></div>' +
      '<div class="field"><label>What is it about?</label><input name="topic" placeholder="Trip, shop, billing, or other"></div>' +
      '<div class="field"><label>Best time</label><select name="when"><option>As soon as possible</option><option>Within the hour</option><option>Later today</option></select></div>' +
      '<div class="actions"><button class="btn primary grow" type="submit" data-testid="callback-submit">Request Callback</button></div><div id="callbackDone"></div></form>', "desk-sheet");
  }

  function letterSheet() {
    return sheet("Candid Quarterly Letter", '<div class="letter"><p class="muted small">Q4 · Prepared by your Decision Height Aviation Desk · ' + esc(state.tail) + "</p>" +
      "<h3>Where the program stands</h3><p>You flew 142 hours this year at a true all-in cost of " + money(financeSummary().rate) + " per hour, against a plan of $8,000. The number includes crew, hangar, insurance, management, and maintenance reserves, not just fuel.</p>" +
      '<div class="letterbreak" data-testid="letter-breakdown"><div class="row"><span class="l">Fixed · crew, hangar, insurance, management</span><span class="r">$3,120 / hr</span></div>' +
      '<div class="row"><span class="l">Variable · fuel, handling, fees</span><span class="r">$2,860 / hr</span></div>' +
      '<div class="row"><span class="l">Reserves · maintenance and engine programs</span><span class="r">$1,860 / hr</span></div>' +
      '<div class="row"><span class="l"><b>True all-in</b></span><span class="r"><b>$7,840 / hr</b></span></div></div>' +
      "<h3>What we pushed back on</h3><p>Desk Savings Captured YTD is " + money(savingsCaptured()) + ". A duplicate FBO handling fee and unapproved shop overtime are the open items, and neither will be paid until it is clean.</p>" +
      "<h3>What is coming</h3><p>The 24-month inspection, the hull insurance renewal in March, and a crew training cycle in April. We will bring each decision to you with a recommendation, one card at a time.</p>" +
      '<p class="muted small">Illustrative demo content.</p></div>', "letter-sheet");
  }

  function exportSheet() {
    var rows = state.trips.map(function (t) { return '<div class="row"><span class="l">' + esc(t.title) + '<span class="sub">' + t.legs.map(function (l) { return l.from.icao + " to " + l.to.icao; }).join(", ") + '</span></span><span class="r">' + esc(t.use) + (t.use === "Personal" ? " · SIFL" : "") + "</span></div>"; }).join("");
    return sheet("Audit Export Preview", '<section class="card"><div class="cardtop"><span class="eyebrow">Tax / Legal / Insurance</span><span class="tag gold">Scoped Export</span></div>' + rows +
      '<div class="row"><span class="l">Insurance certificate of insurance</span><span class="r">Included</span></div><div class="row"><span class="l">Dry-lease and management logs</span><span class="r">Included</span></div></section>' +
      '<p class="note">Preview only in v1. The export is scoped to what counsel, the tax advisor, or the insurance broker needs, and nothing else.</p>' +
      '<div class="actions"><button class="btn primary grow" data-action="close-overlay">Done</button></div>', "export-sheet");
  }

  function flagSheet() {
    var t = findTrip(ui.flagTrip);
    var opts = ["Slot Conflict", "Crew Duty Limit", "Fuel Stop Required", "Weather Alternate"];
    return sheet("Flag Issue to Desk", '<p class="body">' + esc(t ? t.title : "") + '. Pick the issue or describe it. The Desk turns it into a decision card for the Principal.</p>' +
      '<div class="optlist">' + opts.map(function (o) { return '<button data-action="flag-choice" data-choice="' + esc(o) + '" class="' + (ui.flagChoice === o ? "on" : "") + '" data-testid="flag-opt">' + esc(o) + "</button>"; }).join("") + "</div>" +
      '<div class="field"><label>Or describe the issue</label><input id="flagText" data-testid="flag-text" placeholder="Type the operational issue"></div>' +
      '<div class="actions"><button class="btn primary grow" data-action="crew-flag-submit" data-testid="crew-flag-submit">Send Flag to Desk</button></div>', "flag-sheet");
  }

  function demoSheet() {
    var tripOpts = state.trips.map(function (t) { return '<option value="' + t.id + '">' + esc(t.title) + "</option>"; }).join("");
    var body = '<p class="small muted">Fill in a scenario or tap a preset. Every role re-renders live from the same shared state.</p>' +
      '<div class="demo-presets">' +
      '<button class="btn primary" data-action="preset-trip" data-testid="preset-trip">Le Bourget / Cannes Trip</button>' +
      '<button class="btn secondary" data-action="preset-crew-flag" data-testid="preset-crew-flag">Simulate Crew Flag</button>' +
      '<button class="btn secondary" data-action="preset-overrun" data-testid="preset-overrun">Simulate Shop Overrun</button>' +
      '<button class="btn primary" data-action="tour-start-auto" data-testid="tour-auto">Demo It For Me · Auto-Play</button>' +
      '<button class="btn secondary" data-action="tour-start-step" data-testid="tour-step">Demo It For Me · Click-to-Advance</button>' +
      '<button class="btn secondary" data-action="flyer-request-demo" data-testid="flyer-request-demo">Spouse · Authorized Flyer</button>' +
      '<button class="btn danger" data-action="reset-demo" data-testid="reset-demo">Reset Demo</button></div>' +
      '<details class="demoform" open><summary>Custom Trip</summary><form id="demoTrip">' +
      '<div class="grid2"><div class="field"><label>From</label><input name="from" value="Teterboro"></div><div class="field"><label>To</label><input name="to" value="Geneva"></div></div>' +
      '<div class="grid2"><div class="field"><label>Time</label><input name="time" value="0815"></div><div class="field"><label>Passengers</label><input name="pax" inputmode="numeric" value="3"></div></div>' +
      '<div class="field"><label>Then on to (optional)</label><input name="next" placeholder="e.g. Milan"></div>' +
      '<button class="btn primary" type="submit" data-testid="demo-trip-submit">Inject Trip &amp; Send to Crew</button></form></details>' +
      '<details class="demoform"><summary>Shop Visit / Overrun</summary><form id="demoShop">' +
      '<div class="field"><label>Facility</label><input name="facility" value="Savannah Service Center"></div>' +
      '<div class="grid2"><div class="field"><label>Inspection</label><input name="inspection" value="96-Month Inspection"></div><div class="field"><label>RTS</label><input name="rts" value="Jan 12"></div></div>' +
      '<div class="field"><label>Overrun amount (USD)</label><input name="amount" inputmode="decimal" value="9,600"></div>' +
      '<button class="btn primary" type="submit" data-testid="demo-shop-submit">Inject Shop Visit</button></form></details>' +
      '<details class="demoform"><summary>Repair / Trip Bill</summary><form id="demoBill">' +
      '<div class="grid2"><div class="field"><label>Type</label><select name="kind"><option value="trip">Trip Bill</option><option value="repair">Repair Bill</option></select></div>' +
      '<div class="field"><label>Amount (USD)</label><input name="amount" inputmode="decimal" value="4,800"></div></div>' +
      '<div class="field"><label>Description</label><input name="desc" value="De-icing and overnight hangar"></div>' +
      '<button class="btn primary" type="submit" data-testid="demo-bill-submit">Inject Bill</button></form></details>' +
      '<div class="sechead" style="margin-top:14px">Recent Demo Activity</div>' +
      (state.activity.length ? '<div class="card" style="margin-top:8px">' + state.activity.map(function (a) { return '<div class="row"><span class="l">' + esc(a.text) + '</span><span class="r muted">' + esc(a.t) + "</span></div>"; }).join("") + "</div>" : '<p class="note">No activity yet.</p>') +
      '<p class="note">Air Boss v' + VERSION + " · Demo data stays on this device.</p>";
    return sheet("Live Demo Controls", body, "demo-sheet");
  }

  function tripSheetOverlay() {
    return sheet("Trip Sheet", '<pre class="sheetpre" data-testid="trip-sheet-preview">' + esc(ui.sheetText || "") + '</pre>' +
      '<p class="note">Copied. Paste it into iMessage or WhatsApp for passengers and car service.</p>' +
      '<div class="actions"><button class="btn primary grow" data-action="close-overlay">Done</button></div>', "tripsheet-sheet");
  }

  function renderOverlay() {
    var o = $("overlay");
    if (!ui.overlay) { o.hidden = true; o.innerHTML = ""; return; }
    var html = { roles: rolesSheet, desk: deskSheet, letter: letterSheet, export: exportSheet, flag: flagSheet, demo: demoSheet, tripsheet: tripSheetOverlay }[ui.overlay];
    o.innerHTML = html ? html() : "";
    o.hidden = false;
  }

  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  /* ---------- Actions ---------- */
  function runPrompt(text) {
    text = (text || "").trim();
    if (!text) return;
    state.draft = text;
    state.answer = parsePrompt(text);
    ui.voiceNote = "";
    render();
    var card = document.querySelector('[data-testid^="card-"]');
    if (card) card.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function parseAmount(s) {
    var n = parseFloat(String(s || "").replace(/[^0-9.]/g, ""));
    return isNaN(n) ? 0 : n;
  }

  function placeByName(name) {
    var n = String(name || "").trim();
    var lower = n.toLowerCase();
    for (var i = 0; i < PLACES.length; i++) if (PLACES[i].keys.indexOf(lower) >= 0 || PLACES[i].name.toLowerCase() === lower) return { name: PLACES[i].name, icao: PLACES[i].icao };
    return { name: n || "TBD", icao: "TBD" };
  }

  function ensureTripForFlag() {
    var t = state.trips.filter(function (x) { return x.status === "awaiting"; })[0];
    if (t) return t;
    var a = buildDispatch(SAMPLES.dispatch);
    return addTripFromAnswer(a, "demo");
  }

  function flagTrip(t, issue) {
    t.status = "flagged";
    t.flagNote = issue;
    var d = {
      id: nextId("D"), kind: "crewflag", tripId: t.id, priority: true,
      title: "Crew Flag · " + issue + " · " + t.title,
      detail: "Your crew flagged this on " + t.title + ". The operator has not accepted the brief yet.",
      verdict: issue.indexOf("slot") >= 0 ? "Hold. The Desk is securing an alternate slot and will confirm a revised time." :
        issue.indexOf("duty") >= 0 ? "Hold. The Desk is checking a relief crew option before you decide." :
        "Hold. The Desk is reviewing the operational issue with your crew.",
      amount: 0, status: "pending"
    };
    state.decisions.unshift(d);
    log("Crew flagged " + t.title + ": " + issue);
  }

  function pushOverrun(amount, label, facility) {
    var ac = state.aircraft;
    ac.status = "In Shop";
    if (facility) ac.facility = facility;
    ac.projected = ac.approved + amount;
    ac.overrunApproved = false;
    var d = {
      id: nextId("D"), kind: "overrun", priority: true,
      title: (facility || ac.facility).split(" ")[0] + " Shop · " + money(amount) + " Overrun" + (label ? " · " + label : ""),
      detail: "Projected spend is now " + money(ac.projected) + " against " + money(ac.approved) + " approved. Estimated RTS " + ac.rts + ".",
      verdict: "Ask the shop for the parts breakdown before approving. Recommend Hold until the Desk reviews it.",
      amount: amount, status: "pending"
    };
    state.decisions.unshift(d);
    log("Shop overrun pushed: " + money(amount));
  }

  function addBill(kind, desc, amount, tripId, source) {
    var trip = tripId ? findTrip(tripId) : null;
    var b = {
      id: nextId("B"), kind: kind, tripId: tripId || null, extra: true,
      title: (trip ? trip.title + " · " : "") + desc,
      lines: [{ label: desc, amount: amount }],
      estimate: Math.round(amount * 0.95), audit: "clean",
      auditNote: "Clean. Receipt matches the trip sheet and the quoted handling rate.",
      status: "open", source: source || "demo"
    };
    state.bills.unshift(b);
    return b;
  }

  var actions = {
    "tour-start-auto": function () { startTour("auto"); },
    "tour-start-step": function () { startTour("step"); },
    "tour-replay": function () { startTour(tour.mode); },
    "tour-close": function () { closeTour(); },
    "tour-mode-auto": function () {
      tour.mode = "auto"; tour.playing = true; renderNarrator();
      if (!tour.done) {
        var gen = tour.gen;
        tourDelay(900).then(function () {
          if (!tour.active || gen !== tour.gen || !tour.playing || tour.mode !== "auto") return;
          if (tour.beat + 1 >= BEATS.length) finishTour(); else playBeat(tour.beat + 1);
        });
      }
    },
    "tour-mode-step": function () { tour.mode = "step"; tour.playing = false; stopTourTimers(); renderNarrator(); },
    "tour-pause": function () {
      if (tour.playing) { tour.playing = false; stopTourTimers(); cancelSpeech(); }
      else {
        tour.playing = true;
        var gen = tour.gen;
        tourDelay(500).then(function () {
          if (!tour.active || gen !== tour.gen || !tour.playing) return;
          if (tour.beat + 1 >= BEATS.length) finishTour(); else playBeat(tour.beat + 1);
        });
      }
      renderNarrator();
    },
    "tour-speed": function (el) {
      var v = parseFloat(el.dataset.speed);
      if (TOUR_SPEEDS.indexOf(v) >= 0) tour.speed = v;
      renderNarrator();
    },
    "tour-voice": function () {
      tour.voice = !tour.voice;
      if (tour.voice) unlockSpeech(); else cancelSpeech();
      renderNarrator();
    },
    "tour-next": function () {
      if (tour.done) return;
      stopTourTimers();
      stopTourTyping();
      cancelSpeech();
      tour.gen += 1;
      if (tour.beat + 1 >= BEATS.length) finishTour();
      else { tour.playing = tour.mode === "auto"; playBeat(tour.beat + 1); }
    },
    "tab": function (el) { state.tab = el.dataset.tab; render(); },
    "toggle-menu": function () { ui.menu = !ui.menu; renderChrome(); },
    "close-menu": function () { closeMenu(); },
    "pick-aircraft": function (el) { if (el.dataset.tail) state.tail = el.dataset.tail; closeMenu(); render(true); },
    "open-roles": function () { ui.menu = false; ui.overlay = "roles"; renderChrome(); renderOverlay(); },
    "open-desk": function () { ui.menu = false; ui.overlay = "desk"; renderChrome(); renderOverlay(); },
    "open-demo": function () { ui.menu = false; ui.overlay = "demo"; renderChrome(); renderOverlay(); },
    "open-letter": function () { ui.overlay = "letter"; renderOverlay(); },
    "open-export": function () { ui.overlay = "export"; renderOverlay(); },
    "close-overlay": function () { ui.overlay = null; renderOverlay(); },
    "set-role": function (el) { state.role = el.dataset.role; state.tab = "command"; ui.overlay = null; ui.menu = false; if (tour.active) cancelSpeech(); render(); },
    "sample": function (el) { runPrompt(SAMPLES[el.dataset.sample]); },
    "sample-repair": function () { runPrompt("Summarize bills for this repair"); },
    "sample-charter": function () { runPrompt("Fly to Aspen Friday afternoon or should we charter?"); },
    "sample-savings": function () { runPrompt("Show YTD savings and quarterly letter"); },
    "approve-charter": function () {
      var a = state.answer;
      if (!a || !a.compare || a.compare.choice === "charter") return;
      var dest = a.legs[0].to;
      var trip = {
        id: nextId("T"), title: dest.name + " Vetted Charter", status: "confirmed", source: "charter",
        legs: a.legs, pax: a.pax, estCost: a.compare.charterCost, estHours: a.estHours,
        crew: "Charter operator · Wyvern Wingman", flags: [], verdict: a.compare.verdict,
        manifest: manifestFor(a.pax), handoffs: { fbo: false, catering: false, car: false },
        rampShared: false, rampSharedAt: null, use: a.intl ? "Business" : "Personal", billApproved: false, flagNote: null,
        counted: true, flightPhase: null, ready: { duty: false, slots: false, weather: false, fuel: false }
      };
      state.trips.unshift(trip);
      a.compare.choice = "charter";
      a.tripId = trip.id;
      log("Vetted charter approved: " + trip.title);
      render(true); toast("Vetted charter approved. Trips, EA, and CFO updated.");
    },
    "use-own-tail": function () {
      var a = state.answer;
      if (!a || !a.compare) return;
      a.compare.choice = "own";
      render(true); toast("Own tail selected. Approve and send to crew when ready.");
    },
    "invoice-pushback": function (el) {
      var inv = findInvoice(el.dataset.id);
      if (!inv || inv.status !== "open") return;
      inv.status = "pushback";
      log("Pushback authorized: " + inv.vendor + " · " + money(inv.billed - inv.contract));
      render(true); toast("Pushback active. " + money(inv.billed - inv.contract) + " added to Desk Savings Captured.");
    },
    "invoice-release": function (el) {
      var inv = findInvoice(el.dataset.id);
      if (!inv || inv.status !== "open") return;
      inv.status = "released";
      log("Payment released: " + inv.vendor);
      render(true); toast("Payment released to the vendor.");
    },
    "crew-ready": function (el) {
      var t = findTrip(el.dataset.id);
      if (!t) return;
      if (!t.ready) t.ready = { duty: false, slots: false, weather: false, fuel: false };
      t.ready[el.dataset.key] = !t.ready[el.dataset.key];
      render(true);
    },
    "crew-flight": function (el) {
      var t = findTrip(el.dataset.id);
      if (!t) return;
      t.flightPhase = el.dataset.phase;
      log("Crew flight status " + flightLabel(t) + ": " + t.title);
      render(true); toast("Flight status " + flightLabel(t) + ". Tail pill, EA, and Security updated.");
    },
    "flyer-request": function () {
      if (state.flyerSubmitted) return;
      state.flyerSubmitted = true;
      state.decisions.unshift({
        id: nextId("D"), kind: "flyer", priority: true,
        title: "Spouse · Nantucket Friday 1600, 4 pax",
        detail: "Authorized flyer request. Estimated $18,600 all-in. Schedule check: no conflict with Palm Beach Weekend on Jan 15.",
        verdict: "Clear schedule and a fair estimate. Recommend Approve.",
        amount: 18600, status: "pending",
        legs: [{ day: "Friday", time: "1600", from: HOME, to: { name: "Nantucket", icao: "KACK" }, pax: 4 }]
      });
      log("Authorized flyer request: Nantucket Friday 1600");
      render(true); toast("Request sent to the Principal's Decisions.");
    },
    "ea-copy": function (el) {
      var t = findTrip(el.dataset.id);
      if (!t) return;
      ui.sheetText = tripSheetText(t);
      ui.overlay = "tripsheet";
      var done = function () { renderOverlay(); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ui.sheetText).then(done, done);
      } else {
        done();
      }
      toast("Trip sheet copied.");
    },
    "export-csv": function () {
      var rows = [["Trip ID", "Route", "Date", "Hours", "Est Cost", "Use", "Status"]];
      state.trips.forEach(function (t) {
        var route = t.legs.map(function (l) { return l.from.icao + "-" + l.to.icao; }).join(" / ");
        rows.push([t.id, route, t.legs[0].day, String(t.estHours || 0), String(t.estCost), t.use === "Personal" ? "Personal" : "Business", statusLabel(t.status)]);
      });
      (state.history || []).forEach(function (h) {
        var route = h.legs.map(function (l) { return l.from.icao + "-" + l.to.icao; }).join(" / ");
        rows.push([h.id, route, h.date, String(h.actualHours), "", h.use, "Completed"]);
      });
      var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
      var blob = new Blob([csv], { type: "text/csv" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = "air-boss-sifl-trips.csv";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      log("CFO exported SIFL / trip CSV");
      save();
      toast("Downloaded air-boss-sifl-trips.csv");
    },
    "dom-stage": function (el) {
      var ac = state.aircraft;
      ac.phaseIndex = +el.dataset.stage;
      if (ac.phaseIndex === ac.phases.length - 1) ac.status = "Ready";
      log("DOM set inspection stage: " + ac.phases[ac.phaseIndex]);
      render(true); toast("Inspection stage updated across Aircraft and Principal.");
    },
    "mic": function () { startVoice(); },
    "approve-send": function () {
      var a = state.answer;
      if (!a || a.kind !== "dispatch" || a.sent) return;
      var t = addTripFromAnswer(a, "principal");
      a.sent = true; a.tripId = t.id;
      render(true);
      toast("Brief sent to crew. EA, CFO, and Crew views updated.");
    },
    "ask-desk-answer": function () { if (state.answer) state.answer.asked = true; render(true); toast("Your Desk has the brief."); },
    "approve-overrun": function () {
      state.aircraft.overrunApproved = true;
      state.aircraft.approved = state.aircraft.projected;
      state.decisions.forEach(function (d) { if ((d.kind === "overrun" || d.kind === "squawk") && d.status === "pending") d.status = "approved"; });
      log("Principal approved shop overrun");
      render(true); toast("Overrun approved. Aircraft and Finance updated.");
    },
    "call-dom": function () { ui.overlay = "desk"; renderOverlay(); toast("Your Desk will connect you with the DOM."); },
    "call-desk-decision": function () { ui.overlay = "desk"; renderOverlay(); },
    "decide": function (el) {
      var d = findDecision(el.dataset.id);
      if (!d || d.status !== "pending") return;
      d.status = el.dataset.choice;
      if (d.kind === "flyer" && d.status === "approved") {
        var legs = d.legs || [{ day: "Friday", time: "1600", from: HOME, to: { name: "Nantucket", icao: "KACK" }, pax: 4 }];
        state.trips.unshift({
          id: nextId("T"), title: "Nantucket Trip", status: "awaiting", source: "flyer",
          legs: legs, pax: 4, estCost: d.amount, estHours: 2.4, crew: "Capt. R. Hale · F/O M. Ortiz",
          flags: [], verdict: d.verdict, manifest: manifestFor(4), handoffs: { fbo: false, catering: false, car: false },
          rampShared: false, rampSharedAt: null, use: "Personal", billApproved: false, flagNote: null, counted: true,
          flightPhase: null, ready: { duty: false, slots: false, weather: false, fuel: false }
        });
      }
      if (d.kind === "charter" && d.status === "approved") {
        state.trips.push({
          id: nextId("T"), title: "Geneva Supplemental Charter", status: "confirmed", source: "charter",
          legs: [{ day: "Jan 22", time: "0830", from: HOME, to: { name: "Geneva", icao: "LSGG" }, pax: 3 }],
          pax: 3, estCost: d.amount, estHours: 0, crew: "Charter operator · Citation XLS+", flags: [], verdict: d.verdict,
          manifest: manifestFor(3), handoffs: { fbo: false, catering: false, car: false }, rampShared: false, use: "Business", billApproved: false, flagNote: null, counted: false
        });
      }
      if (d.kind === "squawk" && d.status === "approved") {
        state.aircraft.approved += 0; /* squawk already inside projected spend */
      }
      if (d.kind === "overrun" && d.status === "approved") { state.aircraft.overrunApproved = true; state.aircraft.approved = state.aircraft.projected; }
      if (d.kind === "crewflag" && d.tripId) {
        var t = findTrip(d.tripId);
        if (t && d.status === "approved") { t.flagNote = (t.flagNote || "") + " · Principal approved the Desk plan"; }
      }
      log("Decision " + d.status + ": " + d.title);
      render(true);
      toast(d.status === "approved" ? "Approved. Trips, Aircraft, and Finance updated." : "On hold. Your Desk will follow up.");
    },
    "bill-approve": function (el) { var b = findBill(el.dataset.id); if (b) { b.status = "approved"; log("Bill approved for CFO payment: " + b.title); render(true); toast("Approved for CFO payment."); } },
    "bill-send": function (el) { var b = findBill(el.dataset.id); if (b) { b.status = "sent"; log("Bill sent to CFO: " + b.title); render(true); toast("Sent to CFO."); } },
    "crew-accept": function (el) {
      var t = findTrip(el.dataset.id);
      if (!t) return;
      t.status = "confirmed";
      t.acceptedAt = new Date().toISOString();
      if (!t.flightPhase) t.flightPhase = "preflight";
      state.decisions.forEach(function (d) { if (d.kind === "crewflag" && d.tripId === t.id && d.status === "pending") d.status = "approved"; });
      log("Crew accepted operational control: " + t.title);
      render(true); toast("Operational control accepted. Trip confirmed across all views.");
    },
    "crew-flag-open": function (el) { ui.flagTrip = el.dataset.id; ui.flagChoice = null; ui.overlay = "flag"; renderOverlay(); },
    "flag-choice": function (el) {
      ui.flagChoice = el.dataset.choice;
      document.querySelectorAll('[data-action="flag-choice"]').forEach(function (b) { b.classList.toggle("on", b === el); });
    },
    "crew-flag-submit": function () {
      var t = findTrip(ui.flagTrip);
      var typed = ($("flagText") && $("flagText").value.trim()) || "";
      var issue = typed || ui.flagChoice;
      if (!t || !issue) { toast("Pick or describe the issue first."); return; }
      flagTrip(t, issue);
      ui.overlay = null;
      render(true); toast("Flag sent to the Desk and the Principal.");
    },
    "ea-pax": function (el) { var t = findTrip(el.dataset.id); var p = t.manifest[+el.dataset.key]; p.passport = !p.passport; render(true); },
    "ea-handoff": function (el) { var t = findTrip(el.dataset.id); t.handoffs[el.dataset.key] = !t.handoffs[el.dataset.key]; render(true); },
    "ea-share": function (el) {
      var t = findTrip(el.dataset.id);
      t.rampShared = true;
      t.rampSharedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      log("EA shared ramp brief to Security: " + t.title);
      render(true); toast("Ramp brief shared with Security.");
    },
    "sifl": function (el) { var t = findTrip(el.dataset.id); t.use = el.dataset.use; render(true); },
    "dom-update": function () {
      var ac = state.aircraft;
      ac.phaseIndex = +$("domPhase").value;
      ac.rts = $("domRts").value.trim() || ac.rts;
      ac.rtsNote = $("domNote").value;
      if (ac.phaseIndex < ac.phases.length - 1) ac.status = "In Shop"; else ac.status = "Ready";
      log("DOM shop update: " + ac.phases[ac.phaseIndex] + ", RTS " + ac.rts);
      render(true); toast("Shop update pushed to Aircraft.");
    },
    "dom-squawk": function () {
      var label = $("domSquawk").value.trim() || "Shop squawk";
      var amt = parseAmount($("domAmount").value) || 0;
      state.decisions.unshift({ id: nextId("D"), kind: "squawk", priority: true, title: "Shop Squawk · " + money(amt) + " · " + label, detail: "Raised by the DOM / Shop during " + state.aircraft.inspection + ".", verdict: "Quote is within market range. Recommend Approve if you want it done during this visit.", amount: amt, status: "pending" });
      log("DOM pushed squawk: " + label);
      render(true); toast("Squawk sent to the Principal's Decisions.");
    },
    "preset-trip": function () {
      var a = buildDispatch(SAMPLES.dispatch);
      state.answer = a;
      var t = addTripFromAnswer(a, "demo");
      a.sent = true; a.tripId = t.id;
      state.role = "principal"; state.tab = "command"; state.draft = SAMPLES.dispatch;
      ui.overlay = null; render(); toast("Le Bourget / Cannes brief sent to crew.");
    },
    "preset-crew-flag": function () {
      var t = ensureTripForFlag();
      flagTrip(t, "Cannes slot conflict");
      state.role = "principal"; state.tab = "command";
      ui.overlay = null; render(); toast("Crew flag added to the Principal's Decisions.");
    },
    "preset-overrun": function () {
      pushOverrun(6500, "corrosion found", null);
      state.role = "principal"; state.tab = "command";
      ui.overlay = null; render(); toast("Shop overrun added. Tail is now In Shop.");
    },
    "flyer-request-demo": function () {
      actions["flyer-request"]();
      state.role = "principal"; state.tab = "command";
      ui.overlay = null; render(); toast("Authorized flyer request added to the Principal's Decisions.");
    },
    "reset-demo": function () {
      try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
      state = freshState();
      ui.overlay = null; ui.voiceNote = "";
      render(); toast("Demo reset.");
    }
  };

  document.addEventListener("click", function (e) {
    if (tour.active && tour.mode === "auto" && tour.playing && e.isTrusted && !e.target.closest("#narrator")) {
      tour.playing = false;
      stopTourTimers();
      cancelSpeech();
      renderNarrator();
    }
    if (ui.menu && !e.target.closest("#topdrawer") && !e.target.closest("#topToggle")) {
      closeMenu();
      if (e.target.closest("#menuscrim")) return;
    }
    var overlay = $("overlay");
    if (e.target === overlay) { ui.overlay = null; renderOverlay(); return; }
    var el = e.target.closest("[data-action]");
    if (!el) return;
    var fn = actions[el.dataset.action];
    if (fn) { e.preventDefault(); fn(el); }
  });

  document.addEventListener("submit", function (e) {
    var f = e.target;
    e.preventDefault();
    if (f.id === "cmdForm") { runPrompt($("cmdInput").value); return; }
    if (f.id === "callbackForm") { $("callbackDone").innerHTML = '<p class="note" data-testid="callback-done">Callback requested. Your Desk will call you ' + esc(f.when.value.toLowerCase()) + ".</p>"; log("Callback requested"); save(); return; }
    if (f.id === "receiptForm") {
      var amt = parseAmount(f.amount.value);
      if (!amt) { toast("Enter a receipt amount."); return; }
      var vendor = f.vendor.value.trim() || "Vendor";
      var b = addBill("trip", vendor + " Receipt", amt, f.trip.value, "crew");
      b.lines[0].label = f.cat.value + " · " + vendor;
      b.auditNote = "Clean. Crew receipt matches the FBO invoice and the trip sheet.";
      log("Crew submitted receipt: " + money(amt));
      render(true); toast("Receipt sent to the CFO Finance queue.");
      return;
    }
    if (f.id === "demoTrip") {
      var from = placeByName(f.from.value), to = placeByName(f.to.value);
      var time = (f.time.value || "0900").replace(/[^0-9]/g, "").slice(0, 4) || "0900";
      var pax = parseInt(f.pax.value, 10) || 1;
      var legs = [{ day: "Tomorrow", time: ("0000" + time).slice(-4), from: from, to: to, pax: pax }];
      if (f.next.value.trim()) legs.push({ day: "Next day", time: "1000", from: to, to: placeByName(f.next.value), pax: pax });
      var flags = [];
      legs.forEach(function (l) { var fl = flagsFor(l.to); if (fl) flags.push(fl); });
      flags.push({ text: "Tail " + state.tail + " available", tone: "green" });
      var a = { kind: "dispatch", legs: legs, pax: pax, flags: flags, estCost: legs.length * 18500 + pax * 200, estHours: legs.length * 2.6, verdict: "Feasible. Recommend Approve and Send to Crew.", intl: to.icao.charAt(0) !== "K" };
      addTripFromAnswer(a, "demo");
      ui.overlay = null; render(); toast("Custom trip injected and sent to crew.");
      return;
    }
    if (f.id === "demoShop") {
      var ac = state.aircraft;
      ac.facility = f.facility.value.trim() || ac.facility;
      ac.inspection = f.inspection.value.trim() || ac.inspection;
      ac.rts = f.rts.value.trim() || ac.rts;
      ac.phaseIndex = 1;
      var amt = parseAmount(f.amount.value);
      if (amt > 0) pushOverrun(amt, "", ac.facility); else { ac.status = "In Shop"; log("Shop visit injected"); }
      ui.overlay = null; render(); toast("Shop visit injected.");
      return;
    }
    if (f.id === "demoBill") {
      var amount = parseAmount(f.amount.value);
      if (!amount) { toast("Enter a bill amount."); return; }
      addBill(f.kind.value, f.desc.value.trim() || "Bill", amount, null, "demo");
      log("Bill injected: " + money(amount));
      ui.overlay = null; render(); toast("Bill injected into Finance.");
      return;
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && ui.menu) { closeMenu(); return; }
    if (e.key === "Enter" && e.target.id === "cmdInput" && !e.shiftKey) {
      e.preventDefault();
      runPrompt(e.target.value);
    }
  });

  document.addEventListener("input", function (e) {
    if (e.target.id === "cmdInput") {
      autosizeCmd();
      state.draft = e.target.value;
      var go = $("cmdGo");
      if (go) go.classList.toggle("show", !!state.draft);
      save();
    }
  });

  /* ---------- Voice ---------- */
  function startVoice() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      ui.voiceNote = "Voice input is not available in this browser. Type your request, or tap a sample prompt.";
      render(true);
      var inp = $("cmdInput"); if (inp) inp.focus();
      return;
    }
    try {
      var rec = new SR();
      rec.lang = "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      ui.listening = true; ui.voiceNote = "";
      render(true);
      rec.onresult = function (ev) {
        var text = ev.results[0][0].transcript;
        ui.listening = false;
        runPrompt(text);
      };
      rec.onerror = function () { ui.listening = false; ui.voiceNote = "Could not hear that. Try again, or type your request."; render(true); };
      rec.onend = function () { if (ui.listening) { ui.listening = false; render(true); } };
      rec.start();
    } catch (err) {
      ui.listening = false;
      ui.voiceNote = "Voice input is not available right now. Type your request, or tap a sample prompt.";
      render(true);
    }
  }


  /* ---------- Demo It For Me tour ---------- */
  var tour = { active: false, mode: "auto", playing: false, speed: 1, beat: 0, timer: null, typing: null, done: false, gen: 0, voice: true, spoke: null };
  var TOUR_SPEEDS = [0.75, 1, 1.25];
  var TOUR_DISPATCH = SAMPLES.dispatch;
  var TOUR_CHARTER = "Fly to Aspen Friday afternoon or should we charter?";

  /* Voice narration via the browser's built-in speech synthesis */
  var speech = { voice: null, pending: null };
  function speechOK() { return typeof window !== "undefined" && "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function"; }
  function pickVoice() {
    if (!speechOK()) return null;
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      var en = vs.filter(function (v) { return /^en/i.test(v.lang || ""); });
      var pref = en.filter(function (v) { return /Samantha|Ava|Google US English|Daniel|Karen|Serena|Alex/i.test(v.name || ""); })[0];
      speech.voice = pref || en.filter(function (v) { return /en[-_]US/i.test(v.lang); })[0] || en[0] || null;
    } catch (e) { speech.voice = null; }
    return speech.voice;
  }
  function unlockSpeech() {
    if (!speechOK()) return;
    try {
      var u = new window.SpeechSynthesisUtterance(" ");
      u.volume = 0;
      window.speechSynthesis.speak(u);
      pickVoice();
    } catch (e) { /* voice optional */ }
  }
  function cancelSpeech() {
    if (speechOK()) { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
    if (speech.pending) { var p = speech.pending; speech.pending = null; p(); }
  }
  function speak(text) {
    return new Promise(function (resolve) {
      if (!tour.voice || !tour.active || !speechOK() || !text) return resolve();
      cancelSpeech();
      var done = false, guard = null;
      function finish() {
        if (done) return;
        done = true;
        clearTimeout(guard);
        if (speech.pending === finish) speech.pending = null;
        resolve();
      }
      speech.pending = finish;
      try {
        var u = new window.SpeechSynthesisUtterance(String(text).replace(/[“”]/g, ""));
        u.lang = "en-US";
        u.rate = Math.max(0.5, Math.min(2, tour.speed || 1));
        u.pitch = 1;
        if (!speech.voice) pickVoice();
        if (speech.voice) u.voice = speech.voice;
        u.onend = finish;
        u.onerror = finish;
        /* Hard safety guard: never let a silent or stalled engine hold the tour */
        var words = String(text).split(/\s+/).length;
        guard = setTimeout(finish, 2500 + (words * 480) / (tour.speed || 1));
        window.speechSynthesis.speak(u);
      } catch (e) { finish(); }
    });
  }

  function tourDelay(ms) {
    return new Promise(function (resolve) {
      clearTimeout(tour.timer);
      tour.timer = setTimeout(resolve, ms / (tour.speed || 1));
    });
  }
  function clearSpot() {
    document.querySelectorAll(".spot").forEach(function (el) { el.classList.remove("spot"); });
  }
  function spot(sel) {
    clearSpot();
    var el = document.querySelector(sel);
    if (!el) return;
    el.classList.add("spot");
    try { el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { /* ignore */ }
  }
  function revealPrompt() {
    var form = $("cmdForm");
    if (!form) return;
    form.classList.add("tour-typing-active");
    try { form.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (e) { /* ignore */ }
  }
  function typeInto(text) {
    return new Promise(function (resolve) {
      var i = 0;
      var gen = tour.gen;
      state.draft = "";
      var input = $("cmdInput");
      if (input) { input.value = ""; autosizeCmd(); }
      revealPrompt();
      function tick() {
        if (!tour.active || gen !== tour.gen) return resolve();
        i += 1;
        state.draft = text.slice(0, i);
        var inp = $("cmdInput");
        if (inp) {
          inp.value = state.draft;
          autosizeCmd();
          inp.scrollLeft = inp.scrollWidth;
          var go = $("cmdGo");
          if (go) go.classList.toggle("show", !!state.draft);
        }
        if (i >= text.length) return resolve();
        /* Word-paced typing: a short beat at each space so the words read clearly */
        var pause = text.charAt(i - 1) === " " ? 150 : 48;
        tour.typing = setTimeout(tick, pause / (tour.speed || 1));
      }
      tour.typing = setTimeout(tick, 400 / (tour.speed || 1));
    });
  }
  async function typedPromptBeat(text, cardSel) {
    spot("#cmdForm");
    revealPrompt();
    await tourDelay(500);
    if (!tour.active) return;
    var spoken = speak(text);
    await typeInto(text);
    if (!tour.active) return;
    revealPrompt();
    await spoken;
    if (!tour.active) return;
    /* Hold so the viewer can read the full request before it is sent */
    await tourDelay(1600);
    if (!tour.active) return;
    var form = $("cmdForm");
    if (form) form.classList.remove("tour-typing-active");
    runPrompt(text);
    spot(cardSel);
    await tourDelay(1200);
  }
  function latestTrip(pred) {
    return state.trips.filter(pred)[0];
  }

  var BEATS = [
    {
      cap: "The Principal asks in plain English. Air Boss types it into a Trip Brief with a Desk Verdict.",
      run: async function () {
        state.role = "principal"; state.tab = "command"; ui.overlay = null;
        render();
        await typedPromptBeat(TOUR_DISPATCH, '[data-testid="card-dispatch"]');
      }
    },
    {
      cap: "One tap approves the brief and sends it to the crew. Every role updates together.",
      run: async function () {
        spot('[data-testid="approve-send"]');
        await tourDelay(1800);
        if (!tour.active) return;
        actions["approve-send"]();
        spot('[data-testid="sent-state"]');
        await tourDelay(1200);
      }
    },
    {
      cap: "Crew / Mgmt Co. checks readiness, accepts operational control, and goes Airborne.",
      run: async function () {
        state.role = "crew"; state.tab = "command"; ui.overlay = null; render();
        var t = latestTrip(function (x) { return x.status === "awaiting" && /Le Bourget/.test(x.title); }) || latestTrip(function (x) { return x.status === "awaiting"; });
        if (!t) return;
        var keys = ["duty", "slots", "weather", "fuel"];
        for (var i = 0; i < keys.length; i++) {
          if (!tour.active) return;
          if (!t.ready) t.ready = { duty: false, slots: false, weather: false, fuel: false };
          t.ready[keys[i]] = true;
          render(true);
          spot('[data-testid="ready-' + t.id + "-" + keys[i] + '"]');
          await tourDelay(850);
        }
        spot('[data-testid="crew-accept-' + t.id + '"]');
        await tourDelay(1500);
        if (!tour.active) return;
        actions["crew-accept"]({ dataset: { id: t.id } });
        await tourDelay(1300);
        if (!tour.active) return;
        t.flightPhase = "airborne";
        log("Crew flight status Airborne: " + t.title);
        render(true);
        spot('[data-testid="flight-' + t.id + '-airborne"]');
        await tourDelay(1000);
      }
    },
    {
      cap: "The EA has the trip and the Guest 2 Schengen warning, and shares the ramp brief to Security.",
      run: async function () {
        state.role = "ea"; state.tab = "command"; ui.overlay = null; render();
        var t = latestTrip(function (x) { return /Le Bourget/.test(x.title); });
        if (t) spot('[data-testid="schengen-warn-' + t.id + '"]');
        await tourDelay(2400);
        if (!tour.active || !t) return;
        spot('[data-testid="ea-share-' + t.id + '"]');
        await tourDelay(1400);
        if (!tour.active) return;
        actions["ea-share"]({ dataset: { id: t.id } });
        await tourDelay(1000);
      }
    },
    {
      cap: "Security sees the live Ramp and Tail-Privacy Brief, synced to Airborne.",
      run: async function () {
        state.role = "security"; state.tab = "command"; ui.overlay = null; render();
        spot('[data-testid^="security-brief-"]');
        await tourDelay(1500);
      }
    },
    {
      cap: "DOM / Shop advances the 24-month inspection. Stage and RTS update for the Principal.",
      run: async function () {
        state.role = "dom"; state.tab = "command"; ui.overlay = null; render();
        spot('[data-testid="dom-stage-3"]');
        await tourDelay(2000);
        if (!tour.active) return;
        actions["dom-stage"]({ dataset: { stage: "3" } });
        spot('[data-testid="stage-bar"]');
        await tourDelay(1200);
      }
    },
    {
      cap: "The CFO checks all-in cost per hour, authorizes a Desk pushback, and exports the SIFL CSV.",
      run: async function () {
        state.role = "cfo"; state.tab = "finance"; ui.overlay = null; render();
        spot('[data-testid="cfo-rate"]');
        await tourDelay(2000);
        if (!tour.active) return;
        var inv = findInvoice("INV-03");
        if (inv && inv.status === "open") {
          spot('[data-testid="pushback-INV-03"]');
          await tourDelay(1600);
          if (!tour.active) return;
          actions["invoice-pushback"]({ dataset: { id: "INV-03" } });
        }
        await tourDelay(1400);
        spot('[data-testid="export-csv"]');
        await tourDelay(800);
      }
    },
    {
      cap: "Principal again: Aspen by own tail or charter? Own Tail vs. Charter and the Desk Verdict.",
      run: async function () {
        state.role = "principal"; state.tab = "command"; ui.overlay = null; state.answer = null; render();
        await typedPromptBeat(TOUR_CHARTER, '[data-testid="card-compare"]');
      }
    }
  ];

  function speedLabel(v) { return (v === 1 ? "1" : String(v)) + "x"; }

  function renderNarrator() {
    var n = $("narrator");
    $("topbar").classList.toggle("tucked", !!tour.active);
    $("phone").classList.toggle("touring", !!tour.active);
    if (!tour.active) { n.hidden = true; n.innerHTML = ""; return; }
    n.hidden = false;
    var voiceBtn = '<button class="nvoice' + (tour.voice ? " on" : "") + '" data-action="tour-voice" data-testid="tour-voice" aria-pressed="' + (tour.voice ? "true" : "false") + '" aria-label="' + (tour.voice ? "Voice narration on. Tap to mute" : "Voice narration off. Tap to unmute") + '">' + (tour.voice ? "🔊" : "🔇") + "</button>";
    if (tour.done) {
      n.innerHTML = '<div class="nrow1"><div class="tourdone" data-testid="tour-complete">Tour Complete – Try It Yourself</div>' + voiceBtn + "</div>" +
        '<div class="nctrls"><button class="nbtn primary" data-action="tour-replay" data-testid="tour-replay">Replay</button>' +
        '<button class="nbtn" data-action="tour-close" data-testid="tour-close">Close</button></div>';
      return;
    }
    var beat = BEATS[tour.beat];
    var pauseLabel = tour.playing ? "Pause" : "Resume";
    var speeds = tour.mode === "auto" ? '<div class="nspeeds" role="group" aria-label="Tour speed">' + TOUR_SPEEDS.map(function (v) {
      return '<button class="nspd' + (tour.speed === v ? " on" : "") + '" data-action="tour-speed" data-speed="' + v + '" data-testid="tour-speed-' + speedLabel(v) + '" aria-pressed="' + (tour.speed === v ? "true" : "false") + '">' + speedLabel(v) + "</button>";
    }).join("") + "</div>" : "";
    n.innerHTML = '<div class="nrow1"><div class="nbeat" data-testid="tour-beat">Beat ' + (tour.beat + 1) + " of " + BEATS.length + (tour.mode === "step" ? " · Tap Next" : "") + (tour.playing || tour.mode === "step" ? "" : " · Paused") + "</div>" +
      speeds + voiceBtn + "</div>" +
      '<div class="ncap" data-testid="tour-caption">' + esc(beat ? beat.cap : "") + "</div>" +
      '<div class="nctrls">' +
      (tour.mode === "auto" ? '<button class="nbtn" data-action="tour-pause" data-testid="tour-pause">' + pauseLabel + "</button>" : '<button class="nbtn" data-action="tour-mode-auto" data-testid="tour-mode-auto">Auto-Play</button>') +
      '<button class="nbtn primary" data-action="tour-next" data-testid="tour-next">Next</button>' +
      '<button class="nbtn" data-action="tour-close" data-testid="tour-stop" aria-label="Stop tour">Stop</button>' +
      "</div>";
  }

  function stopTourTimers() {
    clearTimeout(tour.timer);
    tour.timer = null;
  }
  function stopTourTyping() {
    clearTimeout(tour.typing);
    tour.typing = null;
  }

  async function playBeat(index) {
    if (!tour.active) return;
    tour.beat = index;
    tour.done = false;
    renderNarrator();
    var gen = tour.gen;
    var narration = speak(BEATS[index].cap);
    await BEATS[index].run();
    if (!tour.active || gen !== tour.gen) return;
    await narration;
    if (!tour.active || gen !== tour.gen) return;
    renderNarrator();
    if (tour.mode === "auto" && tour.playing) {
      await tourDelay(2600);
      if (!tour.active || gen !== tour.gen || !tour.playing) return;
      if (index + 1 >= BEATS.length) finishTour();
      else playBeat(index + 1);
    }
  }

  function finishTour() {
    tour.done = true;
    tour.playing = false;
    clearSpot();
    cancelSpeech();
    renderNarrator();
  }

  function startTour(mode) {
    unlockSpeech();
    stopTourTimers();
    stopTourTyping();
    cancelSpeech();
    tour.gen += 1;
    try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    state = freshState();
    ui.overlay = null; ui.voiceNote = ""; ui.menu = false;
    tour.active = true;
    tour.mode = mode || "auto";
    tour.playing = tour.mode === "auto";
    tour.speed = 1;
    tour.beat = 0;
    tour.done = false;
    render();
    renderNarrator();
    playBeat(0);
  }

  function closeTour() {
    stopTourTimers();
    stopTourTyping();
    cancelSpeech();
    tour.gen += 1;
    tour.active = false;
    tour.playing = false;
    tour.done = false;
    clearSpot();
    document.querySelectorAll(".tour-typing-active").forEach(function (el) { el.classList.remove("tour-typing-active"); });
    render();
    renderNarrator();
  }

  /* ---------- Boot ---------- */
  render();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () { /* offline support optional */ }); });
  }
  window.AirBoss = { version: VERSION, getState: function () { return JSON.parse(JSON.stringify(state)); } };
})();
