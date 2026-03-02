/* ================================================================
   STEFAN NIELSEN — RESUME JAVASCRIPT
   Pure vanilla JS — no frameworks
================================================================ */

"use strict";

/* ──────────────────────────────────────────────
   1. LOADER
────────────────────────────────────────────── */
(function initLoader() {
  const loader  = document.getElementById("loader");
  const pctEl   = document.getElementById("loaderPct");
  let count     = 0;
  const target  = 100;
  const duration = 1800; // ms
  const step    = duration / target;

  const tick = setInterval(() => {
    count++;
    pctEl.textContent = count;
    if (count >= target) {
      clearInterval(tick);
      setTimeout(() => {
        loader.classList.add("hidden");
        document.body.style.overflow = "";
        // After loader gone, trigger hero canvas
        initHeroCanvas();
      }, 400);
    }
  }, step);

  // Prevent scroll during load
  document.body.style.overflow = "hidden";
})();


/* ──────────────────────────────────────────────
   2. CUSTOM CURSOR
────────────────────────────────────────────── */
(function initCursor() {
  const cursor = document.getElementById("cursor");
  const trail  = document.getElementById("cursorTrail");

  let mouseX = -100, mouseY = -100;
  let trailX = -100, trailY = -100;
  let rafId;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + "px";
    cursor.style.top  = mouseY + "px";
  });

  // Smooth trailing cursor
  function animateTrail() {
    trailX += (mouseX - trailX) * 0.1;
    trailY += (mouseY - trailY) * 0.1;
    trail.style.left = trailX + "px";
    trail.style.top  = trailY + "px";
    rafId = requestAnimationFrame(animateTrail);
  }
  animateTrail();

  // Hover state
  const hoverTargets = "a, button, .exp-tags span, .interest-chip, .lang-card, .ref-card";
  document.querySelectorAll(hoverTargets).forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("hovering"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("hovering"));
  });
})();


/* ──────────────────────────────────────────────
   3. NAV — scroll behaviour
────────────────────────────────────────────── */
(function initNav() {
  const nav = document.getElementById("nav");
  const links = nav.querySelectorAll(".nav-links a");
  const sections = document.querySelectorAll("section[id]");

  window.addEventListener("scroll", () => {
    // Sticky style
    if (window.scrollY > 60) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }

    // Active link highlight
    let current = "";
    sections.forEach((sec) => {
      if (window.scrollY >= sec.offsetTop - 120) {
        current = sec.getAttribute("id");
      }
    });

    links.forEach((a) => {
      const href = a.getAttribute("href").replace("#", "");
      a.style.color = href === current ? "var(--accent-2)" : "";
    });
  });
})();


/* ──────────────────────────────────────────────
   4. HERO CANVAS — floating particles
────────────────────────────────────────────── */
function initHeroCanvas() {
  const canvas = document.getElementById("heroCanvas");
  const ctx    = canvas.getContext("2d");
  let W, H;
  let particles = [];
  const COUNT   = 70;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  // Particle class
  class Particle {
    constructor() { this.reset(true); }

    reset(initial = false) {
      this.x  = Math.random() * W;
      this.y  = initial ? Math.random() * H : H + 10;
      this.vy = -(Math.random() * 0.4 + 0.15);
      this.vx = (Math.random() - 0.5) * 0.2;
      this.r  = Math.random() * 1.2 + 0.3;
      this.life  = 0;
      this.maxLife = Math.random() * 200 + 100;
    }

    update() {
      this.x    += this.vx;
      this.y    += this.vy;
      this.life += 1;
      if (this.y < -10 || this.life > this.maxLife) this.reset();
    }

    draw() {
      const progress = this.life / this.maxLife;
      const alpha    = progress < 0.1
        ? progress / 0.1
        : progress > 0.8
          ? (1 - progress) / 0.2
          : 1;

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212, 65, 12, ${alpha * 0.5})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  // Connected dots
  function drawConnections() {
    const maxDist = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.08;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(212, 65, 12, ${alpha})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p) => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(loop);
  }
  loop();
}


/* ──────────────────────────────────────────────
   5. SCROLL REVEAL — Intersection Observer
────────────────────────────────────────────── */
(function initReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("vis");

        // Animate skill bars
        entry.target.querySelectorAll(".skill-fill[data-w]").forEach((bar) => {
          const w = bar.dataset.w;
          setTimeout(() => {
            bar.style.setProperty("--w", w);
            bar.classList.add("animated");
            bar.style.width = w + "%";
          }, 200);
        });

        // Animate edu bars
        entry.target.querySelectorAll(".edu-bar-fill").forEach((bar) => {
          setTimeout(() => bar.classList.add("animated"), 300);
        });

        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  // Observe all reveal elements
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  // Also observe skill & edu bars independently (when inside already-visible parents)
  document.querySelectorAll(".skill-fill, .edu-bar-fill").forEach((bar) => {
    const barObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          setTimeout(() => {
            if (bar.classList.contains("skill-fill")) {
              bar.style.width = bar.dataset.w + "%";
            }
            bar.classList.add("animated");
          }, 300);
          barObserver.unobserve(e.target);
        });
      },
      { threshold: 0.5 }
    );
    barObserver.observe(bar);
  });
})();


/* ──────────────────────────────────────────────
   6. PARALLAX — hero title subtle drift
────────────────────────────────────────────── */
(function initParallax() {
  const title = document.querySelector(".hero-title");
  const eyebrow = document.querySelector(".hero-eyebrow");

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (title) {
          title.style.transform = `translateY(${y * 0.18}px)`;
          title.style.opacity   = 1 - y / 500;
        }
        if (eyebrow) {
          eyebrow.style.transform = `translateY(${y * 0.12}px)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  });
})();


/* ──────────────────────────────────────────────
   7. MAGNETIC HOVER — experience items
────────────────────────────────────────────── */
(function initMagnetic() {
  document.querySelectorAll(".exp-role, .contact-email").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const rect   = el.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) * 0.08;
      const dy     = (e.clientY - cy) * 0.08;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
})();


/* ──────────────────────────────────────────────
   8. SMOOTH SECTION COUNTER — section numbers
      count up when they enter viewport
────────────────────────────────────────────── */
(function initCountUp() {
  const nums = document.querySelectorAll(".section-num");
  const io   = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el   = entry.target;
        const text = el.textContent.trim();
        const end  = parseInt(text, 10);
        if (isNaN(end)) return;
        let current = 0;
        const increment = () => {
          current++;
          el.textContent = String(current).padStart(2, "0");
          if (current < end) requestAnimationFrame(increment);
        };
        requestAnimationFrame(increment);
        io.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  nums.forEach((n) => io.observe(n));
})();


/* ──────────────────────────────────────────────
   9. CURSOR FOLLOW — photo subtle tilt
────────────────────────────────────────────── */
(function initPhotoTilt() {
  const wrap = document.querySelector(".hero-photo-wrap");
  const img  = document.querySelector(".hero-photo");
  if (!wrap || !img) return;

  wrap.addEventListener("mousemove", (e) => {
    const rect = wrap.getBoundingClientRect();
    const rx   = ((e.clientX - rect.left) / rect.width  - 0.5) * 12;
    const ry   = ((e.clientY - rect.top)  / rect.height - 0.5) * -12;
    img.style.transform = `perspective(600px) rotateY(${rx}deg) rotateX(${ry}deg) scale(1.02)`;
  });

  wrap.addEventListener("mouseleave", () => {
    img.style.transform = "";
  });
})();


/* ──────────────────────────────────────────────
   10. STAGGER DELAYS — auto assign to lists
────────────────────────────────────────────── */
(function initStagger() {
  // Tags in experience
  document.querySelectorAll(".exp-tags").forEach((group) => {
    group.querySelectorAll("span").forEach((tag, i) => {
      tag.style.transitionDelay = `${i * 0.05}s`;
    });
  });

  // Interest chips
  document.querySelectorAll(".interest-chip").forEach((chip, i) => {
    chip.style.transitionDelay = `${i * 0.06}s`;
  });
})();


/* ──────────────────────────────────────────────
   11. ACTIVE NAV DOT — progress indicator
────────────────────────────────────────────── */
(function initProgressBar() {
  const bar = document.createElement("div");
  bar.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    height: 2px;
    background: linear-gradient(90deg, #d4410c, #f06030);
    z-index: 9999;
    transition: width 0.1s linear;
    pointer-events: none;
  `;
  document.body.appendChild(bar);

  window.addEventListener("scroll", () => {
    const scrollTop  = document.documentElement.scrollTop;
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress   = (scrollTop / totalHeight) * 100;
    bar.style.width  = progress + "%";
  });
})();