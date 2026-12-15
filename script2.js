// script2.js - shared logic for the NEW design (index2.html and the *2.html pages).
// The old pages use script.js. Keep the two files separate.

var menuButton = document.querySelector(".nav-toggle");
var nav = document.querySelector("nav");
var navItems = document.querySelectorAll("nav a, nav button");

// open and close the menu on phones
menuButton.onclick = function () {
    nav.classList.toggle("open");
};

// close the menu when you click outside of it
document.onclick = function (event) {
    if (!nav.contains(event.target) && !menuButton.contains(event.target)) {
        nav.classList.remove("open");
    }
};

// highlight the nav item that was clicked
for (var i = 0; i < navItems.length; i++) {
    navItems[i].onclick = function () {
        for (var j = 0; j < navItems.length; j++) {
            navItems[j].classList.remove("active");
        }
        this.classList.add("active");
        nav.classList.remove("open");
    };
}

// links inside a popup (Login <-> Signup): close this popup, then open the other one
var switchButtons = document.querySelectorAll("[data-switch]");
for (var k = 0; k < switchButtons.length; k++) {
    switchButtons[k].onclick = function () {
        var thisPopup = this.closest("[popover]");
        var otherPopup = document.getElementById(this.dataset.switch);
        thisPopup.hidePopover();
        otherPopup.showPopover();
    };
}

// ---------- Dummy accounts ----------
// NOTE: this is only for demo. Real logins need a server.
var accounts = [
    { email: "student@aics.edu.ph", password: "password123", name: "Student", role: "student", page: "my_requests2.html" },
    { email: "registrar@aics.edu.ph", password: "registrar123", name: "Registrar", role: "registrar", page: "registrar2.html" }
];

var loginForms = document.querySelectorAll(".login-form");
for (var m = 0; m < loginForms.length; m++) {
    loginForms[m].onsubmit = function (event) {
        event.preventDefault(); // stop the page from reloading

        var email = this.email.value.trim().toLowerCase();
        var password = this.password.value;
        var errorMsg = this.querySelector(".error-msg");

        // look for an account with the same email and password
        var found = null;
        for (var a = 0; a < accounts.length; a++) {
            if (accounts[a].email === email && accounts[a].password === password) {
                found = accounts[a];
            }
        }

        if (found) {
            localStorage.setItem("loggedIn", "yes");
            localStorage.setItem("userName", found.name);
            localStorage.setItem("role", found.role);
            window.location.href = found.page;
        } else {
            errorMsg.textContent = "Wrong email or password.";
        }
    };
}

var isLoggedIn = localStorage.getItem("loggedIn") === "yes";
var isRegistrar = isLoggedIn && localStorage.getItem("role") === "registrar";

// if logged in: show the account link in the nav and turn Login into Logout
if (isLoggedIn) {
    document.body.classList.add("logged-in");

    // the registrar gets "Manage Requests" instead of "My Requests"
    if (isRegistrar) {
        var accountLinks = document.querySelectorAll("nav .logged-in-only");
        for (var l = 0; l < accountLinks.length; l++) {
            accountLinks[l].href = "registrar2.html";
            accountLinks[l].textContent = "Manage Requests";
        }
    }

    var loginButton = document.getElementById("login-btn");
    if (loginButton) {
        loginButton.removeAttribute("popovertarget");
        loginButton.textContent = "Logout";
        loginButton.addEventListener("click", function (event) {
            event.preventDefault();
            localStorage.removeItem("loggedIn");
            localStorage.removeItem("userName");
            localStorage.removeItem("role");
            window.location.href = "index2.html";
        });
    }
}

// ---------- Requests (saved in the browser) ----------
var statuses = ["Preparing", "Processing", "Waiting for Pick Up", "Completed"];

// dummy data, used the first time the site is opened
var dummyRequests = [
    { no: "REQ-0001", student: "Juan Dela Cruz", document: "Form 137 / SF1", date: "Nov 03, 2026", status: "Completed" },
    { no: "REQ-0002", student: "Juan Dela Cruz", document: "Certificate of Good Moral", date: "Nov 10, 2026", status: "Completed" },
    { no: "REQ-0003", student: "Juan Dela Cruz", document: "Transcript of Records (TOR)", date: "Nov 24, 2026", status: "Waiting for Pick Up" },
    { no: "REQ-0004", student: "Juan Dela Cruz", document: "Certificate of Registration", date: "Dec 02, 2026", status: "Processing" },
    { no: "REQ-0005", student: "Juan Dela Cruz", document: "College Diploma", date: "Dec 07, 2026", status: "Preparing" },
    { no: "REQ-0006", student: "Juan Dela Cruz", document: "Certificate of Graduation", date: "Dec 09, 2026", status: "Preparing" }
];

// get every request (the student and the registrar both use this list)
function getRequests() {
    var saved = localStorage.getItem("allRequests");
    if (saved) {
        return JSON.parse(saved);
    }

    // first time: start with the dummy data plus any requests made before this update
    var list = dummyRequests.slice();
    var old = localStorage.getItem("myRequests");
    if (old) {
        var oldList = JSON.parse(old);
        for (var o = 0; o < oldList.length; o++) {
            oldList[o].student = oldList[o].student || "Juan Dela Cruz";
            list.push(oldList[o]);
        }
        localStorage.removeItem("myRequests");
    }
    saveRequests(list);
    return list;
}

function saveRequests(list) {
    localStorage.setItem("allRequests", JSON.stringify(list));
}

// stops typed text like <b> from being treated as HTML
function safeText(text) {
    var div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// makes "Waiting for Pick Up" into "waiting-for-pick-up" for the badge color
function statusClass(status) {
    return status.toLowerCase().replaceAll(" ", "-");
}

// ---------- Request form ----------
var requestForms = document.querySelectorAll(".request-form");
for (var q = 0; q < requestForms.length; q++) {
    requestForms[q].onsubmit = function (event) {
        event.preventDefault(); // stop the page from reloading

        var errorMsg = this.querySelector(".error-msg");

        // you need to be logged in as a student to send a request
        if (!isLoggedIn) {
            errorMsg.textContent = "Please log in first to submit a request.";
            return;
        }
        if (isRegistrar) {
            errorMsg.textContent = "Registrar accounts can't submit requests.";
            return;
        }

        // the document they picked (plus "other documents" if they typed one)
        var documentName = this.querySelector('[name="document"]').value;
        var other = this.querySelector('[name="other"]').value.trim();
        if (other !== "") {
            documentName = documentName + ", " + other;
        }

        var studentName = this.querySelector('[name="first"]').value.trim() + " " +
                          this.querySelector('[name="last"]').value.trim();

        // today's date, like "Dec 10, 2026"
        var today = new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });

        // next request number, like REQ-0007
        var list = getRequests();
        var requestNo = "REQ-" + String(list.length + 1).padStart(4, "0");

        list.push({ no: requestNo, student: studentName, document: documentName, date: today, status: "Preparing" });
        saveRequests(list);

        window.location.href = "my_requests2.html";
    };
}

// ---------- Greeting ----------
var greeting = document.getElementById("greeting");
if (greeting) {
    var hour = new Date().getHours();
    var greetingWord = "Good evening";
    if (hour < 12) {
        greetingWord = "Good morning";
    } else if (hour < 18) {
        greetingWord = "Good afternoon";
    }
    var userName = localStorage.getItem("userName") || "Student";
    greeting.innerHTML = greetingWord + ", <b>" + safeText(userName) + "</b>! Welcome back.";
}

// ---------- My Requests page (student) ----------
var requestList = document.getElementById("request-list");

function showRequests(filter) {
    var list = getRequests().reverse(); // newest on top

    requestList.innerHTML = "";
    for (var r = 0; r < list.length; r++) {
        var item = list[r];
        if (filter !== "all" && item.status !== filter) continue;

        var row = document.createElement("tr");
        row.innerHTML =
            '<td data-label="Request No.">' + item.no + '</td>' +
            '<td data-label="Document">' + safeText(item.document) + '</td>' +
            '<td data-label="Date Requested">' + item.date + '</td>' +
            '<td data-label="Status"><span class="status ' + statusClass(item.status) + '">' + item.status + '</span></td>';
        requestList.appendChild(row);
    }
}

// ---------- Registrar page ----------
var registrarList = document.getElementById("registrar-list");
var currentFilter = "all";

// statuses the registrar changed but has not saved yet, like { "REQ-0005": "Completed" }
var unsavedChanges = {};

function countChanges() {
    return Object.keys(unsavedChanges).length;
}

// update the "Save Changes" bar
function updateSaveBar() {
    var count = countChanges();
    var saveButton = document.getElementById("save-btn");
    var cancelButton = document.getElementById("cancel-btn");
    var info = document.getElementById("save-info");

    saveButton.disabled = count === 0;
    cancelButton.disabled = count === 0;

    if (count === 0) {
        info.textContent = "No changes yet.";
        info.classList.remove("has-changes");
    } else {
        info.textContent = count + (count === 1 ? " unsaved change" : " unsaved changes");
        info.classList.add("has-changes");
    }
}

function showRegistrarRequests(filter) {
    var list = getRequests().reverse(); // newest on top

    registrarList.innerHTML = "";
    for (var r = 0; r < list.length; r++) {
        var item = list[r];
        if (filter !== "all" && item.status !== filter) continue;

        // show the unsaved status if the registrar already changed it
        var shownStatus = unsavedChanges[item.no] || item.status;

        // dropdown with all the statuses, the current one selected
        var options = "";
        for (var s = 0; s < statuses.length; s++) {
            var selected = statuses[s] === shownStatus ? " selected" : "";
            options += "<option" + selected + ">" + statuses[s] + "</option>";
        }

        var row = document.createElement("tr");
        if (unsavedChanges[item.no]) {
            row.className = "changed-row";
        }
        row.innerHTML =
            '<td data-label="Request No.">' + item.no + '</td>' +
            '<td data-label="Student">' + safeText(item.student || "") + '</td>' +
            '<td data-label="Document">' + safeText(item.document) + '</td>' +
            '<td data-label="Date Requested">' + item.date + '</td>' +
            '<td data-label="Status"><select class="status-select ' + statusClass(shownStatus) + '" data-no="' + item.no + '" data-saved="' + item.status + '">' + options + '</select></td>';
        registrarList.appendChild(row);
    }

    // remember the change, but don't save until "Save Changes" is clicked
    var selects = registrarList.querySelectorAll(".status-select");
    for (var t = 0; t < selects.length; t++) {
        selects[t].onchange = function () {
            if (this.value === this.dataset.saved) {
                delete unsavedChanges[this.dataset.no]; // changed back to the saved status
            } else {
                unsavedChanges[this.dataset.no] = this.value;
            }

            this.className = "status-select " + statusClass(this.value);
            this.closest("tr").classList.toggle("changed-row", !!unsavedChanges[this.dataset.no]);
            document.getElementById("saved-msg").textContent = "";
            updateSaveBar();
        };
    }
}

if (registrarList) {
    updateSaveBar(); // buttons start disabled

    // Save Changes: write every changed status to storage
    document.getElementById("save-btn").onclick = function () {
        var count = countChanges();
        var all = getRequests();
        for (var u = 0; u < all.length; u++) {
            if (unsavedChanges[all[u].no]) {
                all[u].status = unsavedChanges[all[u].no];
            }
        }
        saveRequests(all);
        unsavedChanges = {};

        document.getElementById("saved-msg").textContent =
            count + (count === 1 ? " status was saved." : " statuses were saved.");
        updateSaveBar();
        showRegistrarRequests(currentFilter);
    };

    // Cancel: throw away the unsaved changes
    document.getElementById("cancel-btn").onclick = function () {
        unsavedChanges = {};
        document.getElementById("saved-msg").textContent = "";
        updateSaveBar();
        showRegistrarRequests(currentFilter);
    };

    // warn before leaving the page with unsaved changes
    window.addEventListener("beforeunload", function (event) {
        if (countChanges() > 0) {
            event.preventDefault();
            event.returnValue = "";
        }
    });
}

// ---------- Filter buttons (both pages) ----------
if (requestList || registrarList) {
    if (requestList) showRequests("all");
    if (registrarList) showRegistrarRequests("all");

    var filterButtons = document.querySelectorAll(".filter-btn");
    for (var f = 0; f < filterButtons.length; f++) {
        filterButtons[f].onclick = function () {
            for (var g = 0; g < filterButtons.length; g++) {
                filterButtons[g].classList.remove("active");
            }
            this.classList.add("active");
            currentFilter = this.dataset.filter;
            if (requestList) showRequests(currentFilter);
            if (registrarList) showRegistrarRequests(currentFilter);
        };
    }
}
