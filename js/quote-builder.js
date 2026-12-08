/* Apex Guard Detailing — instant quote builder
 * ---------------------------------------------------------------
 * EDIT PRICES / TIMES HERE. Everything the customer sees (cards,
 * estimate, hours) is generated from this table.
 *   price = dollars ("starting at")   hours = estimated labour time
 * ---------------------------------------------------------------*/
(function () {
  "use strict";

  var CFG = {
    /* false = prices stay hidden on the choice screens; the customer sees the full breakdown at the end.
       Set to true to show "from $X" / "+$X" tags on every option. */
    showPrices: false,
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
        desc: "Adds clay bar, ceramic sealant and full steam cleaning.", hours: 4, includes: { ext: true, int: true },
        /* Rule: Signature + $160. */
        prices:  { sedan: 379, suv: 419, threerow: 459, midtruck: 419, fulltruck: 459, minivan: 479 },
        hoursBy: { sedan: 4,   suv: 5,   threerow: 5.5, midtruck: 5.5, fulltruck: 6,   minivan: 6.5 } },
      /* Interior + exterior prices and durations come straight from the Square catalog. */
      { id: "interior",  cat: "car", type: "detail",  name: "Interior Detail",
        desc: "Vacuum, spot treatment, leather or cloth seats cleaned, every surface and vent.", hours: 2.5, includes: { ext: false, int: true },
        prices:  { sedan: 149, suv: 179, threerow: 209, midtruck: 179, fulltruck: 209, minivan: 229 },
        hoursBy: { sedan: 2.5, suv: 3,   threerow: 3.5, midtruck: 3.5, fulltruck: 4,   minivan: 4.5 } },
      { id: "exterior",  cat: "car", type: "detail",  name: "Signature Exterior Detail",
        desc: "Hand wash, wheel and tire clean, foam-cannon spray wax for a hydrophobic finish.", hours: 1, includes: { ext: true, int: false },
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
    /* "What does your inside need?" Level 1 is the package price. Level 2 is +$100
       (+$50 on Ultimate Guard, which already includes shampoo and steam). Level 3 starts at $599. */
    conditions: [
      { id: "lvl1", name: "Level 1: Regular detail", price: 0, hours: 0,
        desc: "For vehicles in average condition. Not a restoration for neglected vehicles.",
        bullets: ["Light dust and everyday dirt", "A few crumbs, some sand on the mats", "No heavy stains or thick pet hair"] },
      { id: "lvl2", name: "Level 2: Deep clean & reset", price: 100, hours: 1.5,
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
      { id: "salt",   name: "Salt stains",           desc: "White salt marks on carpets and mats", price: 30, hours: 0.5 },
      { id: "pet",    inLvl2: true, name: "Pet hair",              desc: "Embedded hair in carpets and seats",    price: 40, hours: 0.75 },
      { id: "stains", inLvl2: true, name: "Heavy stains or spills", desc: "Coffee, food, kids' mess, set-in marks", price: 40, hours: 0.75 },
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
    addons: [
      { id: "polish",     name: "Machine polish paint enhancement", desc: "Removes swirls and light scratches.", price: 249, byTier: "oneStep", hours: 3, needsPaintWork: true },
      { id: "childseat",  name: "Child seat cleaning",              desc: "Vacuumed and spot-cleaned, crumbs and spills removed.", price: 29, hours: 0.5, needsInterior: true },
      { id: "headlights", name: "Headlight restoration",            desc: "Clears cloudy, yellowed headlights.",  price: 99,  hours: 1 },
      { id: "engine",     name: "Engine bay detail",                desc: "Degreased, cleaned and dressed.",      price: 49,  hours: 0.5 },
      { id: "saltrinse",  name: "Undercarriage salt rinse",         desc: "Flushes road salt from the underbody.", price: 29,  hours: 0.25 }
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

  function reset() {
    state = { category: null, type: null, correction: null, keep: null, service: null, vehicle: null, box: null, condition: null, problems: [], addons: [], contact: {} };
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
    return CFG.truckBox.services.indexOf(state.service) > -1 && CFG.truckBox.vehicles.indexOf(state.vehicle) > -1;
  }

  function steps() {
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

  /* ---------- rendering ---------- */
  function optionHTML(type, name, o, checked, priceText) {
    if (!CFG.showPrices) priceText = "";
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
    category: function () {
      var h = head("What are we detailing?", "Pick one and we'll tailor the questions.");
      h += '<div class="qb-options">';
      CFG.categories.forEach(function (c) { h += optionHTML("radio", "qb-category", c, state.category === c.id, ""); });
      return h + "</div>";
    },
    type: function () {
      var h = head("What kind of service?", "Choose what you need. You can add extras later.");
      h += '<div class="qb-options">';
      CFG.carTypes.forEach(function (t) { h += optionHTML("radio", "qb-type", t, state.type === t.id, "from " + money(lowestPrice(t.tiers))); });
      return h + "</div>";
    },
    correction: function () {
      var h = head("How's your paint looking?", "We only correct paint we are about to protect, so correction is always finished with a ceramic coating.");
      h += '<div class="qb-options">';
      CFG.corrections.forEach(function (c) { h += optionHTML("radio", "qb-correction", c, state.correction === c.id, ""); });
      return h + '</div><p class="qb-skip">Want the 5-year+ coating? It needs paint correction first, so pick one of the two correction options. Not sure which? Choose the closest one. We check your paint in person and you approve the price before we start.</p>';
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
        h += optionHTML("radio", "qb-service", sv, state.service === sv.id, sv.comingSoon ? "" : "from " + money(lowestOf(sv)));
      });
      h += "</div>";
      if (rec && byId(CFG.services, rec).comingSoon) h += '<p class="qb-skip">The 8-year+ coating would suit you best, and it is coming soon. The 5-year+ is our longest option today.</p>';
      return h;
    },
    vehicle: function () {
      var sxs = state.category === "sxs";
      var h = head(sxs ? "What are you bringing out?" : "What are you driving?", sxs ? "Bigger machines take more time." : "Bigger vehicles take more time and product.");
      h += '<div class="qb-options">';
      sizes().forEach(function (v) { h += optionHTML("radio", "qb-vehicle", v, state.vehicle === v.id, ""); });
      return h + "</div>";
    },
    box: function () {
      var h = head("Need your truck box cleaned?", "Lots of trucks carry work gear, so we only clean the box if you ask us to.");
      h += '<div class="qb-options">';
      CFG.truckBox.options.forEach(function (o) {
        h += optionHTML("radio", "qb-box", o, state.box === o.id, "");
      });
      return h + "</div>";
    },
    condition: function () {
      var sxs = state.category === "sxs";
      var h = head(sxs ? "How dirty is it?" : "What does your inside need?", sxs ? "Be honest. It helps us quote accurately and avoid surprises." : "Pick the level that sounds most like your vehicle.");
      h += '<div class="qb-options">';
      conds().forEach(function (c) {
        h += optionHTML("radio", "qb-condition", c, state.condition === c.id,
          c.custom ? "Quote after photos" : (c.price ? "+" + money(c.price) : "Included"));
      });
      return h + '</div><p class="qb-skip">Not sure? Choose the heavier level. We confirm the condition when we arrive, and you always approve the price before we start.</p>';
    },
    problems: function () {
      var h = head("Any of these?", "Select all that apply. They take extra time and care.");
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
        h += optionHTML("checkbox", "qb-addon", a, state.addons.indexOf(a.id) > -1, "+" + money(a.price));
      });
      return h + '</div><p class="qb-skip">Nothing extra? Just tap Next.</p>';
    },
    estimate: function () {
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
    nav.style.display = step === "estimate" ? "none" : "";
    body.scrollTop = 0;
    if (focusTitle) { var t = document.getElementById("qbTitle"); if (t) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); } }
    if (step === "estimate") { bindForm(); showBack(); }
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
  });

  btnNext.addEventListener("click", function () {
    if (!canAdvance(steps()[stepIndex])) return;
    stepIndex = Math.min(stepIndex + 1, steps().length - 1);
    render(true);
  });
  btnBack.addEventListener("click", function () { stepIndex = Math.max(0, stepIndex - 1); render(true); });

  function readContact() {
    var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };
    state.contact = { name: g("qbName"), phone: g("qbPhone"), email: g("qbEmail"), street: g("qbStreet"), town: g("qbTown"), postal: g("qbPostal"), date: g("qbDate"), slot: state.contact.slot || "", notes: g("qbNotes") };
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
      var postal = c.postal.toUpperCase().replace(/[\s-]/g, "");
      if (!/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(postal)) {
        status.textContent = "Please check your postal code. It should look like A1A 1A1.";
        status.setAttribute("data-state", "error"); return;
      }
      var check = dayCheck(c.date, calc().hours);
      if (c.date && (!check.ok || !c.slot)) {
        status.textContent = !check.ok ? check.note : "Please choose a time of day, or clear the date.";
        status.setAttribute("data-state", "error"); return;
      }
      var slot = c.date ? byId(CFG.slots, c.slot) : null;
      var r = calc(), sv = svc(), veh = byId(sizes(), state.vehicle), cond = byId(conds(), state.condition), cat = byId(CFG.categories, state.category);
      var names = function (list, ids) { return ids.map(function (id) { return byId(list, id).name; }).join(", ") || "None"; };
      // Field names must match the hidden "instant-quote" form in index.html.
      var data = {
        "form-name": "instant-quote", "bot-field": document.getElementById("qbHoney").value,
        "subject": (slot ? "Booking request - " : "Instant quote request - ") + sv.name + " - " + c.name,
        "request-type": slot ? "BOOKING (needs your confirmation)" : "Quote only",
        "name": c.name, "phone": c.phone, "email": c.email, "address": c.street + ", " + c.town + ", " + postal.slice(0, 3) + " " + postal.slice(3), "preferred-date": slot ? niceDay(c.date) : "-", "preferred-time": slot ? slot.name + " (" + slot.desc.toLowerCase() + ")" : "-",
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
      var btn = document.getElementById("qbSubmit"); btn.disabled = true;
      status.textContent = "Sending your request…"; status.removeAttribute("data-state");
      fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(data).toString() })
        .then(function (res) {
          if (!res.ok) throw new Error("Form responded with " + res.status);
          body.innerHTML = head("Thanks, " + c.name.split(" ")[0] + "!", "") +
            '<div class="qb-callout">' + (slot
              ? "Your request for <strong>" + esc(niceDay(c.date)) + ", " + slot.name.toLowerCase() + "</strong> is in. <strong>It is not confirmed yet.</strong> We will text you to confirm."
              : "Your request is in. We'll get back to you soon with " + (r.custom ? "next steps for a quick look." : "your confirmed price and available times.")) + "</div>" +
            '<button type="button" class="btn btn-outline-dark" id="qbDone">Close</button>';
          labelEl.textContent = "Sent"; barEl.style.width = "100%";
          document.getElementById("qbDone").addEventListener("click", close);
          var t = document.getElementById("qbTitle"); t.setAttribute("tabindex", "-1"); t.focus();
        })
        .catch(function () {
          status.textContent = "Sorry, your request didn't send. Your answers are still here, so please try again, or text us at " + CFG.phone + ".";
          status.setAttribute("data-state", "error"); btn.disabled = false;
        });
    });
  }

  /* ---------- open / close ---------- */
  function open() {
    lastFocus = document.activeElement;
    reset();
    modal.hidden = false; document.body.style.overflow = "hidden";
    render(true);
  }
  function close() {
    modal.hidden = true; document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll(".qb-open").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); open(); });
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
