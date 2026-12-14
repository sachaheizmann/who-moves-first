/* Who moves first: the crowd or the market?  Behaviour of the data story.
   The data come from assets/fig/story_data.js (written by src/scripts/build_datastory_figures.py).
   Without that file, or without Plotly, every figure keeps its static image. */
(function () {
  "use strict";
  var DATA = window.STORY_DATA || {};
  var FIGURES = DATA.figures || {};
  var PLOT_CONFIG = { displayModeBar: false, responsive: true };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* ---- interactive figures: draw when the data and Plotly are there, keep the image otherwise ---- */
  var CALM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* A figure with several views gets one button per view; choosing one redraws the same plot.
     A view with frames (the day-by-day maps) is drawn afresh, the others move from the last view. */
  function show(plot, view, first) {
    if (first || view.frames) {
      return window.Plotly.newPlot(plot, { data: view.data, layout: view.layout, frames: view.frames || [], config: PLOT_CONFIG })
        .then(function () { frameCaptions(plot, view); });
    }
    var layout = Object.assign({}, view.layout, { transition: { duration: CALM ? 0 : 450, easing: "cubic-in-out" } });
    return window.Plotly.react(plot, view.data, layout, PLOT_CONFIG);
  }
  /* A figure that moves through days says above the plot which day it shows. */
  function frameCaptions(plot, view) {
    var line = plot.closest(".fig").querySelector(".fig-now");
    var meta = view.layout && view.layout.meta;
    if (!line || !meta || !meta.captions) return;
    function say(name) {
      var c = meta.captions[name];
      if (!c) return;
      line.textContent = "";
      line.appendChild(el("b", "", c.day));
      line.appendChild(document.createTextNode(", " + c.note));
    }
    if (plot.removeAllListeners) plot.removeAllListeners("plotly_animatingframe");
    plot.on("plotly_animatingframe", function (e) { say(e.name); });
    say(meta.start);
  }
  function viewButtons(plot, views) {
    var bar = plot.closest(".fig").querySelector(".views");
    if (!bar) return;
    views.forEach(function (view, k) {
      var b = el("button", "", view.label);
      b.type = "button";
      b.setAttribute("aria-pressed", k === 0 ? "true" : "false");
      b.addEventListener("click", function () {
        bar.querySelectorAll("button").forEach(function (other) { other.setAttribute("aria-pressed", other === b ? "true" : "false"); });
        show(plot, view, false);
      });
      bar.appendChild(b);
    });
  }
  function draw(plot) {
    var spec = FIGURES[plot.dataset.fig];
    if (!spec || !window.Plotly || plot.dataset.drawn) return;
    plot.closest(".fig").classList.add("is-live");
    plot.dataset.drawn = "1";
    var views = spec.views || [spec];
    if (spec.views) viewButtons(plot, views);
    show(plot, views[0], true);
  }
  function drawVisible(root) {
    root.querySelectorAll(".plot[data-fig]").forEach(function (plot) {
      if (plot.closest(".fig").offsetParent !== null) draw(plot);
    });
  }

  /* ---- 100 big market days as 100 squares ---- */
  function hundred() {
    document.querySelectorAll(".hundred[data-counts]").forEach(function (grid) {
      var names = ["both", "readers", "filing", "neither"];
      grid.dataset.counts.split(",").forEach(function (count, k) {
        for (var i = 0; i < Number(count); i++) grid.appendChild(el("i", names[k]));
      });
    });
  }

  /* ---- the 128 hand-checked shocks ---- */
  var STATUS = {
    validated: "Explained, solid evidence",
    probable: "Probably explained",
    ambiguous: "Competing explanations",
    unknown: "Nothing found"
  };
  function pilot() {
    var root = document.querySelector("[data-pilot]");
    var cells = DATA.pilot;
    if (!root || !cells || !cells.length) return;
    var detail = root.querySelector(".pilot-detail");
    var pinned = null;

    function describe(c) {
      detail.textContent = "";
      detail.appendChild(el("div", "who", c.issuer + " (" + c.ticker + ")"));
      var day = new Date(c.date + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
      detail.appendChild(el("div", "meta", day + " · the share " + c.moved + " sharply · " +
        (c.filing ? "a filing nearby" : "no filing nearby") + " · " +
        (c.readers ? "followed by a burst of readers" : "no burst of readers")));
      var verdict = el("p");
      verdict.appendChild(el("strong", "", STATUS[c.status] + (c.category ? " · " + c.category : "") + ". "));
      verdict.appendChild(document.createTextNode(c.what || "Two reviewers searched the company and the date and found no event they could defend."));
      detail.appendChild(verdict);
      if (c.sources.length) {
        var src = el("p", "src", "Source: ");
        c.sources.forEach(function (url, k) {
          var host;
          try { host = new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return; }
          if (k) src.appendChild(document.createTextNode(" · "));
          var a = el("a", "", host);
          a.href = url; a.rel = "noopener"; a.target = "_blank";
          src.appendChild(a);
        });
        detail.appendChild(src);
      }
    }

    [true, false].forEach(function (filing) {
      var group = root.querySelector('[data-group="' + (filing ? "filing" : "nofiling") + '"]');
      var mine = cells.filter(function (c) { return c.filing === filing; });
      var explained = mine.filter(function (c) { return c.status === "validated" || c.status === "probable"; }).length;
      group.querySelector(".count").textContent = explained + " of " + mine.length + " explained";
      var grid = group.querySelector(".cells");
      mine.forEach(function (c) {
        var b = el("button", "s-" + c.status);
        b.type = "button";
        b.setAttribute("aria-label", c.issuer + ", " + c.date + ": " + STATUS[c.status].toLowerCase());
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("mouseenter", function () { if (!pinned) describe(c); });
        b.addEventListener("focus", function () { if (!pinned) describe(c); });
        b.addEventListener("click", function () {
          if (pinned) pinned.setAttribute("aria-pressed", "false");
          pinned = pinned === b ? null : b;
          if (pinned) pinned.setAttribute("aria-pressed", "true");
          describe(c);
        });
        grid.appendChild(b);
      });
    });
    /* Start on a case the reader meets again in the replays, if it is in the sample. */
    describe(cells.filter(function (c) { return c.ticker === "UNFI"; })[0] || cells[0]);
    root.classList.add("is-live");
  }

  /* ---- the five replays: buttons, and the three numbers above each timeline ---- */
  function replays() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
    if (!tabs.length) return;
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        panel.hidden = !on;
        if (on) drawVisible(panel);
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          select(tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length], true);
        }
      });
    });
    /* A link such as #replay-AAPL opens that replay. */
    function fromAddress() {
      var wanted = tabs.filter(function (t) { return "#" + t.getAttribute("aria-controls") === window.location.hash; })[0];
      if (wanted) select(wanted, false);
    }
    window.addEventListener("hashchange", fromAddress);
    fromAddress();
    (DATA.stories || []).forEach(function (s) {
      var panel = document.querySelector('[data-story="' + s.ticker + '"]');
      if (!panel) return;
      var set = function (name, text) {
        var node = panel.querySelector('[data-stat="' + name + '"]');
        if (node) node.textContent = text;
      };
      set("return", (s.firm_return_pct > 0 ? "+" : "−") + Math.abs(s.firm_return_pct).toFixed(1) + "%");
      set("volume", (s.volume_ratio >= 100 ? Math.round(s.volume_ratio) : s.volume_ratio.toFixed(1)) + "× normal");
      set("readers", s.onset_views.toLocaleString("en-US"));
    });
  }

  /* ---- the menu: open and close on small screens, and mark the section being read ---- */
  function navigation() {
    var bar = document.querySelector(".navbar");
    var toggle = document.querySelector(".navbar-toggle");
    var links = Array.prototype.slice.call(document.querySelectorAll(".navbar-links a"));
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
    function close() { bar.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    toggle.addEventListener("click", function () {
      toggle.setAttribute("aria-expanded", bar.classList.toggle("open") ? "true" : "false");
    });
    links.forEach(function (a) { a.addEventListener("click", close); });
    function update() {
      var current = -1;
      sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < window.innerHeight * 0.4) current = i; });
      links.forEach(function (a, i) {
        if (i === current) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function start() {
    hundred();
    pilot();
    replays();
    drawVisible(document);
    document.querySelectorAll(".method details").forEach(function (d) {
      d.addEventListener("toggle", function () { if (d.open) drawVisible(d); });
    });
    navigation();
  }

  /* The charts measure their labels when drawn, so wait for the web fonts (but never for long). */
  function whenReady(run) {
    var done = false;
    function once() { if (!done) { done = true; run(); } }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(once);
    window.setTimeout(once, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { whenReady(start); });
  else whenReady(start);
})();
