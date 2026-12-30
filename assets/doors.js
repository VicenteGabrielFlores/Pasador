(function () {
  var root = document.documentElement;
  var KEY = "vgf_unlocked";
  var bolt = document.getElementById("bolt");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var boltMs = reduce ? 0 : 350;
  var doorMs = reduce ? 0 : 550;
  var dragging = false;
  var startX = 0;
  var moved = 0;
  var timer = 0;

  if (root.classList.contains("is-unlocked") && bolt) bolt.classList.add("is-clear");

  function persist(open) {
    try {
      if (open) localStorage.setItem(KEY, "true");
      else localStorage.removeItem(KEY);
    } catch (err) {}
  }

  function openDoors() {
    if (root.classList.contains("is-unlocked") || root.classList.contains("is-opening")) return;
    window.clearTimeout(timer);
    root.classList.add("is-opening");
    root.classList.remove("is-closing");
    if (bolt) bolt.classList.add("is-clear");
    timer = window.setTimeout(function () {
      root.classList.add("is-unlocked");
      persist(true);
      timer = window.setTimeout(function () {
        root.classList.remove("is-opening");
      }, doorMs + 40);
    }, boltMs);
  }

  function lockDoors() {
    if (!root.classList.contains("is-unlocked") && !root.classList.contains("is-opening")) return;
    window.clearTimeout(timer);
    root.classList.remove("is-unlocked", "is-opening");
    root.classList.add("is-closing");
    window.scrollTo(0, 0);
    timer = window.setTimeout(function () {
      if (bolt) bolt.classList.remove("is-clear");
      timer = window.setTimeout(function () {
        root.classList.remove("is-closing");
        persist(false);
      }, boltMs);
    }, doorMs);
  }

  if (bolt) {
    bolt.addEventListener("click", function () {
      if (moved > 10) {
        moved = 0;
        return;
      }
      openDoors();
    });
    bolt.addEventListener("pointerdown", function (event) {
      dragging = true;
      startX = event.clientX;
      moved = 0;
      if (bolt.setPointerCapture) bolt.setPointerCapture(event.pointerId);
    });
    bolt.addEventListener("pointermove", function (event) {
      if (!dragging || root.classList.contains("is-unlocked")) return;
      var dx = event.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      var rest = -bolt.offsetWidth / 2;
      var x = Math.max(rest, Math.min(rest + 70, rest + dx));
      bolt.style.transform = "translate(" + x + "px, -50%)";
      if (dx > 40) {
        dragging = false;
        bolt.style.transform = "";
        openDoors();
      }
    });
    function endDrag() {
      dragging = false;
      if (!root.classList.contains("is-unlocked") && !root.classList.contains("is-opening")) {
        bolt.style.transform = "";
      }
    }
    bolt.addEventListener("pointerup", endDrag);
    bolt.addEventListener("pointercancel", endDrag);
  }

  var bypass = document.getElementById("enterDirect");
  if (bypass) {
    bypass.addEventListener("click", function (event) {
      event.preventDefault();
      openDoors();
    });
  }
  var lock = document.getElementById("lockBolt");
  if (lock) lock.addEventListener("click", lockDoors);

  var regions = {
    record: {
      kicker: "Las Crónicas",
      title: "Las Crónicas and the papers",
      copy: "The record of one family, from the harness-maker’s son in Tenerife, as the family remembers him, to the grandson writing in Austin.",
      copyEs: "El registro de una familia, del hijo del talabartero en Tenerife, según la memoria familiar, al nieto que escribe en Austin.",
      copyMx: "El registro de una familia, del hijo del talabartero en Tenerife, como lo recuerda la familia, al nieto que escribe en Austin.",
      links: [["Las Crónicas", "/historia.html"], ["Artifacts", "/artifacts.html"]]
    },
    novels: {
      kicker: "The novels",
      title: "The prose novels",
      copy: "",
      links: [["The Harness-Maker’s Son", "/the-harness-makers-son.html"], ["PASADOR", "/pasador.html"], ["CONCORDIA", "/concordia.html"]]
    },
    plays: {
      kicker: "The plays",
      title: "The dramatic cycle",
      copy: "",
      links: [["La Toma", "/la-toma.html"], ["The Modern Play", "/modern-play.html"], ["The Quiet Line", "/the-quiet-line.html"], ["The Quarrel of Fire", "/the-quarrel-of-fire.html"], ["Belmont Road", "/belmont-road.html"]]
    },
    manifest: {
      kicker: "The Manifest",
      title: "The Manifest",
      copy: "Book Four of A King’s Promise. The same Tejano family aboard a generation ship, braking toward the first living world.",
      links: [["The Manifest", "/the-manifest.html"], ["The Quiet Line", "/the-quiet-line.html"], ["The Quarrel of Fire", "/the-quarrel-of-fire.html"]]
    },
    poems: {
      kicker: "The Air",
      title: "What’s in the Air and the poems",
      copy: "Living poems, written while the moment is still warm.",
      links: [["What’s in the Air", "/whats-in-the-air.html"], ["The Poems", "/poems.html"]]
    },
    studio: {
      kicker: "Art",
      title: "Art and La Familia",
      copy: "The gallery. Jinghan, the gold-leaf painting on this page.",
      links: [["Art", "/art.html"], ["La Familia", "/familia.html"]]
    }
  };

  var card = document.getElementById("readingCard");
  var hot = null;

  function clearHot() {
    if (!hot) return;
    hot.querySelectorAll(".hit").forEach(function (shape) { shape.classList.remove("is-hot"); });
    hot = null;
  }

  function showCard(key) {
    var data = regions[key];
    if (!card || !data) return;
    var links = data.links.map(function (pair, index) {
      var cls = index === 0 ? ' class="portal"' : "";
      return "<a" + cls + ' href="' + pair[1] + '">' + pair[0] + "</a>";
    }).join('<span class="sep">·</span>');
    card.innerHTML = '<p class="card-kicker">' + data.kicker + '</p><p class="card-title">' + data.title + '</p><p class="card-copy">' + data.copy + '</p><p class="card-links">' + links + "</p>";
    card.classList.add("is-on");
  }

  document.querySelectorAll("[data-region]").forEach(function (link) {
    var key = link.getAttribute("data-region");
    function light() {
      clearHot();
      hot = link;
      link.querySelectorAll(".hit").forEach(function (shape) { shape.classList.add("is-hot"); });
      showCard(key);
    }
    link.addEventListener("pointerenter", light);
    link.addEventListener("pointerleave", clearHot);
    link.addEventListener("blur", clearHot);
    link.addEventListener("focus", light);
    link.addEventListener("click", function (event) {
      event.preventDefault();
      light();
    });
  });
})();
