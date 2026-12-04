(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav-links");
  var label = toggle.querySelector(".sr-only");

  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    label.textContent = open ? "Close menu" : "Menu";
    document.body.classList.toggle("nav-open", open);
  }

  toggle.addEventListener("click", function () {
    setOpen(!nav.classList.contains("is-open"));
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setOpen(false);
  });

  var panels = {
    cities: "panel-cities",
    leaders: "panel-leaders",
    experts: "panel-experts",
    partners: "panel-partners"
  };
  var subjects = {
    cities: "Enquiry from a country, city or institution",
    leaders: "Enquiry from a project leader",
    experts: "Enquiry from an expert or cultural practitioner",
    partners: "Enquiry from a partner"
  };
  var radios = document.querySelectorAll('input[name="who"]');
  var mail = document.getElementById("mail-link");

  function showWho(value) {
    Object.keys(panels).forEach(function (key) {
      document.getElementById(panels[key]).classList.toggle("is-on", key === value);
    });
    mail.setAttribute("href", "mailto:?subject=" + encodeURIComponent(subjects[value] || "Enquiry to CCDD"));
  }

  radios.forEach(function (radio) {
    radio.addEventListener("change", function () {
      if (radio.checked) showWho(radio.value);
    });
  });

  var checked = document.querySelector('input[name="who"]:checked');
  if (checked) showWho(checked.value);

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function splitChars(el, step) {
    var lines = el.innerHTML.split(/<br\s*\/?>/i);
    var index = 0;
    el.innerHTML = lines.map(function (line) {
      var text = line.replace(/<[^>]*>/g, "");
      var html = "";
      for (var i = 0; i < text.length; i++) {
        var ch = text[i];
        if (ch === " " || ch === "\n") {
          html += " ";
          continue;
        }
        html += '<span class="char" style="--d:' + (index * step) + 'ms">' + ch + "</span>";
        index += 1;
      }
      return '<span class="line">' + html + "</span>";
    }).join("");
  }

  function splitWords(root) {
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
              return;
            }
            var word = document.createElement("span");
            word.className = "word";
            word.textContent = part;
            frag.appendChild(word);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeName === "IMG") {
          var marker = document.createElement("span");
          marker.className = "marker";
          child.parentNode.insertBefore(marker, child);
          marker.appendChild(child);
        } else if (child.nodeType === 1 && !child.classList.contains("marker")) {
          walk(child);
        }
      });
    }
    walk(root);
  }

  function fitGiant(el) {
    var line = el.querySelector(".line") || el;
    el.style.fontSize = "100px";
    var range = document.createRange();
    range.selectNodeContents(line);
    var text = range.getBoundingClientRect().width;
    var box = el.clientWidth;
    if (text) el.style.fontSize = Math.max(64, Math.floor((box / text) * 97)) + "px";
  }

  var hero = document.querySelector(".hero");
  var title = document.querySelector(".hero h1");
  var manifesto = document.querySelector(".manifesto");
  var giant = document.querySelector(".giant");

  splitChars(title, 32);
  splitWords(manifesto);
  fitGiant(giant);
  splitChars(giant, 40);
  fitGiant(giant);
  window.addEventListener("resize", function () { fitGiant(giant); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { fitGiant(giant); });
  }

  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      seen.unobserve(entry.target);
    });
  }, { threshold: 0.45 });

  function play(el) {
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { el.classList.add("is-in"); });
    });
  }

  if (reduce) {
    hero.classList.add("is-in");
    title.classList.add("is-in");
    giant.classList.add("is-in");
  } else {
    play(hero);
    play(title);
    seen.observe(giant);

    var words = manifesto.querySelectorAll(".word");
    var markers = manifesto.querySelectorAll(".marker");
    var inkQueued = false;
    function ink() {
      inkQueued = false;
      var line = window.innerHeight * 0.68;
      words.forEach(function (word) {
        var box = word.getBoundingClientRect();
        word.classList.toggle("is-lit", box.top + box.left * 0.045 < line);
      });
      markers.forEach(function (marker) {
        marker.classList.toggle("is-lit", marker.getBoundingClientRect().top < line);
      });
    }
    function requestInk() {
      if (inkQueued) return;
      inkQueued = true;
      window.requestAnimationFrame(ink);
    }
    window.addEventListener("scroll", requestInk, { passive: true });
    window.addEventListener("resize", requestInk);
    requestInk();
  }

  if (!reduce && fine) {
    var sources = [
      "assets/palais-de-l-elysee-2019.jpg",
      "assets/facade-cote-jardin-du-palais-de-l.jpg",
      "assets/paris-palais-de-l-elysee-cour-02.jpg",
      "assets/louvre-courtyard-looking-west.jpg",
      "assets/courtyard-archaeological-museum-rhodes.jpg"
    ];
    var trail = document.querySelector(".trail");
    var pool = [];
    sources.concat(sources, sources).forEach(function (src) {
      var img = document.createElement("img");
      img.src = src;
      img.alt = "";
      trail.appendChild(img);
      pool.push(img);
    });
    var cursor = 0;
    var last = 0;
    var heroBox = hero.getBoundingClientRect();
    window.addEventListener("scroll", function () { heroBox = hero.getBoundingClientRect(); }, { passive: true });
    window.addEventListener("resize", function () { heroBox = hero.getBoundingClientRect(); });
    hero.addEventListener("pointermove", function (event) {
      var now = performance.now();
      if (now - last < 90) return;
      last = now;
      var img = pool[cursor % pool.length];
      cursor += 1;
      var x = event.clientX - heroBox.left - 110;
      var y = event.clientY - heroBox.top - 74;
      var rot = (Math.random() * 18 - 9).toFixed(1);
      var placed = "translate3d(" + x + "px," + y + "px,0) rotate(" + rot + "deg)";
      img.animate(
        [
          { opacity: 0, transform: placed, offset: 0 },
          { opacity: 1, transform: placed, offset: 0.16 },
          { opacity: 1, transform: placed, offset: 0.62 },
          { opacity: 0, transform: placed, offset: 1 }
        ],
        { duration: 1100, easing: "linear", fill: "forwards" }
      );
    });

    var follow = document.createElement("img");
    follow.className = "follow";
    follow.alt = "";
    document.body.appendChild(follow);
    var work = document.querySelector(".work");
    var current = "";
    var aimX = 0;
    var aimY = 0;
    var atX = 0;
    var atY = 0;
    var chasing = false;

    function chase() {
      atX += (aimX - atX) * 0.22;
      atY += (aimY - atY) * 0.22;
      follow.style.transform = "translate3d(" + atX + "px," + atY + "px,0) translate(18px, -50%)";
      if (follow.classList.contains("is-on") || Math.abs(aimX - atX) > 0.6 || Math.abs(aimY - atY) > 0.6) {
        window.requestAnimationFrame(chase);
      } else {
        chasing = false;
      }
    }

    work.addEventListener("pointermove", function (event) {
      var item = event.target.closest(".work-item");
      if (!item) {
        follow.classList.remove("is-on");
        return;
      }
      var src = item.getAttribute("data-photo");
      if (src && src !== current) {
        follow.src = src;
        current = src;
      }
      aimX = event.clientX;
      aimY = event.clientY;
      if (!follow.classList.contains("is-on")) {
        atX = aimX;
        atY = aimY;
      }
      follow.classList.add("is-on");
      if (!chasing) {
        chasing = true;
        window.requestAnimationFrame(chase);
      }
    });
    work.addEventListener("pointerleave", function () {
      follow.classList.remove("is-on");
    });
  }
})();
