/* Masse Barber · massebarber.com */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var WA_NUMBER = "6281373183231";
  var TZ = "Asia/Makassar"; // Bali time (WITA)
  var OPEN_H = 9, CLOSE_H = 22, LAST_BOOKING_H = 21;

  // Price zones: driving distance from the studio in Munggu.
  // Edit prices and areas here; the price rings, tabs and booking form all read from this list.
  var ZONES = [
    { id: "z1", price: 300, km: "Up to 5 km", note: "Also the price for cuts at the studio.",
      areas: ["Munggu", "Pererenan", "Tumbak Bayuh", "Echo Beach", "Babakan", "Seseh"] },
    { id: "z2", price: 350, km: "5 to 10 km",
      areas: ["Canggu (Batu Bolong)", "Berawa", "Umalas", "Cemagi", "Tanah Lot", "Kedungu", "Kerobokan", "Dalung"] },
    { id: "z3", price: 400, km: "10 to 25 km",
      areas: ["Seminyak", "Petitenget", "Legian", "Kuta", "Denpasar", "Sanur", "Tabanan", "Mengwi", "Airport area"] },
    { id: "z4", price: 500, km: "25 to 40 km",
      areas: ["Jimbaran", "Nusa Dua", "Uluwatu", "Ubud"] }
  ];

  // Landmarks drawn on the rings: [name, zone index, compass bearing from the studio in degrees]
  var LANDMARKS = [
    ["Pererenan", 0, 212], ["Echo Beach", 0, 150],
    ["Berawa", 1, 140], ["Tanah Lot", 1, 268], ["Kedungu", 1, 300],
    ["Seminyak", 2, 152], ["Sanur", 2, 112], ["Tabanan", 2, 330], ["Denpasar", 2, 80],
    ["Uluwatu", 3, 192], ["Ubud", 3, 48], ["Nusa Dua", 3, 150]
  ];

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function rupiah(k) { return "Rp " + (k * 1000).toLocaleString("id-ID"); }
  function balinow() {
    var parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    return { date: o.year + "-" + o.month + "-" + o.day, h: parseInt(o.hour, 10), m: parseInt(o.minute, 10) };
  }
  function waLink(text) { return "https://wa.me/" + WA_NUMBER + (text ? "?text=" + encodeURIComponent(text) : ""); }

  /* Colour modes: Dark always loads first; Day and Night are a choice for this visit only (not saved) */
  var root = document.documentElement, themeMeta = $('meta[name="theme-color"]');
  var MODE_BG = { dark: "#040405", day: "#62666E", night: "#01000E" };
  $$("[data-set-mode]").forEach(function (b) {
    b.addEventListener("click", function () {
      var m = b.getAttribute("data-set-mode");
      if (m === "dark") root.removeAttribute("data-mode"); else root.setAttribute("data-mode", m);
      $$("[data-set-mode]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      if (themeMeta) themeMeta.setAttribute("content", MODE_BG[m]);
    });
  });

  /* Ambient light: --p runs 0 to 1 down the page; CSS drifts the background glow with it */
  var ticking = false;
  function setProgress() {
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    root.style.setProperty("--p", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
  }
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(setProgress); } }, { passive: true });
    setProgress();
  }

  /* Section sheen runs only while the section is on screen */
  if ("IntersectionObserver" in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle("live", en.isIntersecting); });
    }, { threshold: 0.15 });
    $$(".sheen").forEach(function (s) { sio.observe(s); });
  }

  /* Header + mobile menu */
  var header = $("[data-header]");
  function onScroll() { header.classList.toggle("is-solid", window.scrollY > 12); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var toggle = $("[data-menu-toggle]"), menu = $("[data-menu]");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    $(".sr-only", toggle).textContent = open ? "Close menu" : "Open menu";
    menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    header.classList.toggle("is-solid", open || window.scrollY > 12);
  }
  toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); toggle.focus(); } });
  window.matchMedia("(min-width: 961px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });

  /* Open now */
  var openEl = $("[data-open-now]");
  if (openEl) {
    var n = balinow();
    var isOpen = n.h >= OPEN_H && n.h < CLOSE_H;
    openEl.textContent = isOpen ? "Open now" : "Closed now";
    openEl.classList.toggle("is-closed", !isOpen);
    openEl.hidden = false;
  }

  /* Videos: hero picks a landscape or portrait cut; every [data-autoplay] video plays only while visible */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero = $("[data-hero]");
  if (hero) {
    var mq = window.matchMedia("(max-width: 960px)");
    var setHero = function () {
      var k = mq.matches ? "portrait" : "landscape";
      if (hero.dataset.current === k) return;
      hero.dataset.current = k;
      hero.poster = hero.dataset["poster" + k.charAt(0).toUpperCase() + k.slice(1)];
      hero.src = hero.dataset["src" + k.charAt(0).toUpperCase() + k.slice(1)];
      if (!reduce) { var pp = hero.play(); if (pp && pp.catch) pp.catch(function () {}); }
    };
    setHero();
    mq.addEventListener("change", setHero);
  }
  var vids = $$("[data-autoplay]");
  if (reduce) { vids.forEach(function (v) { v.controls = true; }); }
  else if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { if (v.preload === "none") v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
        else v.pause();
      });
    }, { threshold: 0.2, rootMargin: "120px 0px" });
    vids.forEach(function (v) { io.observe(v); });
  } else { vids.forEach(function (v) { v.play(); }); }

  /* Price rings + zone tabs */
  var svg = $("[data-rings]"), tabs = $("[data-zone-tabs]"), panel = $("[data-zone-panel]");
  var NS = "http://www.w3.org/2000/svg";
  var C = 200, R = [34, 76, 116, 156, 194];
  function el(name, attrs, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function annulus(r1, r2) {
    return "M" + (C - r2) + "," + C + " a" + r2 + "," + r2 + " 0 1,0 " + (2 * r2) + ",0 a" + r2 + "," + r2 + " 0 1,0 " + (-2 * r2) + ",0 Z " +
           "M" + (C - r1) + "," + C + " a" + r1 + "," + r1 + " 0 1,1 " + (2 * r1) + ",0 a" + r1 + "," + r1 + " 0 1,1 " + (-2 * r1) + ",0 Z";
  }
  function selectZone(i, focus) {
    $$(".ring", svg).forEach(function (r, j) { r.classList.toggle("is-active", j === i); r.setAttribute("aria-pressed", String(j === i)); });
    $$(".zone-tab", tabs).forEach(function (t, j) { t.setAttribute("aria-selected", String(j === i)); t.tabIndex = j === i ? 0 : -1; if (j === i && focus) t.focus(); });
    var z = ZONES[i];
    panel.innerHTML = "";
    var h = document.createElement("h3");
    h.innerHTML = z.price + "K <span>" + z.km + " from the studio</span>";
    panel.appendChild(h);
    var ul = document.createElement("ul"); ul.className = "areas";
    z.areas.forEach(function (a) { var li = document.createElement("li"); li.textContent = a; ul.appendChild(li); });
    panel.appendChild(ul);
    if (z.note) { var p = document.createElement("p"); p.className = "muted small"; p.style.marginTop = "12px"; p.textContent = z.note; panel.appendChild(p); }
  }
  if (svg && tabs && panel) {
    // north marker
    svg.appendChild(el("text", { x: C, y: 0, class: "ring-km", "text-anchor": "middle" }, "N"));
    ZONES.forEach(function (z, i) {
      var r1 = R[i], r2 = R[i + 1], mid = (r1 + r2) / 2;
      var ring = el("path", { d: annulus(r1, r2), "fill-rule": "evenodd", class: "ring", tabindex: "0", role: "button",
        "aria-label": z.price + "K, " + z.km + " from the studio" });
      ring.addEventListener("click", function () { selectZone(i); });
      ring.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectZone(i); } });
      svg.appendChild(ring);
      var g = el("g", { class: "ring-label" });
      g.appendChild(el("text", { x: C, y: C - mid + 2, class: "ring-price" }, z.price + "K"));
      g.appendChild(el("text", { x: C, y: C - mid + 13, class: "ring-km" }, z.km.replace("Up to ", "≤ ").replace(" to ", "–")));
      svg.appendChild(g);

      var b = document.createElement("button");
      b.type = "button"; b.className = "zone-tab"; b.setAttribute("role", "tab");
      b.innerHTML = "<b>" + z.price + "K</b><span>" + z.km + "</span>";
      b.addEventListener("click", function () { selectZone(i); });
      b.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); selectZone((i + (e.key === "ArrowRight" ? 1 : ZONES.length - 1)) % ZONES.length, true); }
      });
      tabs.appendChild(b);
    });
    LANDMARKS.forEach(function (l) {
      var zi = l[1], rad = (R[zi] + R[zi + 1]) / 2, a = (l[2] - 90) * Math.PI / 180;
      var x = C + rad * Math.cos(a), y = C + rad * Math.sin(a);
      svg.appendChild(el("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 2, class: "ring-dot" }));
      svg.appendChild(el("text", { x: x.toFixed(1), y: (y + 11).toFixed(1), class: "ring-place" }, l[0]));
    });
    svg.appendChild(el("circle", { cx: C, cy: C, r: R[0], class: "ring-center" }));
    svg.appendChild(el("text", { x: C, y: C - 2, class: "ring-center-text" }, "Studio"));
    svg.appendChild(el("text", { x: C, y: C + 10, class: "ring-km", "text-anchor": "middle" }, "Munggu"));
    selectZone(0);
  }

  /* Booking form */
  var form = $("[data-book-form]");
  if (form) {
    var areaSel = $("[data-area-select]", form), areaField = $("[data-area-field]", form);
    var dateIn = $("[data-date]", form), timeSel = $("[data-time]", form), totalEl = $("[data-total]", form), errEl = $("[data-form-error]", form);

    var ph = document.createElement("option"); ph.value = ""; ph.textContent = "Choose your area"; areaSel.appendChild(ph);
    ZONES.forEach(function (z) {
      var og = document.createElement("optgroup"); og.label = z.price + "K, " + z.km.toLowerCase();
      z.areas.forEach(function (a) { var o = document.createElement("option"); o.value = a; o.textContent = a; o.dataset.price = z.price; og.appendChild(o); });
      areaSel.appendChild(og);
    });
    var other = document.createElement("optgroup"); other.label = "Somewhere else";
    var oo = document.createElement("option"); oo.value = "Other area (I'll send my pin)"; oo.textContent = "Another area, I'll send my pin"; other.appendChild(oo);
    areaSel.appendChild(other);

    var today = balinow();
    dateIn.min = today.date; dateIn.value = today.date;
    if (today.h * 60 + today.m + 45 > LAST_BOOKING_H * 60) {
      var t = new Date(today.date + "T12:00:00"); t.setDate(t.getDate() + 1);
      dateIn.value = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
    }

    function fillTimes() {
      var prev = timeSel.value, isToday = dateIn.value === today.date, nowMin = balinow().h * 60 + balinow().m + 45;
      timeSel.innerHTML = "";
      var any = false;
      for (var m = OPEN_H * 60; m <= LAST_BOOKING_H * 60; m += 30) {
        var o = document.createElement("option");
        var t = String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
        o.value = o.textContent = t;
        if (isToday && m < nowMin) o.disabled = true; else if (!any) { any = true; if (!prev) o.selected = true; }
        timeSel.appendChild(o);
      }
      if (prev && !$('option[value="' + prev + '"]', timeSel).disabled) timeSel.value = prev;
      else { var first = $("option:not([disabled])", timeSel); if (first) timeSel.value = first.value; }
      if (!any) { var o2 = document.createElement("option"); o2.value = ""; o2.textContent = "No slots left today"; o2.selected = true; timeSel.prepend(o2); }
    }
    function where() { return form.where.value; }
    function unitPrice() {
      if (where() === "studio") return 300;
      var o = areaSel.selectedOptions[0];
      return o && o.dataset.price ? parseInt(o.dataset.price, 10) : null;
    }
    function update() {
      areaField.hidden = where() === "studio";
      var p = unitPrice(), n = parseInt(form.people.value, 10);
      totalEl.textContent = p ? rupiah(p * n) : (where() === "home" && areaSel.value ? "We'll confirm your price" : "Choose your area first");
      totalEl.classList.toggle("is-text", !p);
    }
    form.addEventListener("change", function (e) { if (e.target === dateIn) fillTimes(); update(); errEl.hidden = true; $$(".is-invalid", form).forEach(function (x) { x.classList.remove("is-invalid"); }); });
    fillTimes(); update();

    $$("[data-book-studio]").forEach(function (b) { b.addEventListener("click", function () { form.where.value = "studio"; update(); }); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var missing = [];
      if (where() === "home" && !areaSel.value) missing.push(areaSel);
      if (!dateIn.value) missing.push(dateIn);
      if (!timeSel.value) missing.push(timeSel);
      if (!form.name.value.trim()) missing.push(form.name);
      if (missing.length) {
        missing.forEach(function (x) { x.classList.add("is-invalid"); });
        errEl.textContent = "Add your " + missing.map(function (x) { return $('label[for="' + x.id + '"]', form).textContent.split(",")[0].replace(/\s*\(optional\)/, "").toLowerCase(); }).join(", ") + " to send the booking.";
        errEl.hidden = false; missing[0].focus(); return;
      }
      var d = new Date(dateIn.value + "T12:00:00");
      var dateTxt = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
      var p = unitPrice(), n = parseInt(form.people.value, 10);
      var lines = [
        "Hi Masse Barber, I'd like to book a haircut.",
        "",
        "Name: " + form.name.value.trim(),
        "Where: " + (where() === "studio" ? "At the studio in Munggu" : "Home service, " + areaSel.value),
        "Date: " + dateTxt + ", " + timeSel.value,
        "Style: " + form.style.value,
        "People: " + n
      ];
      if (form.notes.value.trim()) lines.push("Notes: " + form.notes.value.trim());
      lines.push("", p ? "Estimated total: " + rupiah(p * n) : "Price: please confirm for my area");
      var url = waLink(lines.join("\n"));
      var w = window.open(url, "_blank");
      if (w) { try { w.opener = null; } catch (err) {} } else { window.location.href = url; }
    });
  }

  var y = $("[data-year]"); if (y) y.textContent = String(new Date().getFullYear());
})();
