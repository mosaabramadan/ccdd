(function () {
  var menu = document.querySelector(".menu");
  var links = document.querySelector(".links");

  function setOpen(open) {
    links.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open ? "true" : "false");
    menu.textContent = open ? "Close" : "Menu";
  }

  menu.addEventListener("click", function () {
    setOpen(!links.classList.contains("open"));
  });

  links.addEventListener("click", function (event) {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setOpen(false);
  });

  var palettes = [
    ["#1738e5", "#e7ff49", "#f4f2e9", "#151515", "#ffffff", "#151515"],
    ["#761e37", "#f6bfc1", "#f8f1e8", "#20191c", "#ffffff", "#20191c"],
    ["#164b3c", "#d9ef83", "#f3f0df", "#17231d", "#ffffff", "#17231d"],
    ["#39204f", "#ffba86", "#f8f0e8", "#211a28", "#ffffff", "#211a28"],
    ["#202020", "#ff6748", "#f4f0e7", "#151515", "#ffffff", "#151515"]
  ];
  var keys = ["--main", "--accent", "--paper", "--ink", "--on-main", "--on-accent"];
  var picker = document.getElementById("palette");
  var theme = document.querySelector('meta[name="theme-color"]');

  function applyPalette(index) {
    var colours = palettes[index] || palettes[0];
    keys.forEach(function (key, i) {
      document.documentElement.style.setProperty(key, colours[i]);
    });
    if (theme) theme.setAttribute("content", colours[0]);
  }

  var saved = 0;
  try { saved = Number(window.localStorage.getItem("ccdd-palette")) || 0; } catch (error) { saved = 0; }
  if (saved < 0 || saved >= palettes.length) saved = 0;
  picker.value = String(saved);
  if (saved) applyPalette(saved);

  picker.addEventListener("change", function () {
    var index = Number(picker.value);
    applyPalette(index);
    try { window.localStorage.setItem("ccdd-palette", String(index)); } catch (error) {}
  });

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function wordDelay(index) {
    var steps = [0, 50, 90, 120];
    if (index < steps.length) return steps[index];
    return 120 + (index - 3) * 30;
  }

  function split(el) {
    var index = 0;
    var group = el.closest(".item, .panel");
    var extra = 0;
    if (group) {
      var siblings = group.parentNode.querySelectorAll(":scope > .item, :scope > .panel");
      var place = Array.prototype.indexOf.call(siblings, group);
      extra = wordDelay(Math.max(0, place));
    }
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
            var mask = document.createElement("span");
            mask.className = "mask";
            var word = document.createElement("span");
            word.className = "word";
            word.style.setProperty("--d", (extra + wordDelay(index)) + "ms");
            index += 1;
            word.textContent = part;
            mask.appendChild(word);
            frag.appendChild(mask);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.className !== "mask") {
          walk(child);
        }
      });
    }
    walk(el);
  }

  document.querySelectorAll("[data-split]").forEach(split);

  var hero = document.querySelector(".hero");
  var blocks = document.querySelectorAll(".reveal");

  function show(el) {
    el.classList.add("is-in");
  }

  if (reduce) {
    show(hero);
    blocks.forEach(show);
    return;
  }

  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { show(hero); });
  });

  if (!("IntersectionObserver" in window)) {
    blocks.forEach(show);
    return;
  }

  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      show(entry.target);
      seen.unobserve(entry.target);
    });
  }, { threshold: 0.2 });

  blocks.forEach(function (block) { seen.observe(block); });
})();
