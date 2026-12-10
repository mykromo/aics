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

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setOpen(false);
    });
})();
