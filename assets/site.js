// Progressive enhancement only. The page is complete without this file.
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Opens the details of a project card when the address points at it. Set up near the end of the file.
  var openHashTarget = function () {};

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

  // GTO Libre specimen: a small working copy of the opening charts, next to the screenshot.
  guard(function () {
    var data = window.GTO_CHARTS;
    var fig = document.querySelector("figure.plate--dev");
    if (!data || !fig) return;
    var art = fig.querySelector(".plate-art");
    var head = fig.querySelector(".plate-head");
    var cap = fig.querySelector(".plate-cap");
    var shot = art && art.querySelector("picture");
    var stamp = art && art.querySelector(".stamp");
    if (!art || !head || !cap || !shot) return;

    var ranks = "AKQJT98765432".split("");
    var seats = ["UTG", "HJ", "CO", "BTN", "SB"];
    var phrase = { UTG: "under the gun", HJ: "the hijack", CO: "the cutoff", BTN: "the button", SB: "the small blind" };
    // Places around the table, as percentages of its width and height, clockwise from the upper left.
    var spot = { UTG: [14, 31], HJ: [50, 12], CO: [86, 31], BTN: [86, 69], SB: [50, 88], BB: [14, 69] };
    var seatList = seats.filter(function (k) {
      return data[k] && data[k].raise && data[k].raise.length === 169;
    });
    if (seatList.indexOf("BTN") === -1) return;

    function make(tag, cls, text) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text) el.textContent = text;
      return el;
    }

    function handName(i) {
      var r = Math.floor(i / 13);
      var c = i % 13;
      if (r === c) return ranks[r] + ranks[c];
      return r < c ? ranks[r] + ranks[c] + "s" : ranks[c] + ranks[r] + "o";
    }

    var sel = seatList.indexOf("BTN") !== -1 ? "BTN" : seatList[0];
    var pinned = -1;
    var cur = -1;
    var idle = "Tap a hand to see how often it is raised.";

    // The switch between the live chart and the screenshot.
    var sw = make("div", "plate-switch");
    sw.setAttribute("role", "group");
    sw.setAttribute("aria-label", "Show");
    var bLive = make("button", "plate-tab label", "Live chart");
    var bShot = make("button", "plate-tab label", "Screenshot");
    bLive.type = "button";
    bShot.type = "button";
    sw.appendChild(bLive);
    sw.appendChild(bShot);
    head.insertAdjacentElement("afterend", sw);

    // The panel.
    var panel = make("div", "lg");
    var top = make("div", "lg-top");
    var headline = make("div", "lg-head");
    var big = make("strong", "lg-big");
    var sentence = make("p", "lg-sentence");
    headline.appendChild(big);
    headline.appendChild(sentence);

    var table = make("div", "lg-table");
    table.appendChild(make("div", "lg-felt"));
    var seatBtns = {};
    seatList.concat(["BB"]).forEach(function (k) {
      var b = make("button", "lg-seat");
      b.type = "button";
      b.style.left = spot[k][0] + "%";
      b.style.top = spot[k][1] + "%";
      b.appendChild(make("span", "lg-seat-name", k));
      if (k === "BB") {
        b.disabled = true;
        b.appendChild(make("span", "lg-seat-pct", "no chart"));
      } else {
        b.appendChild(make("span", "lg-seat-pct", data[k].pct + "%"));
        b.addEventListener("click", function () {
          choose(k);
        });
        seatBtns[k] = b;
      }
      table.appendChild(b);
    });
    top.appendChild(headline);
    top.appendChild(table);

    var chart = make("div", "lg-chart");
    var grid = make("div", "lg-grid");
    grid.tabIndex = 0;
    grid.setAttribute("role", "group");
    var cells = [];
    for (var i = 0; i < 169; i++) {
      var cell = make("span", "lg-cell");
      var name = handName(i);
      cell.appendChild(document.createTextNode(name.slice(0, 2)));
      if (name.length === 3) cell.appendChild(make("small", "", name.charAt(2)));
      cells.push(cell);
      grid.appendChild(cell);
    }
    var status = make("p", "lg-status", idle);
    var legend = make("ul", "lg-legend");
    legend.setAttribute("role", "list");
    [
      ["lg-key lg-key--raise", "Raise"],
      ["lg-key lg-key--fold", "Fold"],
      ["lg-key lg-key--close", "Close decision: raising and folding are worth almost the same"],
    ].forEach(function (item) {
      var li = make("li");
      li.appendChild(make("i", item[0]));
      li.appendChild(document.createTextNode(item[1]));
      legend.appendChild(li);
    });
    chart.appendChild(grid);
    chart.appendChild(status);
    panel.appendChild(top);
    panel.appendChild(chart);
    panel.appendChild(legend);
    art.insertBefore(panel, shot);

    function describe(i) {
      var v = data[sel].raise[i];
      var text = handName(i) + ": " + (v >= 100 ? "always raised" : v <= 0 ? "folded" : "raised " + v + "% of the time");
      if (data[sel].close.indexOf(i) !== -1) text += ". A close decision.";
      return text;
    }

    function showStatus(i) {
      status.textContent = i >= 0 ? describe(i) : idle;
    }

    function draw() {
      var chartData = data[sel];
      big.textContent = chartData.pct + "%";
      sentence.textContent = "of hands raised from " + phrase[sel] + " when everyone folds to you";
      grid.setAttribute("aria-label", "Opening chart for " + phrase[sel] + ": raises " + chartData.pct + "% of hands. Use the arrow keys to read each hand.");
      cells.forEach(function (el, n) {
        var v = chartData.raise[n];
        el.style.setProperty("--p", v + "%");
        el.classList.toggle("is-close", chartData.close.indexOf(n) !== -1);
      });
      seatList.forEach(function (k) {
        seatBtns[k].setAttribute("aria-pressed", k === sel ? "true" : "false");
      });
    }

    function choose(k) {
      if (k === sel) return;
      sel = k;
      draw();
      pinned = -1;
      showStatus(cur >= 0 && document.activeElement === grid ? cur : -1);
      if (!reduce.matches) {
        grid.classList.remove("is-swap");
        void grid.offsetWidth;
        grid.classList.add("is-swap");
      }
    }

    function mark(i) {
      if (cur >= 0) cells[cur].classList.remove("is-cur");
      cur = i;
      if (i >= 0) cells[i].classList.add("is-cur");
    }

    function indexOf(target) {
      var el = target.closest ? target.closest(".lg-cell") : null;
      return el ? cells.indexOf(el) : -1;
    }

    grid.addEventListener("pointerover", function (e) {
      var n = indexOf(e.target);
      if (n >= 0) showStatus(n);
    });
    grid.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "mouse") showStatus(pinned);
    });
    grid.addEventListener("click", function (e) {
      var n = indexOf(e.target);
      if (n < 0) return;
      pinned = n;
      showStatus(n);
    });
    grid.addEventListener("focus", function () {
      mark(cur >= 0 ? cur : 0);
      status.setAttribute("aria-live", "polite");
      showStatus(cur);
    });
    grid.addEventListener("blur", function () {
      mark(-1);
      cur = -1;
      status.removeAttribute("aria-live");
      showStatus(pinned);
    });
    grid.addEventListener("keydown", function (e) {
      var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -13, ArrowDown: 13 }[e.key];
      var next = cur;
      if (step !== undefined) next = cur + step;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = 168;
      else return;
      e.preventDefault();
      if (step === -1 && cur % 13 === 0) next = cur;
      if (step === 1 && cur % 13 === 12) next = cur;
      if (next < 0 || next > 168) next = cur;
      mark(next);
      showStatus(next);
    });

    var shotCaption = cap.textContent;
    var liveCaption = "A working copy of GTO Libre's opening charts: six players, 100 big blinds, raise to 2.5 big blinds. Pick a seat.";

    function show(live) {
      panel.hidden = !live;
      shot.hidden = live;
      if (stamp) stamp.hidden = live;
      art.classList.toggle("is-live", live);
      bLive.setAttribute("aria-pressed", live ? "true" : "false");
      bShot.setAttribute("aria-pressed", live ? "false" : "true");
      cap.textContent = live ? liveCaption : shotCaption;
    }

    bLive.addEventListener("click", function () {
      show(true);
    });
    bShot.addEventListener("click", function () {
      show(false);
    });
    draw();
    show(true);
    // Announce seat changes only, not the first drawing on load.
    headline.setAttribute("aria-live", "polite");
  });

  // Two cards in About: deal a random hand and say what GTO Libre does with it on the button.
  guard(function () {
    var box = document.querySelector(".deal");
    if (!box) return;
    var btn = box.querySelector(".deal-btn");
    var line = box.querySelector(".deal-line");
    var cards = box.querySelectorAll(".deal-card");
    if (!btn || !line || cards.length !== 2) return;

    var ranks = "AKQJT98765432".split("");
    var rankNames = ["ace", "king", "queen", "jack", "ten", "nine", "eight", "seven", "six", "five", "four", "three", "two"];
    var suits = ["spade", "heart", "diamond", "club"];
    var suitClass = ["s", "h", "d", "c"];
    var turns = 0;
    var locked = false;

    function pick() {
      var a = Math.floor(Math.random() * 52);
      var b = Math.floor(Math.random() * 51);
      if (b >= a) b += 1;
      return [a, b].map(function (n) {
        return { rank: n % 13, suit: Math.floor(n / 13) };
      });
    }

    function fill(side, card) {
      side.className = "deal-side suit-" + suitClass[card.suit] + (side.classList.contains("deal-side--b") ? " deal-side--b" : "");
      var r = ranks[card.rank] === "T" ? "10" : ranks[card.rank];
      side.innerHTML = '<span class="deal-rank">' + r + '</span><svg class="deal-suit" aria-hidden="true" focusable="false"><use href="#s-' + suits[card.suit] + '"></use></svg>';
    }

    function cardName(card, first) {
      var text = rankNames[card.rank] + " of " + suits[card.suit] + "s";
      return first ? text.charAt(0).toUpperCase() + text.slice(1) : text;
    }

    function handIndex(x, y) {
      var hi = Math.min(x.rank, y.rank);
      var lo = Math.max(x.rank, y.rank);
      if (hi === lo) return { i: hi * 13 + hi, name: ranks[hi] + ranks[hi] };
      if (x.suit === y.suit) return { i: hi * 13 + lo, name: ranks[hi] + ranks[lo] + "s" };
      return { i: lo * 13 + hi, name: ranks[hi] + ranks[lo] + "o" };
    }

    function sentence(x, y) {
      var text = cardName(x, true) + " and " + cardName(y, false) + ".";
      var data = window.GTO_CHARTS;
      if (data && data.BTN && data.BTN.raise && data.BTN.raise.length === 169) {
        var h = handIndex(x, y);
        var v = data.BTN.raise[h.i];
        var action = v >= 100 ? "raises " + h.name + " every time" : v <= 0 ? "folds " + h.name : "raises " + h.name + " " + v + "% of the time";
        text += " On the button, GTO Libre " + action + ".";
      }
      return text;
    }

    btn.addEventListener("click", function () {
      if (locked) return;
      var hand = pick();
      turns += 1;
      cards.forEach(function (card, n) {
        var inner = card.querySelector(".deal-in");
        var sides = inner.children;
        // Sides take turns showing a face, so every deal is one flip.
        fill(sides[turns % 2 === 1 ? 1 : 0], hand[n]);
        inner.style.transform = "rotateY(" + turns * 180 + "deg)";
      });
      line.textContent = sentence(hand[0], hand[1]);
      if (!reduce.matches) {
        locked = true;
        setTimeout(function () {
          locked = false;
        }, 620);
      }
    });
    box.hidden = false;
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
    openHashTarget = function () {
      var id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      var target = document.getElementById(id);
      if (target && target.classList.contains("card")) {
        var details = target.querySelector("details");
        if (details) details.open = true;
      }
    };
    openHashTarget();
    window.addEventListener("hashchange", openHashTarget);
  });

  // Recent work: the clicked name morphs into the heading of its entry while the page jumps there.
  guard(function () {
    if (!document.startViewTransition) return;
    var links = document.querySelectorAll(".proof-name");
    var name = "entry";
    var named = [];
    var jumps = 0;

    // Two elements with the same name would cancel the next transition.
    function clearNames() {
      named.forEach(function (el) {
        el.style.viewTransitionName = "";
        el.style.width = "";
      });
      named = [];
    }

    links.forEach(function (link) {
      var hash = link.getAttribute("href") || "";
      if (hash.charAt(0) !== "#") return;
      link.addEventListener("click", function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (reduce.matches) return;
        var target = document.getElementById(decodeURIComponent(hash.slice(1)));
        var heading = target && target.querySelector("h2, h3");
        if (!heading) return;
        e.preventDefault();

        clearNames();
        link.style.viewTransitionName = name;
        named.push(link);
        var transition = document.startViewTransition(function () {
          clearNames();
          heading.style.viewTransitionName = name;
          heading.style.width = "fit-content";
          named.push(heading);
          // Push before scrolling, so the back button returns to where the visitor was.
          history.pushState(null, "", hash);
          target.scrollIntoView({ behavior: "instant", block: "start" });
          openHashTarget();
        });
        var turn = ++jumps;
        transition.finished.finally(function () {
          if (turn !== jumps) return;
          clearNames();
          if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
          heading.focus({ preventScroll: true });
        });
      });
    });
  });
})();
