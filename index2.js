// index2.js - animations for index2.html
// (login, popups, request form and the phone menu still come from script.js)

var lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Loading screen ----------
function hidePreloader() {
    document.getElementById("preloader").classList.add("done");
    document.body.classList.add("loaded"); // starts the hero animation
}
window.addEventListener("load", function () {
    setTimeout(hidePreloader, lessMotion ? 0 : 400);
});
// don't wait for slow fonts or icons: hide it after 1.2 seconds at most
setTimeout(hidePreloader, lessMotion ? 0 : 1200);

// ---------- Header, progress bar, back-to-top, parallax ----------
var header = document.getElementById("site-header");
var progress = document.getElementById("scroll-progress");
var backToTop = document.getElementById("back-to-top");
var parallaxItems = document.querySelectorAll("[data-parallax]");

function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;

    header.classList.toggle("scrolled", y > 40);
    progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    backToTop.classList.toggle("show", y > 600);

    if (!lessMotion) {
        for (var p = 0; p < parallaxItems.length; p++) {
            var item = parallaxItems[p];
            var box = item.getBoundingClientRect();
            var offset = (box.top + box.height / 2 - window.innerHeight / 2) * parseFloat(item.dataset.parallax);
            item.style.transform = "translateY(" + offset + "px)";
        }
    }
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- Highlight the nav link of the section on screen ----------
var sectionLinks = document.querySelectorAll('nav a[href^="#"]');
var sectionObserver = new IntersectionObserver(function (entries) {
    for (var e = 0; e < entries.length; e++) {
        if (!entries[e].isIntersecting) continue;
        var id = "#" + entries[e].target.id;
        for (var s = 0; s < sectionLinks.length; s++) {
            sectionLinks[s].classList.toggle("active", sectionLinks[s].getAttribute("href") === id);
        }
    }
}, { rootMargin: "-45% 0px -50% 0px" });
["home", "about", "documents", "contact"].forEach(function (id) {
    var section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
});

// ---------- Reveal things when they scroll into view ----------
var revealObserver = new IntersectionObserver(function (entries) {
    for (var r = 0; r < entries.length; r++) {
        if (!entries[r].isIntersecting) continue;
        var el = entries[r].target;
        el.classList.add("show");
        revealObserver.unobserve(el);

        // after it appears, remove the delay so hover effects feel instant
        (function (target) {
            setTimeout(function () { target.style.transitionDelay = "0s"; }, 1500);
        })(el);
    }
}, { threshold: 0.15 });

var revealItems = document.querySelectorAll(".reveal, #steps");
for (var v = 0; v < revealItems.length; v++) {
    revealObserver.observe(revealItems[v]);
}

// ---------- Count up the numbers ----------
document.getElementById("year").textContent = new Date().getFullYear();

function countUp(el) {
    var target = el.dataset.count === "years" ? new Date().getFullYear() - 1996 : parseInt(el.dataset.count, 10);
    var suffix = el.dataset.suffix || "";
    // years like 1996 count up from 1900 so it doesn't take forever to look right
    var start = target > 1000 ? 1900 : 0;
    var duration = 1600;
    var startTime = null;

    if (lessMotion) {
        el.textContent = target + suffix;
        return;
    }

    function step(time) {
        if (!startTime) startTime = time;
        var t = Math.min((time - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - t, 3); // slows down at the end
        el.textContent = Math.round(start + (target - start) * eased) + suffix;
        if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

var countObserver = new IntersectionObserver(function (entries) {
    for (var c = 0; c < entries.length; c++) {
        if (entries[c].isIntersecting) {
            countUp(entries[c].target);
            countObserver.unobserve(entries[c].target);
        }
    }
}, { threshold: 0.6 });
var numbers = document.querySelectorAll("[data-count]");
for (var n = 0; n < numbers.length; n++) {
    countObserver.observe(numbers[n]);
}

// ---------- Typing effect in the hero ----------
var typedEl = document.getElementById("typed");
var words = ["Transcript of Records", "Form 137", "Diploma", "Good Moral Certificate", "Graduation Certificate"];

if (!lessMotion) {
    var wordIndex = 0;
    var charIndex = words[0].length;
    var deleting = true;

    function typeLoop() {
        var delay = deleting ? 45 : 85;

        if (deleting) {
            charIndex--;
            if (charIndex === 0) {
                deleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                delay = 300;
            }
        } else {
            charIndex++;
            if (charIndex === words[wordIndex].length) {
                deleting = true;
                delay = 2000; // pause on the full word
            }
        }
        typedEl.textContent = words[wordIndex].slice(0, charIndex) || "\u200b";
        setTimeout(typeLoop, delay);
    }
    setTimeout(typeLoop, 3500);
}

// ---------- 3D tilt + light on the document cards ----------
var cards = document.querySelectorAll(".doc-card");
var canHover = window.matchMedia("(hover: hover)").matches;

if (canHover && !lessMotion) {
    for (var d = 0; d < cards.length; d++) {
        cards[d].addEventListener("mousemove", function (event) {
            if (!this.classList.contains("show")) return;
            var box = this.getBoundingClientRect();
            var x = (event.clientX - box.left) / box.width;
            var y = (event.clientY - box.top) / box.height;
            this.style.transition = "transform 0.15s ease-out, box-shadow 0.3s, border-color 0.3s";
            this.style.setProperty("--mx", x * 100 + "%");
            this.style.setProperty("--my", y * 100 + "%");
            this.style.transform = "rotateX(" + (0.5 - y) * 10 + "deg) rotateY(" + (x - 0.5) * 12 + "deg) translateY(-6px)";
        });
        cards[d].addEventListener("mouseleave", function () {
            this.style.transition = "transform 0.6s ease, box-shadow 0.3s, border-color 0.3s";
            this.style.transform = "";
        });
    }
}

// ---------- Moving dots in the hero (canvas) ----------
var canvas = document.getElementById("hero-canvas");
if (canvas && !lessMotion) {
    var ctx = canvas.getContext("2d");
    var dots = [];
    var mouse = { x: -9999, y: -9999 };
    var heroOnScreen = true;
    var ratio = Math.min(window.devicePixelRatio || 1, 2);

    function resizeCanvas() {
        canvas.width = canvas.offsetWidth * ratio;
        canvas.height = canvas.offsetHeight * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        // fewer dots on small screens
        var amount = Math.round((canvas.offsetWidth * canvas.offsetHeight) / 16000);
        amount = Math.max(25, Math.min(amount, 90));
        dots = [];
        for (var i = 0; i < amount; i++) {
            dots.push({
                x: Math.random() * canvas.offsetWidth,
                y: Math.random() * canvas.offsetHeight,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                r: Math.random() * 1.8 + 0.6
            });
        }
    }

    function draw() {
        if (heroOnScreen) {
            var w = canvas.offsetWidth;
            var h = canvas.offsetHeight;
            ctx.clearRect(0, 0, w, h);

            for (var i = 0; i < dots.length; i++) {
                var a = dots[i];
                a.x += a.vx;
                a.y += a.vy;
                if (a.x < 0 || a.x > w) a.vx *= -1;
                if (a.y < 0 || a.y > h) a.vy *= -1;

                // dots move away from the mouse a little
                var mdx = a.x - mouse.x;
                var mdy = a.y - mouse.y;
                var md = Math.sqrt(mdx * mdx + mdy * mdy);
                if (md < 120) {
                    a.x += (mdx / md) * 1.2;
                    a.y += (mdy / md) * 1.2;
                }

                ctx.beginPath();
                ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(186, 230, 253, 0.8)";
                ctx.fill();

                // lines between dots that are close
                for (var j = i + 1; j < dots.length; j++) {
                    var b = dots[j];
                    var dx = a.x - b.x;
                    var dy = a.y - b.y;
                    var dist = dx * dx + dy * dy;
                    if (dist < 13000) {
                        ctx.strokeStyle = "rgba(125, 211, 252, " + (1 - dist / 13000) * 0.35 + ")";
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }
        }
        requestAnimationFrame(draw);
    }

    var hero = document.getElementById("home");
    hero.addEventListener("mousemove", function (event) {
        var box = canvas.getBoundingClientRect();
        mouse.x = event.clientX - box.left;
        mouse.y = event.clientY - box.top;
    });
    hero.addEventListener("mouseleave", function () {
        mouse.x = -9999;
        mouse.y = -9999;
    });

    // stop drawing when the hero is scrolled away (saves battery)
    new IntersectionObserver(function (entries) {
        heroOnScreen = entries[0].isIntersecting;
    }).observe(hero);

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    requestAnimationFrame(draw);
}
