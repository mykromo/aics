var menuButton = document.querySelector(".nav-toggle");
var nav = document.querySelector("nav");
var navItems = document.querySelectorAll("nav a, nav button");

// open and close the menu on phones
menuButton.onclick = function () {
    nav.classList.toggle("open");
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
