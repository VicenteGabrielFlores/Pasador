(function () {
  var root = document.documentElement;
  var KEY = "vgf_view";
  var archivistHome = /\/(artifacts|historia)\.html$/.test(location.pathname);
  var stored = "";
  try { stored = localStorage.getItem(KEY) || ""; } catch (err) {}
  var view = stored === "gallery" || stored === "archivist" ? stored : (archivistHome ? "archivist" : "gallery");
  root.setAttribute("data-view", view);
  if (document.body) document.body.setAttribute("data-view", view);

  function paint() {
    document.querySelectorAll("[data-set-view]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-set-view") === view ? "true" : "false");
    });
  }
  function setView(next) {
    view = next;
    root.setAttribute("data-view", view);
    if (document.body) document.body.setAttribute("data-view", view);
    try { localStorage.setItem(KEY, view); } catch (err) {}
    paint();
  }
  document.querySelectorAll("[data-set-view]").forEach(function (button) {
    button.addEventListener("click", function () {
      setView(button.getAttribute("data-set-view"));
    });
  });
  paint();
})();
