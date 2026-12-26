/* Air Boss v1.0.0 by Decision Height · reactive demo app, no dependencies */
(function () {
  "use strict";

  var VERSION = "1.0.0";
  var STORE_KEY = "air-boss-state-v1";

  var ROLES = {
    principal: { label: "Principal", side: "Owner", tag: "Full v1", desc: "Say it or type it, decide, and see where the program stands." },
    ea: { label: "EA", side: "Owner", tag: "Demo Mode", desc: "Flight coordinator: manifests, passports, and ground handoffs." },
    cfo: { label: "CFO", side: "Owner", tag: "Demo Mode", desc: "Finance: invoice reconciliation, SIFL tags, and exports." },
    crew: { label: "Crew / Mgmt Co.", side: "Receiver", tag: "Full Receiver v1", desc: "Chief pilot or management company account manager." },
    dom: { label: "DOM / Shop", side: "Receiver", tag: "Demo Placeholder", desc: "Director of maintenance or MRO shop updates." },
    security: { label: "Security", side: "Receiver", tag: "Placeholder", desc: "Close protection ramp and tail-privacy brief." }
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
        phases: ["Induction", "Inspection", "Squawk Repair", "Reassembly", "Test Flight"],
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
      crewInboxCleared: [],
      activity: []
    };
  }

  var state = load();
  var ui = { overlay: null, listening: false, flagTrip: null, flagChoice: null, toastTimer: null, voiceNote: "" };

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
    return { awaiting: "Awaiting Crew", confirmed: "Crew Confirmed", flagged: "Crew Flagged", scheduled: "Scheduled" }[s] || s;
  }
  function statusClass(s) { return s === "confirmed" ? "green" : s === "flagged" ? "red" : "amber"; }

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
    var legs = [];
    var prev = origin;
    var dayWords = [];
    dests.forEach(function (d, i) {
      var day = i === 0 ? "Tomorrow" : "Next day";
      if (i === 0 && /\btoday|tonight\b/.test(lower)) day = "Today";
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
    return { kind: "dispatch", text: text, legs: legs, pax: pax, flags: flags, estCost: est, estHours: hours, verdict: verdict, sent: false, asked: false, intl: intl };
  }

  function parsePrompt(text) {
    var intent = detectIntent(text);
    if (intent === "maintenance") return { kind: "maintenance", text: text, asked: false };
    if (intent === "billing") return { kind: "billing", text: text, scope: /repair|shop|maintenance|inspection|squawk/i.test(text) ? "repair" : "trip", acted: null };
    return buildDispatch(text);
  }

  /* ---------- Trip creation ---------- */
  function manifestFor(pax) {
    var names = ["Principal", "Spouse", "Guest 1", "Guest 2", "Guest 3", "Guest 4", "Guest 5", "Guest 6", "Guest 7", "Guest 8"];
    var out = [];
    for (var i = 0; i < Math.min(pax, names.length); i++) out.push({ name: names[i], passport: i === 0 });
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
      rampShared: false, rampSharedAt: null, use: a.intl ? "Business" : "Personal", billApproved: false, flagNote: null, counted: true
    };
    state.trips.unshift(trip);
    log("Trip brief sent to crew: " + trip.title);
    return trip;
  }

  /* ---------- Rendering: chrome ---------- */
  var $ = function (id) { return document.getElementById(id); };

  function renderChrome() {
    var a = state.aircraft;
    var cls = a.status === "In Shop" ? " shop" : a.status === "Airborne" ? " air" : "";
    $("tailPill").className = "pill tail" + cls;
    $("tailPill").innerHTML = '<span class="dot"></span><span>' + esc(state.tail) + '</span><span class="sep">·</span><span class="st">' + esc(a.status) + "</span>";
    var r = ROLES[state.role];
    $("roleLabel").innerHTML = esc(r.label) + ' <span class="side">' + esc(r.side) + "</span>";

    var pd = pendingDecisions().length, cp = crewPending().length;
    var tabs = [["command", "Command", pd], ["trips", "Trips", cp], ["aircraft", "Aircraft", 0], ["finance", "Finance", 0]];
    $("tabbar").innerHTML = tabs.map(function (t) {
      return '<button class="navitem' + (state.tab === t[0] ? " active" : "") + '" data-action="tab" data-tab="' + t[0] + '" data-testid="tab-' + t[0] + '" aria-label="' + t[1] + '">' +
        ICON[t[0]] + "<span>" + t[1] + "</span>" + (t[2] ? '<span class="badge" data-testid="badge-' + t[0] + '">' + t[2] + "</span>" : "") + "</button>";
    }).join("");
  }

  /* ---------- Cards ---------- */
  function legsHtml(legs) {
    return '<div class="legs">' + legs.map(function (l, i) {
      return '<div class="leg"><div class="legno">' + (i + 1) + '</div><div><div class="legline"><b class="num">' + esc(l.time) + '</b> <span class="arr">→</span> ' + esc(l.to.name) + ' <span class="muted num">(' + esc(l.to.icao) + ')</span></div>' +
        '<div class="legsub">' + esc(l.day) + " · from " + esc(l.from.name) + " · " + esc(l.pax) + " pax</div></div></div>";
    }).join("") + "</div>";
  }

  function answerHtml() {
    var a = state.answer;
    if (!a) return "";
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
        '<button class="btn small secondary" data-action="decide" data-id="' + d.id + '" data-choice="held" data-testid="hold-' + d.id + '">Hold</button>' +
        '<button class="btn small secondary" data-action="call-desk-decision" style="flex:.7">Call Me</button></div>';
    } else {
      body += '<div class="decstate ' + d.status + '" data-testid="state-' + d.id + '">' + (d.status === "approved" ? "Approved by you" : "On hold · Desk following up") + "</div>";
    }
    return '<article class="card decision' + (d.priority && d.status === "pending" ? " priority" : "") + '" data-testid="decision-' + d.id + '">' +
      (d.priority ? '<div class="cardtop" style="margin-bottom:6px"><span class="eyebrow">High Priority</span><span class="tag red">Crew or Shop Flag</span></div>' : "") + body + "</article>";
  }

  function pulseHtml() {
    var f = financeSummary();
    var diff = f.plan - f.rate;
    return '<div class="sechead">Program Pulse</div><div class="pulse" data-testid="pulse">' +
      '<div class="stat"><div class="k">Tail Readiness</div><div class="v">' + esc(state.aircraft.status) + '</div><div class="s">' + esc(state.tail) + " · " + esc(state.aircraft.type) + "</div></div>" +
      '<div class="stat"><div class="k">YTD Hours</div><div class="v num" data-testid="pulse-hours">' + (Math.round(f.hours * 10) / 10) + ' hrs</div><div class="s">Plan 150 hrs</div></div>' +
      '<div class="stat"><div class="k">True All-In Cost / Hr</div><div class="v num" data-testid="pulse-rate">' + money(f.rate) + '/hr</div><div class="s ' + (diff >= 0 ? "good" : "warn") + '">vs. ' + money(f.plan) + " plan</div></div>" +
      '<button class="stat letter" data-action="open-letter" data-testid="open-letter"><div class="k">Quarterly Letter</div><div class="v">Candid Quarterly Letter</div><div class="s">Q4 · Read in one tap</div></button>' +
      "</div>";
  }

  function commandBarHtml() {
    return '<form class="cmd' + (ui.listening ? " listening" : "") + '" id="cmdForm" autocomplete="off">' +
      '<div class="cmdtext"><span class="cmdlabel">' + (ui.listening ? "Listening..." : "Say it or type it") + '</span>' +
      '<input id="cmdInput" data-testid="cmd-input" type="text" enterkeyhint="send" placeholder="“Le Bourget, 5 pax...”" value="' + esc(state.draft) + '" aria-label="Ask Air Boss"></div>' +
      '<button type="submit" class="cmdgo' + (state.draft ? " show" : "") + '" id="cmdGo" aria-label="Send">' + ICON.send + "</button>" +
      '<button type="button" class="mic' + (ui.listening ? " listening" : "") + '" data-action="mic" data-testid="mic" aria-label="Hold to talk">' + ICON.mic + "</button></form>" +
      '<div class="chips" aria-label="Sample prompts">' +
      '<button class="chip" data-action="sample" data-sample="dispatch" data-testid="chip-dispatch"><b>Trip</b> 0730 to Le Bourget</button>' +
      '<button class="chip" data-action="sample" data-sample="maintenance" data-testid="chip-maintenance"><b>Shop</b> Inspection status</button>' +
      '<button class="chip" data-action="sample" data-sample="billing" data-testid="chip-billing"><b>Bills</b> Summarize this trip</button>' +
      '<button class="chip" data-action="sample-repair" data-testid="chip-repair"><b>Bills</b> Summarize this repair</button>' +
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

  function principalTrips() {
    return '<div class="stack"><div class="sechead">Upcoming Trips<span class="spacer"></span><span>' + state.trips.length + "</span></div>" +
      state.trips.map(function (t) { return tripCardHtml(t); }).join("") +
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

  function principalFinance() {
    var f = financeSummary();
    return '<div class="stack"><section class="card"><div class="cardtop"><span class="eyebrow">True All-In Cost</span><span class="tag">Year to Date</span></div>' +
      '<div class="pulse" style="margin-top:10px"><div class="stat"><div class="k">Cost / Hr</div><div class="v num">' + money(f.rate) + '</div><div class="s">Plan ' + money(f.plan) + '/hr</div></div>' +
      '<div class="stat"><div class="k">YTD Spend</div><div class="v num">' + money(f.spend) + '</div><div class="s num">' + (Math.round(f.hours * 10) / 10) + " hrs flown</div></div></div></section>" +
      '<div class="sechead">Trip &amp; Repair Bills</div>' + state.bills.map(function (b) { return billRowHtml(b, true); }).join("") +
      '<button class="btn secondary" data-action="open-letter">Read the Candid Quarterly Letter</button></div>';
  }

  /* ---------- Crew views ---------- */
  function crewBriefHtml(t) {
    var extra = "";
    if (t.status === "awaiting" || t.status === "flagged") {
      extra = '<div class="actions"><button class="btn primary grow" data-action="crew-accept" data-id="' + t.id + '" data-testid="crew-accept-' + t.id + '">Accept Operational Control &amp; Confirm</button></div>' +
        (t.status === "awaiting" ? '<div class="actions" style="margin-top:8px"><button class="btn danger grow" data-action="crew-flag-open" data-id="' + t.id + '" data-testid="crew-flag-' + t.id + '">Flag Issue to Desk</button></div>' : "");
    } else {
      extra = '<div class="actions"><button class="btn done grow" disabled>Operational Control Accepted</button></div>';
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
        '<div class="sechead">Confirmed Flights</div>' + (done.length ? done.map(crewBriefHtml).join("") : '<div class="card empty">None yet.</div>') + "</div>";
    }
    if (state.tab === "aircraft") return '<div class="stack">' + aircraftCardHtml() + '<div class="mode placeholder">Crew can view aircraft readiness here. Shop updates come from the DOM / Shop role.</div></div>';
    return '<div class="stack">' + receiptFormHtml() + '<div class="sechead">Bills in Finance</div>' + state.bills.map(function (b) { return billRowHtml(b, false); }).join("") + "</div>";
  }

  /* ---------- EA views ---------- */
  function checkHtml(action, id, key, label, on, meta) {
    return '<button class="check' + (on ? " on" : "") + '" data-action="' + action + '" data-id="' + id + '" data-key="' + key + '" data-testid="' + action + "-" + id + "-" + key + '"><span class="box">' + ICON.check + "</span><span>" + esc(label) + '</span><span class="meta">' + esc(meta || (on ? "Done" : "Open")) + "</span></button>";
  }
  function eaView() {
    var banner = '<div class="mode">Demo Mode · EA / Flight Coordinator. Trip cards fill in automatically from Principal approvals.</div>';
    if (state.tab === "finance") return '<div class="stack">' + banner + '<div class="card empty">Finance detail lives with the CFO role. The EA sees catering and ground invoices only in Phase 2.</div></div>';
    if (state.tab === "aircraft") return '<div class="stack">' + banner + aircraftCardHtml() + "</div>";
    var cards = state.trips.map(function (t) {
      var paxDone = t.manifest.filter(function (p) { return p.passport; }).length;
      return '<article class="card" data-testid="ea-trip-' + t.id + '"><div class="cardtop"><span class="eyebrow">' + esc(t.title) + '</span><span class="tag ' + statusClass(t.status) + '">' + statusLabel(t.status) + "</span></div>" +
        legsHtml(t.legs) +
        '<div class="sechead" style="padding-left:0;margin-top:10px">Passenger Manifest · APIS ' + paxDone + "/" + t.manifest.length + "</div>" +
        t.manifest.map(function (p, i) { return checkHtml("ea-pax", t.id, String(i), p.name, p.passport, p.passport ? "Passport verified" : "Passport needed"); }).join("") +
        '<div class="sechead" style="padding-left:0;margin-top:10px">Handoffs to Operator</div>' +
        checkHtml("ea-handoff", t.id, "fbo", "FBO and handling", t.handoffs.fbo) +
        checkHtml("ea-handoff", t.id, "catering", "Catering", t.handoffs.catering) +
        checkHtml("ea-handoff", t.id, "car", "Ground car", t.handoffs.car) +
        '<div class="actions"><button class="btn ' + (t.rampShared ? "done" : "primary") + ' grow" data-action="ea-share" data-id="' + t.id + '" data-testid="ea-share-' + t.id + '">' + (t.rampShared ? "Ramp Brief Shared with Security" : "Share Ramp Brief to Security") + "</button></div></article>";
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
      '<button class="btn primary" data-action="open-export" data-testid="open-export">Tax / Legal / Insurance Audit Export</button>' +
      '<div class="sechead">Document Room · Client-Owned</div><div class="card placeholder" data-testid="doc-room">' + folders.map(function (x) { return '<div class="folder">' + ICON.folder + "<span>" + x[0] + '</span><span class="meta">' + x[1] + "</span></div>"; }).join("") + "</div></div>";
  }

  /* ---------- DOM and Security ---------- */
  function domView() {
    var ac = state.aircraft;
    var banner = '<div class="mode">Demo Placeholder · DOM / MRO Shop. Updates flow to the Aircraft tab and the Principal.</div>';
    if (state.tab === "finance") return '<div class="stack">' + banner + state.bills.filter(function (b) { return b.kind === "repair"; }).map(function (b) { return billRowHtml(b, false); }).join("") + "</div>";
    return '<div class="stack">' + banner + aircraftCardHtml() +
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
    var banner = '<div class="mode">Placeholder · Security / Close Protection. Read-only brief shared from the EA.</div>';
    if (!shared.length) return '<div class="stack">' + banner + '<div class="card empty" data-testid="security-empty">No ramp brief shared yet. When the EA taps Share Ramp Brief to Security, it appears here.</div></div>';
    return '<div class="stack">' + banner + shared.map(function (t) {
      var first = t.legs[0], last = t.legs[t.legs.length - 1];
      return '<article class="card" data-testid="security-brief-' + t.id + '"><div class="cardtop"><span class="eyebrow">Ramp &amp; Tail-Privacy Brief</span><span class="tag green">PIA / LADD Blocked</span></div>' +
        '<h2 class="title">' + esc(t.title) + "</h2>" + legsHtml(t.legs) +
        '<dl class="kv"><dt>Departure FBO</dt><dd>' + esc(first.from.name) + " · report 30 min prior</dd><dt>Arrival</dt><dd>" + esc(last.to.name) + " · " + esc(last.day) + "</dd><dt>Passengers</dt><dd>" + t.pax + "</dd><dt>Tail display</dt><dd>Blocked on public trackers</dd><dt>Ramp-to-car handoff</dt><dd>" + (t.handoffs.car ? "Ground car confirmed" : "Ground car pending") + "</dd><dt>Shared by EA</dt><dd>" + esc(t.rampSharedAt || "") + "</dd></dl></article>";
    }).join("") + "</div>";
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
    else html = securityView();
    $("view").innerHTML = html;
  }

  function render(keepScroll) {
    var y = $("view").scrollTop;
    renderChrome();
    renderView();
    $("view").scrollTop = keepScroll ? y : 0;
    renderOverlay();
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
    return sheet("Switch Role", '<div class="rolesec">Owner Side</div>' + opt("principal") + opt("ea") + opt("cfo") +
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
      "<h3>What we pushed back on</h3><p>A duplicate FBO handling fee and a shop labor line that ran long against the work order. Both are in review, and neither will be paid until it is clean.</p>" +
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
    var opts = ["Cannes slot conflict", "Crew duty limit", "Fuel stop required", "Aircraft availability"];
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

  function renderOverlay() {
    var o = $("overlay");
    if (!ui.overlay) { o.hidden = true; o.innerHTML = ""; return; }
    var html = { roles: rolesSheet, desk: deskSheet, letter: letterSheet, export: exportSheet, flag: flagSheet, demo: demoSheet }[ui.overlay];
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
    "tab": function (el) { state.tab = el.dataset.tab; render(); },
    "open-roles": function () { ui.overlay = "roles"; renderOverlay(); },
    "open-desk": function () { ui.overlay = "desk"; renderOverlay(); },
    "open-demo": function () { ui.overlay = "demo"; renderOverlay(); },
    "open-letter": function () { ui.overlay = "letter"; renderOverlay(); },
    "open-export": function () { ui.overlay = "export"; renderOverlay(); },
    "close-overlay": function () { ui.overlay = null; renderOverlay(); },
    "set-role": function (el) { state.role = el.dataset.role; state.tab = "command"; ui.overlay = null; render(); },
    "sample": function (el) { runPrompt(SAMPLES[el.dataset.sample]); },
    "sample-repair": function () { runPrompt("Summarize bills for this repair"); },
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
    "reset-demo": function () {
      try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
      state = freshState();
      ui.overlay = null; ui.voiceNote = "";
      render(); toast("Demo reset.");
    }
  };

  document.addEventListener("click", function (e) {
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

  document.addEventListener("input", function (e) {
    if (e.target.id === "cmdInput") {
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

  /* ---------- Boot ---------- */
  render();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () { /* offline support optional */ }); });
  }
  window.AirBoss = { version: VERSION, getState: function () { return JSON.parse(JSON.stringify(state)); } };
})();
