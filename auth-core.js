function showError(msg) {
  var textEl = document.getElementById("error-msg-text");
  var errorMsg = document.getElementById("error-msg");
  if (textEl) {
    textEl.textContent = msg;
  } else if (errorMsg) {
    errorMsg.textContent = msg;
  }
  if (errorMsg) {
    errorMsg.classList.remove("hidden");
    setTimeout(function () {
      errorMsg.classList.add("hidden");
    }, 5000);
  }
}

function finalizeSuccessfulLogin(name, code) {
  localStorage.setItem("ds_session", "true");
  localStorage.setItem("ds_user_name", name);
  localStorage.setItem("ds_user_code", code);
  function go() {
    window.location.href = "dashboard.html";
  }
  if (typeof confetti === "function" && document.body.classList.contains("page-login-standalone")) {
    confetti({ particleCount: 100, spread: 70 });
    setTimeout(go, 500);
  } else {
    go();
  }
}

function tryLogin(name, code) {
  name = (name || "").trim();
  code = (code || "").replace(/\D/g, "").slice(0, 4);

  if (!name) {
    showError("Entrez votre prénom et nom.");
    return;
  }
  if (!/^[0-9]{4}$/.test(code)) {
    showError("Le code doit être composé de 4 chiffres.");
    return;
  }
  if (typeof VALID_CODES !== "undefined" && !VALID_CODES.includes(code)) {
    showError("Code invalide. Contactez votre formateur.");
    return;
  }

  finalizeSuccessfulLogin(name, code);
}

function releaseActivationOnLogout() {
  localStorage.removeItem("ds_session");
  localStorage.removeItem("ds_user_name");
  localStorage.removeItem("ds_user_code");
  localStorage.removeItem("ds_is_admin");
  window.location.href = "login.html";
}
