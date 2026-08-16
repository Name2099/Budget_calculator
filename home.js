// ============================================================
// home.js — Budget Buddy Dashboard Logic
// ============================================================

// ---- STEP 1: LOGIN PROTECTION ----
// Check if the user is logged in using the "loggedIn" key
let loggedIn = localStorage.getItem("loggedIn");

if (loggedIn !== "true") {
  // User is not logged in → send to login page
  window.location.href = "login.html";
}

// ---- STEP 2: SHOW WELCOME MESSAGE ----
// Get the current user's name and display it in the header
let currentUser = localStorage.getItem("currentUser");
document.getElementById("welcomeMsg").textContent = "Welcome, " + currentUser;

// ---- STEP 3: LOAD SAVED DATA FROM LOCALSTORAGE ----
// If the user has saved income/expense before, load it
// Otherwise use an empty array

// incomeList stores all income transactions
let incomeList = JSON.parse(localStorage.getItem("income")) || [];

// expenseList stores all expense transactions
let expenseList = JSON.parse(localStorage.getItem("expense")) || [];

// ---- STEP 4: RUNNING TOTALS ----
let totalIncome = 0;
let totalExpense = 0;
let balance = 0;

// ---- CHART COLORS ----
// Each expense category gets a specific color
let categoryColors = {
  "Food":          "#f97316",
  "Travel":        "#3b82f6",
  "Shopping":      "#ec4899",
  "Bills":         "#eab308",
  "Education":     "#8b5cf6",
  "Entertainment": "#06b6d4",
  "Other":         "#6b7280"
};

// ============================================================
// FUNCTION: formatDateTime
// Returns a readable date & time string for right now
// Example output: "16/08/2026, 10:45 PM"
// ============================================================
function formatDateTime() {
  let now = new Date();

  // Get day, month, year
  let day   = String(now.getDate()).padStart(2, "0");
  let month = String(now.getMonth() + 1).padStart(2, "0"); // months are 0-indexed
  let year  = now.getFullYear();

  // Get hours and minutes
  let hours   = now.getHours();
  let minutes = String(now.getMinutes()).padStart(2, "0");

  // Convert to 12-hour format with AM/PM
  let period = hours >= 12 ? "PM" : "AM";
  let hours12 = hours % 12;
  if (hours12 === 0) hours12 = 12; // 0 becomes 12

  return day + "/" + month + "/" + year + ", " + hours12 + ":" + minutes + " " + period;
}

// ============================================================
// FUNCTION: updateSummary
// Recalculates totalIncome, totalExpense, and balance
// and updates the three summary cards on the page
// ============================================================
function updateSummary() {

  // Reset totals to 0 before recalculating
  totalIncome  = 0;
  totalExpense = 0;

  // Add up all income amounts
  incomeList.forEach(function (item) {
    totalIncome = totalIncome + item.amount;
  });

  // Add up all expense amounts
  expenseList.forEach(function (item) {
    totalExpense = totalExpense + item.amount;
  });

  // Calculate balance
  balance = totalIncome - totalExpense;

  // Update the cards on the page
  document.getElementById("totalIncomeDisplay").textContent  = "₹ " + totalIncome.toLocaleString("en-IN");
  document.getElementById("totalExpenseDisplay").textContent = "₹ " + totalExpense.toLocaleString("en-IN");
  document.getElementById("balanceDisplay").textContent      = "₹ " + balance.toLocaleString("en-IN");

  // Color balance red if negative
  let balanceEl = document.getElementById("balanceDisplay");
  if (balance < 0) {
    balanceEl.style.color = "#dc2626";
  } else {
    balanceEl.style.color = "#7c3aed";
  }
}

// ============================================================
// FUNCTION: renderIncomTable
// Clears and redraws the entire income table from incomeList
// ============================================================
function renderIncomeTable() {

  let tbody = document.getElementById("incomeTableBody");
  tbody.innerHTML = ""; // clear existing rows

  let noMsg = document.getElementById("noIncomeMsg");

  if (incomeList.length === 0) {
    // Show "no income" message and hide the table header
    noMsg.style.display = "block";
    return;
  }

  noMsg.style.display = "none";

  // Loop through each income item and create a table row
  incomeList.forEach(function (item, index) {

    let row = document.createElement("tr");

    row.innerHTML =
      "<td>" + item.type + "</td>" +
      "<td style='color:#059669; font-weight:600;'>₹ " + item.amount.toLocaleString("en-IN") + "</td>" +
      "<td>" + item.date + "</td>" +
      "<td><button class='btn-delete' onclick='deleteIncome(" + index + ")'>Delete</button></td>";

    tbody.appendChild(row);
  });
}

// ============================================================
// FUNCTION: renderExpenseTable
// Clears and redraws the entire expense table from expenseList
// ============================================================
function renderExpenseTable() {

  let tbody = document.getElementById("expenseTableBody");
  tbody.innerHTML = ""; // clear existing rows

  let noMsg = document.getElementById("noExpenseMsg");

  if (expenseList.length === 0) {
    noMsg.style.display = "block";
    return;
  }

  noMsg.style.display = "none";

  // Loop through each expense item and create a table row
  expenseList.forEach(function (item, index) {

    let row = document.createElement("tr");

    row.innerHTML =
      "<td>" + item.type + "</td>" +
      "<td style='color:#dc2626; font-weight:600;'>₹ " + item.amount.toLocaleString("en-IN") + "</td>" +
      "<td>" + item.date + "</td>" +
      "<td><button class='btn-delete' onclick='deleteExpense(" + index + ")'>Delete</button></td>";

    tbody.appendChild(row);
  });
}

// ============================================================
// FUNCTION: renderPieChart
// Draws an animated SVG donut chart for expense categories.
// Features:
//   - Segments animate in (draw from 0 to full length)
//   - Hover highlights the segment and shows a tooltip
//   - Center of donut shows total expense (updates on hover)
//   - Legend shows category, progress bar, %, and ₹ amount
// ============================================================
function renderPieChart() {

  let pieWrap    = document.getElementById("pieChart");
  let legend     = document.getElementById("chartLegend");
  let noChartMsg = document.getElementById("noChartMsg");
  let tooltip    = document.getElementById("chartTooltip");

  // If no expenses → show empty message, hide chart
  if (expenseList.length === 0) {
    pieWrap.style.display    = "none";
    legend.style.display     = "none";
    noChartMsg.style.display = "block";
    return;
  }

  // Show chart areas, hide empty message
  pieWrap.style.display    = "block";
  legend.style.display     = "flex";
  noChartMsg.style.display = "none";

  // ---- Step 1: Group expenses by category ----
  let categoryTotals = {};
  expenseList.forEach(function (item) {
    categoryTotals[item.type] = (categoryTotals[item.type] || 0) + item.amount;
  });

  // ---- Step 2: SVG donut math ----
  let svgSize    = 220;          // viewBox size (square)
  let cx         = svgSize / 2;  // center X = 110
  let cy         = svgSize / 2;  // center Y = 110
  let radius     = 80;           // donut ring radius
  let strokeW    = 36;           // ring thickness
  let circumference = 2 * Math.PI * radius;  // ≈ 502.65

  let grandTotal = totalExpense;

  // ---- Step 3: Build the SVG element ----
  let svgNS = "http://www.w3.org/2000/svg";

  // Clear any old chart
  pieWrap.innerHTML = "";

  let svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 " + svgSize + " " + svgSize);
  svg.setAttribute("width",  svgSize);
  svg.setAttribute("height", svgSize);
  svg.style.overflow = "visible"; // allow glow to show outside

  // Background track (gray ring)
  let track = document.createElementNS(svgNS, "circle");
  track.setAttribute("cx", cx);
  track.setAttribute("cy", cy);
  track.setAttribute("r",  radius);
  track.setAttribute("fill", "none");
  track.setAttribute("stroke", "#f1f5f9");
  track.setAttribute("stroke-width", strokeW);
  svg.appendChild(track);

  // ---- Step 4: Create one segment per category ----
  let currentOffset = 0;
  let delayStep     = 0;
  let legendHTML    = "";

  // We collect all segment elements so hover can dim others
  let allSegments = [];

  for (let category in categoryTotals) {

    let amount     = categoryTotals[category];
    let percentage = (amount / grandTotal) * 100;
    let segLen     = (percentage / 100) * circumference;
    let color      = categoryColors[category] || "#94a3b8";

    // Create segment
    let seg = document.createElementNS(svgNS, "circle");
    seg.setAttribute("cx", cx);
    seg.setAttribute("cy", cy);
    seg.setAttribute("r",  radius);
    seg.setAttribute("fill",         "none");
    seg.setAttribute("stroke",       color);
    seg.setAttribute("stroke-width", strokeW);
    seg.setAttribute("stroke-linecap", "butt");

    // Rotate so segments start from the top (12 o'clock)
    seg.setAttribute("transform", "rotate(-90 " + cx + " " + cy + ")");

    // Start hidden: dasharray = 0 circumference
    // dashoffset = -currentOffset moves start point clockwise
    seg.setAttribute("stroke-dasharray",  "0 " + circumference);
    seg.setAttribute("stroke-dashoffset", -currentOffset);

    // Smooth CSS transition for the draw animation
    seg.style.transition = "stroke-dasharray 0.9s cubic-bezier(0.4,0,0.2,1) " + (delayStep * 0.12) + "s, opacity 0.25s, filter 0.25s";
    seg.style.cursor = "pointer";

    svg.appendChild(seg);
    allSegments.push({ el: seg, color: color, category: category, amount: amount, percentage: percentage });

    // ---- Hover: highlight this segment, dim others ----
    (function (s, cat, amt, pct, col, allSegs) {

      s.el.addEventListener("mouseenter", function (e) {
        // Highlight this segment
        s.el.setAttribute("stroke-width", strokeW + 6);
        s.el.style.filter = "drop-shadow(0 0 8px " + col + ")";

        // Dim all other segments
        for (let k = 0; k < allSegs.length; k++) {
          if (allSegs[k].el !== s.el) {
            allSegs[k].el.style.opacity = "0.35";
          }
        }

        // Update center text to show this category
        centerLabel.textContent  = cat;
        centerAmount.textContent = "₹" + amt.toLocaleString("en-IN");
        centerPct.textContent    = Math.round(pct) + "%";

        // Show tooltip
        tooltip.innerHTML =
          "<strong style='color:" + col + "'>" + cat + "</strong><br>" +
          "₹" + amt.toLocaleString("en-IN") + " &nbsp;|&nbsp; " + Math.round(pct) + "%";
        tooltip.style.opacity = "1";
        tooltip.style.transform = "translateY(0)";
      });

      s.el.addEventListener("mousemove", function (e) {
        // Position tooltip near cursor
        let rect = document.getElementById("pieChart").getBoundingClientRect();
        tooltip.style.left = (e.clientX - rect.left + 14) + "px";
        tooltip.style.top  = (e.clientY - rect.top  - 14) + "px";
      });

      s.el.addEventListener("mouseleave", function () {
        // Reset segment
        s.el.setAttribute("stroke-width", strokeW);
        s.el.style.filter = "none";

        // Un-dim all others
        for (let k = 0; k < allSegs.length; k++) {
          allSegs[k].el.style.opacity = "1";
        }

        // Reset center text to total
        centerLabel.textContent  = "Total Spent";
        centerAmount.textContent = "₹" + grandTotal.toLocaleString("en-IN");
        centerPct.textContent    = "";

        // Hide tooltip
        tooltip.style.opacity   = "0";
        tooltip.style.transform = "translateY(4px)";
      });

    })(allSegments[allSegments.length - 1], category, amount, percentage, color, allSegments);

    currentOffset += segLen;
    delayStep++;

    // ---- Legend row for this category ----
    legendHTML +=
      "<div class='legend-row'>" +
        "<div class='legend-color-dot' style='background:" + color + ";'></div>" +
        "<div class='legend-text'>" +
          "<span class='legend-cat'>" + category + "</span>" +
          "<div class='legend-bar-track'>" +
            "<div class='legend-bar-fill' style='width:0%; background:" + color + ";' data-width='" + percentage.toFixed(1) + "'></div>" +
          "</div>" +
        "</div>" +
        "<div class='legend-stats'>" +
          "<span class='legend-pct'>" + Math.round(percentage) + "%</span>" +
          "<span class='legend-amt'>₹" + amount.toLocaleString("en-IN") + "</span>" +
        "</div>" +
      "</div>";
  }

  // ---- Step 5: Center text group ----
  // Shows "Total Spent" + total amount (updates on hover)
  let centerGroup = document.createElementNS(svgNS, "g");
  centerGroup.setAttribute("pointer-events", "none");

  let centerLabel = document.createElementNS(svgNS, "text");
  centerLabel.setAttribute("x", cx);
  centerLabel.setAttribute("y", cy - 14);
  centerLabel.setAttribute("text-anchor",  "middle");
  centerLabel.setAttribute("font-size",    "11");
  centerLabel.setAttribute("fill",         "#64748b");
  centerLabel.setAttribute("font-family",  "Inter, sans-serif");
  centerLabel.setAttribute("font-weight",  "500");
  centerLabel.textContent = "Total Spent";

  let centerAmount = document.createElementNS(svgNS, "text");
  centerAmount.setAttribute("x", cx);
  centerAmount.setAttribute("y", cy + 8);
  centerAmount.setAttribute("text-anchor",  "middle");
  centerAmount.setAttribute("font-size",    "16");
  centerAmount.setAttribute("fill",         "#0f172a");
  centerAmount.setAttribute("font-family",  "Inter, sans-serif");
  centerAmount.setAttribute("font-weight",  "800");
  centerAmount.textContent = "₹" + grandTotal.toLocaleString("en-IN");

  let centerPct = document.createElementNS(svgNS, "text");
  centerPct.setAttribute("x", cx);
  centerPct.setAttribute("y", cy + 26);
  centerPct.setAttribute("text-anchor",  "middle");
  centerPct.setAttribute("font-size",    "11");
  centerPct.setAttribute("fill",         "#2563eb");
  centerPct.setAttribute("font-family",  "Inter, sans-serif");
  centerPct.setAttribute("font-weight",  "600");
  centerPct.textContent = "";

  centerGroup.appendChild(centerLabel);
  centerGroup.appendChild(centerAmount);
  centerGroup.appendChild(centerPct);
  svg.appendChild(centerGroup);

  // Append SVG to page
  pieWrap.appendChild(svg);

  // ---- Step 6: Update legend (bars start at 0 width for animation) ----
  legend.innerHTML = legendHTML;

  // ---- Step 7: Trigger ALL animations after a tiny delay ----
  // The delay lets the browser render the initial state (0 width bars, 0 dasharray)
  // before transitioning to the real values
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {

      // Animate SVG segments (draw each arc)
      let offset = 0;
      for (let i = 0; i < allSegments.length; i++) {
        let s   = allSegments[i];
        let len = (s.percentage / 100) * circumference;
        s.el.setAttribute("stroke-dasharray",  len + " " + (circumference - len));
        s.el.setAttribute("stroke-dashoffset", -offset);
        offset += len;
      }

      // Animate legend progress bars (fill from 0 to real %)
      let bars = legend.querySelectorAll(".legend-bar-fill");
      for (let j = 0; j < bars.length; j++) {
        let targetWidth = bars[j].getAttribute("data-width");
        bars[j].style.width = targetWidth + "%";
      }

    });
  });
}

// ============================================================
// FUNCTION: saveToLocalStorage
// Saves both incomeList and expenseList to localStorage
// ============================================================
function saveToLocalStorage() {
  localStorage.setItem("income",  JSON.stringify(incomeList));
  localStorage.setItem("expense", JSON.stringify(expenseList));
}

// ============================================================
// FUNCTION: addIncome
// Called when "Add Income" button is clicked
// ============================================================
function addIncome() {

  // Read the selected income type
  let incomeType   = document.getElementById("incomeType").value;

  // Read the amount
  let incomeAmount = document.getElementById("incomeAmount").value;

  // ---- Validation ----

  // Check if type is selected
  if (incomeType === "") {
    alert("Please select an income type.");
    return;
  }

  // Check if amount is filled
  if (incomeAmount === "") {
    alert("Please enter an amount.");
    return;
  }

  // Convert to number
  incomeAmount = parseFloat(incomeAmount);

  // Check if it's a valid positive number
  if (isNaN(incomeAmount) || incomeAmount <= 0) {
    alert("Please enter a valid positive amount.");
    return;
  }

  // ---- Create new income object ----
  let newIncome = {
    type:   incomeType,
    amount: incomeAmount,
    date:   formatDateTime()
  };

  // Add to the income list
  incomeList.push(newIncome);

  // Save to localStorage
  saveToLocalStorage();

  // Update the summary cards
  updateSummary();

  // Re-render the income table
  renderIncomeTable();

  // Update the pie chart (only expense data, so no change here but good practice)
  renderPieChart();

  // Clear the input fields
  document.getElementById("incomeType").value   = "";
  document.getElementById("incomeAmount").value = "";
}

// ============================================================
// FUNCTION: addExpense
// Called when "Add Expense" button is clicked
// ============================================================
function addExpense() {

  // Read the selected expense type
  let expenseType   = document.getElementById("expenseType").value;

  // Read the amount
  let expenseAmount = document.getElementById("expenseAmount").value;

  // ---- Validation ----

  if (expenseType === "") {
    alert("Please select an expense type.");
    return;
  }

  if (expenseAmount === "") {
    alert("Please enter an amount.");
    return;
  }

  expenseAmount = parseFloat(expenseAmount);

  if (isNaN(expenseAmount) || expenseAmount <= 0) {
    alert("Please enter a valid positive amount.");
    return;
  }

  // ---- Create new expense object ----
  let newExpense = {
    type:   expenseType,
    amount: expenseAmount,
    date:   formatDateTime()
  };

  // Add to the expense list
  expenseList.push(newExpense);

  // Save to localStorage
  saveToLocalStorage();

  // Update the summary cards
  updateSummary();

  // Re-render the expense table
  renderExpenseTable();

  // Update the pie chart with the new expense data
  renderPieChart();

  // Clear the input fields
  document.getElementById("expenseType").value   = "";
  document.getElementById("expenseAmount").value = "";
}

// ============================================================
// FUNCTION: deleteIncome
// Removes a specific income entry by its index in the list
// ============================================================
function deleteIncome(index) {

  // Remove 1 item at position "index" from incomeList
  incomeList.splice(index, 1);

  // Save updated list to localStorage
  saveToLocalStorage();

  // Recalculate totals and update cards
  updateSummary();

  // Redraw the table
  renderIncomeTable();

  // Redraw the chart
  renderPieChart();
}

// ============================================================
// FUNCTION: deleteExpense
// Removes a specific expense entry by its index in the list
// ============================================================
function deleteExpense(index) {

  // Remove 1 item at position "index" from expenseList
  expenseList.splice(index, 1);

  // Save updated list to localStorage
  saveToLocalStorage();

  // Recalculate totals and update cards
  updateSummary();

  // Redraw the table
  renderExpenseTable();

  // Redraw the chart
  renderPieChart();
}

// ============================================================
// FUNCTION: clearAll
// Clears ALL income and expense data after user confirmation
// ============================================================
function clearAll() {

  // Show confirmation dialog
  let confirmed = confirm("Are you sure you want to delete all transactions? This cannot be undone.");

  if (confirmed) {

    // Empty both lists
    incomeList  = [];
    expenseList = [];

    // Save empty lists to localStorage
    // NOTE: We do NOT remove the username!
    localStorage.setItem("income",  JSON.stringify(incomeList));
    localStorage.setItem("expense", JSON.stringify(expenseList));

    // Update the summary cards to show ₹ 0
    updateSummary();

    // Redraw tables (they'll show empty messages)
    renderIncomeTable();
    renderExpenseTable();

    // Redraw pie chart (it'll show "no data" message)
    renderPieChart();
  }
}

// ============================================================
// FUNCTION: logoutUser
// Called when the Logout button is clicked
// ============================================================
function logoutUser() {

  // Remove the SESSION keys only
  // (do NOT remove account data like username, email, password, users)
  localStorage.removeItem("loggedIn");
  localStorage.removeItem("currentUser");

  // Redirect to the login page
  window.location.href = "login.html";
}

// ============================================================
// PAGE LOAD — Initialize everything when the page opens
// ============================================================
window.addEventListener("load", function () {

  // Calculate totals from saved data
  updateSummary();

  // Render saved income transactions into the table
  renderIncomeTable();

  // Render saved expense transactions into the table
  renderExpenseTable();

  // Render the pie chart
  renderPieChart();
});
