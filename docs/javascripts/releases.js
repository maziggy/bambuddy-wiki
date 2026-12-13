/*
 * Release history page and the home page's "Latest release" card.
 * Data comes from docs/releases/*.json, written by scripts/build_releases.py
 * from Bambuddy's CHANGELOG.md. Everything from the data is escaped; only a
 * small Markdown subset (code, bold, links, issue numbers, lists) is rendered.
 */
(function () {
  "use strict";

  var ISSUES = "https://github.com/maziggy/bambuddy/issues/";
  var TYPES = [
    ["added", "Added"],
    ["improved", "Improved"],
    ["fixed", "Fixed"],
    ["security", "Security"],
    ["other", "Other"],
  ];
  var TYPE_LABEL = {};
  TYPES.forEach(function (t) { TYPE_LABEL[t[0]] = t[1]; });

  var cache = {};
  function load(url) {
    if (!cache[url]) {
      cache[url] = fetch(url, { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      });
      cache[url].catch(function () { delete cache[url]; });
    }
    return cache[url];
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function inline(md) {
    var held = [];
    function hold(html) { held.push(html); return "\u0000" + (held.length - 1) + "\u0000"; }
    var out = md.split(/(`[^`\n]+`)/).map(function (part, i) {
      if (i % 2 === 1) return hold("<code>" + esc(part.slice(1, -1)) + "</code>");
      var t = part.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, function (_, text, url) {
        return hold('<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(text) + "</a>");
      });
      t = esc(t);
      t = t.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
      t = t.replace(/(^|[^\w*])\*([^*\s][^*\n]*?)\*(?![\w*])/g, "$1<em>$2</em>");
      t = t.replace(/(^|[\s(,;\[])#(\d{2,6})\b/g, function (_, pre, n) {
        return pre + '<a href="' + ISSUES + n + '" target="_blank" rel="noopener">#' + n + "</a>";
      });
      return t;
    }).join("");
    return out.replace(/\u0000(\d+)\u0000/g, function (_, i) { return held[+i]; });
  }

  /* Paragraphs and nested "- " lists, nesting by indentation. */
  function block(md) {
    var html = "";
    var depth = -1;
    var para = [];
    function flushPara() {
      if (para.length) { html += "<p>" + inline(para.join(" ")) + "</p>"; para = []; }
    }
    function closeTo(d) {
      while (depth > d) { html += "</li></ul>"; depth--; }
    }
    md.split("\n").forEach(function (line) {
      var m = /^(\s*)[-*] (.*)$/.exec(line);
      if (m && line.trim()) {
        flushPara();
        var d = Math.floor(m[1].replace(/\t/g, "  ").length / 2);
        if (d > depth + 1) d = depth + 1;
        if (d > depth) { html += "<ul><li>"; depth = d; }
        else { closeTo(d); html += "</li><li>"; }
        html += inline(m[2]);
      } else if (!line.trim()) {
        if (depth < 0) flushPara();
      } else if (depth >= 0) {
        html += " " + inline(line.trim());
      } else {
        para.push(line.trim());
      }
    });
    flushPara();
    closeTo(-1);
    return html;
  }

  function fmtDate(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T00:00:00Z");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
  }

  function resolve(el, attr) {
    return new URL(el.getAttribute(attr), window.location.href).toString();
  }

  function issueLinks(issues) {
    return issues.slice(0, 4).map(function (n) {
      return '<a class="bb-rel-issue" href="' + ISSUES + n + '" target="_blank" rel="noopener">#' + n + "</a>";
    }).join("");
  }

  /* ---------------- Release history page ---------------- */

  function initPage(root) {
    if (root.dataset.ready) return;
    root.dataset.ready = "1";
    var indexUrl = resolve(root, "data-index");
    var fullUrl = resolve(root, "data-full");
    root.innerHTML = '<p class="bb-rel-status">Loading release notes…</p>';

    load(indexUrl).then(function (data) { render(root, data.versions, fullUrl); })
      .catch(function (e) {
        root.innerHTML = '<p class="bb-rel-status">The release notes could not be loaded (' + esc(e.message) +
          '). They are also on <a href="https://github.com/maziggy/bambuddy/blob/main/CHANGELOG.md">GitHub</a>.</p>';
      });
  }

  function render(root, versions, fullUrl) {
    var params = new URLSearchParams(window.location.search);
    var hash = decodeURIComponent(window.location.hash.slice(1));
    var state = {
      q: params.get("find") || "",
      types: {},
      betas: params.get("betas") === "1" || versions.some(function (v) { return v.slug === hash && v.beta; }),
      from: "",
      to: "",
    };
    var typeParam = (params.get("type") || "").split(",").filter(Boolean);
    TYPES.forEach(function (t) { state.types[t[0]] = !typeParam.length || typeParam.indexOf(t[0]) >= 0; });

    var full = null;
    var fullLoading = null;
    function needFull() {
      if (!fullLoading) {
        fullLoading = load(fullUrl).then(function (f) { full = f; return f; });
      }
      return fullLoading;
    }

    var opts = versions.map(function (v) {
      return '<option value="' + esc(v.slug) + '">' + esc(v.version) + (v.beta ? " (beta)" : "") + "</option>";
    }).join("");

    root.innerHTML =
      '<div class="bb-rel-controls">' +
        '<input type="search" class="bb-rel-search" placeholder="Search release notes, e.g. spoolman, H2D, #3919" aria-label="Search release notes">' +
        '<div class="bb-rel-chips" role="group" aria-label="Type">' +
          TYPES.map(function (t) {
            return '<button type="button" class="bb-rel-chip bb-type-' + t[0] + '" data-type="' + t[0] + '">' + t[1] + "</button>";
          }).join("") +
        "</div>" +
        '<div class="bb-rel-row">' +
          '<label class="bb-rel-check"><input type="checkbox" class="bb-rel-betas"> Include betas</label>' +
          '<label>From <select class="bb-rel-from"><option value="">oldest</option>' + opts + "</select></label>" +
          '<label>to <select class="bb-rel-to"><option value="">newest</option>' + opts + "</select></label>" +
          '<button type="button" class="bb-rel-reset">Reset</button>' +
        "</div>" +
        '<p class="bb-rel-count" aria-live="polite"></p>' +
      "</div>" +
      '<div class="bb-rel-list"></div>';

    var $ = function (s) { return root.querySelector(s); };
    var search = $(".bb-rel-search");
    var betas = $(".bb-rel-betas");
    var from = $(".bb-rel-from");
    var to = $(".bb-rel-to");
    var list = $(".bb-rel-list");
    var count = $(".bb-rel-count");
    search.value = state.q;
    betas.checked = state.betas;

    function syncChips() {
      root.querySelectorAll(".bb-rel-chip").forEach(function (c) {
        c.setAttribute("aria-pressed", state.types[c.dataset.type] ? "true" : "false");
      });
    }

    function terms() {
      return state.q.toLowerCase().split(/\s+/).filter(Boolean);
    }

    function matches(e, ts) {
      if (!ts.length) return true;
      var hay = (e.title + " " + e.issues.map(function (n) { return "#" + n; }).join(" ")).toLowerCase();
      if (full && full[e.id]) hay += " " + full[e.id].toLowerCase();
      return ts.every(function (t) { return hay.indexOf(t) >= 0; });
    }

    function mark(title, ts) {
      var html = esc(title);
      ts.forEach(function (t) {
        var safe = esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (safe.length > 1) html = html.replace(new RegExp("(" + safe + ")(?![^<]*>)", "gi"), "<mark>$1</mark>");
      });
      return html;
    }

    function updateUrl() {
      var p = new URLSearchParams();
      if (state.q) p.set("find", state.q);
      var on = TYPES.filter(function (t) { return state.types[t[0]]; }).map(function (t) { return t[0]; });
      if (on.length && on.length < TYPES.length) p.set("type", on.join(","));
      if (state.betas) p.set("betas", "1");
      var qs = p.toString();
      history.replaceState(history.state, "", window.location.pathname + (qs ? "?" + qs : "") + window.location.hash);
    }

    function draw() {
      var ts = terms();
      var fromIdx = state.from ? versions.findIndex(function (v) { return v.slug === state.from; }) : versions.length - 1;
      var toIdx = state.to ? versions.findIndex(function (v) { return v.slug === state.to; }) : 0;
      if (fromIdx < toIdx) { var x = fromIdx; fromIdx = toIdx; toIdx = x; }
      var html = "";
      var nVersions = 0;
      var nEntries = 0;
      versions.forEach(function (v, i) {
        if (i < toIdx || i > fromIdx) return;
        if (v.beta && !state.betas && v.slug !== hash) return;
        var groups = {};
        var any = 0;
        v.entries.forEach(function (e) {
          if (!state.types[e.type] || !matches(e, ts)) return;
          (groups[e.type] = groups[e.type] || []).push(e);
          any++;
        });
        if (!any && (ts.length || TYPES.some(function (t) { return !state.types[t[0]]; }))) return;
        nVersions++;
        nEntries += any;
        html += '<section class="bb-rel" id="' + esc(v.slug) + '">' +
          '<h2 class="bb-rel-head"><a class="bb-rel-anchor" href="#' + esc(v.slug) + '">' + esc(v.version) + "</a>" +
          (v.beta ? '<span class="bb-rel-badge">Beta</span>' : "") +
          '<span class="bb-rel-date">' + esc(fmtDate(v.date)) + "</span></h2>" +
          (v.note ? '<p class="bb-rel-note">' + inline(v.note) + "</p>" : "");
        TYPES.forEach(function (t) {
          var es = groups[t[0]];
          if (!es) return;
          html += '<h3 class="bb-rel-type bb-type-' + t[0] + '">' + t[1] + ' <span>' + es.length + "</span></h3><ul class=\"bb-rel-entries\">";
          es.forEach(function (e) {
            html += '<li><details data-id="' + esc(e.id) + '"><summary>' + mark(e.title, ts) +
              issueLinks(e.issues) + '</summary><div class="bb-rel-body"></div></details></li>';
          });
          html += "</ul>";
        });
        html += "</section>";
      });
      list.innerHTML = html || '<p class="bb-rel-status">No release notes match.</p>';
      count.textContent = nEntries + (nEntries === 1 ? " entry" : " entries") + " in " + nVersions +
        (nVersions === 1 ? " release" : " releases") + (ts.length && !full ? " (searching titles, loading full text…)" : "");
    }

    list.addEventListener("toggle", function (ev) {
      var d = ev.target;
      if (d.tagName !== "DETAILS" || !d.open) return;
      var body = d.querySelector(".bb-rel-body");
      if (body.dataset.done) return;
      body.textContent = "Loading…";
      needFull().then(function (f) {
        body.innerHTML = block(f[d.dataset.id] || "");
        body.dataset.done = "1";
      }).catch(function () {
        body.textContent = "The full text could not be loaded.";
      });
    }, true);

    var timer = null;
    search.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        state.q = search.value.trim();
        if (state.q && !full) needFull().then(draw, function () {});
        draw();
        updateUrl();
      }, 150);
    });
    root.querySelector(".bb-rel-chips").addEventListener("click", function (ev) {
      var c = ev.target.closest(".bb-rel-chip");
      if (!c) return;
      var allOn = TYPES.every(function (t) { return state.types[t[0]]; });
      if (allOn) {
        // First click narrows to that type; later clicks toggle.
        TYPES.forEach(function (t) { state.types[t[0]] = t[0] === c.dataset.type; });
      } else {
        state.types[c.dataset.type] = !state.types[c.dataset.type];
        if (!TYPES.some(function (t) { return state.types[t[0]]; })) {
          TYPES.forEach(function (t) { state.types[t[0]] = true; });
        }
      }
      syncChips(); draw(); updateUrl();
    });
    betas.addEventListener("change", function () { state.betas = betas.checked; draw(); updateUrl(); });
    from.addEventListener("change", function () { state.from = from.value; draw(); });
    to.addEventListener("change", function () { state.to = to.value; draw(); });
    $(".bb-rel-reset").addEventListener("click", function () {
      state.q = ""; search.value = "";
      TYPES.forEach(function (t) { state.types[t[0]] = true; });
      state.betas = false; betas.checked = false;
      state.from = state.to = ""; from.value = to.value = "";
      syncChips(); draw(); updateUrl();
    });

    syncChips();
    if (state.q) needFull().then(draw, function () {});
    draw();
    if (hash) {
      var target = document.getElementById(hash);
      if (target) target.scrollIntoView();
    }
  }

  /* ---------------- Home page card ---------------- */

  function initLatest(root) {
    if (root.dataset.ready) return;
    root.dataset.ready = "1";
    var page = root.getAttribute("data-releases");
    load(resolve(root, "data-index")).then(function (data) {
      var v = data.versions.filter(function (x) { return !x.beta; })[0];
      if (!v) return;
      var counts = {};
      v.entries.forEach(function (e) { counts[e.type] = (counts[e.type] || 0) + 1; });
      var top = v.entries.filter(function (e) { return e.type === "added"; }).slice(0, 5);
      if (!top.length) top = v.entries.slice(0, 5);
      var stats = TYPES.filter(function (t) { return counts[t[0]]; }).map(function (t) {
        return '<span class="bb-rel-stat bb-type-' + t[0] + '">' + counts[t[0]] + " " + t[1].toLowerCase() + "</span>";
      }).join("");
      root.innerHTML =
        '<div class="bb-latest-head"><span class="bb-latest-label">Latest release</span>' +
        '<span class="bb-latest-version">' + esc(v.version) + "</span>" +
        '<span class="bb-rel-date">' + esc(fmtDate(v.date)) + "</span></div>" +
        '<div class="bb-latest-stats">' + stats + "</div>" +
        "<ul>" + top.map(function (e) { return "<li>" + esc(e.title) + "</li>"; }).join("") + "</ul>" +
        '<p class="bb-latest-links"><a class="md-button md-button--primary" href="' + esc(page) + "#" + esc(v.slug) +
        '">What\'s new in ' + esc(v.version) + '</a> <a class="md-button" href="' + esc(page) + '">All releases</a></p>';
    }).catch(function () {
      root.innerHTML = '<p><a href="' + esc(page) + '">Release history</a></p>';
    });
  }

  function init() {
    document.querySelectorAll("#bb-releases").forEach(initPage);
    document.querySelectorAll("#bb-latest-release").forEach(initLatest);
  }

  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
