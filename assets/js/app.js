import { PORTFOLIO_DATA } from "./data.js";
import { createEl, safeUrl, sanitizeText, isValidEmail, createRateLimiter } from "./security.js";
import { initMotionEngine, bindTiltCards, bindMagneticElements } from "./motion.js";

/**
 * Modular Portfolio Controller
 * Keeps DOM rendering, state transitions, accessibility, and security cleanly separated.
 */

const state = {
  showAllProjects: false,
  activeCategory: "All",
  testimonialGroup: 0,
  lastFocusedElement: null,
};

/* ---------- 1. Portrait Auto-Loader (Local File First, Safe Fallback) ---------- */
function initLocalPortraits() {
  const heroImg = document.getElementById("heroPortrait");
  const aboutImg = document.getElementById("aboutPortrait");

  const loadWithFallback = (imgEl, localSrc, fallbackSrc) => {
    if (!imgEl) return;
    const probe = new Image();
    probe.onload = () => {
      imgEl.src = localSrc;
    };
    probe.onerror = () => {
      imgEl.src = fallbackSrc;
    };
    probe.src = localSrc;
  };

  loadWithFallback(
    heroImg,
    PORTFOLIO_DATA.profile.heroPortraitLocal,
    PORTFOLIO_DATA.profile.heroPortraitFallback
  );
  loadWithFallback(
    aboutImg,
    PORTFOLIO_DATA.profile.aboutPortraitLocal,
    PORTFOLIO_DATA.profile.aboutPortraitFallback
  );
}

/* ---------- 2. Theme Toggle (Persistent + System Preference Fallback) ---------- */
function initTheme() {
  const toggleBtn = document.getElementById("themeToggle");
  const htmlEl = document.documentElement;
  const saved = localStorage.getItem("senacode-theme");

  if (saved === "dark") {
    htmlEl.classList.add("dark");
  }

  toggleBtn?.addEventListener("click", () => {
    const isDark = htmlEl.classList.toggle("dark");
    localStorage.setItem("senacode-theme", isDark ? "dark" : "light");
    toggleBtn.setAttribute("aria-pressed", String(isDark));
  });
}

/* ---------- 3. Mobile Navigation Drawer ---------- */
function initMobileNav() {
  const btn = document.getElementById("mobileMenuBtn");
  const menu = document.getElementById("mobileMenu");
  if (!btn || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle("hidden", !open);
    btn.setAttribute("aria-expanded", String(open));
  };

  btn.addEventListener("click", () => {
    setOpen(menu.classList.contains("hidden"));
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.classList.contains("hidden")) {
      setOpen(false);
      btn.focus();
    }
  });
}

/* ---------- 4. Projects Renderer, Filter & Accessible Detail Modal ---------- */
function buildArrowSvg() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "w-4 h-4");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("d", "M5 12h14m-6-6l6 6-6 6");
  svg.appendChild(path);
  return svg;
}

function buildProjectCard(project) {
  const liveHref = safeUrl(project.url);

  // Thumbnail button -> opens detail modal
  const thumbBtn = createEl(
    "button",
    {
      className:
        "block w-full text-left rounded-[14px] overflow-hidden aspect-[16/10] bg-espresso-900 mb-4 relative group cursor-pointer",
      attrs: {
        type: "button",
        "aria-label": `Lihat detail project ${project.title}`,
      },
    },
    [
      createEl("img", {
        className:
          "w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500",
        attrs: {
          src: project.image,
          alt: project.title,
          loading: "lazy",
        },
      }),
      createEl("div", {
        className:
          "absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent",
      }),
      createEl("span", {
        className:
          "absolute bottom-2.5 left-3 text-[11px] font-medium text-white/95 bg-black/45 backdrop-blur-sm px-2.5 py-0.5 rounded-full",
        text: project.domain,
      }),
    ]
  );
  thumbBtn.addEventListener("click", () => openProjectModal(project));

  const titleBtn = createEl("button", {
    className:
      "text-left text-[17px] font-bold text-espresso-900 dark:text-white hover:text-clay-600 dark:hover:text-clay-300 transition-colors mb-1.5 cursor-pointer",
    text: project.title,
    attrs: { type: "button" },
  });
  titleBtn.addEventListener("click", () => openProjectModal(project));

  const tagNodes = project.tags.map((tag) =>
    createEl("span", {
      className:
        "text-[11px] font-medium bg-white dark:bg-espresso-900 border border-cream-300 dark:border-white/10 text-espresso-700 dark:text-stone-300 px-2.5 py-1 rounded-md",
      text: tag,
    })
  );

  const liveLink = createEl(
    "a",
    {
      className:
        "project-arrow w-8 h-8 rounded-full border border-espresso-900/40 dark:border-stone-500 flex items-center justify-center text-espresso-900 dark:text-white transition-all shrink-0",
      attrs: {
        href: liveHref,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": `Buka situs live ${project.title}`,
        title: `Buka ${project.domain}`,
      },
    },
    [buildArrowSvg()]
  );

  return createEl(
    "article",
    {
      className:
        "project-card bg-cream-100/80 dark:bg-espresso-800/80 border border-cream-200 dark:border-white/10 rounded-[22px] p-4 flex flex-col",
      attrs: {
        "data-tilt": "5",
        "data-stagger-item": "",
      },
    },
    [
      thumbBtn,
      createEl("div", { className: "flex-1 flex flex-col px-1" }, [
        createEl("span", {
          className:
            "inline-block w-fit text-[11px] font-semibold bg-clay-600 text-white px-2.5 py-0.5 rounded-full mb-2.5",
          text: project.badge,
        }),
        titleBtn,
        createEl("p", {
          className:
            "text-[13px] text-espresso-500 dark:text-stone-400 leading-relaxed mb-4 flex-1",
          text: project.summary,
        }),
        createEl(
          "div",
          {
            className:
              "flex items-center justify-between gap-2 pt-2.5 border-t border-cream-200 dark:border-white/10",
          },
          [createEl("div", { className: "flex flex-wrap gap-1.5" }, tagNodes), liveLink]
        ),
      ]),
    ]
  );
}

function renderProjects() {
  const grid = document.getElementById("projectsGrid");
  const filterBar = document.getElementById("projectFilterBar");
  const toggleText = document.getElementById("toggleProjectsText");
  if (!grid) return;

  grid.replaceChildren();

  let items = PORTFOLIO_DATA.projects;
  if (!state.showAllProjects) {
    items = items.filter((p) => p.featured);
  } else if (state.activeCategory !== "All") {
    items = items.filter((p) => p.category === state.activeCategory);
  }

  items.forEach((project, idx) => {
    const card = buildProjectCard(project);
    card.style.transitionDelay = `${idx * 75}ms`;
    grid.appendChild(card);
    requestAnimationFrame(() => card.classList.add("is-in"));
  });

  // Bind 3D tilt spotlight & magnetic arrow interactions on freshly rendered cards
  bindTiltCards(grid);
  bindMagneticElements(grid);

  if (filterBar) {
    filterBar.classList.toggle("hidden", !state.showAllProjects);
    filterBar.classList.toggle("flex", state.showAllProjects);
  }
  if (toggleText) {
    toggleText.textContent = state.showAllProjects
      ? "Show Featured Only"
      : `View All Projects (${PORTFOLIO_DATA.projects.length})`;
  }
}

function initProjects() {
  const toggleBtn = document.getElementById("toggleAllProjects");
  const filterBar = document.getElementById("projectFilterBar");

  // Build category filter pills safely
  if (filterBar) {
    const categories = ["All", ...new Set(PORTFOLIO_DATA.projects.map((p) => p.category))];
    categories.forEach((cat) => {
      const btn = createEl("button", {
        className: `filter-pill text-[12px] font-semibold px-3.5 py-1.5 rounded-full border border-cream-300 dark:border-white/15 bg-white dark:bg-espresso-800 text-espresso-700 dark:text-stone-300 hover:border-clay-500 transition-colors cursor-pointer ${
          cat === "All" ? "active" : ""
        }`,
        text: cat,
        attrs: { type: "button", "data-category": cat },
      });
      btn.addEventListener("click", () => {
        state.activeCategory = cat;
        filterBar.querySelectorAll(".filter-pill").forEach((pill) => {
          pill.classList.toggle("active", pill.dataset.category === cat);
        });
        renderProjects();
      });
      filterBar.appendChild(btn);
    });
  }

  toggleBtn?.addEventListener("click", () => {
    state.showAllProjects = !state.showAllProjects;
    if (!state.showAllProjects) {
      state.activeCategory = "All";
      filterBar?.querySelectorAll(".filter-pill").forEach((pill) => {
        pill.classList.toggle("active", pill.dataset.category === "All");
      });
    }
    renderProjects();
  });

  renderProjects();
}

/* ---------- 5. Project Detail Modal (Accessible) ---------- */
function openProjectModal(project) {
  const overlay = document.getElementById("projectModal");
  const closeBtn = document.getElementById("modalCloseBtn");
  if (!overlay) return;

  state.lastFocusedElement = document.activeElement;

  const imgEl = document.getElementById("modalImage");
  const badgeEl = document.getElementById("modalBadge");
  const titleEl = document.getElementById("modalTitle");
  const domainEl = document.getElementById("modalDomain");
  const descEl = document.getElementById("modalDesc");
  const highlightsEl = document.getElementById("modalHighlights");
  const tagsEl = document.getElementById("modalTags");
  const liveBtn = document.getElementById("modalLiveBtn");

  if (imgEl) {
    imgEl.src = project.image;
    imgEl.alt = project.title;
  }
  if (badgeEl) badgeEl.textContent = project.badge;
  if (titleEl) titleEl.textContent = project.title;
  if (domainEl) domainEl.textContent = project.domain;
  if (descEl) descEl.textContent = project.details;

  if (highlightsEl) {
    highlightsEl.replaceChildren();
    project.highlights.forEach((item) => {
      highlightsEl.appendChild(
        createEl("li", { className: "flex items-start gap-2 text-[13px] text-espresso-700 dark:text-stone-300" }, [
          createEl("span", { className: "text-clay-600 font-bold mt-0.5", text: "•" }),
          createEl("span", { text: item }),
        ])
      );
    });
  }

  if (tagsEl) {
    tagsEl.replaceChildren();
    project.tags.forEach((tag) => {
      tagsEl.appendChild(
        createEl("span", {
          className:
            "text-[11.5px] font-semibold bg-cream-100 dark:bg-espresso-900 border border-cream-300 dark:border-white/10 text-espresso-800 dark:text-stone-200 px-2.5 py-1 rounded-md",
          text: tag,
        })
      );
    });
  }

  if (liveBtn) {
    liveBtn.setAttribute("href", safeUrl(project.url));
  }

  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  closeBtn?.focus();
}

function closeProjectModal() {
  const overlay = document.getElementById("projectModal");
  if (!overlay || !overlay.classList.contains("open")) return;

  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (state.lastFocusedElement instanceof HTMLElement) {
    state.lastFocusedElement.focus();
  }
}

function initModalEvents() {
  const overlay = document.getElementById("projectModal");
  const closeBtn = document.getElementById("modalCloseBtn");
  closeBtn?.addEventListener("click", closeProjectModal);
  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) closeProjectModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeProjectModal();
  });
}

/* ---------- 6. Interactive Testimonials Carousel ---------- */
function renderTestimonials() {
  const grid = document.getElementById("testimonialsGrid");
  const dotsWrap = document.getElementById("testimonialDots");
  if (!grid || !dotsWrap) return;

  const groupItems = PORTFOLIO_DATA.testimonials.filter(
    (t) => t.group === state.testimonialGroup
  );
  grid.replaceChildren();

  groupItems.forEach((item) => {
    const card = createEl(
      "div",
      {
        className:
          "bg-white dark:bg-espresso-800/80 border border-cream-200 dark:border-white/10 rounded-2xl p-4 shadow-card flex flex-col justify-between",
      },
      [
        createEl("div", {}, [
          createEl("div", { className: "flex items-center gap-2.5 mb-3" }, [
            createEl("img", {
              className: "w-10 h-10 rounded-full object-cover object-top ring-2 ring-cream-200 dark:ring-white/10",
              attrs: { src: item.avatar, alt: item.name, loading: "lazy" },
            }),
            createEl("div", {
              className: "flex text-amber-400 text-[13px] tracking-tight",
              text: "★★★★★",
              attrs: { "aria-label": "5 out of 5 stars" },
            }),
          ]),
          createEl("p", {
            className:
              "text-[12px] leading-relaxed text-espresso-700 dark:text-stone-300 mb-4",
            text: `"${item.quote}"`,
          }),
        ]),
        createEl("div", {}, [
          createEl("div", {
            className: "text-[12.5px] font-bold text-espresso-900 dark:text-white",
            text: item.name,
          }),
          createEl("div", {
            className: "text-[11px] text-espresso-500 dark:text-stone-400",
            text: item.role,
          }),
        ]),
      ]
    );
    grid.appendChild(card);
  });

  // Update dots
  const totalGroups = 2;
  dotsWrap.replaceChildren();
  for (let i = 0; i < totalGroups; i++) {
    const isActive = i === state.testimonialGroup;
    const dot = createEl("button", {
      className: `rounded-full transition-all cursor-pointer ${
        isActive
          ? "w-6 h-2.5 bg-clay-600"
          : "w-2.5 h-2.5 bg-cream-300 dark:bg-stone-600 hover:bg-clay-400"
      }`,
      attrs: {
        type: "button",
        "aria-label": `Tampilkan testimoni halaman ${i + 1}`,
        "aria-pressed": String(isActive),
      },
    });
    dot.addEventListener("click", () => {
      state.testimonialGroup = i;
      renderTestimonials();
    });
    dotsWrap.appendChild(dot);
  }
}

/* ---------- 7. Scroll Reveal & Skill Bar Animation ---------- */
function initObservers() {
  const revealEls = document.querySelectorAll(".reveal");
  const skillBars = document.querySelectorAll(".skill-bar[data-width]");

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  const skillObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          bar.style.width = bar.dataset.width || "0%";
          observer.unobserve(bar);
        }
      });
    },
    { threshold: 0.2 }
  );
  skillBars.forEach((bar) => skillObserver.observe(bar));

  // Active nav highlight on scroll
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll("header nav a.nav-link");
  window.addEventListener(
    "scroll",
    () => {
      let current = "home";
      sections.forEach((sec) => {
        if (window.scrollY >= sec.offsetTop - 130) {
          current = sec.id;
        }
      });
      navLinks.forEach((a) => {
        const match = a.getAttribute("href") === `#${current}`;
        a.classList.toggle("active", match);
        a.classList.toggle("text-espresso-900", match);
        a.classList.toggle("dark:text-white", match);
        a.classList.toggle("font-semibold", match);
        if (match) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
    },
    { passive: true }
  );
}

/* ---------- 8. Hardened Contact Form ---------- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const feedback = document.getElementById("formFeedback");
  if (!form || !feedback) return;

  const limiter = createRateLimiter(15000);

  const showStatus = (msg, isError = false) => {
    feedback.textContent = msg;
    feedback.classList.remove(
      "hidden",
      "text-emerald-600",
      "dark:text-emerald-400",
      "text-rose-600",
      "dark:text-rose-400"
    );
    feedback.classList.add(
      isError ? "text-rose-600" : "text-emerald-600",
      isError ? "dark:text-rose-400" : "dark:text-emerald-400"
    );
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Honeypot bot check
    const hp = form.querySelector('input[name="website"]');
    if (hp && hp.value.trim() !== "") {
      form.reset();
      return;
    }

    const rate = limiter.canProceed();
    if (!rate.allowed) {
      showStatus(`Mohon tunggu ${rate.remainingSec} detik sebelum mengirim pesan lagi.`, true);
      return;
    }

    const name = sanitizeText(form.name.value, 80);
    const email = sanitizeText(form.email.value, 120);
    const message = sanitizeText(form.message.value, 1000);

    if (name.length < 2) {
      showStatus("Nama minimal 2 karakter.", true);
      return;
    }
    if (!isValidEmail(email)) {
      showStatus("Format email tidak valid.", true);
      return;
    }
    if (message.length < 5) {
      showStatus("Pesan minimal 5 karakter.", true);
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    const mailtoHref = safeUrl(`mailto:${PORTFOLIO_DATA.profile.email}?subject=${subject}&body=${body}`);

    if (mailtoHref !== "#") {
      window.location.href = mailtoHref;
      showStatus("Terima kasih! Aplikasi email Anda telah dibuka untuk mengirim pesan.");
      form.reset();
    }
  });
}

/* ---------- Bootstrap ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initLocalPortraits();
  initTheme();
  initMobileNav();
  initProjects();
  initModalEvents();
  renderTestimonials();
  initObservers();
  initContactForm();
  initMotionEngine();
});

