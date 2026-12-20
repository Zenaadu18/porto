/**
 * SenaCode Motion Engine — Framer-Style Spring Physics, Scroll Parallax,
 * Magnetic Buttons, 3D Tilt Spotlight Cards & Staggered Reveals.
 *
 * Architecture:
 * - Zero external dependencies (strict CSP 'self' compliant)
 * - GPU-composited transforms only (translate3d / rotateX / rotateY / scaleX)
 * - Automatic prefers-reduced-motion bypass for WCAG accessibility
 */

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isTouchDevice = () =>
  window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

/**
 * 1D Spring Physics Stepper (semi-implicit Euler, Framer-style stiffness/damping)
 */
function createSpring(initial = 0, { stiffness = 170, damping = 22 } = {}) {
  let value = initial;
  let velocity = 0;
  let target = initial;

  return {
    setTarget(next) {
      target = next;
    },
    step(dt = 1 / 60) {
      const clampedDt = Math.min(dt, 0.032);
      const force = (target - value) * stiffness;
      const damp = velocity * damping;
      velocity += (force - damp) * clampedDt;
      value += velocity * clampedDt;
      const settled = Math.abs(target - value) < 0.001 && Math.abs(velocity) < 0.001;
      if (settled) {
        value = target;
        velocity = 0;
      }
      return { value, settled };
    },
    get current() {
      return value;
    },
  };
}

/**
 * 1. Top Scroll Progress Bar (useScroll + useSpring equivalent)
 */
function initScrollProgress() {
  const bar = document.getElementById("scrollProgressBar");
  if (!bar) return;

  if (prefersReducedMotion()) {
    window.addEventListener(
      "scroll",
      () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        bar.style.transform = `scaleX(${pct})`;
      },
      { passive: true }
    );
    return;
  }

  const spring = createSpring(0, { stiffness: 180, damping: 28 });
  let rafId = null;

  const tick = () => {
    const { value, settled } = spring.step();
    bar.style.transform = `scaleX(${value.toFixed(4)})`;
    if (!settled) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    spring.setTarget(pct);
    if (!rafId) rafId = requestAnimationFrame(tick);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/**
 * 2. Multi-Layer Scroll Parallax (useScroll + useTransform equivalent)
 * Uses [data-parallax="speed"] where positive moves slower/down and negative moves up.
 */
function initScrollParallax() {
  const nodes = Array.from(document.querySelectorAll("[data-parallax]"));
  if (!nodes.length || prefersReducedMotion()) return;

  const items = nodes.map((el) => ({
    el,
    speed: parseFloat(el.dataset.parallax || "0.15"),
    axis: el.dataset.parallaxAxis || "y",
    spring: createSpring(0, { stiffness: 120, damping: 24 }),
  }));

  let rafId = null;

  const updateTargets = () => {
    const vh = window.innerHeight;
    for (const item of items) {
      const rect = item.el.getBoundingClientRect();
      // Only compute for elements near viewport
      if (rect.bottom < -vh * 0.5 || rect.top > vh * 1.5) continue;
      const centerOffset = rect.top + rect.height / 2 - vh / 2;
      const shift = Math.max(-70, Math.min(70, centerOffset * item.speed * -0.25));
      item.spring.setTarget(shift);
    }
    if (!rafId) rafId = requestAnimationFrame(render);
  };

  const render = () => {
    let allSettled = true;
    for (const item of items) {
      const { value, settled } = item.spring.step();
      if (!settled) allSettled = false;
      const tx = item.axis === "x" ? value : 0;
      const ty = item.axis === "y" ? value : 0;
      item.el.style.setProperty("--px", `${tx.toFixed(2)}px`);
      item.el.style.setProperty("--py", `${ty.toFixed(2)}px`);
    }
    rafId = allSettled ? null : requestAnimationFrame(render);
  };

  window.addEventListener("scroll", updateTargets, { passive: true });
  window.addEventListener("resize", updateTargets, { passive: true });
  updateTargets();
}

/**
 * 3. Subtle Mouse Depth Parallax inside Hero Section
 */
function initHeroMouseDepth() {
  const hero = document.getElementById("home");
  if (!hero || prefersReducedMotion() || isTouchDevice()) return;

  const layers = Array.from(hero.querySelectorAll("[data-mouse-depth]")).map((el) => ({
    el,
    depth: parseFloat(el.dataset.mouseDepth || "12"),
    sx: createSpring(0, { stiffness: 110, damping: 20 }),
    sy: createSpring(0, { stiffness: 110, damping: 20 }),
  }));
  if (!layers.length) return;

  let rafId = null;

  const render = () => {
    let allSettled = true;
    for (const layer of layers) {
      const rx = layer.sx.step();
      const ry = layer.sy.step();
      if (!rx.settled || !ry.settled) allSettled = false;
      layer.el.style.setProperty("--mx", `${rx.value.toFixed(2)}px`);
      layer.el.style.setProperty("--my", `${ry.value.toFixed(2)}px`);
    }
    rafId = allSettled ? null : requestAnimationFrame(render);
  };

  hero.addEventListener("pointermove", (e) => {
    const rect = hero.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    for (const layer of layers) {
      layer.sx.setTarget(nx * layer.depth);
      layer.sy.setTarget(ny * layer.depth);
    }
    if (!rafId) rafId = requestAnimationFrame(render);
  });

  hero.addEventListener("pointerleave", () => {
    for (const layer of layers) {
      layer.sx.setTarget(0);
      layer.sy.setTarget(0);
    }
    if (!rafId) rafId = requestAnimationFrame(render);
  });
}

/**
 * 4. Magnetic Buttons (Spring Physics Pull)
 */
export function bindMagneticElements(root = document) {
  if (prefersReducedMotion() || isTouchDevice()) return;

  const targets = root.querySelectorAll("[data-magnetic]");
  targets.forEach((el) => {
    if (el.dataset.magneticBound === "1") return;
    el.dataset.magneticBound = "1";

    const strength = parseFloat(el.dataset.magnetic || "0.28");
    const sx = createSpring(0, { stiffness: 220, damping: 18 });
    const sy = createSpring(0, { stiffness: 220, damping: 18 });
    let rafId = null;

    const render = () => {
      const rx = sx.step();
      const ry = sy.step();
      el.style.transform = `translate3d(${rx.value.toFixed(2)}px, ${ry.value.toFixed(2)}px, 0)`;
      if (!rx.settled || !ry.settled) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = null;
        if (rx.value === 0 && ry.value === 0) {
          el.style.transform = "";
        }
      }
    };

    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      sx.setTarget(Math.max(-14, Math.min(14, dx)));
      sy.setTarget(Math.max(-10, Math.min(10, dy)));
      if (!rafId) rafId = requestAnimationFrame(render);
    });

    el.addEventListener("pointerleave", () => {
      sx.setTarget(0);
      sy.setTarget(0);
      if (!rafId) rafId = requestAnimationFrame(render);
    });
  });
}

/**
 * 5. 3D Tilt + Warm Spotlight Glare on Project Cards
 */
export function bindTiltCards(root = document) {
  if (prefersReducedMotion() || isTouchDevice()) return;

  const cards = root.querySelectorAll("[data-tilt]");
  cards.forEach((card) => {
    if (card.dataset.tiltBound === "1") return;
    card.dataset.tiltBound = "1";

    const maxDeg = parseFloat(card.dataset.tilt || "5.5");
    const rxSpring = createSpring(0, { stiffness: 210, damping: 24 });
    const rySpring = createSpring(0, { stiffness: 210, damping: 24 });
    let rafId = null;

    const render = () => {
      const rx = rxSpring.step();
      const ry = rySpring.step();
      card.style.transform = `perspective(900px) rotateX(${rx.value.toFixed(2)}deg) rotateY(${ry.value.toFixed(2)}deg) translateY(${
        rx.value !== 0 || ry.value !== 0 ? -4 : 0
      }px)`;
      if (!rx.settled || !ry.settled) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = null;
        if (rx.value === 0 && ry.value === 0) {
          card.style.transform = "";
        }
      }
    };

    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const xPct = (e.clientX - rect.left) / rect.width;
      const yPct = (e.clientY - rect.top) / rect.height;

      // Spotlight coordinates
      card.style.setProperty("--spot-x", `${(xPct * 100).toFixed(1)}%`);
      card.style.setProperty("--spot-y", `${(yPct * 100).toFixed(1)}%`);
      card.classList.add("is-tilting");

      rxSpring.setTarget((0.5 - yPct) * (maxDeg * 2));
      rySpring.setTarget((xPct - 0.5) * (maxDeg * 2));
      if (!rafId) rafId = requestAnimationFrame(render);
    });

    card.addEventListener("pointerleave", () => {
      card.classList.remove("is-tilting");
      rxSpring.setTarget(0);
      rySpring.setTarget(0);
      if (!rafId) rafId = requestAnimationFrame(render);
    });
  });
}

/**
 * 6. Staggered Spring Reveals (Viewport & Hero Entrance)
 */
export function initStaggeredReveals(root = document) {
  const containers = root.querySelectorAll("[data-stagger]");
  if (!containers.length) return;

  if (prefersReducedMotion()) {
    containers.forEach((c) => {
      c.querySelectorAll("[data-stagger-item]").forEach((el) => {
        el.classList.add("is-in");
      });
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const stepMs = parseInt(entry.target.dataset.stagger || "85", 10);
        const items = entry.target.querySelectorAll("[data-stagger-item]");
        items.forEach((item, idx) => {
          item.style.transitionDelay = `${idx * stepMs}ms`;
          item.classList.add("is-in");
        });
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.1 }
  );

  containers.forEach((c) => observer.observe(c));
}

/**
 * 7. Animated Stats Counter (Ease-Out Cubic)
 */
function initCountUp() {
  const counters = document.querySelectorAll("[data-count-to]");
  if (!counters.length) return;

  const runCounter = (el) => {
    const target = parseInt(el.dataset.countTo || "0", 10);
    const suffix = el.dataset.countSuffix || "";
    if (prefersReducedMotion()) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1100;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((el) => observer.observe(el));
}

/**
 * Initialize all motion subsystems
 */
export function initMotionEngine() {
  initScrollProgress();
  initScrollParallax();
  initHeroMouseDepth();
  bindMagneticElements();
  bindTiltCards();
  initStaggeredReveals();
  initCountUp();
}

