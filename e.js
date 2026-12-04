(function () {
  "use strict";

  if (location.search.indexOf("flat") > -1) {
    document.documentElement.classList.add("flat");
  }

  /* demo helper: /?to=catalog jumps straight to a section */
  var jumpTo = new URLSearchParams(location.search).get("to");
  if (jumpTo) {
    window.addEventListener("load", function () {
      var target = document.getElementById(jumpTo) || document.querySelector("." + jumpTo);
      if (!target) return;
      document.documentElement.style.scrollBehavior = "auto";
      var extra = parseInt(new URLSearchParams(location.search).get("y") || "0", 10);
      window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY + extra);
    });
  }

  var head = document.getElementById("siteHead");

  /* sticky header shadow */
  var onScroll = function () {
    if (head) head.classList.toggle("is-stuck", window.scrollY > 6);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* mobile menu */
  var burger = document.querySelector(".burger");
  var nav = document.querySelector(".nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        burger.focus();
      }
    });
  }

  /* infinite marquees: duplicate the row once */
  ["marqueeTrack", "brandTrack"].forEach(function (id) {
    var track = document.getElementById(id);
    if (track) track.innerHTML += track.innerHTML;
  });

  /* product tabs */
  var tabs = document.querySelectorAll(".tab");
  var panels = document.querySelectorAll(".panel");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      panels.forEach(function (p) { p.classList.remove("is-active"); });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      var panel = document.querySelector('[data-panel="' + tab.dataset.tab + '"]');
      if (panel) panel.classList.add("is-active");
    });
  });

  /* reveal on scroll */
  var revealTargets = document.querySelectorAll(
    ".sec__head, .cap, .fact, .step, .tile, .proj, .case, .coverage, .catalog__aside, .catalog__panel, .why__media, .why__body, .contactsec__grid, .form, .clients__in, .metrics, .band, .standards, .pgroup, .tl, .office, .brands__in, .quote blockquote, .ccards, .mapbox"
  );

  revealTargets.forEach(function (el) {
    el.classList.add("reveal");
    var siblings = el.parentElement ? el.parentElement.children : [];
    var i = Array.prototype.indexOf.call(siblings, el);
    el.style.setProperty("--d", Math.min(i, 5) * 55 + "ms");
  });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("in"); });
  }

  /* demo form */
  var form = document.getElementById("rfqForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var old = btn.textContent;
      btn.textContent = "ارسال شد — در نسخهٔ نهایی به CRM متصل می‌شود";
      btn.disabled = true;
      btn.style.opacity = "0.85";
      setTimeout(function () {
        btn.textContent = old;
        btn.disabled = false;
        btn.style.opacity = "";
        form.reset();
      }, 3200);
    });
  }

  /* file input label */
  var fileInput = document.querySelector('.upload input[type="file"]');
  if (fileInput) {
    fileInput.addEventListener("change", function () {
      var label = document.querySelector(".upload__text");
      if (fileInput.files.length && label && label.firstChild) {
        label.firstChild.textContent = fileInput.files[0].name + " ";
      }
    });
  }

  /* ── animated counters ─────────────────────────────────── */
  var faNum = function (n) {
    return String(n).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; });
  };
  var counters = [].slice.call(document.querySelectorAll("[data-count]"));

  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var pre = el.getAttribute("data-prefix") || "";
    var suf = el.getAttribute("data-suffix") || "";
    var dur = 1200, t0 = 0;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + faNum(Math.round(target * eased)) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    el.classList.add("is-counting");
    requestAnimationFrame(step);
  }

  if (counters.length) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      counters.forEach(function (el) {
        el.textContent = (el.getAttribute("data-prefix") || "") +
          faNum(parseInt(el.getAttribute("data-count"), 10) || 0) +
          (el.getAttribute("data-suffix") || "");
      });
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            cio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* ── catalog flipbook modal ────────────────────────────── */
  var modal = document.getElementById("catalogModal");
  if (modal) {
    var flip = document.getElementById("flip");
    var lastFocus = null;
    var openModal = function (e) {
      if (e) e.preventDefault();
      lastFocus = document.activeElement;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (flip) flip.scrollLeft = flip.scrollWidth;
      var closeBtn = modal.querySelector(".modal__close");
      if (closeBtn) closeBtn.focus();
    };
    var closeModal = function () {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    [].forEach.call(document.querySelectorAll("[data-catalog]"), function (btn) {
      btn.addEventListener("click", openModal);
    });
    [].forEach.call(modal.querySelectorAll("[data-close]"), function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
      if (modal.hidden || !flip) return;
      if (e.key === "ArrowLeft") flip.scrollLeft -= flip.clientWidth * 0.8;
      if (e.key === "ArrowRight") flip.scrollLeft += flip.clientWidth * 0.8;
    });
  }

  /* ── project year filter ───────────────────────────────── */
  var yearbar = document.querySelector(".yearbar");
  var projGrid = document.getElementById("projGrid");
  if (yearbar && projGrid) {
    var cards = [].slice.call(projGrid.querySelectorAll(".proj"));
    yearbar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-year]");
      if (!btn) return;
      [].forEach.call(yearbar.querySelectorAll("button"), function (b) {
        b.classList.toggle("is-on", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      var y = btn.getAttribute("data-year");
      cards.forEach(function (c) {
        var match = y === "all" || c.getAttribute("data-year") === y;
        if (match) {
          c.hidden = false;
          c.classList.remove("reveal", "in");
          void c.offsetWidth;
          c.classList.add("in");
        } else {
          c.hidden = true;
        }
      });
    });
  }

  /* ── product subnav scroll-spy ─────────────────────────── */
  var subnav = document.getElementById("subnav");
  var groups = [].slice.call(document.querySelectorAll(".pgroup"));
  if (subnav && groups.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        [].forEach.call(subnav.querySelectorAll("a"), function (a) {
          a.classList.toggle("is-current", a.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-30% 0px -55% 0px", threshold: 0 });
    groups.forEach(function (g) { spy.observe(g); });
  }
})();