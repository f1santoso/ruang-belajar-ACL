/* Ruang Belajar — logika halaman (tanpa framework, tanpa build). */
(function () {
  "use strict";

  var P = window.PORTAL;
  var page = document.body.getAttribute("data-page");

  /* ================= Utilitas ================= */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function param(name) { return new URLSearchParams(location.search).get(name); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function matches(q, parts) {
    var hay = norm(parts.join(" "));
    return norm(q).split(/\s+/).filter(Boolean).every(function (w) { return hay.indexOf(w) !== -1; });
  }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function cat(id) { return byId(P.categories, id); }
  function resource(id) { return byId(P.resources, id); }
  function tag(id) { return byId(P.tags, id); }
  function hueOfCourse(courseId) { var r = resource(courseId); return r ? cat(r.cat).hue : 250; }
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  function fmtDate(iso) { var p = iso.split("-"); return +p[2] + " " + MONTHS[+p[1] - 1] + " " + p[0]; }
  function fmtViews(n) { return n >= 1000 ? (n / 1000).toFixed(1).replace(".", ",") + " rb" : String(n); }
  function durSec(d) { return d.split(":").reduce(function (a, b) { return a * 60 + (+b); }, 0); }
  function articlesIn(tagId) { return P.articles.filter(function (a) { return a.tags.indexOf(tagId) !== -1; }); }
  function newest(a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }
  function debounce(fn, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); }; }
  function setTitle(t) { document.title = t + " · Ruang Belajar AI Creator Labs"; }

  var ICON_ARROW = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ICON_PLAY = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';

  /* ================= Partikel cahaya ================= */
  function initParticles() {
    var canvas = $(".particles");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w, h, dots = [], raf = null;

    function make() {
      return {
        x: Math.random() * w, y: Math.random() * h,
        r: 0.4 + Math.random() * 1.3,
        vx: (Math.random() - 0.5) * 0.08, vy: -0.04 - Math.random() * 0.12,
        a: 0.15 + Math.random() * 0.5, t: Math.random() * Math.PI * 2,
        hue: Math.random() < 0.5 ? 235 : 262
      };
    }
    function size() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(90, Math.round((w * h) / 16000));
      dots = []; for (var i = 0; i < n; i++) dots.push(make());
    }
    function draw(step) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        if (step) {
          d.x += d.vx; d.y += d.vy; d.t += 0.012;
          if (d.y < -6) { d.y = h + 6; d.x = Math.random() * w; }
          if (d.x < -6) d.x = w + 6; else if (d.x > w + 6) d.x = -6;
        }
        var alpha = d.a * (0.65 + 0.35 * Math.sin(d.t));
        ctx.beginPath();
        ctx.fillStyle = "hsla(" + d.hue + ", 90%, 85%, " + alpha.toFixed(3) + ")";
        ctx.shadowColor = "hsla(" + d.hue + ", 90%, 75%, " + alpha.toFixed(3) + ")";
        ctx.shadowBlur = 6;
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function loop() { draw(true); raf = requestAnimationFrame(loop); }
    size();
    if (reduce) { draw(false); }
    else { loop(); }
    window.addEventListener("resize", debounce(function () { size(); if (reduce) draw(false); }, 200));
    document.addEventListener("visibilitychange", function () {
      if (reduce) return;
      if (document.hidden) { cancelAnimationFrame(raf); raf = null; }
      else if (!raf) loop();
    });
  }

  /* ================= Komponen ================= */
  function resourceCard(r) {
    var c = cat(r.cat);
    return '<article class="card" style="--h:' + c.hue + '">' +
      '<div class="card-top"><span class="tag">' + esc(c.name) + '</span>' +
      (r.badge ? '<span class="badge">' + esc(r.badge) + '</span>' : "") + '</div>' +
      '<h3 class="card-title"><a class="card-link" href="resource.html?id=' + encodeURIComponent(r.id) + '">' + esc(r.title) + '</a></h3>' +
      '<p class="card-desc">' + esc(r.desc) + '</p>' +
      '<div class="card-meta"><span>' + esc(r.mentor) + '</span><span>' + r.lessons + ' materi · ' + esc(r.hours) + '</span></div>' +
      '</article>';
  }

  function thumb(v, big) {
    var r = resource(v.course);
    return '<div class="thumb" style="--h:' + hueOfCourse(v.course) + '">' +
      '<span class="thumb-brand">AI Creator Labs</span>' +
      '<span class="thumb-title">' + esc(r ? r.title : v.title) + '</span>' +
      (v.preview ? '<span class="preview-flag">Gratis</span>' : "") +
      '<span class="thumb-play">' + ICON_PLAY + '</span>' +
      (big ? "" : '<span class="duration">' + esc(v.dur) + '</span>') +
      '</div>';
  }

  function videoCard(v) {
    var r = resource(v.course);
    return '<a class="vcard" href="video.html?id=' + encodeURIComponent(v.id) + '">' + thumb(v) +
      '<h3 class="vcard-title">' + esc(v.title) + '</h3>' +
      '<p class="vcard-meta">Dari kelas ' + esc(r ? r.title : "-") + ' · ' + fmtViews(v.views) + ' ditonton</p>' +
      '</a>';
  }

  function articleRow(a) {
    return '<article class="row"><time class="row-date" datetime="' + a.date + '">' + fmtDate(a.date) + '</time>' +
      '<div><h3 class="row-title"><a class="row-link" href="article.html?id=' + encodeURIComponent(a.id) + '">' + esc(a.title) + '</a></h3>' +
      '<p class="row-excerpt">' + esc(a.excerpt) + '</p><span class="row-read">' + a.read + ' menit baca</span></div>' +
      '<span class="arrow" aria-hidden="true">' + ICON_ARROW + '</span></article>';
  }

  function emptyState(msg, linkHref, linkText) {
    return '<div class="empty"><p>' + msg + '</p>' + (linkHref ? '<p><a href="' + linkHref + '">' + linkText + '</a></p>' : "") + '</div>';
  }

  function notFound(el, what, backHref, backText) {
    setTitle(what + " tidak ditemukan");
    el.innerHTML = '<div class="page-head"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Beranda</a></nav>' +
      '<h1 class="page-title sm">' + what + ' tidak ditemukan</h1>' +
      '<p class="page-lede">Tautan yang kamu buka mungkin sudah berubah.</p></div>' +
      emptyState("Coba kembali ke daftar.", backHref, backText);
  }

  /* ================= Pencarian global ================= */
  function searchAll(q) {
    return {
      resources: P.resources.filter(function (r) { return matches(q, [r.title, r.desc, r.mentor, cat(r.cat).name, r.learn.join(" ")]); }),
      videos: P.videos.filter(function (v) { var r = resource(v.course); return matches(q, [v.title, r ? r.title : "", r ? r.mentor : "", r ? cat(r.cat).name : ""]); }),
      articles: P.articles.filter(function (a) {
        return matches(q, [a.title, a.excerpt, a.tags.map(function (t) { return tag(t).name; }).join(" ")]);
      })
    };
  }

  /* ================= Halaman: Beranda ================= */
  function initHome() {
    var form = $("#ask-form"), input = $("#ask-input"), box = $("#results"), chips = $("#chips");

    chips.innerHTML = P.shortcuts.map(function (s) {
      return s.href
        ? '<a class="chip" href="' + s.href + '">' + esc(s.label) + '</a>'
        : '<button type="button" class="chip" data-q="' + esc(s.query) + '">' + esc(s.label) + '</button>';
    }).join("");

    function group(label, items, render) {
      if (!items.length) return "";
      return '<div class="results-group"><div class="results-label">' + label + ' · ' + items.length + '</div>' + items.map(render).join("") + '</div>';
    }
    function item(href, h, title, meta) {
      return '<a class="result" href="' + href + '" style="--h:' + h + '"><span class="result-dot" aria-hidden="true"></span>' +
        '<span class="result-text"><span class="result-title">' + esc(title) + '</span><br><span class="result-meta">' + esc(meta) + '</span></span></a>';
    }
    function render(q) {
      q = q.trim();
      chips.querySelectorAll(".chip[data-q]").forEach(function (c) { c.classList.toggle("is-active", norm(c.getAttribute("data-q")) === norm(q)); });
      if (!q) { box.hidden = true; box.innerHTML = ""; return; }
      var res = searchAll(q);
      var total = res.resources.length + res.videos.length + res.articles.length;
      var html = '<div class="results-head"><span>' + total + ' hasil untuk “' + esc(q) + '”</span>' +
        '<button type="button" class="results-clear" id="results-clear">Tutup</button></div>';
      if (!total) {
        html += '<div class="results-empty">Belum ada materi yang cocok. Coba kata lain, misalnya <em>prompt</em>, <em>CapCut</em>, atau <em>otomasi</em>.</div>';
      } else {
        html += group("Resources", res.resources, function (r) { return item("resource.html?id=" + encodeURIComponent(r.id), cat(r.cat).hue, r.title, cat(r.cat).name + " · " + r.mentor); });
        html += group("Knowledges", res.videos, function (v) { var r = resource(v.course); return item("video.html?id=" + encodeURIComponent(v.id), hueOfCourse(v.course), v.title, "Video " + v.dur + " · " + (r ? r.title : "")); });
        html += group("Articles", res.articles, function (a) { return item("article.html?id=" + encodeURIComponent(a.id), 250, a.title, a.read + " menit baca · " + tag(a.tags[0]).name); });
      }
      box.innerHTML = html;
      box.hidden = false;
      $("#results-clear").addEventListener("click", function () { input.value = ""; render(""); input.focus(); });
    }

    input.addEventListener("input", debounce(function () { render(input.value); }, 120));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      render(input.value);
      var first = box.querySelector(".result");
      if (first) first.focus();
    });
    chips.addEventListener("click", function (e) {
      var b = e.target.closest(".chip[data-q]");
      if (!b) return;
      input.value = b.getAttribute("data-q");
      render(input.value);
      box.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !box.hidden) { render(""); input.value = ""; input.focus(); }
    });
    var q0 = param("q");
    if (q0) { input.value = q0; render(q0); }
  }

  /* ================= Halaman: Resources ================= */
  function initResources() {
    var qEl = $("#q"), sortEl = $("#sort"), out = $("#content"), countEl = $("#count"), nav = $("#cat-nav");

    nav.innerHTML = P.categories.map(function (c) {
      return '<a class="chip" href="#' + c.id + '">' + esc(c.name) + '</a>';
    }).join("");

    function render() {
      var q = qEl.value.trim(), sort = sortEl.value;
      var list = P.resources.slice();
      if (q || sort !== "kurikulum") {
        if (q) list = list.filter(function (r) { return matches(q, [r.title, r.desc, r.mentor, cat(r.cat).name, r.learn.join(" ")]); });
        if (sort === "terbaru") list.sort(function (a, b) { return a.added < b.added ? 1 : -1; });
        if (sort === "az") list.sort(function (a, b) { return a.title.localeCompare(b.title, "id"); });
        nav.hidden = true;
        countEl.textContent = list.length + " kelas" + (q ? " cocok dengan “" + q + "”" : "");
        out.innerHTML = list.length
          ? '<section class="section"><div class="grid">' + list.map(resourceCard).join("") + '</div></section>'
          : emptyState("Belum ada kelas yang cocok dengan “" + esc(q) + "”. Coba kata lain.");
        return;
      }
      nav.hidden = false;
      countEl.textContent = P.resources.length + " kelas dalam " + P.categories.length + " kategori";
      var featured = P.resources.filter(function (r) { return r.featured; });
      var html = '<section class="section"><div class="section-head"><h2 class="section-title">Pilihan untuk memulai</h2>' +
        '<p class="section-desc">Kelas edisi terbatas dan materi terbaru yang paling banyak dicari member.</p></div>' +
        '<div class="grid">' + featured.map(resourceCard).join("") + '</div></section>';
      P.categories.forEach(function (c) {
        var items = P.resources.filter(function (r) { return r.cat === c.id; });
        html += '<section class="section" id="' + c.id + '" style="scroll-margin-top:110px"><div class="section-head"><h2 class="section-title">' + esc(c.name) + '</h2>' +
          '<span class="section-link">' + items.length + ' kelas</span><p class="section-desc">' + esc(c.desc) + '</p></div>' +
          '<div class="grid">' + items.map(resourceCard).join("") + '</div></section>';
      });
      out.innerHTML = html;
    }
    var q0 = param("q"); if (q0) qEl.value = q0;
    qEl.addEventListener("input", debounce(render, 120));
    sortEl.addEventListener("change", render);
    render();
    if (location.hash && !q0) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }

  /* ================= Halaman: detail Resource ================= */
  function initResource() {
    var el = $("#main"), r = resource(param("id"));
    if (!r) return notFound(el, "Kelas", "resources.html", "Lihat semua Resources");
    var c = cat(r.cat);
    setTitle(r.title);
    var vids = P.videos.filter(function (v) { return v.course === r.id; });
    var related = P.resources.filter(function (x) { return x.cat === r.cat && x.id !== r.id; });
    if (related.length < 3) related = related.concat(P.resources.filter(function (x) { return x.featured && x.cat !== r.cat && x.id !== r.id; })).slice(0, 3);
    else related = related.slice(0, 3);
    var fit = {
      "Pemula": "Kamu yang baru mulai. Tidak perlu pengalaman sebelumnya, cukup rasa ingin tahu dan waktu untuk praktik.",
      "Menengah": "Kamu yang sudah mengenal dasar-dasarnya dan ingin naik level dengan praktik yang lebih dalam.",
      "Lanjutan": "Kamu yang sudah rutin berkarya dan ingin membedah teknik secara detail.",
      "Semua level": "Siapa saja yang ingin memperluas wawasan, dari pemula sampai praktisi."
    }[r.level];

    el.innerHTML =
      '<div class="page-head" style="max-width:none">' +
        '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Beranda</a><span aria-hidden="true">/</span><a href="resources.html">Resources</a><span aria-hidden="true">/</span><a href="resources.html#' + c.id + '">' + esc(c.name) + '</a></nav>' +
        '<span class="tag" style="--h:' + c.hue + '">' + esc(c.name) + '</span>' +
        '<h1 class="page-title sm">' + esc(r.title) + '</h1>' +
        '<p class="page-lede" style="max-width:680px">' + esc(r.desc) + '</p>' +
      '</div>' +
      '<div class="detail"><div class="prose">' +
        '<h2>Yang akan kamu pelajari</h2><ul>' + r.learn.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join("") + '</ul>' +
        '<h2>Cocok untuk</h2><p>' + esc(fit) + '</p>' +
        (vids.length ? '<h2>Video di kelas ini</h2><div class="rows">' + vids.map(function (v) {
          return '<article class="row" style="grid-template-columns:1fr auto"><div><h3 class="row-title" style="font-size:1rem"><a class="row-link" href="video.html?id=' + v.id + '">' + esc(v.title) + '</a></h3>' +
            '<span class="row-read" style="margin-top:0">' + v.dur + (v.preview ? ' · Pratinjau gratis' : '') + '</span></div><span class="arrow" aria-hidden="true">' + ICON_ARROW + '</span></article>';
        }).join("") + '</div>' : "") +
        '<h2>Pertanyaan umum</h2><div class="faq">' +
          '<details><summary>Siapa yang bisa mengakses kelas ini?</summary><p>Kelas ini tersedia untuk member AI Creator Labs. Video yang ditandai “Gratis” bisa ditonton siapa saja sebagai pratinjau.</p></details>' +
          '<details><summary>Apakah perlu pengalaman sebelumnya?</summary><p>' + esc(fit) + '</p></details>' +
          '<details><summary>Bagaimana urutan belajar yang disarankan?</summary><p>Ikuti materi sesuai urutan, praktikkan setiap bagian, lalu lanjutkan ke kelas terkait di kategori ' + esc(c.name) + '.</p></details>' +
        '</div>' +
      '</div>' +
      '<aside class="aside" aria-label="Ringkasan kelas"><h3>Ringkasan kelas</h3><dl>' +
        '<dt>Mentor</dt><dd>' + esc(r.mentor) + '</dd><dt>Level</dt><dd>' + esc(r.level) + '</dd>' +
        '<dt>Materi</dt><dd>' + r.lessons + ' materi</dd><dt>Durasi</dt><dd>' + esc(r.hours) + '</dd>' +
        '<dt>Diperbarui</dt><dd>' + fmtDate(r.added) + '</dd></dl>' +
        (vids.length
          ? '<a class="btn btn-primary" href="knowledges.html?course=' + encodeURIComponent(r.id) + '">Tonton video kelas ini</a>'
          : '<a class="btn btn-primary" href="knowledges.html">Jelajahi video lainnya</a>') +
        '<a class="btn btn-block" href="resources.html">Kembali ke Resources</a>' +
      '</aside></div>' +
      '<section class="section"><div class="section-head"><h2 class="section-title">Kelas terkait</h2><a class="section-link" href="resources.html">Semua kelas →</a></div>' +
      '<div class="grid">' + related.map(resourceCard).join("") + '</div></section>';
  }

  /* ================= Halaman: Knowledges ================= */
  function initKnowledges() {
    var qEl = $("#q"), sortEl = $("#sort"), grid = $("#grid"), countEl = $("#count"), note = $("#filter-note");
    var course = resource(param("course"));
    if (course) {
      note.hidden = false;
      note.innerHTML = '<span class="count" style="margin:0">Kelas:</span><a class="chip is-active" href="knowledges.html" aria-label="Hapus filter kelas ' + esc(course.title) + '">' + esc(course.title) + ' <span aria-hidden="true">✕</span></a>';
    }
    function render() {
      var q = qEl.value.trim();
      var list = P.videos.filter(function (v) {
        if (course && v.course !== course.id) return false;
        if (!q) return true;
        var r = resource(v.course);
        return matches(q, [v.title, r ? r.title : "", r ? r.mentor : "", r ? cat(r.cat).name : ""]);
      });
      var s = sortEl.value;
      if (s === "terbaru") list.sort(newest);
      if (s === "populer") list.sort(function (a, b) { return b.views - a.views; });
      if (s === "pendek") list.sort(function (a, b) { return durSec(a.dur) - durSec(b.dur); });
      countEl.textContent = list.length + " video" + (q ? " cocok dengan “" + q + "”" : "");
      grid.innerHTML = list.length ? list.map(videoCard).join("") :
        emptyState("Belum ada video yang cocok.", "knowledges.html", "Lihat semua video");
      grid.className = list.length ? "vgrid" : "";
    }
    var q0 = param("q"); if (q0) qEl.value = q0;
    qEl.addEventListener("input", debounce(render, 120));
    sortEl.addEventListener("change", render);
    render();
  }

  /* ================= Halaman: detail Video ================= */
  function initVideo() {
    var el = $("#main"), v = byId(P.videos, param("id"));
    if (!v) return notFound(el, "Video", "knowledges.html", "Lihat semua Knowledges");
    var r = resource(v.course);
    setTitle(v.title);
    var next = P.videos.filter(function (x) { return x.course === v.course && x.id !== v.id; });
    next = next.concat(P.videos.slice().sort(newest).filter(function (x) { return x.course !== v.course; })).slice(0, 3);
    el.innerHTML =
      '<div class="page-head" style="max-width:none;padding-bottom:20px">' +
        '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Beranda</a><span aria-hidden="true">/</span><a href="knowledges.html">Knowledges</a><span aria-hidden="true">/</span><span>' + esc(v.title) + '</span></nav>' +
      '</div>' +
      '<div class="detail"><div>' +
        '<div class="player" role="img" aria-label="Pratinjau video ' + esc(v.title) + '">' + thumb(v, true) +
          '<span class="player-note">Video contoh · pemutar aktif saat video diunggah</span></div>' +
        '<h1 class="page-title sm" style="margin-top:26px">' + esc(v.title) + '</h1>' +
        '<ul class="meta-list"><li>' + v.dur + ' menit</li><li>' + fmtDate(v.date) + '</li><li>' + fmtViews(v.views) + ' ditonton</li>' + (v.preview ? '<li>Pratinjau gratis</li>' : '') + '</ul>' +
        '<div class="prose" style="margin-top:24px"><p>Video ini adalah bagian dari kelas <a href="resource.html?id=' + r.id + '" style="color:var(--text);border-bottom:1px solid var(--line-strong)">' + esc(r.title) + '</a> bersama ' + esc(r.mentor) + '. ' + esc(r.desc) + '</p></div>' +
      '</div>' +
      '<aside class="aside" aria-label="Tentang kelas"><h3>Dari kelas</h3>' +
        '<p style="margin:0 0 6px;font-weight:600">' + esc(r.title) + '</p><p style="margin:0 0 18px;color:var(--muted);font-size:.9rem">' + esc(cat(r.cat).name) + ' · ' + r.lessons + ' materi</p>' +
        '<a class="btn btn-primary" href="resource.html?id=' + r.id + '">Lihat detail kelas</a>' +
        '<a class="btn btn-block" href="knowledges.html">Kembali ke Knowledges</a>' +
      '</aside></div>' +
      '<section class="section"><div class="section-head"><h2 class="section-title">Tonton berikutnya</h2><a class="section-link" href="knowledges.html">Semua video →</a></div>' +
      '<div class="vgrid">' + next.map(videoCard).join("") + '</div></section>';
  }

  /* ================= Halaman: Articles (daftar topik) ================= */
  function initArticles() {
    var qEl = $("#q"), sortEl = $("#sort"), out = $("#search-out"), topics = $("#topics"), countEl = $("#count");
    var mains = P.tags.filter(function (t) { return t.main; });
    var minor = P.tags.filter(function (t) { return !t.main; });
    $("#trails").innerHTML = mains.map(function (t) {
      var n = articlesIn(t.id).length;
      return '<article class="card trail"><span class="pick-label">Topik utama</span>' +
        '<h3 class="card-title"><a class="card-link" href="tag.html?t=' + t.id + '">' + esc(t.name) + '</a></h3>' +
        '<p class="card-desc">' + esc(t.desc) + '</p>' +
        '<div class="trail-foot"><span>' + n + ' artikel</span><span class="arrow" aria-hidden="true">' + ICON_ARROW + '</span></div></article>';
    }).join("");
    $("#taglist").innerHTML = minor.map(function (t) {
      return '<a href="tag.html?t=' + t.id + '"><span>' + esc(t.name) + '</span><span class="num">' + articlesIn(t.id).length + '</span></a>';
    }).join("");

    function render() {
      var q = qEl.value.trim();
      var list = P.articles.filter(function (a) {
        return !q || matches(q, [a.title, a.excerpt, a.body.join(" "), a.tags.map(function (t) { return tag(t).name; }).join(" ")]);
      }).sort(newest);
      if (sortEl.value === "terlama") list.reverse();
      topics.hidden = !!q;
      $("#latest-title").textContent = q ? "Hasil pencarian" : "Semua artikel";
      countEl.textContent = q ? list.length + " artikel cocok dengan “" + q + "”" : P.articles.length + " artikel dalam " + P.tags.length + " topik";
      out.innerHTML = list.length ? '<div class="rows">' + list.map(articleRow).join("") + '</div>' : emptyState("Belum ada artikel yang cocok. Coba kata lain.");
    }
    var q0 = param("q"); if (q0) qEl.value = q0;
    qEl.addEventListener("input", debounce(render, 120));
    sortEl.addEventListener("change", render);
    render();
  }

  /* ================= Halaman: satu Tag ================= */
  function initTag() {
    var el = $("#main"), t = tag(param("t"));
    if (!t) return notFound(el, "Topik", "articles.html", "Lihat semua topik");
    setTitle(t.name);
    var list = articlesIn(t.id);
    var picks = list.filter(function (a) { return a.essential && a.tags[0] === t.id; })
      .sort(function (a, b) { return a.essential - b.essential; }).slice(0, 3);
    var ordinal = ["Baca pertama", "Baca kedua", "Baca ketiga"];
    el.innerHTML =
      '<div class="page-head">' +
        '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Beranda</a><span aria-hidden="true">/</span><a href="articles.html">Articles</a><span aria-hidden="true">/</span><span>' + esc(t.name) + '</span></nav>' +
        '<span class="eyebrow left">' + (t.main ? "Topik utama" : "Topik") + '</span>' +
        '<h1 class="page-title">' + esc(t.name) + '</h1>' +
        (t.desc ? '<p class="page-lede">' + esc(t.desc) + '</p>' : "") +
        '<p class="count">' + list.length + ' artikel</p>' +
      '</div>' +
      (picks.length === 3 ? '<section class="section" style="padding-top:10px"><div class="section-head"><h2 class="section-title">Mulai dari tiga artikel ini</h2></div><div class="picks">' +
        picks.map(function (a, i) {
          return '<article class="card"><span class="pick-label">' + ordinal[i] + '</span>' +
            '<h3 class="card-title"><a class="card-link" href="article.html?id=' + a.id + '">' + esc(a.title) + '</a></h3>' +
            '<p class="card-desc">' + esc(a.excerpt) + '</p><div class="trail-foot"><span>' + a.read + ' menit baca</span><span class="arrow" aria-hidden="true">' + ICON_ARROW + '</span></div></article>';
        }).join("") + '</div></section>' : "") +
      '<section class="section"><div class="section-head"><h2 class="section-title">Semua artikel</h2>' +
        '<label class="select"><span class="sr-only">Urutkan artikel</span><select id="sort"><option value="terbaru">Terbaru</option><option value="terlama">Terlama</option></select></label></div>' +
        '<div id="list"></div></section>' +
      '<p style="margin-top:28px"><a class="btn" href="articles.html">← Semua topik</a></p>';
    var sortEl = $("#sort");
    function render() {
      var l = list.slice().sort(newest);
      if (sortEl.value === "terlama") l.reverse();
      $("#list").innerHTML = '<div class="rows">' + l.map(articleRow).join("") + '</div>';
    }
    sortEl.addEventListener("change", render);
    render();
  }

  /* ================= Halaman: Artikel ================= */
  function initArticle() {
    var el = $("#main"), a = byId(P.articles, param("id"));
    if (!a) return notFound(el, "Artikel", "articles.html", "Lihat semua artikel");
    setTitle(a.title);
    var t = tag(a.tags[0]);
    var body = a.body.map(function (p, i) {
      if (p.indexOf("## ") === 0) return '<h2>' + esc(p.slice(3)) + '</h2>';
      return '<p' + (i === 0 ? ' class="lead"' : '') + '>' + esc(p) + '</p>';
    }).join("");
    var related = P.articles.filter(function (x) {
      return x.id !== a.id && x.tags.some(function (tg) { return a.tags.indexOf(tg) !== -1; });
    }).sort(newest).slice(0, 3);
    el.innerHTML =
      '<header class="article-head">' +
        '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Beranda</a><span aria-hidden="true">/</span><a href="articles.html">Articles</a><span aria-hidden="true">/</span><a href="tag.html?t=' + t.id + '">' + esc(t.name) + '</a></nav>' +
        '<span class="eyebrow left">' + esc(t.name) + '</span>' +
        '<h1 class="page-title sm">' + esc(a.title) + '</h1>' +
        '<ul class="meta-list"><li><time datetime="' + a.date + '">' + fmtDate(a.date) + '</time></li><li>' + a.read + ' menit baca</li></ul>' +
      '</header>' +
      '<div class="article-body prose">' + body +
        '<div class="article-tags">' + a.tags.map(function (tg) { return '<a class="chip" href="tag.html?t=' + tg + '">' + esc(tag(tg).name) + '</a>'; }).join("") + '</div>' +
      '</div>' +
      (related.length ? '<section class="section" style="max-width:760px;margin:0 auto"><div class="section-head"><h2 class="section-title">Baca juga</h2><a class="section-link" href="tag.html?t=' + t.id + '">Semua di ' + esc(t.name) + ' →</a></div>' +
        '<div class="rows">' + related.map(articleRow).join("") + '</div></section>' : "");
  }

  /* ================= Jalankan ================= */
  initParticles();
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
  var routes = {
    home: initHome, resources: initResources, resource: initResource, knowledges: initKnowledges,
    video: initVideo, articles: initArticles, tag: initTag, article: initArticle
  };
  if (routes[page]) routes[page]();
})();
