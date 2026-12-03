/* Luce & Tavola · interactions */
(function () {
  "use strict";
  var CFG = window.LT_CONFIG || {};
  var MENU = window.LT_MENU || { categories: [], dishes: [] };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  /* ---------- time helpers ---------- */
  function toMin(hhmm) { var p = hhmm.split(":"); return (+p[0]) * 60 + (+p[1]); }
  function fmtTime(min) {
    var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? "PM" : "AM";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ":" + (m < 10 ? "0" : "") + m + " " + ap;
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function isoDate(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseISO(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    var p = s.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.getMonth() === +p[1] - 1 ? d : null;
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function hoursFor(day) {
    for (var i = 0; i < (CFG.hours || []).length; i++) if (CFG.hours[i].day === day) return CFG.hours[i];
    return { day: day, closed: true };
  }
  function longDate(d) { return DAYS[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear(); }
  function money(n) { return "$" + (Math.round(n) === n ? n : n.toFixed(2)); }

  /* ---------- year, hours ---------- */
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
  (function renderHours() {
    var tb = $("#hours-table tbody"); if (!tb) return;
    var order = [2, 3, 4, 5, 6, 0, 1], now = new Date().getDay();
    order.forEach(function (d) {
      var h = hoursFor(d), tr = document.createElement("tr");
      if (d === now) tr.className = "is-today";
      var th = document.createElement("th"); th.scope = "row"; th.textContent = DAYS[d];
      var td = document.createElement("td");
      if (h.closed) { td.textContent = "Closed"; td.className = "closed"; }
      else td.textContent = fmtTime(toMin(h.open)) + " – " + fmtTime(toMin(h.close));
      tr.appendChild(th); tr.appendChild(td); tb.appendChild(tr);
    });
    var hh = $("#hero-hours");
    if (hh) {
      var t = hoursFor(now), n = new Date(), nm = n.getHours() * 60 + n.getMinutes();
      if (!t.closed && nm < toMin(t.close)) hh.innerHTML = "<b>Tonight</b> " + fmtTime(toMin(t.open)) + " – " + fmtTime(toMin(t.close));
      else hh.textContent = "Dinner Tuesday to Sunday";
    }
    var fh = $("#foot-hours");
    if (fh) fh.textContent = "Tue–Thu 5–10 PM · Fri–Sat 5–11 PM · Sun 4:30–9:30 PM · Closed Mon";
  })();

  /* ---------- header ---------- */
  var header = $("#site-header");
  function onScroll() { header.classList.toggle("is-solid", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- mobile menu ---------- */
  var nav = $("#nav"), menuBtn = $("#menu-btn"), mq = window.matchMedia("(max-width: 1023px)");
  function menuFocusables() { return [menuBtn].concat($$("a, button", nav)); }
  function openMenu() {
    nav.classList.add("is-open"); document.body.classList.add("menu-open");
    menuBtn.setAttribute("aria-expanded", "true"); $(".menu-btn-label").textContent = "Close";
    var first = $(".nav-list a", nav); setTimeout(function () { first && first.focus(); }, 60);
  }
  function closeMenu(returnFocus) {
    if (!nav.classList.contains("is-open")) return;
    nav.classList.remove("is-open"); document.body.classList.remove("menu-open");
    menuBtn.setAttribute("aria-expanded", "false"); $(".menu-btn-label").textContent = "Menu";
    if (returnFocus) menuBtn.focus();
  }
  menuBtn.addEventListener("click", function () { nav.classList.contains("is-open") ? closeMenu(true) : openMenu(); });
  document.addEventListener("keydown", function (e) {
    if (!nav.classList.contains("is-open")) return;
    if (e.key === "Escape") { e.preventDefault(); closeMenu(true); return; }
    if (e.key === "Tab") {
      var f = menuFocusables(), i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  (mq.addEventListener ? mq.addEventListener.bind(mq, "change") : mq.addListener.bind(mq))(function (e) { if (!e.matches) closeMenu(false); });

  /* ---------- in-page links ---------- */
  function goTo(id, focusEl) {
    var t = document.getElementById(id); if (!t) return;
    var top = t.getBoundingClientRect().top + window.scrollY - (id === "top" ? 0 : header.offsetHeight);
    window.scrollTo({ top: id === "top" ? 0 : top, behavior: reduceMotion ? "auto" : "smooth" });
    if (history.replaceState) history.replaceState(null, "", "#" + id);
    var el = focusEl || t;
    if (!el.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault();
    closeMenu(false);
    if (a.hasAttribute("data-close-dialog")) { var dd = a.closest("dialog"); if (dd && dd.open) { lastDishBtn = null; dd.close(); } }
    if (a.hasAttribute("data-reserve")) {
      var success = $("#res-success");
      goTo("reservations", success && !success.hidden ? $("#res-new") : $("#r-date"));
    } else if (id === "main" || id === "top") {
      goTo(id, id === "top" ? $(".wordmark") : null);
    } else goTo(id);
  });

  /* ---------- scrollspy ---------- */
  var spyLinks = $$(".nav-list a");
  var spyIds = spyLinks.map(function (a) { return a.getAttribute("href").slice(1); });
  function spy() {
    var line = header.offsetHeight + window.innerHeight * 0.3, current = null;
    spyIds.forEach(function (id) { var s = document.getElementById(id); if (s && s.getBoundingClientRect().top <= line) current = id; });
    var last = document.getElementById(spyIds[spyIds.length - 1]);
    if (last && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = spyIds[spyIds.length - 1];
    if (current) { var cs = document.getElementById(current); if (cs.getBoundingClientRect().bottom < header.offsetHeight) current = null; }
    spyLinks.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + current;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", spy, { passive: true }); window.addEventListener("resize", spy); spy();

  /* ---------- reveal ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (r) { io.observe(r); });
  } else reveals.forEach(function (r) { r.classList.add("is-in"); });

  /* ---------- menu ---------- */
  var tabsEl = $("#menu-tabs"), grid = $("#dish-grid"), panel = $("#menu-panel"), catNote = $("#menu-cat-note");
  var dlg = $("#dish-dialog"), lastDishBtn = null, currentCat = null;
  function img(base, alt, sizes, eager) {
    var i = document.createElement("img");
    i.src = base + "-800.webp";
    i.srcset = base + "-800.webp 800w, " + base + "-1600.webp 1600w";
    i.sizes = sizes; i.alt = alt; i.width = 800; i.height = 600;
    if (!eager) i.loading = "lazy";
    i.decoding = "async";
    return i;
  }
  function catLabel(id) { for (var i = 0; i < MENU.categories.length; i++) if (MENU.categories[i].id === id) return MENU.categories[i].label; return ""; }
  function renderCat(id, animate) {
    currentCat = id;
    $$(".menu-tab", tabsEl).forEach(function (t) {
      var on = t.dataset.cat === id;
      t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1;
      if (on) panel.setAttribute("aria-labelledby", t.id);
    });
    var cat = MENU.categories.filter(function (c) { return c.id === id; })[0];
    var draw = function () {
      catNote.textContent = cat && cat.note ? cat.note : "";
      grid.innerHTML = "";
      MENU.dishes.filter(function (d) { return d.category === id; }).forEach(function (d) {
        var li = document.createElement("li"); li.className = "dish";
        var b = document.createElement("button"); b.type = "button"; b.className = "dish-btn"; b.dataset.dish = d.id;
        b.setAttribute("aria-haspopup", "dialog");
        var media = document.createElement("span"); media.className = "dish-media";
        if (d.image) media.appendChild(img(d.image, "", "(min-width: 1200px) 380px, (min-width: 640px) 45vw, 92vw"));
        else { media.className += " dish-media-text"; media.textContent = d.name; media.setAttribute("aria-hidden", "true"); }
        var body = document.createElement("span"); body.className = "dish-body";
        var top = document.createElement("span"); top.className = "dish-top";
        var nm = document.createElement("span"); nm.className = "dish-name"; nm.textContent = d.name;
        var ld = document.createElement("span"); ld.className = "dish-lead"; ld.setAttribute("aria-hidden", "true");
        var pr = document.createElement("span"); pr.className = "dish-price"; pr.textContent = money(d.price);
        top.appendChild(nm); top.appendChild(ld); top.appendChild(pr);
        var ds = document.createElement("span"); ds.className = "dish-desc"; ds.textContent = d.description;
        var ft = document.createElement("span"); ft.className = "dish-foot";
        var tg = document.createElement("span");
        (d.tags || []).forEach(function (t) { var s = document.createElement("span"); s.className = "tag"; s.textContent = t; tg.appendChild(s); });
        var more = document.createElement("span"); more.className = "more"; more.innerHTML = 'Details <span aria-hidden="true">→</span>';
        ft.appendChild(tg); ft.appendChild(more);
        body.appendChild(top); body.appendChild(ds); body.appendChild(ft);
        b.appendChild(media); b.appendChild(body);
        b.setAttribute("aria-label", d.name + ", " + money(d.price) + ". " + d.description + " View details");
        b.addEventListener("click", function () { openDish(d, b); });
        li.appendChild(b); grid.appendChild(li);
      });
      grid.scrollLeft = 0;
      buildDots(); updateSlider();
    };
    if (animate && !reduceMotion) {
      grid.classList.add("is-switching");
      setTimeout(function () { draw(); requestAnimationFrame(function () { grid.classList.remove("is-switching"); }); }, 200);
    } else draw();
  }
  /* phones: dishes of a course slide sideways */
  var dishPrev = $("#dish-prev"), dishNext = $("#dish-next"), dishCount = $("#dish-count"), dishDots = $("#dish-dots");
  var sliderMq = window.matchMedia("(max-width: 759px)");
  function cards() { return $$(".dish", grid); }
  function slideIndex() {
    var c = cards(); if (!c.length) return 0;
    var step = c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : c[0].offsetWidth;
    var i = Math.round(grid.scrollLeft / step);
    if (grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 4) i = c.length - 1;
    return Math.max(0, Math.min(c.length - 1, i));
  }
  function buildDots() {
    if (!dishDots) return;
    dishDots.innerHTML = "";
    cards().forEach(function () { dishDots.appendChild(document.createElement("i")); });
  }
  function updateSlider() {
    if (!dishCount) return;
    var c = cards(), i = slideIndex();
    dishCount.textContent = c.length ? (i + 1) + " of " + c.length : "";
    $$("i", dishDots).forEach(function (d, j) { d.classList.toggle("on", j === i); });
    dishPrev.disabled = i <= 0;
    dishNext.disabled = i >= c.length - 1;
  }
  function goSlide(delta) {
    var c = cards(), i = Math.max(0, Math.min(c.length - 1, slideIndex() + delta));
    if (!c[i]) return;
    grid.scrollTo({ left: c[i].offsetLeft - c[0].offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
  }
  if (dishPrev) {
    dishPrev.addEventListener("click", function () { goSlide(-1); });
    dishNext.addEventListener("click", function () { goSlide(1); });
    var st = null;
    grid.addEventListener("scroll", function () { if (st) cancelAnimationFrame(st); st = requestAnimationFrame(updateSlider); }, { passive: true });
    grid.addEventListener("keydown", function (e) {
      if (!sliderMq.matches || !e.target.classList.contains("dish-btn")) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var c = cards(), i = c.indexOf(e.target.closest(".dish")) + (e.key === "ArrowRight" ? 1 : -1);
      if (c[i]) { e.preventDefault(); $(".dish-btn", c[i]).focus(); }
    });
    window.addEventListener("resize", updateSlider);
  }
  if (tabsEl) {
    MENU.categories.forEach(function (c, i) {
      var n = MENU.dishes.filter(function (d) { return d.category === c.id; }).length;
      var t = document.createElement("button");
      t.type = "button"; t.className = "menu-tab"; t.id = "tab-" + c.id; t.dataset.cat = c.id;
      t.setAttribute("role", "tab"); t.setAttribute("aria-controls", "menu-panel");
      t.innerHTML = ""; t.appendChild(document.createTextNode(c.label));
      var cn = document.createElement("span"); cn.className = "count"; cn.textContent = n; cn.setAttribute("aria-label", n + " dishes");
      t.appendChild(cn);
      t.addEventListener("click", function () { if (currentCat !== c.id) renderCat(c.id, true); });
      tabsEl.appendChild(t);
    });
    tabsEl.addEventListener("keydown", function (e) {
      var tabs = $$(".menu-tab", tabsEl), i = tabs.indexOf(document.activeElement), j = -1;
      if (i < 0) return;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = tabs.length - 1;
      if (j < 0) return;
      e.preventDefault(); tabs[j].focus(); tabs[j].scrollIntoView({ block: "nearest", inline: "nearest" });
      renderCat(tabs[j].dataset.cat, true);
    });
    if (MENU.categories.length) renderCat(MENU.categories[0].id, false);
  }
  function openDish(d, btn) {
    lastDishBtn = btn;
    var media = $("#dish-d-media"); media.innerHTML = ""; media.className = "dish-d-media";
    if (d.image) media.appendChild(img(d.image, d.name, "(min-width: 760px) 520px, 100vw", true));
    else { media.className += " is-text"; media.textContent = d.name; media.setAttribute("aria-hidden", "true"); }
    $("#dish-d-cat").textContent = catLabel(d.category);
    $("#dish-d-name").textContent = d.name;
    $("#dish-d-price").textContent = money(d.price);
    $("#dish-d-details").textContent = d.details || d.description;
    $("#dish-d-pairing").textContent = d.pairing || "";
    var tg = $("#dish-d-tags"); tg.innerHTML = "";
    (d.tags || []).forEach(function (t) { var s = document.createElement("span"); s.className = "tag"; s.textContent = t; tg.appendChild(s); });
    dlg.showModal();
    $(".dialog-close", dlg).focus();
  }
  if (dlg) {
    $(".dialog-close", dlg).addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () {
      if (lastDishBtn && document.contains(lastDishBtn)) lastDishBtn.focus();
    });
  }

  /* ---------- gallery lightbox ---------- */
  var lb = $("#lightbox"), gBtns = $$(".g-btn"), lbIndex = 0, lbOpener = null;
  function lbShow(i) {
    lbIndex = (i + gBtns.length) % gBtns.length;
    var b = gBtns[lbIndex], im = $("#lb-img"), thumb = $("img", b);
    im.classList.add("is-loading");
    im.onload = function () { im.classList.remove("is-loading"); };
    im.src = b.dataset.full; im.alt = thumb.alt;
    $("#lb-cap").textContent = b.dataset.caption || "";
    $("#lb-count").textContent = (lbIndex + 1) + " / " + gBtns.length;
  }
  if (lb) {
    gBtns.forEach(function (b, i) {
      b.setAttribute("aria-label", "View larger: " + ($("img", b).alt || "photo"));
      b.addEventListener("click", function () { lbOpener = b; lbShow(i); lb.showModal(); $("#lb-close").focus(); });
    });
    $("#lb-prev").addEventListener("click", function () { lbShow(lbIndex - 1); });
    $("#lb-next").addEventListener("click", function () { lbShow(lbIndex + 1); });
    $("#lb-close").addEventListener("click", function () { lb.close(); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-fig")) lb.close(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); lbShow(lbIndex + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); lbShow(lbIndex - 1); }
    });
    lb.addEventListener("close", function () {
      if (lbOpener) lbOpener.focus();
    });
    var sx = null, sy = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) lbShow(lbIndex + (dx < 0 ? 1 : -1));
      sx = sy = null;
    });
  }

  /* ---------- FAQ accordion ---------- */
  $$(".acc-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", open ? "false" : "true");
      document.getElementById(b.getAttribute("aria-controls")).hidden = open;
    });
  });

  /* ---------- reservations ---------- */
  var form = $("#res-form");
  if (!form) return;
  var F = {
    date: $("#r-date"), time: $("#r-time"), guests: $("#r-guests"),
    name: $("#r-name"), email: $("#r-email"), phone: $("#r-phone"),
    occasion: $("#r-occasion"), notes: $("#r-notes")
  };
  var order = ["date", "time", "guests", "name", "email", "phone"];
  var LABELS = { date: "Date", time: "Time", guests: "Guests", name: "Full name", email: "Email", phone: "Phone" };
  var maxG = CFG.maxGuests || 8, windowDays = CFG.bookingWindowDays || 60;
  var touched = {};
  var submitBtn = $("#res-submit"), success = $("#res-success"), summary = $("#err-summary");
  var partyNote = $("#r-guests-note"), timeHint = $("#r-time-hint");

  function setLimits() {
    var t = today(), m = new Date(t); m.setDate(m.getDate() + windowDays);
    F.date.min = isoDate(t); F.date.max = isoDate(m);
    F.guests.max = maxG;
  }
  setLimits();

  function slotsFor(d) {
    var h = hoursFor(d.getDay()); if (h.closed) return { closed: true, slots: [] };
    var step = CFG.slotMinutes || 15, first = toMin(h.open), last = toMin(h.close) - (CFG.lastSeatingMinutesBeforeClose || 30);
    var out = [], minStart = -1;
    if (isoDate(d) === isoDate(today())) {
      var n = new Date(); minStart = n.getHours() * 60 + n.getMinutes() + (CFG.sameDayLeadMinutes || 0);
    }
    for (var m = first; m <= last; m += step) if (m >= minStart) out.push(m);
    return { closed: false, slots: out, isToday: minStart >= 0 };
  }
  function fillTimes() {
    var prev = F.time.value, d = parseISO(F.date.value);
    F.time.innerHTML = "";
    var add = function (v, t) { var o = document.createElement("option"); o.value = v; o.textContent = t; F.time.appendChild(o); return o; };
    timeHint.textContent = "";
    if (!d || dateProblem() ) {
      add("", d && hoursFor(d.getDay()).closed ? "Closed on " + DAYS[d.getDay()] + "s" : "Choose a date first");
      F.time.disabled = true; return;
    }
    var s = slotsFor(d);
    if (!s.slots.length) {
      add("", "No times left today");
      F.time.disabled = true;
      timeHint.textContent = "Tonight’s last seating has passed. Please choose another date.";
      return;
    }
    F.time.disabled = false;
    add("", "Select a time");
    s.slots.forEach(function (m) { add(String(m), fmtTime(m)); });
    if (prev && s.slots.indexOf(+prev) >= 0) F.time.value = prev;
    var h = hoursFor(d.getDay());
    timeHint.textContent = s.isToday ? "Showing the times still available today." : "Seating from " + fmtTime(toMin(h.open)) + " to " + fmtTime(toMin(h.close) - (CFG.lastSeatingMinutesBeforeClose || 30)) + ".";
  }
  function dateProblem() {
    var v = F.date.value;
    if (!v) return "Please choose a date.";
    var d = parseISO(v); if (!d) return "Please enter a valid date.";
    var t = today(), max = new Date(t); max.setDate(max.getDate() + windowDays);
    if (d < t) return "That date has passed. Please choose today or a later date.";
    if (d > max) return "Online reservations open " + windowDays + " days ahead. Please choose an earlier date.";
    if (hoursFor(d.getDay()).closed) return "We’re closed on " + DAYS[d.getDay()] + "s. Please choose another day.";
    return "";
  }
  function digits(s) { return (s || "").replace(/\D/g, ""); }
  var checks = {
    date: dateProblem,
    time: function () {
      if (dateProblem()) return "";
      if (F.time.disabled) return "No tables are left today. Please choose another date.";
      return F.time.value ? "" : "Please choose a time.";
    },
    guests: function () {
      var v = F.guests.value.trim(), n = +v;
      if (!v) return "Please tell us how many guests.";
      if (!/^\d+$/.test(v) || n < 1) return "Please enter a number of guests from 1 to " + maxG + ".";
      if (n > maxG) return "Online requests are for up to " + maxG + " guests. For larger parties, please call or email us.";
      return "";
    },
    name: function () { var v = F.name.value.trim(); if (!v) return "Please enter your name."; return v.length < 2 ? "Please enter your full name." : ""; },
    email: function () {
      var v = F.email.value.trim(); if (!v) return "Please enter your email address.";
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please enter a valid email address, like name@example.com.";
    },
    phone: function () {
      var d = digits(F.phone.value); if (!d) return "Please enter a phone number.";
      if (d.length === 11 && d[0] === "1") d = d.slice(1);
      return d.length === 10 ? "" : "Please enter a 10-digit phone number.";
    }
  };
  function setError(k, msg) {
    var field = F[k].closest(".field"), err = $("#r-" + k + "-err");
    err.textContent = msg;
    field.classList.toggle("is-invalid", !!msg);
    field.classList.toggle("is-valid", !msg && !!F[k].value);
    if (msg) F[k].setAttribute("aria-invalid", "true"); else F[k].removeAttribute("aria-invalid");
  }
  function validate(k) { var m = checks[k](); setError(k, m); return m; }
  function refreshSummary() {
    if (summary.hidden) return;
    var bad = order.filter(function (k) { return F[k].getAttribute("aria-invalid") === "true"; });
    if (!bad.length) summary.hidden = true; else buildSummary(bad);
  }
  function buildSummary(bad) {
    var ul = $("#err-list"); ul.innerHTML = "";
    bad.forEach(function (k) {
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = "#r-" + k; a.textContent = LABELS[k] + ": " + $("#r-" + k + "-err").textContent;
      a.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); F[k].focus(); });
      li.appendChild(a); ul.appendChild(li);
    });
    summary.hidden = false;
  }

  order.forEach(function (k) {
    F[k].addEventListener("blur", function () { if (touched[k] || F[k].value) { touched[k] = true; validate(k); refreshSummary(); } });
    F[k].addEventListener(k === "time" ? "change" : "input", function () {
      if (F[k].getAttribute("aria-invalid") === "true") { validate(k); refreshSummary(); }
    });
  });
  F.date.addEventListener("change", function () {
    touched.date = true; validate("date"); fillTimes();
    if (F.time.getAttribute("aria-invalid") === "true" || touched.time) validate("time");
    refreshSummary();
  });
  F.date.addEventListener("input", function () { fillTimes(); });

  /* guests stepper */
  function setGuests(n, fromStep) {
    if (n > maxG) {
      partyNote.textContent = "For parties larger than " + maxG + ", please call or email the restaurant and we’ll plan it together.";
      n = maxG;
    } else if (fromStep) partyNote.textContent = n === maxG ? "Planning a larger party? Please call or email us." : "";
    if (n < 1) n = 1;
    F.guests.value = n; updateSteppers();
    if (F.guests.getAttribute("aria-invalid") === "true") validate("guests");
  }
  function updateSteppers() {
    var n = +F.guests.value || 0;
    $('.step-btn[data-step="-1"]').disabled = n <= 1;
  }
  $$(".step-btn").forEach(function (b) {
    b.addEventListener("click", function () { setGuests((+F.guests.value || 0) + (+b.dataset.step), true); });
  });
  F.guests.addEventListener("input", function () {
    var n = +F.guests.value;
    partyNote.textContent = n > maxG ? "For parties larger than " + maxG + ", please call or email the restaurant and we’ll plan it together." : "";
    updateSteppers();
  });
  updateSteppers();

  /* phone mask */
  F.phone.addEventListener("input", function () {
    var d = digits(F.phone.value);
    if (d.length === 11 && d[0] === "1") d = d.slice(1);
    d = d.slice(0, 10);
    var out = d;
    if (d.length > 6) out = "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
    else if (d.length > 3) out = "(" + d.slice(0, 3) + ") " + d.slice(3);
    else if (d.length) out = "(" + d;
    F.phone.value = out;
  });

  /* notes counter */
  var counter = $("#r-notes-count");
  F.notes.addEventListener("input", function () { counter.textContent = F.notes.value.length + " / 400"; });

  /* submit */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (submitBtn.disabled) return;
    if (!F.date.value || !dateProblem()) fillTimes();
    var bad = order.filter(function (k) { touched[k] = true; return !!validate(k); });
    if (bad.length) {
      buildSummary(bad);
      $("#res-status").textContent = bad.length + (bad.length === 1 ? " field needs" : " fields need") + " attention.";
      F[bad[0]].focus();
      return;
    }
    summary.hidden = true;
    submitBtn.disabled = true; submitBtn.classList.add("is-loading"); form.setAttribute("aria-busy", "true");
    $(".btn-label", submitBtn).textContent = "Sending request…";
    $("#res-status").textContent = "Sending your request…";
    setTimeout(function () {
      var d = parseISO(F.date.value), rows = [
        ["Name", F.name.value.trim()],
        ["Date", longDate(d)],
        ["Time", fmtTime(+F.time.value)],
        ["Guests", F.guests.value + (+F.guests.value === 1 ? " guest" : " guests")],
        ["Email", F.email.value.trim()],
        ["Phone", F.phone.value.trim()]
      ];
      if (F.occasion.value) rows.push(["Occasion", F.occasion.value]);
      if (F.notes.value.trim()) rows.push(["Requests", F.notes.value.trim()]);
      var dl = $("#res-summary"); dl.innerHTML = "";
      rows.forEach(function (r) {
        var div = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
        dt.textContent = r[0]; dd.textContent = r[1]; div.appendChild(dt); div.appendChild(dd); dl.appendChild(div);
      });
      form.hidden = true; success.hidden = false;
      submitBtn.disabled = false; submitBtn.classList.remove("is-loading"); form.removeAttribute("aria-busy");
      $(".btn-label", submitBtn).textContent = "Request Reservation";
      $("#res-status").textContent = "";
      success.focus();
    }, 1200);
  });

  $("#res-new").addEventListener("click", function () {
    form.reset(); touched = {};
    order.forEach(function (k) { setError(k, ""); F[k].closest(".field").classList.remove("is-valid"); });
    summary.hidden = true; partyNote.textContent = ""; counter.textContent = "0 / 400";
    F.guests.value = 2; updateSteppers(); setLimits(); fillTimes();
    success.hidden = true; form.hidden = false;
    F.date.focus();
  });
})();
