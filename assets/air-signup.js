/* AIR_SIGNUP
   wired stays false until the author connects a free account.
   Then set wired to true and action to that account's form URL.
   Buttondown: "https://buttondown.com/api/emails/embed-subscribe/USERNAME"
   MailerLite: the action URL from the account's embedded form.
   Do not submit with fetch. The provider form must be a normal POST.
*/
var AIR_SIGNUP = { wired: false, action: "" };

(function () {
  var forms = document.querySelectorAll("form[data-air-signup]");
  forms.forEach(function (form) {
    var status = form.parentElement.querySelector(".air-signup-status");
    if (AIR_SIGNUP.wired && AIR_SIGNUP.action) {
      form.action = AIR_SIGNUP.action;
      form.method = "post";
      form.querySelectorAll("input, button").forEach(function (el) { el.disabled = false; });
      if (status) status.hidden = true;
      return;
    }
    form.addEventListener("submit", function (event) { event.preventDefault(); });
  });
})();
