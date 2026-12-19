(function () {
  var grid = document.querySelector(".pass-grid");
  var dialog = document.getElementById("passLightbox");
  if (!grid || !dialog || typeof dialog.showModal !== "function") return;

  var img = dialog.querySelector("img");
  var label = dialog.querySelector("[data-lightbox-label]");
  var closeBtn = dialog.querySelector(".lightbox-close");
  var prevBtn = dialog.querySelector(".lightbox-prev");
  var nextBtn = dialog.querySelector(".lightbox-next");
  var buttons = Array.prototype.slice.call(grid.querySelectorAll("button[data-pass]"));
  var index = 0;
  var opener = null;

  function show(i) {
    index = (i + buttons.length) % buttons.length;
    var source = buttons[index].querySelector("img");
    img.src = source.currentSrc || source.src;
    img.alt = source.alt;
    if (label) label.textContent = source.alt;
  }

  function openAt(i, trigger) {
    opener = trigger || buttons[i];
    show(i);
    if (!dialog.open) dialog.showModal();
    closeBtn.focus();
  }

  function close() {
    if (dialog.open) dialog.close();
  }

  buttons.forEach(function (button, i) {
    button.addEventListener("click", function () {
      openAt(i, button);
    });
  });

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", function () { show(index - 1); });
  nextBtn.addEventListener("click", function () { show(index + 1); });

  dialog.addEventListener("click", function (event) {
    var rect = dialog.getBoundingClientRect();
    var inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!inside) close();
  });

  dialog.addEventListener("close", function () {
    if (opener) opener.focus();
  });

  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      show(index + 1);
    }
  });
})();
