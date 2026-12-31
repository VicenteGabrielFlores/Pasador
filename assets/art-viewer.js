(function () {
  var links = document.querySelectorAll("a.art-zoom");
  if (!links.length) return;

  var body = document.body;
  var hint = body.getAttribute("data-viewer-hint") || "Pinch or scroll to zoom. Escape closes.";
  var closeLabel = body.getAttribute("data-viewer-close") || "Close";
  var inLabel = body.getAttribute("data-zoom-in") || "Zoom in";
  var outLabel = body.getAttribute("data-zoom-out") || "Zoom out";
  var resetLabel = body.getAttribute("data-zoom-reset") || "Reset";
  var fullLabel = body.getAttribute("data-zoom-full") || "Fullscreen";
  var poemLabel = body.getAttribute("data-poem-label") || "Companion poem";

  var dialog = document.createElement("dialog");
  dialog.className = "art-viewer";
  dialog.innerHTML =
    '<div class="art-viewer-layout">' +
      '<div class="art-viewer-stage"><img alt=""></div>' +
      '<aside class="art-viewer-side">' +
        '<div class="art-viewer-caption"></div>' +
        '<div class="art-viewer-poem"></div>' +
        '<p class="art-viewer-hint"></p>' +
      "</aside>" +
    "</div>" +
    '<div class="art-viewer-tools" role="toolbar" aria-label="Zoom">' +
      '<button type="button" class="art-zoom-in"></button>' +
      '<button type="button" class="art-zoom-out"></button>' +
      '<button type="button" class="art-zoom-reset"></button>' +
      '<button type="button" class="art-zoom-full"></button>' +
      '<button type="button" class="art-viewer-close"></button>' +
    "</div>";
  document.body.appendChild(dialog);

  var closeBtn = dialog.querySelector(".art-viewer-close");
  var inBtn = dialog.querySelector(".art-zoom-in");
  var outBtn = dialog.querySelector(".art-zoom-out");
  var resetBtn = dialog.querySelector(".art-zoom-reset");
  var fullBtn = dialog.querySelector(".art-zoom-full");
  var stage = dialog.querySelector(".art-viewer-stage");
  var side = dialog.querySelector(".art-viewer-side");
  var captionEl = dialog.querySelector(".art-viewer-caption");
  var poemEl = dialog.querySelector(".art-viewer-poem");
  var img = stage.querySelector("img");
  var hintEl = dialog.querySelector(".art-viewer-hint");
  closeBtn.textContent = closeLabel;
  inBtn.textContent = "+";
  inBtn.setAttribute("aria-label", inLabel);
  outBtn.textContent = "\u2212";
  outBtn.setAttribute("aria-label", outLabel);
  resetBtn.textContent = resetLabel;
  fullBtn.textContent = fullLabel;
  hintEl.textContent = hint;

  var scale = 1;
  var x = 0;
  var y = 0;
  var pointers = new Map();
  var lastTap = 0;
  var opener = null;
  var pinch = null;

  function fit() {
    var nw = img.naturalWidth || img.width || 1;
    var nh = img.naturalHeight || img.height || 1;
    var ratio = Math.min(stage.clientWidth / nw, stage.clientHeight / nh, 1);
    var w = nw * ratio;
    var h = nh * ratio;
    img.style.width = w + "px";
    img.style.height = h + "px";
    scale = 1;
    x = (stage.clientWidth - w) / 2;
    y = (stage.clientHeight - h) / 2;
    draw();
  }

  function draw() {
    img.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
  }

  function clampScale(value) {
    return Math.min(8, Math.max(1, value));
  }

  function zoomAt(next, cx, cy) {
    next = clampScale(next);
    var rect = stage.getBoundingClientRect();
    var px = cx - rect.left;
    var py = cy - rect.top;
    var ratio = next / scale;
    x = px - (px - x) * ratio;
    y = py - (py - y) * ratio;
    scale = next;
    if (scale === 1) fit();
    else draw();
  }

  function center() {
    var rect = stage.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  function fillSide(anchor) {
    var article = anchor.closest("article") || anchor.closest(".work");
    captionEl.replaceChildren();
    poemEl.replaceChildren();
    if (!article) {
      side.hidden = true;
      return;
    }
    article.querySelectorAll(".companion-poem").forEach(function (node) {
      var copy = node.cloneNode(true); copy.removeAttribute("aria-hidden"); copy.querySelectorAll("h1").forEach(function (h) { var p = document.createElement("p"); p.className = h.className; p.lang = h.lang; p.innerHTML = h.innerHTML; h.replaceWith(p); }); poemEl.appendChild(copy);
    });
    article.querySelectorAll(".work-caption").forEach(function (node) {
      var p = document.createElement("p");
      p.lang = node.lang || "";
      p.textContent = node.textContent.trim();
      captionEl.appendChild(p);
    });
    var rights = article.querySelector(".rights-note, .under-credit");
    if (rights && rights.textContent.trim()) {
      var note = document.createElement("p");
      note.className = "art-viewer-rights";
      note.textContent = rights.textContent.trim();
      captionEl.appendChild(note);
    }
    var poems = article.querySelectorAll('.work-related a[href*="/poems/"]');
    var poemText = article.querySelector(".companion-poem .poem-body, .companion-poem .face-line");
    if (poems.length) {
      if (poemText) {
        var label = document.createElement("p");
        label.className = "art-viewer-poem-label";
        label.textContent = poemLabel;
        poemEl.appendChild(label);
      }
      poems.forEach(function (source) {
        var link = document.createElement("a");
        link.href = source.getAttribute("href");
        link.lang = source.lang || "";
        link.textContent = source.textContent.trim();
        var row = document.createElement("p");
        row.appendChild(link);
        poemEl.appendChild(row);
      });
    }
    side.hidden = captionEl.childNodes.length === 0 && poemEl.childNodes.length === 0;
  }

  function open(anchor) {
    opener = anchor;
    var full = anchor.getAttribute("href");
    var image = anchor.querySelector("img");
    img.alt = image ? image.alt : "";
    fillSide(anchor);
    var title = "";
    var article = anchor.closest("article");
    if (article) {
      var heading = article.querySelector(".work-title");
      if (heading) title = heading.textContent.trim();
    }
    dialog.setAttribute("aria-label", title || img.alt || closeLabel);
    img.onload = function () { fit(); };
    if (img.getAttribute("src") !== full) img.src = full;
    else fit();
    if (!dialog.open) dialog.showModal();
    inBtn.focus();
  }

  function toggleFull() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return;
    }
    if (dialog.requestFullscreen) dialog.requestFullscreen();
  }

  links.forEach(function (anchor) {
    anchor.addEventListener("click", function (event) {
      event.preventDefault();
      open(anchor);
    });
  });

  closeBtn.addEventListener("click", function () { dialog.close(); });
  inBtn.addEventListener("click", function () {
    var c = center();
    zoomAt(scale * 1.25, c.x, c.y);
  });
  outBtn.addEventListener("click", function () {
    var c = center();
    zoomAt(scale / 1.25, c.x, c.y);
  });
  resetBtn.addEventListener("click", fit);
  fullBtn.addEventListener("click", toggleFull);
  dialog.addEventListener("close", function () {
    scale = 1;
    if (document.fullscreenElement === dialog && document.exitFullscreen) document.exitFullscreen();
    if (opener) opener.focus();
  });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", function (event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    var step = 40;
    if (event.key === "Escape") return;
    if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      zoomAt(scale * 1.25, stage.clientWidth / 2 + stage.getBoundingClientRect().left, stage.clientHeight / 2 + stage.getBoundingClientRect().top);
    } else if (event.key === "-" || event.key === "_") {
      event.preventDefault();
      zoomAt(scale / 1.25, stage.clientWidth / 2 + stage.getBoundingClientRect().left, stage.clientHeight / 2 + stage.getBoundingClientRect().top);
    } else if (event.key === "0") {
      event.preventDefault();
      fit();
    } else if (event.key === "f" || event.key === "F") {
      event.preventDefault();
      toggleFull();
    } else if (event.key === "ArrowLeft") { event.preventDefault(); x += step; draw(); }
    else if (event.key === "ArrowRight") { event.preventDefault(); x -= step; draw(); }
    else if (event.key === "ArrowUp") { event.preventDefault(); y += step; draw(); }
    else if (event.key === "ArrowDown") { event.preventDefault(); y -= step; draw(); }
  });

  stage.addEventListener("wheel", function (event) {
    event.preventDefault();
    var next = scale * (event.deltaY < 0 ? 1.12 : 1 / 1.12);
    zoomAt(next, event.clientX, event.clientY);
  }, { passive: false });

  stage.addEventListener("pointerdown", function (event) {
    try { stage.setPointerCapture(event.pointerId); } catch (err) {}
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) {
      stage.classList.add("is-panning");
      var now = Date.now();
      if (now - lastTap < 300) {
        zoomAt(scale > 1 ? 1 : 2.2, event.clientX, event.clientY);
        lastTap = 0;
      } else lastTap = now;
    }
    if (pointers.size === 2) {
      var pts = Array.from(pointers.values());
      pinch = {
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
        scale: scale,
        cx: (pts[0].x + pts[1].x) / 2,
        cy: (pts[0].y + pts[1].y) / 2
      };
    }
  });

  stage.addEventListener("pointermove", function (event) {
    if (!pointers.has(event.pointerId)) return;
    var prev = pointers.get(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1 && scale > 1 && pinch === null) {
      x += event.clientX - prev.x;
      y += event.clientY - prev.y;
      draw();
    } else if (pointers.size === 2 && pinch) {
      var pts = Array.from(pointers.values());
      var dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinch.dist > 0) zoomAt(pinch.scale * (dist / pinch.dist), pinch.cx, pinch.cy);
    }
  });

  function endPointer(event) {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) stage.classList.remove("is-panning");
  }
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);

  window.addEventListener("resize", function () {
    if (dialog.open) fit();
  });
})();
