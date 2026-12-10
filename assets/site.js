// Progressive enhancement only. The page is complete without this file.
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  function guard(fn) {
    try {
      fn();
    } catch (e) {
      /* one behaviour failing must not stop the others */
    }
  }

  // Theme switch: cycles light, dark and blueprint, overrides the system setting and remembers the choice.
  guard(function () {
    var btn = document.querySelector(".theme-btn");
    if (!btn) return;
    var system = window.matchMedia("(prefers-color-scheme: dark)");
    var metas = document.querySelectorAll('meta[name="theme-color"]');

    var order = ["light", "dark", "blueprint"];
    var papers = { light: "#f1eee6", dark: "#111413", blueprint: "#173585" };
    var labels = { light: "Switch to dark theme", dark: "Switch to blueprint theme", blueprint: "Switch to light theme" };

    function current() {
      var set = root.getAttribute("data-theme");
      if (order.indexOf(set) !== -1) return set;
      return system.matches ? "dark" : "light";
    }

    function sync() {
      var theme = current();
      btn.setAttribute("aria-label", labels[theme]);
      if (root.hasAttribute("data-theme")) {
        metas.forEach(function (m) {
          m.setAttribute("content", papers[theme]);
        });
      }
    }

    btn.hidden = false;
    sync();
    btn.addEventListener("click", function () {
      var next = order[(order.indexOf(current()) + 1) % order.length];
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {
        /* storage blocked: the switch still works for this visit */
      }
      sync();
    });
    system.addEventListener("change", sync);
  });

  // Menu: close after choosing a section, and when the layout grows to show the inline nav.
  guard(function () {
    var menu = document.getElementById("menu");
    if (!menu || !menu.hidePopover) return;
    function hide() {
      if (menu.matches(":popover-open")) menu.hidePopover();
    }
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", hide);
    });
    var wide = window.matchMedia("(min-width: 56.25rem)");
    wide.addEventListener("change", function (e) {
      if (e.matches) hide();
    });
  });

  // Ticker: the list in the hero moves only when motion is welcome, and it can be paused.
  guard(function () {
    var ticker = document.querySelector(".ticker");
    if (!ticker || reduce.matches) return;
    var btn = ticker.querySelector(".ticker-btn");
    var track = ticker.querySelector(".ticker-track");
    var set = ticker.querySelector(".ticker-set");
    if (!btn || !track || !set) return;

    // Two hidden copies keep the strip full while the first list scrolls out.
    for (var i = 0; i < 2; i++) {
      var copy = set.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      copy.removeAttribute("aria-label");
      track.appendChild(copy);
    }
    ticker.classList.add("is-on");
    btn.hidden = false;
    btn.addEventListener("click", function () {
      var paused = ticker.classList.toggle("is-paused");
      btn.setAttribute("aria-label", paused ? "Play the moving list" : "Pause the moving list");
    });
  });

  // Specimen: on wide screens with a mouse, one preview frame follows the active project row.
  guard(function () {
    var list = document.querySelector(".projects");
    if (!list) return;
    var rows = Array.prototype.slice.call(list.querySelectorAll(".proj"));
    if (!rows.length) return;
    var fit = window.matchMedia("(min-width: 64rem) and (hover: hover) and (pointer: fine)");

    function activate(row) {
      rows.forEach(function (r) {
        r.classList.toggle("is-active", r === row);
      });
    }

    function apply() {
      if (fit.matches) {
        list.classList.add("has-specimen");
        if (!list.querySelector(".proj.is-active")) activate(rows[0]);
      } else {
        list.classList.remove("has-specimen");
        rows.forEach(function (r) {
          r.classList.remove("is-active");
        });
      }
    }

    rows.forEach(function (row) {
      row.addEventListener("pointerenter", function () {
        if (fit.matches) activate(row);
      });
      row.addEventListener("focusin", function () {
        if (fit.matches) activate(row);
      });
    });
    fit.addEventListener("change", apply);
    apply();
  });

  // Reveal on scroll. Content is visible by default; this only adds motion.
  guard(function () {
    if (reduce.matches || !("IntersectionObserver" in window)) return;
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    var later = items.filter(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add("in");
        return false;
      }
      return true;
    });
    root.classList.add("js-reveal");
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    later.forEach(function (el) {
      io.observe(el);
    });
  });

  // Footer clock: local time in Kalamazoo.
  guard(function () {
    var el = document.getElementById("clock");
    if (!el || !window.Intl) return;
    var fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Detroit",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    });
    function tick() {
      el.textContent = fmt.format(new Date());
    }
    tick();
    var wait = 60000 - (Date.now() % 60000);
    setTimeout(function () {
      tick();
      setInterval(tick, 60000);
    }, wait);
  });

  // Title block: show the date of the latest commit on GitHub, kept for the visit. The static date stays if anything fails.
  guard(function () {
    var el = document.getElementById("revised");
    if (!el || !window.fetch || !window.Intl) return;
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    function show(iso) {
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
      if (!m) return;
      el.setAttribute("datetime", m[1] + "-" + m[2] + "-" + m[3]);
      el.textContent = parseInt(m[3], 10) + " " + months[parseInt(m[2], 10) - 1] + " " + m[1];
    }

    var cached = null;
    try {
      cached = sessionStorage.getItem("revised");
    } catch (e) {
      /* storage blocked: ask GitHub instead */
    }
    if (cached) {
      show(cached);
      return;
    }
    fetch("https://api.github.com/repos/foreign99/foreign99.github.io/commits?per_page=1")
      .then(function (res) {
        if (!res.ok) throw new Error("no answer");
        return res.json();
      })
      .then(function (list) {
        var iso = list[0].commit.committer.date;
        show(iso);
        try {
          sessionStorage.setItem("revised", iso);
        } catch (e) {
          /* storage blocked: the date still shows */
        }
      })
      .catch(function () {});
  });

  // Copy the LinkedIn link.
  guard(function () {
    var btn = document.querySelector(".copy-btn");
    var status = document.getElementById("copy-status");
    if (!btn || !navigator.clipboard) return;
    var label = btn.textContent;
    btn.hidden = false;
    btn.addEventListener("click", function () {
      navigator.clipboard.writeText(btn.getAttribute("data-copy")).then(
        function () {
          btn.textContent = "Copied";
          if (status) status.textContent = "LinkedIn link copied";
          setTimeout(function () {
            btn.textContent = label;
            if (status) status.textContent = "";
          }, 2000);
        },
        function () {}
      );
    });
  });

  // Jumping to a project card opens its details.
  guard(function () {
    function openTarget() {
      var id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      var target = document.getElementById(id);
      if (target && target.classList.contains("card")) {
        var details = target.querySelector("details");
        if (details) details.open = true;
      }
    }
    openTarget();
    window.addEventListener("hashchange", openTarget);
  });
})();
