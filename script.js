function playBootSound() {

    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    function beep(freq, time, duration) {

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = "square";
        osc.frequency.value = freq;

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);

        osc.start(audioCtx.currentTime + time);
        osc.stop(audioCtx.currentTime + time + duration);

    }

    // Boot sequence
    beep(350, 0.00, 0.10);
    beep(500, 0.15, 0.10);
    beep(700, 0.30, 0.12);
    beep(900, 0.50, 0.18);

}

const startBtn = document.getElementById("startLoading");
const openingSound = document.getElementById("openingSound");
const navButtonSound = document.getElementById("navButtonSound");
let hasStartedPortfolio = false;

function playSound(audio) {
    if (!audio) return;

    audio.currentTime = 0;
    audio.play().catch(() => {
        // Browser dapat memblokir suara jika halaman belum pernah diinteraksikan.
    });
}

startBtn.addEventListener("click", () => {

    startBtn.style.display = "none";
    hasStartedPortfolio = true;

    playBootSound();

    

});





/*==========================
    LOADING SCREEN
==========================*/

const loadingScreen = document.getElementById("loading-screen");
const pixels = document.querySelectorAll(".pixel");
const loadingPercent = document.querySelector(".loading-percent");
const loadingTip = document.querySelector(".loading-tip");

const tips = [
    "Loading Projects...",
    "Loading Skills...",
    "Preparing Portfolio...",
    "Almost Ready..."
];

let progress = 0;

const interval = setInterval(() => {

    progress++;

    const activePixels = Math.floor(progress / 5);

    pixels.forEach((pixel, index) => {

        if (index < activePixels) {
            pixel.classList.add("active");
        } else {
            pixel.classList.remove("active");
        }

    });

    loadingPercent.innerHTML = progress + "%";

    if (progress < 25) {
        loadingTip.innerHTML = tips[0];
    } else if (progress < 50) {
        loadingTip.innerHTML = tips[1];
    } else if (progress < 75) {
        loadingTip.innerHTML = tips[2];
    } else {
        loadingTip.innerHTML = tips[3];
    }

 if (progress >= 100) {

    clearInterval(interval);

    setTimeout(() => {

        loadingScreen.classList.add("loading-hide");

        document.querySelector(".home").classList.remove("hero-hidden");
        document.querySelector(".home").classList.add("hero-show");

        startTyping(); // mulai mengetik setelah loading selesai

        if (hasStartedPortfolio) {
            playSound(openingSound);
        }

    }, 500);

}

}, 35);
// ==============================
// Dotted Surface Background — now made of actual square pixels
// ==============================

(function () {
    const canvas = document.getElementById("dotted-bg");
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const SPACING = 38;        // distance between dots in the flat grid
    const AMPLITUDE = 12;      // how far dots bounce up/down
    let width, height, cols, rows;
    let t = 0;

    // gold <-> magenta pixel colors, chosen per-dot from the wave value
    const GOLD = [212, 175, 55];
    const MAGENTA = [255, 46, 108];

    function resize() {
        width = window.innerWidth * 1.6;
        height = window.innerHeight * 1.8;

        canvas.width = width;
        canvas.height = height;
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        cols = Math.ceil(width / SPACING) + 2;
        rows = Math.ceil(height / SPACING) + 2;
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        for (let ix = 0; ix < cols; ix++) {
            for (let iy = 0; iy < rows; iy++) {

                const baseX = ix * SPACING;
                const baseY = iy * SPACING;

                const wave =
                    Math.sin((ix + t) * 0.3) +
                    Math.sin((iy + t * 0.7) * 0.4);

                const offsetY = wave * AMPLITUDE;
                const size = Math.max(3, 3 + Math.max(0, wave) * 4);
                const opacity = 0.12 + Math.max(0, (wave + 2) / 4) * 0.35;

                // spark a few pixels magenta instead of gold for texture
                const color = wave > 1.5 ? MAGENTA : GOLD;

                // snap to whole pixels so squares stay crisp, not blurry
                const px = Math.round(baseX - size / 2);
                const py = Math.round(baseY + offsetY - size / 2);

                ctx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${opacity})`;
                ctx.fillRect(px, py, size, size);
            }
        }

        t += 0.045;
        requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize);
    resize();
    draw();
})();


// ==============================
// Real image pixelation (canvas downsample -> upscale, no smoothing)
// Add class="pixelate" data-pixel="12" to any <img> to use it.
// Bigger data-pixel = chunkier pixels.
// ==============================

(function () {
    function pixelateImage(img, factor) {
        function apply() {
            const w = img.naturalWidth;
            const h = img.naturalHeight;
            if (!w || !h) return;

            const sw = Math.max(1, Math.round(w / factor));
            const sh = Math.max(1, Math.round(h / factor));

            const small = document.createElement("canvas");
            small.width = sw;
            small.height = sh;
            const sctx = small.getContext("2d");
            sctx.imageSmoothingEnabled = false;
            sctx.drawImage(img, 0, 0, sw, sh);

            const big = document.createElement("canvas");
            big.width = w;
            big.height = h;
            const bctx = big.getContext("2d");
            bctx.imageSmoothingEnabled = false;
            bctx.drawImage(small, 0, 0, sw, sh, 0, 0, w, h);

            try {
                img.src = big.toDataURL();
            } catch (err) {
                // If the image can't be read back (e.g. served cross-origin
                // without CORS headers), just leave the original image and
                // rely on the CSS image-rendering:pixelated fallback.
                console.warn("Pixelation skipped for", img.src, err);
            }
        }

        if (img.complete && img.naturalWidth) {
            apply();
        } else {
            img.addEventListener("load", apply);
        }
    }

    document.querySelectorAll("img.pixelate").forEach((img) => {
        const factor = parseInt(img.dataset.pixel, 10) || 10;
        pixelateImage(img, factor);
    });
})();


// ==============================
// Anime Navbar + Skull Mascot
// ==============================

(function () {
    const nav = document.getElementById("animeNavbar");
    const mascot = document.getElementById("navMascot");
    const navItems = Array.from(document.querySelectorAll(".nav-item"));

    function moveMascotTo(item) {
        if (!item) return;
        const center = item.offsetLeft + item.offsetWidth / 2;
        mascot.style.left = center + "px";
    }

    function setActive(item) {
        navItems.forEach(i => i.classList.remove("active"));
        item.classList.add("active");
        moveMascotTo(item);
    }

    navItems.forEach(item => {
        item.addEventListener("mouseenter", () => {
            mascot.classList.add("hovered");
            moveMascotTo(item);
        });
        item.addEventListener("mouseleave", () => {
            mascot.classList.remove("hovered");
            const active = document.querySelector(".nav-item.active");
            moveMascotTo(active);
        });
        item.addEventListener("click", () => {
            playSound(navButtonSound);
            setActive(item);
        });
    });

    window.addEventListener("load", () => {
        const active = document.querySelector(".nav-item.active") || navItems[0];
        moveMascotTo(active);
    });
    window.addEventListener("resize", () => {
        const active = document.querySelector(".nav-item.active");
        moveMascotTo(active);
    });

    // ==============================
    // Active Menu on Scroll
    // ==============================

    const sections = document.querySelectorAll("section");

    window.addEventListener("scroll", () => {

        let current = "";

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;

            if (scrollY >= sectionTop) {
                current = section.getAttribute("id");
            }
        });

        navItems.forEach(item => {
            item.classList.remove("active");
            if (item.getAttribute("href") === "#" + current) {
                item.classList.add("active");
            }
        });

        const active = document.querySelector(".nav-item.active");
        if (active) moveMascotTo(active);
    });
})();


// ==============================
// Efek Muncul Saat Scroll
// ==============================

const cards = document.querySelectorAll(".card, .experience-card, .project-card");

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
        }
    });
}, {
    threshold: .2
});

cards.forEach(card => {
    observer.observe(card);
});




// ==============================
// Pesan Saat Form Dikirim
// ==============================
function startTyping() {

    typing.textContent = "";
    i = 0;

    typeWriter();

}

const aboutText = `Halo! Saya Hilmy Zaky.

Saya merupakan mahasiswa yang sedang belajar Web Development.

Saya senang membuat website yang sederhana dan responsive.`;

const typing = document.getElementById("typing-text");

let i = 0;

function typeWriter() {

    if (i < aboutText.length) {

        typing.textContent += aboutText.charAt(i);

        i++;

        setTimeout(typeWriter, 35);

    }

}

