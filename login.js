// ============================================================
// login.js — Budget Buddy Authentication Logic
// Handles: Login, Sign In (create account), tab switching
// Uses only localStorage — no backend needed
// ============================================================

// ============================================================
// FUNCTION: showLogin
// Shows the Login form and hides the Sign In form
// ============================================================
function showLogin() {
  // Show login form
  document.getElementById("loginForm").style.display  = "flex";

  // Hide signup form
  document.getElementById("signupForm").style.display = "none";

  // Make Login tab active (highlighted)
  document.getElementById("loginTabBtn").classList.add("active");
  document.getElementById("signupTabBtn").classList.remove("active");

  // Clear all error/success messages
  clearMessages();
}

// ============================================================
// FUNCTION: showSignup
// Shows the Sign In (create account) form and hides Login
// ============================================================
function showSignup() {
  // Show signup form
  document.getElementById("signupForm").style.display = "flex";

  // Hide login form
  document.getElementById("loginForm").style.display  = "none";

  // Make Sign In tab active (highlighted)
  document.getElementById("signupTabBtn").classList.add("active");
  document.getElementById("loginTabBtn").classList.remove("active");

  // Clear all error/success messages
  clearMessages();
}

// ============================================================
// FUNCTION: clearMessages
// Hides all error and success messages on the page
// ============================================================
function clearMessages() {
  let loginError   = document.getElementById("loginError");
  let signupError  = document.getElementById("signupError");
  let signupSuccess = document.getElementById("signupSuccess");

  loginError.textContent    = "";
  loginError.style.display  = "none";

  signupError.textContent   = "";
  signupError.style.display = "none";

  signupSuccess.textContent   = "";
  signupSuccess.style.display = "none";
}

// ============================================================
// FUNCTION: showError
// Shows an error message in a specific element
// ============================================================
function showError(elementId, message) {
  let el = document.getElementById(elementId);
  el.textContent   = message;
  el.style.display = "block";
}

// ============================================================
// FUNCTION: showSuccess
// Shows a success message in a specific element
// ============================================================
function showSuccess(elementId, message) {
  let el = document.getElementById(elementId);
  el.textContent   = message;
  el.style.display = "block";
}

// ============================================================
// FUNCTION: getUsers
// Gets the saved list of all registered users from localStorage
// Returns an array: [ { username, email, password }, ... ]
// ============================================================
function getUsers() {
  let saved = localStorage.getItem("users");
  if (saved) {
    return JSON.parse(saved);
  }
  return [];
}

// ============================================================
// FUNCTION: saveUsers
// Saves the users array back into localStorage
// ============================================================
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// ============================================================
// Wait for the page to load, then attach form submit events
// ============================================================
document.addEventListener("DOMContentLoaded", function () {

  // ============================================================
  // LOGIN FORM — runs when the user clicks "Login"
  // ============================================================
  document.getElementById("loginForm").addEventListener("submit", function (event) {
    // Stop the page from refreshing
    event.preventDefault();

    // Get what the user typed
    let username = document.getElementById("loginUsername").value.trim();
    let password = document.getElementById("loginPassword").value;

    // Hide any old error message first
    document.getElementById("loginError").style.display = "none";

    // Check if fields are empty
    if (username === "" || password === "") {
      showError("loginError", "Please enter both username and password.");
      return;
    }

    // ---- Check if this is the demo account ----
    // Demo account: admin / 1234
    let isDemoAccount = (username === "admin" && password === "1234");

    // ---- Check if this matches a registered user ----
    let users = getUsers();
    let foundUser = false;

    for (let i = 0; i < users.length; i++) {
      if (users[i].username === username && users[i].password === password) {
        foundUser = true;
        break;
      }
    }

    if (isDemoAccount || foundUser) {
      // ✅ Login successful

      // Save session info to localStorage
      localStorage.setItem("loggedIn", "true");
      localStorage.setItem("currentUser", username);

      // Go to dashboard
      window.location.href = "home.html";

    } else {
      // ❌ Wrong credentials
      showError("loginError", "Invalid username or password. Please try again.");

      // Clear the password field for security
      document.getElementById("loginPassword").value = "";
    }
  });

  // ============================================================
  // SIGN IN FORM — runs when the user clicks "Create Account"
  // ============================================================
  document.getElementById("signupForm").addEventListener("submit", function (event) {
    // Stop the page from refreshing
    event.preventDefault();

    // Get what the user typed
    let username = document.getElementById("signupUsername").value.trim();
    let email    = document.getElementById("signupEmail").value.trim();
    let password = document.getElementById("signupPassword").value;
    let confirm  = document.getElementById("signupConfirm").value;

    // Hide old messages
    document.getElementById("signupError").style.display   = "none";
    document.getElementById("signupSuccess").style.display = "none";

    // ---- Validation: check all fields are filled ----

    if (username === "") {
      showError("signupError", "Please enter a username.");
      return;
    }

    if (username.length < 3) {
      showError("signupError", "Username must be at least 3 characters long.");
      return;
    }

    if (email === "") {
      showError("signupError", "Please enter your email address.");
      return;
    }

    if (password === "") {
      showError("signupError", "Please enter a password.");
      return;
    }

    if (password.length < 4) {
      showError("signupError", "Password must be at least 4 characters long.");
      return;
    }

    if (confirm === "") {
      showError("signupError", "Please confirm your password.");
      return;
    }

    // ---- Check passwords match ----
    if (password !== confirm) {
      showError("signupError", "Passwords do not match. Please try again.");
      document.getElementById("signupConfirm").value = "";
      return;
    }

    // ---- Check if username is already taken ----
    let users = getUsers();
    let alreadyTaken = false;

    for (let i = 0; i < users.length; i++) {
      if (users[i].username === username) {
        alreadyTaken = true;
        break;
      }
    }

    // Also block using "admin" as username — it's reserved for demo
    if (username === "admin") {
      alreadyTaken = true;
    }

    if (alreadyTaken) {
      showError("signupError", "That username is already taken. Please choose another.");
      return;
    }

    // ✅ All checks passed — create the account
    let newUser = {
      username: username,
      email:    email,
      password: password
    };

    users.push(newUser);
    saveUsers(users);

    // Also save individually (as requested)
    localStorage.setItem("username", username);
    localStorage.setItem("email",    email);
    localStorage.setItem("password", password);

    // Show success message
    showSuccess("signupSuccess", "Account created successfully!");

    // Clear the signup form fields
    document.getElementById("signupUsername").value = "";
    document.getElementById("signupEmail").value    = "";
    document.getElementById("signupPassword").value = "";
    document.getElementById("signupConfirm").value  = "";

    // Wait 1.5 seconds then switch back to the Login tab
    setTimeout(function () {
      showLogin();
    }, 1500);
  });

}); // end DOMContentLoaded
