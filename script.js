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

// ---------- Dummy login ----------
// NOTE: this is only for demo. Real logins need a server.
var demoEmail = "student@aics.edu.ph";
var demoPassword = "password123";
var demoName = "Student";

var loginForms = document.querySelectorAll(".login-form");
for (var m = 0; m < loginForms.length; m++) {
    loginForms[m].onsubmit = function (event) {
        event.preventDefault(); // stop the page from reloading

        var email = this.email.value.trim().toLowerCase();
        var password = this.password.value;
        var errorMsg = this.querySelector(".error-msg");

        if (email === demoEmail && password === demoPassword) {
            localStorage.setItem("loggedIn", "yes");
            localStorage.setItem("userName", demoName);
            window.location.href = "my_requests.html";
        } else {
            errorMsg.textContent = "Wrong email or password.";
        }
    };
}

// if logged in: show "My Requests" in the nav and turn Login into Logout
if (localStorage.getItem("loggedIn") === "yes") {
    document.body.classList.add("logged-in");

    var loginButton = document.getElementById("login-btn");
    if (loginButton) {
        loginButton.removeAttribute("popovertarget");
        loginButton.textContent = "Logout";
        loginButton.addEventListener("click", function (event) {
            event.preventDefault();
            localStorage.removeItem("loggedIn");
            localStorage.removeItem("userName");
            window.location.href = "index.html";
        });
    }
}

// ---------- My Requests page ----------
var requests = [
    { no: "REQ-0001", document: "Form 137 (Permanent Student Record)", date: "Nov 03, 2026", status: "Delivered" },
    { no: "REQ-0002", document: "Certificate of Good Moral", date: "Nov 10, 2026", status: "Delivered" },
    { no: "REQ-0003", document: "Transcript of Records (TOR)", date: "Nov 24, 2026", status: "Out for Delivery" },
    { no: "REQ-0004", document: "Certificate of Registration", date: "Dec 02, 2026", status: "Out for Delivery" },
    { no: "REQ-0005", document: "College Diploma", date: "Dec 07, 2026", status: "Preparing" },
    { no: "REQ-0006", document: "Certificate of Graduation", date: "Dec 09, 2026", status: "Preparing" }
];

// stops typed text like <b> from being treated as HTML
function safeText(text) {
    var div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// get the requests the user made (saved in the browser)
function getSavedRequests() {
    var saved = localStorage.getItem("myRequests");
    if (saved) {
        return JSON.parse(saved);
    }
    return [];
}

// ---------- Request form ----------
var requestForms = document.querySelectorAll(".request-form");
for (var q = 0; q < requestForms.length; q++) {
    requestForms[q].onsubmit = function (event) {
        event.preventDefault(); // stop the page from reloading

        var errorMsg = this.querySelector(".error-msg");

        // you need to be logged in to send a request
        if (localStorage.getItem("loggedIn") !== "yes") {
            errorMsg.textContent = "Please log in first to submit a request.";
            return;
        }

        // the document they picked (plus "other documents" if they typed one)
        var documentName = this.querySelector('[name="document"]').value;
        var other = this.querySelector('[name="other"]').value.trim();
        if (other !== "") {
            documentName = documentName + ", " + other;
        }

        // today's date, like "Dec 10, 2026"
        var today = new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });

        // next request number, like REQ-0007
        var saved = getSavedRequests();
        var nextNumber = requests.length + saved.length + 1;
        var requestNo = "REQ-" + String(nextNumber).padStart(4, "0");

        saved.push({ no: requestNo, document: documentName, date: today, status: "Preparing" });
        localStorage.setItem("myRequests", JSON.stringify(saved));

        window.location.href = "my_requests.html";
    };
}

// ---------- Show the list ----------
var requestList = document.getElementById("request-list");

function showRequests(filter) {
    // newest requests on top: the user's saved ones first, then the dummy ones
    var allRequests = getSavedRequests().reverse().concat(requests.slice().reverse());

    requestList.innerHTML = "";
    for (var r = 0; r < allRequests.length; r++) {
        var item = allRequests[r];
        if (filter !== "all" && item.status !== filter) continue;

        var row = document.createElement("tr");
        row.innerHTML =
            '<td data-label="Request No.">' + item.no + '</td>' +
            '<td data-label="Document">' + safeText(item.document) + '</td>' +
            '<td data-label="Date Requested">' + item.date + '</td>' +
            '<td data-label="Status"><span class="status ' + item.status.toLowerCase().replaceAll(" ", "-") + '">' + item.status + '</span></td>';
        requestList.appendChild(row);
    }
}

if (requestList) {
    // greeting based on the time of day
    var hour = new Date().getHours();
    var greetingWord = "Good evening";
    if (hour < 12) {
        greetingWord = "Good morning";
    } else if (hour < 18) {
        greetingWord = "Good afternoon";
    }
    var userName = localStorage.getItem("userName") || "Student";
    document.getElementById("greeting").innerHTML = greetingWord + ", <b>" + userName + "</b>! Welcome back.";
    showRequests("all");

    var filterButtons = document.querySelectorAll(".filter-btn");
    for (var f = 0; f < filterButtons.length; f++) {
        filterButtons[f].onclick = function () {
            for (var g = 0; g < filterButtons.length; g++) {
                filterButtons[g].classList.remove("active");
            }
            this.classList.add("active");
            showRequests(this.dataset.filter);
        };
    }
}
