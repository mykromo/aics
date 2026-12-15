// pages2.js - extra features for the new inner pages
// (login, logout, requests, filters and saving still come from script.js)

var lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Show / hide password ----------
var eyeButtons = document.querySelectorAll(".pw-toggle");
for (var e = 0; e < eyeButtons.length; e++) {
    eyeButtons[e].onclick = function () {
        var input = this.parentElement.querySelector("input");
        var icon = this.querySelector("i");
        if (input.type === "password") {
            input.type = "text";
            icon.className = "fa-solid fa-eye-slash";
        } else {
            input.type = "password";
            icon.className = "fa-solid fa-eye";
        }
    };
}

// replay the "shake" when the same error shows again
var errorBoxes = document.querySelectorAll(".error-msg");
for (var b = 0; b < errorBoxes.length; b++) {
    new MutationObserver(function (changes) {
        var box = changes[0].target;
        box.style.animation = "none";
        box.offsetHeight; // restart the animation
        box.style.animation = "";
    }).observe(errorBoxes[b], { childList: true, characterData: true, subtree: true });
}

// ---------- Summary cards (My Requests and Registrar pages) ----------
function countUpTo(el, target) {
    if (lessMotion) {
        el.textContent = target;
        return;
    }
    var start = parseInt(el.textContent, 10) || 0;
    var startTime = null;
    function step(time) {
        if (!startTime) startTime = time;
        var t = Math.min((time - startTime) / 700, 1);
        el.textContent = Math.round(start + (target - start) * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

function updateStats() {
    var numbers = document.querySelectorAll("[data-stat]");
    if (numbers.length === 0) return;

    var list = getRequests(); // from script.js
    for (var n = 0; n < numbers.length; n++) {
        var wanted = numbers[n].dataset.stat;
        var count = 0;
        for (var r = 0; r < list.length; r++) {
            if (wanted === "all" || list[r].status === wanted) count++;
        }
        countUpTo(numbers[n], count);
    }
}
updateStats();

// the registrar's Save button changes the numbers
var saveButton = document.getElementById("save-btn");
if (saveButton) {
    saveButton.addEventListener("click", updateStats);
}

// clicking a summary card filters the list
var statCards = document.querySelectorAll(".mini-stat[data-filter]");
for (var c = 0; c < statCards.length; c++) {
    statCards[c].style.cursor = "pointer";
    statCards[c].onclick = function () {
        var pill = document.querySelector('.filter-btn[data-filter="' + this.dataset.filter + '"]');
        if (pill) pill.click();
    };
}

// ---------- Search + "nothing found" message ----------
var list = document.getElementById("request-list") || document.getElementById("registrar-list");
var searchBox = document.getElementById("search");
var emptyMsg = document.getElementById("empty-msg");

function applySearch() {
    if (!list) return;
    var words = searchBox ? searchBox.value.trim().toLowerCase() : "";
    var rows = list.querySelectorAll("tr");
    var shown = 0;

    for (var i = 0; i < rows.length; i++) {
        var match = words === "" || rows[i].textContent.toLowerCase().indexOf(words) !== -1;
        rows[i].style.display = match ? "" : "none";
        if (match) shown++;
    }
    if (emptyMsg) emptyMsg.classList.toggle("show", shown === 0);
}

if (list) {
    // script.js redraws the rows when a filter is clicked, so search again each time
    new MutationObserver(applySearch).observe(list, { childList: true });
    applySearch();
}
if (searchBox) {
    searchBox.addEventListener("input", applySearch);
}

// ---------- Request page: show info about the chosen document ----------
var docInfo = {
    "Form 137 / SF1": "One week · Request form required",
    "Form 138 / SF9": "One week · Request form required",
    "Certificate of Good Moral": "One week · ₱100 payment through BDO",
    "Transcript of Records (TOR)": "One week · ₱100 payment through BDO",
    "College Diploma": "One week · ₱200 payment through BDO",
    "Certificate of Graduation": "One week · ₱100 payment through BDO"
};

var docSelect = document.querySelector('.request-form [name="document"]');
var preview = document.getElementById("doc-preview");

if (docSelect && preview) {
    function showDocInfo() {
        var name = docSelect.value;
        document.getElementById("doc-preview-name").textContent = name;
        document.getElementById("doc-preview-info").textContent =
            docInfo[name] || "Please ask the Registrar's Office about the fee and processing time.";

        preview.classList.remove("flash");
        preview.offsetHeight; // restart the animation
        preview.classList.add("flash");
    }
    docSelect.addEventListener("change", showDocInfo);
    showDocInfo();
}
