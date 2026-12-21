(function () {
  var dialog = document.getElementById("place-dialog");
  var body = document.getElementById("place-dialog-body");
  var closeBtn = dialog && dialog.querySelector(".place-close");
  if (!dialog || !body || !closeBtn || !window.fetch) return;

  var lang = document.documentElement.lang || "en";
  if (lang !== "es-ES" && lang !== "es-MX") lang = "en";
  var opener = null;

  function text(value) {
    if (!value) return "";
    if (typeof value === "string") return value;
    return value[lang] || value.en || "";
  }

  function norm(value) {
    return (value || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/[“”"'’]/g, "");
  }

  function visible(title, blurb) {
    var a = norm(title);
    var b = norm(blurb);
    if (!blurb || b === a || b.indexOf(a) === 0) return { link: blurb && b.indexOf(a) === 0 ? blurb : title, note: "" };
    return { link: title, note: blurb };
  }

  function hrefOf(value) {
    if (!value) return "";
    if (typeof value === "string") return value;
    return value[lang] || value.en || "";
  }

  function fill(place) {
    body.replaceChildren();
    var title = document.createElement("h2");
    title.id = "place-dialog-title";
    title.textContent = text(place.label);
    body.appendChild(title);
    if (place.imagination) {
      var note = document.createElement("p");
      note.className = "future";
      note.textContent = text(place.note);
      body.appendChild(note);
    }
    var blurb = document.createElement("p");
    blurb.textContent = text(place.blurb);
    body.appendChild(blurb);
    (place.groups || []).forEach(function (group) {
      if (!group.links || !group.links.length) return;
      var heading = document.createElement("h3");
      heading.textContent = text(group.label);
      body.appendChild(heading);
      var list = document.createElement("ul");
      group.links.forEach(function (link) {
        var item = document.createElement("li");
        var anchor = document.createElement("a");
        var title = text(link.title);
        var blurb = text(link.blurb);
        var shown = visible(title, blurb);
        anchor.href = hrefOf(link.href);
        if (/^https?:\/\//.test(anchor.href)) {
          anchor.target = "_blank";
          anchor.rel = "noopener";
        }
        anchor.textContent = shown.link;
        item.appendChild(anchor);
        if (shown.note) {
          var note = document.createElement("span");
          note.textContent = " " + shown.note;
          item.appendChild(note);
        }
        list.appendChild(item);
      });
      body.appendChild(list);
    });
  }

  fetch("/data/places.json")
    .then(function (response) { return response.json(); })
    .then(function (data) {
      var byId = {};
      (data.places || []).forEach(function (place) { byId[place.id] = place; });
      document.querySelectorAll("[data-place]").forEach(function (node) {
        node.addEventListener("click", function (event) {
          var place = byId[node.getAttribute("data-place")];
          if (!place) return;
          event.preventDefault();
          opener = node;
          fill(place);
          if (typeof dialog.showModal === "function") dialog.showModal();
          else dialog.setAttribute("open", "");
          closeBtn.focus();
        });
      });
    });

  closeBtn.addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", function () {
    if (opener && opener.focus) opener.focus();
    opener = null;
  });
})();
