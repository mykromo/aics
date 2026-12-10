(function () {
    var toggle = document.querySelector(".nav-toggle");
    var header = document.querySelector("header");
    if (!toggle || !header) return;

    function setOpen(open) {
        header.classList.toggle("nav-open", open);
        toggle.setAttribute("aria-expanded", open);
    }

    toggle.addEventListener("click", function () {
        setOpen(!header.classList.contains("nav-open"));
    });

    header.querySelectorAll("nav a, nav button").forEach(function (el) {
        el.addEventListener("click", function () { setOpen(false); });
    });

    // Highlight the clicked nav item (same-page anchors and popup buttons)
    var navItems = header.querySelectorAll("nav a, nav .nav-link, nav .btn");
    function setActive(item) {
        navItems.forEach(function (el) { el.classList.toggle("active", el === item); });
    }

    header.querySelectorAll('nav a[href^="#"]').forEach(function (a) {
        a.addEventListener("click", function () { setActive(a); });
    });

    // Popup buttons stay highlighted while their popup is open
    header.querySelectorAll("nav [popovertarget]").forEach(function (btn) {
        var popup = document.getElementById(btn.getAttribute("popovertarget"));
        if (!popup) return;
        var previous = null;
        popup.addEventListener("toggle", function (e) {
            if (e.newState === "open") {
                previous = header.querySelector("nav a.active");
                setActive(btn);
            } else {
                setActive(previous);
            }
        });
    });

    // Update highlight while scrolling past sections
    var sections = [];
    header.querySelectorAll('nav a[href^="#"]').forEach(function (a) {
        var target = document.querySelector(a.getAttribute("href"));
        if (target) sections.push({ link: a, el: target });
    });
    if (sections.length) {
        window.addEventListener("scroll", function () {
            if (document.querySelector(":popover-open")) return;
            var y = window.scrollY + header.offsetHeight + 40;
            var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
            var current = sections[0];
            sections.forEach(function (s) {
                if (s.el.getBoundingClientRect().top + window.scrollY <= y) current = s;
            });
            if (atBottom) current = sections[sections.length - 1];
            setActive(current.link);
        }, { passive: true });
    }

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setOpen(false);
    });
})();
