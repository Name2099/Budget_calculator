// ============================================================
// script.js — Budget Buddy Authentication Logic
// (Same as login.js — this is the Git-friendly filename)
// Handles: Login, Sign In (create account), tab switching
// Uses only localStorage — no backend needed
// ============================================================

// ============================================================
// FUNCTION: showLogin
// Shows the Login form and hides the Sign In form
// ============================================================
function showLogin() {
  document.getElementById("loginForm").style.display  = "flex";
  document.getElementById("signupForm").style.display = "none";
  document.getElementById("loginTabBtn").classList.add("active");
  document.getElementById("signupTabBtn").classList.remove("active");
  clearMessages();
}

// ============================================================
// FUNCTION: showSignup
// Shows the Sign In (create account) form and hides Login
// ============================================================
function showSignup() {
  document.getElementById("signupForm").style.display = "flex";
  document.getElementById("loginForm").style.display  = "none";
  document.getElementById("signupTabBtn").classList.add("active");
  document.getElementById("loginTabBtn").classList.remove("active");
  clearMessages();
}

// ============================================================
// FUNCTION: clearMessages
// Hides all error and success messages
// ============================================================
function clearMessages() {
  let loginError    = document.getElementById("loginError");
  let signupError   = document.getElementById("signupError");
  let signupSuccess = document.getElementById("signupSuccess");

  loginError.textContent      = "";
  loginError.style.display    = "none";
  signupError.textContent     = "";
  signupError.style.display   = "none";
  signupSuccess.textContent   = "";
  signupSuccess.style.display = "none";
}

function showError(id, msg) {
  let el = document.getElementById(id);
  el.textContent   = msg;
  el.style.display = "block";
}

function showSuccess(id, msg) {
  let el = document.getElementById(id);
  el.textContent   = msg;
  el.style.display = "block";
}

function getUsers() {
  let saved = localStorage.getItem("users");
  return saved ? JSON.parse(saved) : [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

document.addEventListener("DOMContentLoaded", function () {

  // ---- LOGIN ----
  document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    let username = document.getElementById("loginUsername").value.trim();
    let password = document.getElementById("loginPassword").value;

    document.getElementById("loginError").style.display = "none";

    if (username === "" || password === "") {
      showError("loginError", "Please enter both username and password.");
      return;
    }

    let isDemoAccount = (username === "admin" && password === "1234");
    let users = getUsers();
    let foundUser = false;

    for (let i = 0; i < users.length; i++) {
      if (users[i].username === username && users[i].password === password) {
        foundUser = true;
        break;
      }
    }

    if (isDemoAccount || foundUser) {
      localStorage.setItem("loggedIn", "true");
      localStorage.setItem("currentUser", username);
      window.location.href = "home.html";
    } else {
      showError("loginError", "Invalid username or password. Please try again.");
      document.getElementById("loginPassword").value = "";
    }
  });

  // ---- SIGN IN (CREATE ACCOUNT) ----
  document.getElementById("signupForm").addEventListener("submit", function (e) {
    e.preventDefault();
    let username = document.getElementById("signupUsername").value.trim();
    let email    = document.getElementById("signupEmail").value.trim();
    let password = document.getElementById("signupPassword").value;
    let confirm  = document.getElementById("signupConfirm").value;

    document.getElementById("signupError").style.display   = "none";
    document.getElementById("signupSuccess").style.display = "none";

    if (username === "")           { showError("signupError", "Please enter a username."); return; }
    if (username.length < 3)       { showError("signupError", "Username must be at least 3 characters."); return; }
    if (email === "")              { showError("signupError", "Please enter your email."); return; }
    if (password === "")           { showError("signupError", "Please enter a password."); return; }
    if (password.length < 4)       { showError("signupError", "Password must be at least 4 characters."); return; }
    if (confirm === "")            { showError("signupError", "Please confirm your password."); return; }
    if (password !== confirm)      { showError("signupError", "Passwords do not match."); document.getElementById("signupConfirm").value = ""; return; }

    let users = getUsers();
    let taken = (username === "admin");
    for (let i = 0; i < users.length; i++) {
      if (users[i].username === username) { taken = true; break; }
    }
    if (taken) { showError("signupError", "That username is already taken."); return; }

    users.push({ username: username, email: email, password: password });
    saveUsers(users);

    localStorage.setItem("username", username);
    localStorage.setItem("email",    email);
    localStorage.setItem("password", password);

    showSuccess("signupSuccess", "Account created successfully!");

    document.getElementById("signupUsername").value = "";
    document.getElementById("signupEmail").value    = "";
    document.getElementById("signupPassword").value = "";
    document.getElementById("signupConfirm").value  = "";

    setTimeout(function () { showLogin(); }, 1500);
  });

});
