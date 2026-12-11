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
    { no: "REQ-0001", document: "Form 137 (Permanent Student Record)", date: "Nov 03, 2026", status: "Completed" },
    { no: "REQ-0002", document: "Certificate of Good Moral", date: "Nov 10, 2026", status: "Completed" },
    { no: "REQ-0003", document: "Transcript of Records (TOR)", date: "Nov 24, 2026", status: "Completed" },
    { no: "REQ-0004", document: "Certificate of Registration", date: "Dec 02, 2026", status: "Pending" },
    { no: "REQ-0005", document: "College Diploma", date: "Dec 07, 2026", status: "Pending" },
    { no: "REQ-0006", document: "Certificate of Graduation", date: "Dec 09, 2026", status: "Pending" }
];

var requestList = document.getElementById("request-list");

function showRequests(filter) {
    requestList.innerHTML = "";
    for (var r = 0; r < requests.length; r++) {
        var item = requests[r];
        if (filter !== "all" && item.status !== filter) continue;

        var row = document.createElement("tr");
        row.innerHTML =
            '<td data-label="Request No.">' + item.no + '</td>' +
            '<td data-label="Document">' + item.document + '</td>' +
            '<td data-label="Date Requested">' + item.date + '</td>' +
            '<td data-label="Status"><span class="status ' + item.status.toLowerCase() + '">' + item.status + '</span></td>';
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
