/* Apex Guard Detailing — instant quote builder
 * ---------------------------------------------------------------
 * EDIT PRICES / TIMES HERE. Everything the customer sees (cards,
 * estimate, hours) is generated from this table.
 *   price = dollars ("starting at")   hours = estimated labour time
 * ---------------------------------------------------------------*/
(function () {
  "use strict";

  var CFG = {
    /* true = prices show on each choice and a running total shows at the bottom.
       false = the customer only sees prices on the final estimate. Fleet quotes never show prices. */
    showPrices: true,
    categories: [
      { id: "car", name: "Car, SUV or truck", desc: "Full details, inside only, exterior only, paint correction and ceramic coatings." },
      { id: "sxs", name: "Side-by-side / ATV / UTV", desc: "Trail mud, dust and grime cleaned off your off-road machine." }
    ],
    /* "What kind of service?" for cars. tiers = which packages sit under it. */
    carTypes: [
      { id: "full",     name: "Full detail",        desc: "Inside and out. Our most popular choice.",        tiers: ["signature", "ultimate"],
        tierTitle: "Which package?", tierSub: "Both include a full exterior and interior detail." },
      { id: "interior", name: "Inside only",        desc: "Vacuum, deep clean and every surface wiped down.", tiers: ["interior"] },
      { id: "exterior", name: "Exterior detail",    desc: "Hand wash and finish, with an optional clay and seal upgrade.", tiers: ["exterior", "exteriorpremium"],
        tierTitle: "Which exterior?", tierSub: "Two levels of exterior care." },
      { id: "ceramic",  name: "Paint correction / Ceramic coating", desc: "Remove swirls, then lock in the shine with a long-lasting ceramic coating.", tiers: ["ceramic2", "ceramic5", "ceramic8"],
        tierTitle: "Which coating?", tierSub: "Your paint gets corrected first, then sealed under the coating." }
    ],
    /* tier = which of the website's 3 price columns (sedan / suv / large) a vehicle uses for the packages
       that don't have per-vehicle Square prices yet (Signature, Ultimate, ceramic). */
    vehicles: [
      { id: "sedan",     tier: "sedan", name: "Sedan / Coupe",              desc: "Cars, coupes and small hatchbacks",     hours: 0 },
      { id: "suv",       tier: "suv",   name: "Small–Medium SUV",           desc: "Compact and mid-size SUVs, crossovers", hours: 0.5 },
      { id: "threerow",  tier: "large", name: "3-Row SUV",                  desc: "Full-size SUVs with a third row",       hours: 1 },
      { id: "midtruck",  tier: "large", name: "Midsize Truck",              desc: "Tacoma, Colorado, Ranger and similar",  hours: 1 },
      { id: "fulltruck", tier: "large", name: "Full-Size Truck",            desc: "F-150, Silverado, Ram and similar",     hours: 1 },
      { id: "minivan",   tier: "large", name: "Minivan",                    desc: "Minivans and passenger vans",           hours: 1 },
      { id: "exotic",    name: "Exotic / specialty",                        desc: "Quoted individually after we see it",   custom: true }
    ],
    sxsSizes: [
      { id: "two",  line: "2-step paint correction", name: "Side-by-side, 2-seater", desc: "Ranger, RZR and similar 2-seaters", hours: 0 },
      { id: "four", name: "Side-by-side, 4-seater", desc: "Crew and 4-seat models",            hours: 0.5 }
    ],
    /* includes.ext / includes.int decide which questions are asked. */
    services: [
      { id: "signature", cat: "car", type: "detail",  name: "Signature Detail", tag: "Most popular",
        desc: "Full exterior and interior detail.", hours: 3, includes: { ext: true, int: true },
        /* Rule: Interior Detail + Signature Exterior, less a $29 bundle saving. */
        prices:  { sedan: 219, suv: 259, threerow: 299, midtruck: 259, fulltruck: 299, minivan: 319 },
        hoursBy: { sedan: 3,   suv: 4,   threerow: 4.5, midtruck: 4.5, fulltruck: 5,   minivan: 5.5 } },
      { id: "ultimate",  cat: "car", type: "detail",  name: "Ultimate Guard",
        desc: "Adds clay bar, a 3-month ceramic paint sealant and full steam cleaning.", hours: 4, includes: { ext: true, int: true },
        /* Rule: Signature + $160. */
        prices:  { sedan: 379, suv: 419, threerow: 459, midtruck: 419, fulltruck: 459, minivan: 479 },
        hoursBy: { sedan: 4,   suv: 5,   threerow: 5.5, midtruck: 5.5, fulltruck: 6,   minivan: 6.5 } },
      /* Interior + exterior prices and durations come straight from the Square catalog. */
      { id: "interior",  cat: "car", type: "detail",  name: "Interior Detail",
        desc: "Vacuum, spot treatment, leather or cloth seats cleaned, every surface and vent.", hours: 2.5, includes: { ext: false, int: true },
        prices:  { sedan: 149, suv: 179, threerow: 209, midtruck: 179, fulltruck: 209, minivan: 229 },
        hoursBy: { sedan: 2.5, suv: 3,   threerow: 3.5, midtruck: 3.5, fulltruck: 4,   minivan: 4.5 } },
      { id: "exterior",  cat: "car", type: "detail",  name: "Signature Exterior Detail",
        desc: "Hand wash, wheel and tire clean, foam-cannon spray protector wax for a hydrophobic finish.", hours: 1, includes: { ext: true, int: false },
        prices:  { sedan: 99,  suv: 109, threerow: 119, midtruck: 109, fulltruck: 119, minivan: 119 },
        hoursBy: { sedan: 1,   suv: 1.5, threerow: 1.5, midtruck: 1.5, fulltruck: 1.5, minivan: 1.5 } },
      { id: "exteriorpremium", cat: "car", type: "detail", name: "Wash, Clay & Seal", tag: "Premium",
        desc: "Everything in the Signature Exterior, plus clay bar paint decontamination and a hand-applied sealant.", hours: 1.5, includes: { ext: true, int: false },
        prices:  { sedan: 119, suv: 129, threerow: 139, midtruck: 129, fulltruck: 139, minivan: 139 },   /* Signature Exterior + $20 */
        hoursBy: { sedan: 1.5, suv: 2,   threerow: 2,   midtruck: 2,   fulltruck: 2,   minivan: 2 } },   /* Signature Exterior + 30 min */
      { id: "ceramic2",  cat: "car", type: "ceramic", name: "2-Year Ceramic Coating",
        desc: "Up to 2 years of ceramic protection.", hours: 2, includes: { ext: true, int: false },
        prices: { sedan: 299, suv: 349, large: 399 } },
      { id: "ceramic5",  cat: "car", type: "ceramic", name: "5-Year+ Ceramic Coating",
        desc: "5+ years of ceramic protection. A great fit if you will keep the vehicle for up to 5 years.", hours: 3, includes: { ext: true, int: false },
        /* Includes the 1-step enhancement (same prices as the website). A 2-step may cost more. */
        prices: { sedan: 799, suv: 849, large: 1099 } },
      /* Not bookable yet. When it launches: remove comingSoon, add prices + hours. */
      { id: "ceramic8",  cat: "car", type: "ceramic", name: "8-Year+ Ceramic Coating", tag: "Coming soon", comingSoon: true,
        desc: "8+ years of ceramic protection for vehicles you are keeping long term.", hours: 0, includes: { ext: true, int: false },
        prices: {} },
      { id: "sxs",       cat: "sxs", type: "sxs",     name: "Side-by-Side (SXS) Detail",
        desc: "Full exterior wash, wheel and suspension degreasing, complete interior clean.", hours: 2, includes: { ext: true, int: true },
        prices: { two: 149, four: 189 } }
    ],
    /* Paint correction step for the ceramic path. Correction is never sold on its own:
       it is always finished with a ceramic coating.
       upTo = time shown for the whole job (coating + correction). */
    /* Paint polishing prices by vehicle size (sedan / suv / large).
       oneStep = machine polish add-on, and what the 5-year+ coating already includes.
       A 2-step with the 5-year+ costs only the difference (twoStep - oneStep). */
    oneStep: { sedan: 249, suv: 329, large: 449 },
    twoStep: { sedan: 449, suv: 499, large: 749 },
    corrections: [
      { id: "none", name: "Paint is in great shape", desc: "New or well-kept paint with few visible swirls. Coating only, no correction." },
      { id: "one",  line: "1-step paint enhancement", name: "A little swirled: 1-step paint enhancement",
        desc: "Reduces swirls by about 60–75%. Stand 10 steps back and it looks flawless.",
        lineText: "Included", upTo: 6, more: true },
      { id: "two",  line: "2-step paint correction", name: "Heavily swirled: 2-step paint correction",
        desc: "For really swirled paint. Reduces swirls by about 70–85%. Looks flawless even from 5 steps away.",
        upgrade: true, upTo: 12, varies: true }
    ],
    /* "How long will you keep it?" decides which coating we recommend. */
    keepOptions: [
      { id: "short", name: "Within the next 5 years", desc: "Planning to sell or trade it in, or upgrade soon.", recommend: "ceramic5" },
      { id: "long",  name: "Longer than 5 years",     desc: "Keeping it for the long haul.",                       recommend: "ceramic8" }
    ],
    /* "What does your inside need?" Level 1 is the package price. Level 2 is +$99
       (+$50 on Ultimate Guard, which already includes shampoo and steam). Level 3 starts at $599. */
    conditions: [
      { id: "lvl1", name: "Level 1: Regular detail", price: 0, hours: 0,
        desc: "For vehicles in average condition. Not a restoration for neglected vehicles.",
        bullets: ["Light dust and everyday dirt", "A few crumbs, some sand on the mats", "No heavy stains or thick pet hair"] },
      { id: "lvl2", name: "Level 2: Deep clean & reset", price: 99, hours: 1.5,
        priceFor: { ultimate: 50 }, hoursFor: { ultimate: 1 },
        desc: "For vehicles that haul kids or pets, or have not been detailed in a long time.",
        bullets: ["Noticeable pet hair", "Food or drink spills and set-in stains", "Kids' messes, sticky spots and ground-in dirt"] },
      { id: "disaster", name: "Level 3: Restoration", custom: true, startsAt: 599, time: "6+ hrs",
        desc: "For neglected vehicles. We need to see it to confirm the price.",
        bullets: ["Severe pet hair", "Severe staining or odour", "Mould, or food and liquid damage"] }
    ],
    sxsConditions: [
      { id: "light",  name: "Dusty",    desc: "Light trail dust and a quick-rinse level of dirt.", price: 0,  hours: 0 },
      { id: "muddy",  name: "Muddy",    desc: "Dried mud on the body, dirty cab and floors.",      price: 0,  hours: 0.5 },
      { id: "caked",  name: "Caked-on", desc: "Thick, packed mud in the wheel wells and suspension.", price: 20, hours: 1 }
    ],
    problems: [
      { id: "salt",   name: "Heavy salt stains",     desc: "Thick white salt marks on carpets and mats", price: 15, hours: 0.5 },
      { id: "pet",    inLvl2: true, name: "Pet hair",              desc: "Embedded hair in carpets and seats",    price: 49, hours: 0.75 },
      { id: "stains", inLvl2: true, name: "Heavy stains or spills", desc: "Coffee, food, kids' mess, set-in marks", price: 49, hours: 0.75 },
      { id: "trash",  name: "Trash declutter",       desc: "Lots of garbage or loose items to clear out. The car should be ready to detail when we arrive.", price: 15, hours: 0.25 }
    ],
    /* Truck box question: only for these packages on these trucks.
       price = extra charge for cleaning the box (0 = included in the package).
       emptyFee = trash declutter charge if the box still has stuff in it on arrival. */
    truckBox: {
      services: ["signature", "ultimate"], vehicles: ["midtruck", "fulltruck"],
      price: 0, hours: 0.5, emptyFee: 15,
      options: [
        { id: "yes", name: "Yes, clean my box", desc: "Please have it emptied before we arrive. If there is still stuff in it, a $15 trash declutter fee applies." },
        { id: "no",  name: "No, leave my box", desc: "We will not touch the inside of the box or anything in it." }
      ]
    },
    /* Express Detail eligibility ("Check My Eligibility"). Maintenance rate for vehicles that are already clean.
       allowFirstTime: false = Express is only for vehicles Apex Guard detailed within `days`; anyone who answers
                       "No" goes straight to choosing a Signature or Ultimate Guard detail.
                       true = a clean first-time vehicle can still request Express (you confirm by hand).
       prices and hours are by vehicle; Express is always confirmed by hand before booking. */
    express: {
      days: 45,
      allowFirstTime: false,
      issues: [
        { id: "stains",  name: "Stains or spills",                         desc: "Set-in marks on the seats, carpets or mats" },
        { id: "pet",     name: "Pet hair",                                 desc: "More than a light sprinkle" },
        { id: "dirt",    name: "Heavy dirt, sand or mud in the carpets",     desc: "Worked into the carpet or cloth mats. Dirty rubber mats are fine" },
        { id: "clutter", name: "Clutter or garbage",                       desc: "Loose items or trash that need clearing out" },
        { id: "paint",   name: "Heavy tar or rough, gritty paint",        desc: "Paint still feels rough after a wash" },
        { id: "none",    name: "None of these",                            desc: "It is clean and just needs a refresh" }
      ],
      prices: { sedan: 149, suv: 159, threerow: 169, midtruck: 159, fulltruck: 169, minivan: 179 },
      hours:  { sedan: 1.5, suv: 2,   threerow: 2.5, midtruck: 2.5, fulltruck: 2.5, minivan: 3 }
    },
    /* Fleet quote ("Get a Fleet Quote"). No prices are shown: fleets are quoted by hand. */
    fleet: {
      min: 2,
      types: ["full", "interior", "exterior"],
      vehicles: [
        { id: "sedan",     name: "Sedans / cars",     desc: "Cars, coupes and hatchbacks" },
        { id: "suv",       name: "SUVs",              desc: "Compact, mid-size and 3-row" },
        { id: "midtruck",  name: "Midsize trucks",    desc: "Tacoma, Colorado, Ranger and similar" },
        { id: "fulltruck", name: "Full-size trucks",  desc: "F-150, Silverado, Ram and similar" },
        { id: "van",       name: "Vans",              desc: "Minivans, passenger and cargo vans" },
        { id: "other",     name: "Something else",    desc: "Tell us about it in the notes" }
      ],
      howOften: ["One time", "Weekly", "Monthly", "Seasonal", "Not sure yet"],
      boxOptions: [
        { id: "yes", name: "Yes, clean the boxes", desc: "Please have them emptied before we arrive. A $15 trash declutter fee applies for each box that still has stuff in it." },
        { id: "no",  name: "No, leave the boxes", desc: "We will not touch the inside of the boxes or anything in them." }
      ]
    },
    addons: [
      { id: "polish",     name: "Machine polish paint enhancement", desc: "Removes swirls and light scratches.", price: 249, byTier: "oneStep", hours: 3, needsPaintWork: true },
      { id: "childseat",  name: "Child seat cleaning",              desc: "Vacuumed and spot-cleaned, crumbs and spills removed.", price: 29, hours: 0.5, needsInterior: true },
      { id: "headlights", name: "Headlight restoration",            desc: "Clears cloudy, yellowed headlights.",  price: 99,  hours: 1 },
      { id: "engine",     name: "Engine bay detail",                desc: "Degreased, cleaned and dressed.",      price: 49,  hours: 0.5 },
      { id: "saltrinse",  name: "Undercarriage salt rinse",         desc: "Flushes road salt from the underbody.", price: 29,  hours: 0.25 },
      /* Only offered with a ceramic coating package (onlyCeramic), cheaper than booking them on their own. */
      { id: "glasscoat",  name: "Window ceramic coating",           desc: "Water beads and rolls off all your windows, so rain and winter slush clear away.", price: 99, hours: 1, onlyCeramic: true },
      { id: "wheelcoat",  name: "Wheel face ceramic coating",       desc: "Coats the face of all four wheels so brake dust and road grime wash off easily. Wheel barrels not included.", price: 99, hours: 1, onlyCeramic: true }
    ],
    phone: "(506) 878-1635",
    phoneHref: "+15068781635",
    email: "apexguard200@gmail.com",
    /* Booking requests. Mon-Fri 8am-5pm, Saturday 8am-12pm, closed Sunday.
       Add holidays or days off to closedDates as "YYYY-MM-DD". */
    closedDates: [],
    bookAheadDays: 90,
    slots: [
      { id: "am", name: "Morning",   desc: "Start from 8 am" },
      { id: "pm", name: "Afternoon", desc: "Start from 1 pm" }
    ]
  };

  var modal = document.getElementById("qbModal");
  if (!modal) return;
  var body = document.getElementById("qbBody");
  var nav = document.getElementById("qbNav");
  var btnBack = document.getElementById("qbBack");
  var btnNext = document.getElementById("qbNext");
  var btnClose = document.getElementById("qbClose");
  var barEl = document.getElementById("qbBar");
  var labelEl = document.getElementById("qbStepLabel");

  var state, stepIndex, lastFocus;

  function reset(mode) {
    state = { fleet: mode === "fleet", express: mode === "express", exLast: null, exIssues: [], count: "", vehicles: [], category: null, type: null, correction: null, keep: null, service: null, vehicle: null, box: null, condition: null, problems: [], addons: [], contact: {} };
    if (mode === "fleet") state.category = "car";
    stepIndex = 0;
  }

  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function money(n) { return "$" + n.toLocaleString("en-CA"); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function svc() { return byId(CFG.services, state.service); }
  function sizes() { return state.category === "sxs" ? CFG.sxsSizes : CFG.vehicles; }
  function conds() { return state.category === "sxs" ? CFG.sxsConditions : CFG.conditions; }

  /* ---------- flow ---------- */
  function asksBox() {
    var picked = state.fleet ? state.vehicles : [state.vehicle];
    return CFG.truckBox.services.indexOf(state.service) > -1 &&
      picked.some(function (id) { return CFG.truckBox.vehicles.indexOf(id) > -1; });
  }

  function fleetSteps() {
    var type = byId(CFG.carTypes, state.type);
    var s = ["count", "type"];
    if (!type || type.tiers.length > 1) s.push("tier");
    s.push("fleet");
    if (asksBox()) s.push("box");
    if (!type || type.id !== "exterior") {
      s.push("condition");
      if (state.condition !== "disaster") s.push("problems");
    }
    s.push("addons", "estimate");
    return s;
  }

  function validCount() { return /^\d+$/.test(state.count) && +state.count >= CFG.fleet.min; }

  function steps() {
    if (state.express) {
      if (state.exLast === "no" && !CFG.express.allowFirstTime) return ["exlast", "exresult"];
      return ["exlast", "exissues", "exvehicle", "exresult"];
    }
    if (state.fleet) return fleetSteps();
    var s = ["category"];
    if (state.category === "sxs") {
      return s.concat(["vehicle", "condition", "estimate"]);
    }
    // Car path. Until choices are made, assume the longest path so the step count doesn't jump around.
    var type = byId(CFG.carTypes, state.type);
    s.push("type");
    if (type && type.id === "ceramic") {
      s.push("correction");
      if (state.correction !== "none") s.push("keep", "tier");
    } else if (!type || type.tiers.length > 1) s.push("tier");
    s.push("vehicle");
    if (asksBox()) s.push("box");
    var sv = svc();
    var hasInterior = sv ? sv.includes.int : (!type || type.id === "full" || type.id === "interior");
    if (hasInterior) {
      s.push("condition");
      if (state.condition !== "disaster") s.push("problems");
    }
    if (!sv || sv.cat === "car") s.push("addons");
    s.push("estimate");
    return s;
  }

  function isCustom() {
    var v = byId(sizes(), state.vehicle), c = byId(conds(), state.condition);
    return !!((v && v.custom) || (c && c.custom));
  }

  function calc() {
    var sv = svc(), veh = byId(sizes(), state.vehicle);
    var lines = [], total = 0, custom = isCustom();
    var hours = (sv.hoursBy && veh && sv.hoursBy[veh.id] != null) ? sv.hoursBy[veh.id] : sv.hours + (veh ? veh.hours || 0 : 0);
    var base = veh && !veh.custom ? priceFor(sv, veh) : lowestOf(sv);
    lines.push({ name: sv.name + (veh ? " — " + veh.name : ""), price: base });
    total += base;
    var corr = sv.type === "ceramic" ? byId(CFG.corrections, state.correction) : null;
    if (corr && corr.line) {
      if (corr.upgrade) {
        // 1-step is already in the coating price, so charge only the difference
        if (veh && !veh.custom) {
          var up = CFG.twoStep[veh.tier] - CFG.oneStep[veh.tier];
          lines.push({ name: corr.line + " (upgrade)", price: up, label: "+" + money(up) });
          total += up;
        } else lines.push({ name: corr.line, price: 0, label: "Quoted after we see it" });
      } else lines.push({ name: corr.line, price: 0, label: corr.lineText });
      hours = corr.upTo; // add-on time is added on top below
    }
    var cond = byId(conds(), state.condition);
    if (cond) {
      var condPrice = cond.priceFor && cond.priceFor[sv.id] != null ? cond.priceFor[sv.id] : cond.price;
      if (cond.custom) {
        // Restoration has its own starting price, in place of the package price
        if (cond.startsAt) {
          lines[0] = { name: cond.name + (veh ? " — " + veh.name : ""), price: cond.startsAt };
          if (sv.includes.ext) lines.splice(1, 0, { name: sv.name + " exterior", price: 0, label: "Quoted with it" });
        }
      } else if (condPrice) {
        lines.push({ name: (state.category === "sxs" ? "Condition: " : "") + cond.name, price: condPrice });
        total += condPrice;
      }
      hours += (cond.hoursFor && cond.hoursFor[sv.id] != null ? cond.hoursFor[sv.id] : cond.hours) || 0;
    }
    if (asksBox() && state.box === "yes") {
      var bp = CFG.truckBox.price;
      lines.push({ name: "Truck box cleaning", price: bp, label: bp ? null : "Included" });
      total += bp; hours += CFG.truckBox.hours;
    }
    state.problems.forEach(function (id) {
      var p = byId(CFG.problems, id); if (!p) return;
      lines.push({ name: p.name, price: p.price }); total += p.price; hours += p.hours;
    });
    state.addons.forEach(function (id) {
      var a = byId(CFG.addons, id); if (!a) return;
      var ap = a.byTier && veh && !veh.custom ? CFG[a.byTier][veh.tier] : a.price;
      lines.push({ name: a.name, price: ap }); total += ap; hours += a.hours;
    });
    var lo = Math.max(1, Math.round(hours * 2) / 2);
    var timeText = corr && corr.upTo ? "Up to " + lo + " hrs" + (corr.more ? "+" : "") : "About " + lo + "–" + (lo + 1) + " hrs";
    var startsAt = cond && cond.startsAt ? cond.startsAt : 0;
    if (startsAt) timeText = cond.time;
    return { lines: lines, total: total, custom: custom, startsAt: startsAt, hours: lo, timeText: timeText, varies: !!(corr && corr.varies) };
  }

  function priceFor(sv, veh) {
    return sv.prices[veh.id] != null ? sv.prices[veh.id] : sv.prices[veh.tier];
  }
  function lowestOf(sv) {
    var min = Infinity;
    Object.keys(sv.prices).forEach(function (k) { if (sv.prices[k] < min) min = sv.prices[k]; });
    return min;
  }
  function lowestPrice(list) {
    var min = Infinity;
    list.forEach(function (id) {
      var sv = byId(CFG.services, id), p = sv.prices;
      Object.keys(p).forEach(function (k) { if (p[k] < min) min = p[k]; });
    });
    return min;
  }

  /* ---------- prices shown on the choices ---------- */
  // A 2-step correction costs extra on top of the coating.
  function upgradeFor(tier) { return state.correction === "two" ? CFG.twoStep[tier] - CFG.oneStep[tier] : 0; }
  // Lowest price for a package, including the 2-step upgrade if they picked it.
  function startingPrice(sv) {
    if (sv.type !== "ceramic" || state.correction !== "two") return lowestOf(sv);
    return Math.min.apply(null, Object.keys(sv.prices).map(function (tier) { return sv.prices[tier] + upgradeFor(tier); }));
  }
  function vehiclePrice(v) {
    var sv = svc();
    if (v.custom) return "Quoted";
    if (!sv) return "";
    return money(priceFor(sv, v) + (sv.type === "ceramic" ? upgradeFor(v.tier) : 0));
  }

  function updateRunning() {
    var el = document.getElementById("qbRunning");
    var show = CFG.showPrices && !state.fleet && !!svc() && !!byId(sizes(), state.vehicle);
    el.hidden = !show;
    if (!show) return;
    var r = calc();
    el.innerHTML = "<span>Your estimate so far</span><strong>" +
      (!r.custom ? money(r.total) + "+" : r.startsAt ? "From " + money(r.startsAt) : "Quoted after a look") + "</strong>";
  }

  /* ---------- rendering ---------- */
  function optionHTML(type, name, o, checked, priceText) {
    if (!CFG.showPrices || state.fleet) priceText = "";
    return '<label class="qb-opt"><input type="' + type + '" name="' + name + '" value="' + o.id + '"' + (checked ? " checked" : "") + (o.comingSoon || o.disabled ? " disabled" : "") + '>' +
      '<span class="qb-card"><span class="qb-card-top"><strong>' + esc(o.name) + '</strong>' +
      (priceText ? '<em class="qb-price">' + priceText + "</em>" : "") + "</span>" +
      (o.tag ? '<span class="qb-tag">' + esc(o.tag) + "</span>" : "") +
      '<span class="qb-desc">' + esc(o.desc) + "</span>" +
      (o.bullets ? '<span class="qb-bullets">' + o.bullets.map(function (b) { return "<span>" + esc(b) + "</span>"; }).join("") + "</span>" : "") +
      "</span></label>";
  }

  function head(title, sub) {
    return '<h2 id="qbTitle" class="qb-title">' + esc(title) + "</h2>" + (sub ? '<p class="qb-sub">' + esc(sub) + "</p>" : "");
  }

  var renderers = {
    exlast: function () {
      var h = head("Has Apex Guard detailed your vehicle recently?", "Express is our maintenance rate for vehicles we have already detailed.");
      h += '<div class="qb-options">';
      [{ id: "yes", name: "Yes, within the last " + CFG.express.days + " days", desc: "A Signature or Ultimate Guard detail with us" },
       { id: "no",  name: "No", desc: "It is my first time, or it has been longer" }].forEach(function (o) {
        h += optionHTML("radio", "qb-exlast", o, state.exLast === o.id, "");
      });
      return h + "</div>";
    },
    exissues: function () {
      var h = head("Does your vehicle have any of these?", "Express is a light refresh. Select everything that applies.");
      h += '<div class="qb-options">';
      CFG.express.issues.forEach(function (o) { h += optionHTML("checkbox", "qb-exissue", o, state.exIssues.indexOf(o.id) > -1, ""); });
      return h + '</div><p class="qb-skip">Be honest. It helps us pick the right detail so you get the result you are looking for.</p>';
    },
    exvehicle: function () {
      var h = head("What are you driving?", "Express rates depend on the size of your vehicle.");
      h += '<div class="qb-options">';
      CFG.vehicles.forEach(function (v) {
        if (v.custom) return;
        h += optionHTML("radio", "qb-exvehicle", v, state.vehicle === v.id, money(CFG.express.prices[v.id]));
      });
      return h + "</div>";
    },
    exresult: function () { return expressResult(); },
    count: function () {
      return head("How many vehicles?", "Tell us the size of your fleet. The more vehicles, the more you save per vehicle.") +
        '<div class="field"><label for="qbCount">Number of vehicles</label><input id="qbCount" name="qb-count" type="number" inputmode="numeric" min="' + CFG.fleet.min + '" step="1" value="' + esc(state.count) + '"></div>' +
        '<p class="qb-skip">Just one vehicle? Close this and use the instant quote instead.</p>';
    },
    fleet: function () {
      var h = head("What kind of vehicles?", "Select all that apply.");
      h += '<div class="qb-options">';
      CFG.fleet.vehicles.forEach(function (v) { h += optionHTML("checkbox", "qb-fleetvehicle", v, state.vehicles.indexOf(v.id) > -1, ""); });
      return h + "</div>";
    },
    category: function () {
      var h = head("What are we detailing?", "Pick one and we'll tailor the questions.");
      h += '<div class="qb-options">';
      CFG.categories.forEach(function (c) { h += optionHTML("radio", "qb-category", c, state.category === c.id, ""); });
      return h + "</div>";
    },
    type: function () {
      var h = head("What kind of service?", "Choose what you need. You can add extras later.");
      h += '<div class="qb-options">';
      CFG.carTypes.forEach(function (t) {
        if (state.fleet && CFG.fleet.types.indexOf(t.id) === -1) return;
        h += optionHTML("radio", "qb-type", t, state.type === t.id, "from " + money(lowestPrice(t.tiers)));
      });
      return h + "</div>";
    },
    correction: function () {
      var h = head("How's your paint looking?", "We only correct paint we are about to protect, so correction is always finished with a ceramic coating.");
      h += '<div class="qb-options">';
      CFG.corrections.forEach(function (c) {
        var five = byId(CFG.services, "ceramic5").prices;
        var from = c.id === "none" ? lowestOf(byId(CFG.services, "ceramic2"))
          : c.id === "one" ? lowestOf(byId(CFG.services, "ceramic5"))
          : Math.min.apply(null, Object.keys(five).map(function (tier) { return five[tier] + CFG.twoStep[tier] - CFG.oneStep[tier]; }));
        h += optionHTML("radio", "qb-correction", c, state.correction === c.id, "from " + money(from));
      });
      return h + '</div><p class="qb-skip">Want the 5-year+ coating? It needs paint correction first, so pick one of the two correction options. Not sure which? Choose the closest one. We check your paint in person and confirm which one it needs before we start.</p>';
    },
    keep: function () {
      var h = head("How long will you keep the vehicle?", "A ceramic coating is an investment. We will point you to the one that fits how long you will have it.");
      h += '<div class="qb-options">';
      CFG.keepOptions.forEach(function (o) { h += optionHTML("radio", "qb-keep", o, state.keep === o.id, ""); });
      return h + "</div>";
    },
    tier: function () {
      var type = byId(CFG.carTypes, state.type);
      var h = head(type.tierTitle || "Which package?", type.tierSub || "");
      var ids = type.tiers, rec = null;
      if (type.id === "ceramic") {
        ids = ids.filter(function (id) { return id !== "ceramic2"; }); // 2-year is only offered without correction
        if (state.keep) rec = byId(CFG.keepOptions, state.keep).recommend;
      }
      h += '<div class="qb-options">';
      ids.forEach(function (id) {
        var sv = byId(CFG.services, id);
        if (rec && !sv.comingSoon) sv = Object.assign({}, sv, { tag: id === rec ? "Recommended for you" : null });
        h += optionHTML("radio", "qb-service", sv, state.service === sv.id, sv.comingSoon ? "" : "from " + money(startingPrice(sv)));
      });
      h += "</div>";
      if (rec && byId(CFG.services, rec).comingSoon) h += '<p class="qb-skip">The 8-year+ coating would suit you best, and it is coming soon. The 5-year+ is our longest option today.</p>';
      return h;
    },
    vehicle: function () {
      var sxs = state.category === "sxs";
      var h = head(sxs ? "What are you bringing out?" : "What are you driving?", sxs ? "Bigger machines take more time." : "Bigger vehicles take more time and product.");
      h += '<div class="qb-options">';
      sizes().forEach(function (v) { h += optionHTML("radio", "qb-vehicle", v, state.vehicle === v.id, vehiclePrice(v)); });
      return h + "</div>";
    },
    box: function () {
      var h = head(state.fleet ? "Need the truck boxes cleaned?" : "Need your truck box cleaned?", "Lots of trucks carry work gear, so we only clean the box if you ask us to.");
      h += '<div class="qb-options">';
      (state.fleet ? CFG.fleet.boxOptions : CFG.truckBox.options).forEach(function (o) {
        h += optionHTML("radio", "qb-box", o, state.box === o.id, o.id !== "yes" ? "" : CFG.truckBox.price ? "+" + money(CFG.truckBox.price) : "Included");
      });
      return h + "</div>";
    },
    condition: function () {
      var sxs = state.category === "sxs";
      var h = state.fleet ? head("What do the insides need?", "Pick the level that fits most of your vehicles.")
        : head(sxs ? "How dirty is it?" : "What does your inside need?", sxs ? "Be honest. It helps us quote accurately and avoid surprises." : "Pick the level that sounds most like your vehicle.");
      h += '<div class="qb-callout">' + (sxs
        ? "<strong>Not sure? Choose the dirtier one.</strong> Pricing is based on the actual condition. If it is dirtier than you picked, we'll check in before we start and work based on the result you are looking for."
        : "<strong>Not sure? Choose the heavier level.</strong> Pricing is based on the actual condition. If a higher level is needed, we'll check in before we start and work based on the result you are looking for.") + "</div>";
      h += '<div class="qb-options">';
      conds().forEach(function (c) {
        var sv = svc(), cp = c.priceFor && sv && c.priceFor[sv.id] != null ? c.priceFor[sv.id] : c.price;
        h += optionHTML("radio", "qb-condition", c, state.condition === c.id,
          c.custom ? (c.startsAt ? "from " + money(c.startsAt) : "Quote after photos") : (cp ? "+" + money(cp) : "Included"));
      });
      return h + "</div>";
    },
    problems: function () {
      var h = head("Any of these?", state.fleet ? "Select anything that applies to any of your vehicles." : "Select all that apply. They take extra time and care.");
      h += '<div class="qb-options">';
      CFG.problems.forEach(function (p) {
        if (p.inLvl2 && state.condition === "lvl2") return;
        h += optionHTML("checkbox", "qb-problem", p, state.problems.indexOf(p.id) > -1, "+" + money(p.price));
      });
      return h + '</div><p class="qb-skip">None of these? Just tap Next.</p>';
    },
    addons: function () {
      var sv = svc();
      var h = head("Want to add anything?", "Optional extras. Add as many as you like.");
      h += '<div class="qb-options">';
      CFG.addons.forEach(function (a) {
        if (a.needsPaintWork && !(sv.includes.ext && sv.type !== "ceramic")) return; // polish only with a non-ceramic exterior service
        if (a.needsInterior && !sv.includes.int) return;
        if (a.onlyCeramic && sv.type !== "ceramic") return; // only with a ceramic coating package
        var veh = byId(CFG.vehicles, state.vehicle);
        var ap = a.byTier && veh && !veh.custom ? CFG[a.byTier][veh.tier] : a.price;
        h += optionHTML("checkbox", "qb-addon", a, state.addons.indexOf(a.id) > -1, (a.byTier && !(veh && !veh.custom) ? "from " : "+") + money(ap));
      });
      return h + '</div><p class="qb-skip">Nothing extra? Just tap Next.</p>';
    },
    estimate: function () {
      if (state.fleet) return fleetRequest();
      var r = calc(), c = state.contact;
      var h = "";
      if (r.custom) {
        h += head("We need to see it first", "A quick look means an accurate price and no surprises on the day.");
        h += '<div class="qb-callout"><strong>Next step: send us photos.</strong> Text a few photos to <a href="sms:' + CFG.phoneHref + '">' + CFG.phone + '</a>, or just send this request and we\'ll message you to arrange it.</div>';
        if (r.startsAt) h += '<div class="qb-total"><span class="qb-total-label">Starting at</span><span class="qb-total-amt">' + money(r.startsAt) + '<span>+</span></span><span class="qb-time">' + r.timeText + " on site</span></div>";
        h += '<ul class="qb-lines">';
        r.lines.forEach(function (l) { h += "<li><span>" + esc(l.name) + '</span><strong>' + (l.label || (l.price ? "from " + money(l.price) : "")) + "</strong></li>"; });
        h += "</ul>";
      } else {
        h += head("Your estimate", "Based on the answers you gave us.");
        h += '<div class="qb-callout qb-note"><strong>Good to know:</strong> this quote covers what you selected, so you only pay for what you need. If we spot something extra when we arrive, like a heavy salt stain that was not on your quote, we will let you know and you can choose to add it. If you would rather skip it, no problem. We will leave it as is.</div>';
        h += '<div class="qb-total"><span class="qb-total-label">' + (r.varies ? "Starting price" : "Estimated total") + '</span><span class="qb-total-amt">' + money(r.total) + '<span>+</span></span><span class="qb-time">' + r.timeText + " on site</span></div>";
        h += '<ul class="qb-lines">';
        r.lines.forEach(function (l) { h += "<li><span>" + esc(l.name) + "</span><strong>" + (l.label || money(l.price)) + "</strong></li>"; });
        h += "</ul>";
      }
      if (asksBox() && state.box === "yes") h += '<p class="qb-skip">Please have your truck box emptied before we arrive. If there is still stuff in it, a ' + money(CFG.truckBox.emptyFee) + ' trash declutter fee applies.</p>';
      h += '<form class="qb-form" id="qbForm" novalidate><h3 class="qb-form-title">Pick a day <small>(optional)</small></h3>' +
        '<p class="qb-hours">Mon&ndash;Fri 8 am to 5 pm, Saturday 8 am to noon. We will text you to confirm. Your time is not booked until we do.</p>' +
        '<div class="field"><label for="qbDate">Date</label><input id="qbDate" type="date" min="' + isoDay(1) + '" max="' + isoDay(CFG.bookAheadDays) + '" value="' + esc(c.date || "") + '"></div>' +
        '<p class="qb-daynote" id="qbDayNote" role="status"></p>' +
        '<div class="qb-options qb-slots" id="qbSlots" role="group" aria-label="Time of day"></div>' +
        '<h3 class="qb-form-title">Your details</h3>' +
        '<div class="qb-fields">' +
        field("qbName", "Full name *", "text", c.name, "name") + field("qbPhone", "Phone *", "tel", c.phone, "tel") +
        field("qbEmail", "Email *", "email", c.email, "email") +
        field("qbStreet", "Street address *", "text", c.street, "address-line1", "House number and street") +
        field("qbTown", "Town / city *", "text", c.town, "address-level2") +
        field("qbPostal", "Postal code *", "text", c.postal, "postal-code", "A1A 1A1") +
        "</div>" +
        '<div class="field"><label for="qbNotes">Anything else we should know?</label><textarea id="qbNotes" rows="3" placeholder="Make / model, special concerns…">' + esc(c.notes || "") + "</textarea></div>" +
        '<input type="text" id="qbHoney" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">' +
        '<button type="submit" class="btn btn-primary btn-block" id="qbSubmit">' + (r.custom ? "Request my quote" : "Request this quote") + "</button>" +
        '<p class="qb-status" id="qbStatus" role="status"></p>' +
        "</form>";
      return h;
    }
  };

  /* ---------- Express eligibility ---------- */
  function expressVerdict() {
    if (state.exLast === "no" && !CFG.express.allowFirstTime) return "first";
    var problems = state.exIssues.filter(function (id) { return id !== "none"; });
    return problems.length ? "issues" : "";
  }

  function expressResult() {
    var why = expressVerdict(), h = "";
    if (why) {
      h += head(why === "first" ? "Start with a Signature or Ultimate Guard detail" : "Express is not the right fit yet", "");
      h += '<div class="qb-callout">' + (why === "issues"
        ? "<strong>Your vehicle needs more than a maintenance detail.</strong> Express is a light refresh, so we recommend a Signature or Ultimate Guard detail to bring it back. After that, you will qualify for Express rates on your next visits."
        : "<strong>Express is our maintenance program for returning clients.</strong> Because we detail your vehicle first, we know exactly what shape it is in, which keeps maintenance quick and the rate low. To qualify, get a Signature or Ultimate Guard detail first. After that, keep your vehicle maintained at Express rates when you rebook within " + CFG.express.days + " days.") + "</div>" +
        '<button type="button" class="btn btn-primary btn-block" id="qbExQuote">Choose Signature or Ultimate</button>' +
        '<p class="qb-skip"><button type="button" class="qb-edit" id="qbExBack">← Change my answers</button></p>';
      return h;
    }
    var c = state.contact, veh = byId(CFG.vehicles, state.vehicle), hrs = Math.max(1, Math.round(CFG.express.hours[veh.id] * 2) / 2);
    h += head("You may qualify for Express", "We confirm your eligibility before we book.");
    h += '<div class="qb-callout qb-note"><strong>Almost there.</strong> Send your request and we will confirm your Express eligibility and text you a time. If your vehicle needs a lot more, we will recommend a Signature Detail instead. Small extras beyond Express are added at our regular add-on prices, and we check in with you first.</div>';
    h += '<div class="qb-total"><span class="qb-total-label">Express rate</span><span class="qb-total-amt">' + money(CFG.express.prices[veh.id]) + '<span>+</span></span><span class="qb-time">About ' + hrs + "–" + (hrs + 1) + " hrs on site</span></div>";
    h += '<ul class="qb-lines"><li><span>Vehicle</span><strong>' + esc(veh.name) + '</strong></li><li><span>Detailed by us recently</span><strong>' + (state.exLast === "yes" ? "Yes" : "No") + "</strong></li></ul>";
    h += '<form class="qb-form" id="qbForm" novalidate><h3 class="qb-form-title">Your details</h3>' +
      '<div class="qb-fields">' +
      field("qbName", "Full name *", "text", c.name, "name") + field("qbPhone", "Phone *", "tel", c.phone, "tel") +
      field("qbEmail", "Email *", "email", c.email, "email") +
      field("qbStreet", "Street address *", "text", c.street, "address-line1", "House number and street") +
      field("qbTown", "Town / city *", "text", c.town, "address-level2") +
      field("qbPostal", "Postal code *", "text", c.postal, "postal-code", "A1A 1A1") +
      '<div class="field"><label for="qbDate">Preferred date (optional)</label><input id="qbDate" type="date" min="' + isoDay(1) + '" max="' + isoDay(CFG.bookAheadDays) + '" value="' + esc(c.date || "") + '"></div>' +
      "</div>" +
      '<div class="field"><label for="qbNotes">Anything else we should know?</label><textarea id="qbNotes" rows="3" placeholder="When did we last detail your vehicle? Any other details…">' + esc(c.notes || "") + "</textarea></div>" +
      '<input type="text" id="qbHoney" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">' +
      '<button type="submit" class="btn btn-primary btn-block" id="qbSubmit">Request Express Detail</button>' +
      '<p class="qb-status" id="qbStatus" role="status"></p>' +
      "</form>";
    return h;
  }

  function bindExpress() {
    var quote = document.getElementById("qbExQuote");
    if (quote) {
      // Straight to the Signature / Ultimate Guard choice
      quote.addEventListener("click", function () { reset("quote"); state.category = "car"; state.type = "full"; stepIndex = 2; render(true); });
      document.getElementById("qbExBack").addEventListener("click", function () { stepIndex = expressVerdict() === "first" ? 0 : 1; render(true); });
      return;
    }
    var form = document.getElementById("qbForm");
    form.addEventListener("input", readContact);
    form.addEventListener("change", readContact);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      readContact();
      var c = state.contact;
      if (!c.name || !c.phone || !c.email || !c.street || !c.town || !c.postal) {
        return showError("Please fill in your name, phone, email and full address, including your postal code.");
      }
      var postal = cleanPostal(c.postal);
      if (!postal) return showError("Please check your postal code. It should look like A1A 1A1.");
      if (c.date) { var check = dayCheck(c.date, 1); if (!check.ok) return showError(check.note); }
      var veh = byId(CFG.vehicles, state.vehicle), hrs = Math.max(1, Math.round(CFG.express.hours[veh.id] * 2) / 2);
      // Field names must match the hidden "instant-quote" form in index.html.
      send({
        "form-name": "instant-quote", "bot-field": document.getElementById("qbHoney").value,
        "subject": "Express request - " + c.name,
        "request-type": "EXPRESS request (confirm eligibility)",
        "name": c.name, "phone": c.phone, "email": c.email, "address": c.street + ", " + c.town + ", " + postal,
        "preferred-date": c.date ? niceDay(c.date) : "-",
        "category": "Express Detail (maintenance)", "service": "Express Detail", "vehicle": veh.name,
        "recent-detail": state.exLast === "yes" ? "Yes, within " + CFG.express.days + " days" : "No (first time or longer ago)",
        "condition": "No issues reported",
        "estimated-total": money(CFG.express.prices[veh.id]) + "+ (Express rate, if eligible)", "estimated-time": "About " + hrs + "–" + (hrs + 1) + " hrs",
        "notes": c.notes || "-"
      }, c, "Your Express request is in. We will confirm your eligibility and text you a time.");
    });
  }

  /* ---------- fleet request ---------- */
  function names(list, ids) { return ids.map(function (id) { return byId(list, id).name; }).join(", ") || "None"; }

  function fleetAnswers() {
    var cond = state.type === "exterior" ? null : byId(CFG.conditions, state.condition);
    return {
      count: state.count,
      service: svc().name,
      vehicles: names(CFG.fleet.vehicles, state.vehicles),
      condition: cond ? cond.name : "n/a",
      box: !asksBox() ? "n/a" : state.box === "yes" ? "YES, clean them (must be emptied, or " + money(CFG.truckBox.emptyFee) + " declutter per box)" : "No, leave them",
      problems: names(CFG.problems, state.problems),
      addons: names(CFG.addons, state.addons)
    };
  }

  function fleetRequest() {
    var c = state.contact, a = fleetAnswers();
    var rows = [["Vehicles", a.count], ["Service", a.service], ["Types", a.vehicles]];
    if (a.condition !== "n/a") rows.push(["Inside", a.condition], ["Extra problems", a.problems]);
    if (asksBox()) rows.push(["Truck boxes", state.box === "yes" ? "Clean them" : "Leave them"]);
    rows.push(["Add-ons", a.addons]);
    var h = head("Your fleet request", "Check your answers, then tell us about your business.");
    h += '<div class="qb-callout qb-note"><strong>Fleet pricing is quoted for your business.</strong> Send this and we will get back to you with your volume price. Nothing is booked until you approve it.</div>';
    h += '<ul class="qb-lines">' + rows.map(function (r) { return "<li><span>" + r[0] + "</span><strong>" + esc(r[1]) + "</strong></li>"; }).join("") + "</ul>";
    if (asksBox() && state.box === "yes") h += '<p class="qb-skip">Please have the truck boxes emptied before we arrive. A ' + money(CFG.truckBox.emptyFee) + ' trash declutter fee applies for each box that still has stuff in it.</p>';
    h += '<form class="qb-form" id="qbForm" novalidate><h3 class="qb-form-title">Your business</h3>' +
      '<div class="qb-fields">' +
      field("qbBusiness", "Company / business name *", "text", c.business, "organization") +
      field("qbName", "Contact name *", "text", c.name, "name") + field("qbPhone", "Phone *", "tel", c.phone, "tel") +
      field("qbEmail", "Email *", "email", c.email, "email") +
      field("qbStreet", "Where are the vehicles? *", "text", c.street, "address-line1", "Street address") +
      field("qbTown", "Town / city *", "text", c.town, "address-level2") +
      field("qbPostal", "Postal code *", "text", c.postal, "postal-code", "A1A 1A1") +
      '<div class="field"><label for="qbOften">How often?</label><select id="qbOften">' +
      CFG.fleet.howOften.map(function (o) { return "<option" + (c.often === o ? " selected" : "") + ">" + o + "</option>"; }).join("") +
      "</select></div>" +
      '<div class="field"><label for="qbDate">Preferred start date (optional)</label><input id="qbDate" type="date" min="' + isoDay(1) + '" max="' + isoDay(CFG.bookAheadDays) + '" value="' + esc(c.date || "") + '"></div>' +
      "</div>" +
      '<div class="field"><label for="qbNotes">Anything else we should know?</label><textarea id="qbNotes" rows="3" placeholder="How many of each vehicle, best time to work on them…">' + esc(c.notes || "") + "</textarea></div>" +
      '<input type="text" id="qbHoney" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">' +
      '<button type="submit" class="btn btn-primary btn-block" id="qbSubmit">Request my fleet quote</button>' +
      '<p class="qb-status" id="qbStatus" role="status"></p>' +
      "</form>";
    return h;
  }

  function bindFleetForm() {
    var form = document.getElementById("qbForm");
    form.addEventListener("input", readContact);
    form.addEventListener("change", readContact);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      readContact();
      var c = state.contact;
      if (!c.business || !c.name || !c.phone || !c.email || !c.street || !c.town || !c.postal) {
        return showError("Please fill in your business name, contact name, phone, email and full address, including your postal code.");
      }
      var postal = cleanPostal(c.postal);
      if (!postal) return showError("Please check your postal code. It should look like A1A 1A1.");
      if (c.date) {
        var check = dayCheck(c.date, 1);
        if (!check.ok) return showError(check.note);
      }
      var a = fleetAnswers();
      // Field names must match the hidden "instant-quote" form in index.html.
      send({
        "form-name": "instant-quote", "bot-field": document.getElementById("qbHoney").value,
        "subject": "FLEET quote request - " + c.business + " (" + a.count + " vehicles)",
        "request-type": "FLEET quote (needs your price)",
        "business-name": c.business, "number-of-vehicles": a.count, "how-often": c.often,
        "name": c.name, "phone": c.phone, "email": c.email, "address": c.street + ", " + c.town + ", " + postal,
        "preferred-date": c.date ? niceDay(c.date) : "-",
        "category": "Fleet", "service": a.service, "vehicle": a.vehicles, "condition": a.condition, "truck-box": a.box,
        "extra-problems": a.problems, "add-ons": a.addons,
        "notes": c.notes || "-"
      }, c, "Your fleet request is in. We'll get back to you with your volume price.");
    });
  }

  function showError(text) {
    var status = document.getElementById("qbStatus");
    status.textContent = text; status.setAttribute("data-state", "error");
  }

  // Returns "A1A 1A1", or "" if it is not a Canadian postal code.
  function cleanPostal(value) {
    var p = value.toUpperCase().replace(/[\s-]/g, "");
    return /^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(p) ? p.slice(0, 3) + " " + p.slice(3) : "";
  }

  function send(data, c, thanks) {
    var status = document.getElementById("qbStatus");
    var btn = document.getElementById("qbSubmit"); btn.disabled = true;
    status.textContent = "Sending your request…"; status.removeAttribute("data-state");
    fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(data).toString() })
      .then(function (res) {
        if (!res.ok) throw new Error("Form responded with " + res.status);
        body.innerHTML = head("Thanks, " + c.name.split(" ")[0] + "!", "") +
          '<div class="qb-callout">' + thanks + "</div>" +
          '<button type="button" class="btn btn-outline-dark" id="qbDone">Close</button>';
        labelEl.textContent = "Sent"; barEl.style.width = "100%";
        document.getElementById("qbRunning").hidden = true;
        document.getElementById("qbDone").addEventListener("click", close);
        var t = document.getElementById("qbTitle"); t.setAttribute("tabindex", "-1"); t.focus();
      })
      .catch(function () {
        showError("Sorry, your request didn't send. Your answers are still here, so please try again, or text us at " + CFG.phone + ".");
        btn.disabled = false;
      });
  }

  /* ---------- booking day and time ---------- */
  function isoDay(offset) {
    var d = new Date(); d.setDate(d.getDate() + offset);
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function toDate(iso) { var p = iso.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function niceDay(iso) { return toDate(iso).toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric", year: "numeric" }); }

  // Which start times work for this day and this job length.
  function dayCheck(iso, hours) {
    var none = { am: false, pm: false };
    if (!iso) return { slots: null, note: "", ok: true };
    if (iso < isoDay(1) || iso > isoDay(CFG.bookAheadDays)) return { slots: none, note: "Please pick a date from tomorrow up to " + CFG.bookAheadDays + " days ahead.", ok: false };
    var day = toDate(iso).getDay();
    if (day === 0) return { slots: none, note: "We are closed on Sundays. Please pick another day.", ok: false };
    if (CFG.closedDates.indexOf(iso) > -1) return { slots: none, note: "We are closed that day. Please pick another one.", ok: false };
    if (day === 6) {
      if (hours > 4) return { slots: none, note: "This job takes longer than our Saturday hours. Please pick a weekday.", ok: false };
      return { slots: { am: true, pm: false }, note: "Saturdays are mornings only.", ok: true };
    }
    if (hours > 9) return { slots: { am: true, pm: false }, note: "This job may run into a second day. We will confirm the schedule with you.", ok: true };
    if (hours > 4) return { slots: { am: true, pm: false }, note: "A job this size needs a morning start.", ok: true };
    return { slots: { am: true, pm: true }, note: "", ok: true };
  }

  function updateSlots() {
    var r = calc(), date = document.getElementById("qbDate").value, check = dayCheck(date, r.hours);
    var box = document.getElementById("qbSlots"), note = document.getElementById("qbDayNote");
    if (!check.slots || !check.slots[state.contact.slot]) state.contact.slot = "";
    note.textContent = check.note;
    note.setAttribute("data-state", check.ok ? "" : "error");
    box.innerHTML = !check.slots || !check.ok ? "" : CFG.slots.map(function (sl) {
      return optionHTML("radio", "qb-time", { id: sl.id, name: sl.name, desc: sl.desc, disabled: !check.slots[sl.id] }, state.contact.slot === sl.id, "");
    }).join("");
    updateSubmitLabel();
  }

  function updateSubmitLabel() {
    var r = calc(), booking = !!(document.getElementById("qbDate").value && state.contact.slot);
    document.getElementById("qbSubmit").textContent = r.custom ? "Request my quote" : booking ? "Request this booking" : "Request this quote";
  }

  function field(id, label, type, val, ac, ph) {
    return '<div class="field"><label for="' + id + '">' + label + '</label><input id="' + id + '" type="' + type + '" autocomplete="' + ac + '" value="' + esc(val || "") + '"' + (ph ? ' placeholder="' + ph + '"' : "") + "></div>";
  }

  function canAdvance(step) {
    if (step === "exlast") return !!state.exLast;
    if (step === "exissues") return state.exIssues.length > 0;
    if (step === "exvehicle") return !!state.vehicle;
    if (step === "count") return validCount();
    if (step === "fleet") return state.vehicles.length > 0;
    if (step === "category") return !!state.category;
    if (step === "type") return !!state.type;
    if (step === "correction") return !!state.correction;
    if (step === "keep") return !!state.keep;
    if (step === "tier") return !!state.service;
    if (step === "vehicle") return !!state.vehicle;
    if (step === "box") return !!state.box;
    if (step === "condition") return !!state.condition;
    return true;
  }

  function render(focusTitle) {
    var list = steps();
    if (stepIndex >= list.length) stepIndex = list.length - 1;
    var step = list[stepIndex];
    body.innerHTML = renderers[step]();
    labelEl.textContent = "Step " + (stepIndex + 1) + " of " + list.length;
    barEl.style.width = ((stepIndex + 1) / list.length * 100) + "%";
    btnBack.hidden = stepIndex === 0;
    btnNext.disabled = !canAdvance(step);
    nav.style.display = step === "estimate" || step === "exresult" ? "none" : "";
    if (step === "estimate" || step === "exresult") document.getElementById("qbRunning").hidden = true;
    else updateRunning();
    body.scrollTop = 0;
    if (focusTitle) { var t = document.getElementById("qbTitle"); if (t) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); } }
    if (step === "estimate") { if (state.fleet) bindFleetForm(); else bindForm(); showBack(); }
    else if (step === "exresult") { bindExpress(); if (document.getElementById("qbForm")) showBack(); }
  }

  // On the estimate step the nav is hidden, so add an inline back link.
  function showBack() {
    var a = document.createElement("button");
    a.type = "button"; a.className = "qb-edit"; a.textContent = "← Change my answers";
    a.addEventListener("click", function () { stepIndex = Math.max(0, steps().length - 2); render(true); });
    body.insertBefore(a, body.firstChild);
  }

  /* ---------- events ---------- */
  function clearFrom(level) {
    // level: "category" | "type" | "service"
    if (level === "category") { state.type = null; state.vehicle = null; }
    if (level === "category" || level === "type") { state.correction = null; state.keep = null; }
    if (level === "category" || level === "type") state.service = null;
    state.box = null; state.condition = null; state.problems = []; state.addons = [];
  }

  body.addEventListener("change", function (e) {
    var t = e.target; if (!t || !t.name) return;
    if (t.name === "qb-category") {
      if (state.category !== t.value) {
        clearFrom("category"); state.category = t.value;
        if (t.value === "sxs") state.service = "sxs";
      }
    } else if (t.name === "qb-type") {
      if (state.type !== t.value) {
        clearFrom("type"); state.type = t.value;
        var type = byId(CFG.carTypes, t.value);
        if (type.tiers.length === 1) state.service = type.tiers[0];
      }
    } else if (t.name === "qb-correction") {
      var wasNone = state.correction === "none";
      state.correction = t.value;
      if (t.value === "none") state.service = "ceramic2";      // 5-year+ needs correction
      else if (wasNone || !state.service) state.service = null; // make them pick a coating
    } else if (t.name === "qb-keep") {
      state.keep = t.value;
    } else if (t.name === "qb-service") {
      if (state.service !== t.value) { clearFrom("service"); state.service = t.value; }
    } else if (t.name === "qb-vehicle") state.vehicle = t.value;
    else if (t.name === "qb-box") state.box = t.value;
    else if (t.name === "qb-exlast") state.exLast = t.value;
    else if (t.name === "qb-exvehicle") state.vehicle = t.value;
    else if (t.name === "qb-exissue") {
      // "None of these" cannot be combined with the others
      var rest = state.exIssues.filter(function (id) { return id !== t.value && id !== "none"; });
      state.exIssues = !t.checked ? rest : t.value === "none" ? ["none"] : rest.concat(t.value);
      body.querySelectorAll('input[name="qb-exissue"]').forEach(function (box) { box.checked = state.exIssues.indexOf(box.value) > -1; });
    }
    else if (t.name === "qb-count") state.count = t.value.trim();
    else if (t.name === "qb-fleetvehicle") {
      var at = state.vehicles.indexOf(t.value);
      if (t.checked && at === -1) state.vehicles.push(t.value); else if (!t.checked && at > -1) state.vehicles.splice(at, 1);
    }
    else if (t.name === "qb-condition") {
      state.condition = t.value;
      if (byId(conds(), t.value).custom) state.problems = [];
      else if (t.value === "lvl2") state.problems = state.problems.filter(function (id) { return !byId(CFG.problems, id).inLvl2; });
    }
    else if (t.name === "qb-problem" || t.name === "qb-addon") {
      var arr = t.name === "qb-problem" ? state.problems : state.addons, i = arr.indexOf(t.value);
      if (t.checked && i === -1) arr.push(t.value); else if (!t.checked && i > -1) arr.splice(i, 1);
    }
    btnNext.disabled = !canAdvance(steps()[stepIndex]);
    updateRunning();
  });

  // The vehicle count should enable "Next" while it is being typed.
  body.addEventListener("input", function (e) {
    if (e.target.name !== "qb-count") return;
    state.count = e.target.value.trim();
    btnNext.disabled = !validCount();
  });

  btnNext.addEventListener("click", function () {
    if (!canAdvance(steps()[stepIndex])) return;
    stepIndex = Math.min(stepIndex + 1, steps().length - 1);
    render(true);
  });
  btnBack.addEventListener("click", function () { stepIndex = Math.max(0, stepIndex - 1); render(true); });

  function readContact() {
    var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };
    state.contact = { business: g("qbBusiness"), often: g("qbOften"), name: g("qbName"), phone: g("qbPhone"), email: g("qbEmail"), street: g("qbStreet"), town: g("qbTown"), postal: g("qbPostal"), date: g("qbDate"), slot: state.contact.slot || "", notes: g("qbNotes") };
  }

  function bindForm() {
    var form = document.getElementById("qbForm");
    form.addEventListener("input", readContact);
    form.addEventListener("change", function (e) {
      if (e.target.id === "qbDate") { readContact(); updateSlots(); }
      else if (e.target.name === "qb-time") { state.contact.slot = e.target.value; updateSubmitLabel(); }
    });
    updateSlots();
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      readContact();
      var c = state.contact, status = document.getElementById("qbStatus");
      if (!c.name || !c.phone || !c.email || !c.street || !c.town || !c.postal) {
        status.textContent = "Please fill in your name, phone, email and full address, including your postal code.";
        status.setAttribute("data-state", "error"); return;
      }
      var postal = cleanPostal(c.postal);
      if (!postal) return showError("Please check your postal code. It should look like A1A 1A1.");
      var check = dayCheck(c.date, calc().hours);
      if (c.date && (!check.ok || !c.slot)) {
        status.textContent = !check.ok ? check.note : "Please choose a time of day, or clear the date.";
        status.setAttribute("data-state", "error"); return;
      }
      var slot = c.date ? byId(CFG.slots, c.slot) : null;
      var r = calc(), sv = svc(), veh = byId(sizes(), state.vehicle), cond = byId(conds(), state.condition), cat = byId(CFG.categories, state.category);
      // Field names must match the hidden "instant-quote" form in index.html.
      var data = {
        "form-name": "instant-quote", "bot-field": document.getElementById("qbHoney").value,
        "subject": (slot ? "Booking request - " : "Instant quote request - ") + sv.name + " - " + c.name,
        "request-type": slot ? "BOOKING (needs your confirmation)" : "Quote only",
        "name": c.name, "phone": c.phone, "email": c.email, "address": c.street + ", " + c.town + ", " + postal, "preferred-date": slot ? niceDay(c.date) : "-", "preferred-time": slot ? slot.name + " (" + slot.desc.toLowerCase() + ")" : "-",
        "category": cat.name, "service": sv.name,
        "plans-to-keep": state.keep ? byId(CFG.keepOptions, state.keep).name : "n/a",
        "paint-correction": state.correction ? byId(CFG.corrections, state.correction).name : "n/a",
        "vehicle": veh.name, "condition": cond ? cond.name : "n/a",
        "truck-box": !asksBox() ? "n/a" : state.box === "yes" ? "YES, clean it (must be emptied, or " + money(CFG.truckBox.emptyFee) + " declutter)" : "No, leave it",
        "extra-problems": names(CFG.problems, state.problems), "add-ons": names(CFG.addons, state.addons),
        "estimated-total": r.custom ? (r.startsAt ? "From " + money(r.startsAt) + ". " : "") + "Needs a look first (photos)" : money(r.total) + "+",
        "estimated-time": r.timeText, "needs-inspection": r.custom ? "YES" : "No",
        "notes": c.notes || "-"
      };
      send(data, c, slot
        ? "Your request for <strong>" + esc(niceDay(c.date)) + ", " + slot.name.toLowerCase() + "</strong> is in. <strong>It is not confirmed yet.</strong> We will text you to confirm."
        : "Your request is in. We'll get back to you soon with " + (r.custom ? "next steps for a quick look." : "your confirmed price and available times."));
    });
  }

  /* ---------- open / close ---------- */
  function open(mode) {
    lastFocus = document.activeElement;
    reset(mode);
    modal.hidden = false; document.body.style.overflow = "hidden";
    render(true);
  }
  function close() {
    modal.hidden = true; document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll(".qb-open").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); open("quote"); });
  });
  document.querySelectorAll(".qb-fleet-open").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); open("fleet"); });
  });
  document.querySelectorAll(".qb-express-open").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); open("express"); });
  });
  btnClose.addEventListener("click", close);
  modal.querySelectorAll("[data-qb-close]").forEach(function (el) { el.addEventListener("click", close); });
  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "Tab") { // keep focus inside the dialog
      var f = modal.querySelectorAll("button:not([disabled]):not([hidden]), input:not([tabindex='-1']), textarea, a[href]");
      f = Array.prototype.filter.call(f, function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
