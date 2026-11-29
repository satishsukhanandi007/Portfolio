if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0, 0);

document.addEventListener("DOMContentLoaded", () => {
  window.scrollTo(0, 0);
  // 1. Preloader ("Tuning the room" 000 -> 100)
  const loader = document.getElementById("loader");
  const loaderPath = document.getElementById("loader-path");
  const loaderCount = document.getElementById("loader-count");
  let progress = 0;

  const tickLoader = () => {
    progress = Math.min(100, progress + (progress < 70 ? 7 : 5));
    if (loaderCount) loaderCount.textContent = String(Math.floor(progress)).padStart(3, "0");
    if (loaderPath) loaderPath.style.strokeDashoffset = String(100 - progress);
    if (progress < 100) {
      requestAnimationFrame(tickLoader);
    } else {
      setTimeout(() => {
        if (loader) loader.classList.add("is-leaving");
        document.documentElement.classList.add("is-loaded");
        document.querySelectorAll("#hero [data-reveal]").forEach((el) => el.classList.add("is-in"));
      }, 180);
    }
  };
  requestAnimationFrame(tickLoader);

  // 2. Lenis Smooth Scroll
  let lenis = null;
  if (typeof Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    const rafLenis = (time) => {
      lenis.raf(time);
      requestAnimationFrame(rafLenis);
    };
    requestAnimationFrame(rafLenis);
  }

  // 3. Mobile Menu
  const menuBtn = document.getElementById("menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  function closeMobileMenu() {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    mobileMenu.hidden = true;
  }
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const open = menuBtn.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
      mobileMenu.hidden = !open;
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: 0 });
      else target.scrollIntoView({ behavior: "smooth" });
      closeMobileMenu();
    });
  });

  // 4. IntersectionObserver Reveals ([data-reveal])
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: "0px 0px 100px 0px" }
  );
  const revealEls = document.querySelectorAll("[data-reveal]");
  revealEls.forEach((el) => revealObserver.observe(el));

  // 5. HUD, Nav Active State, Right Vertical Rail & Scroll Progress (viewport-midpoint tracking)
  const hudNum = document.getElementById("hud-num");
  const hudLabel = document.getElementById("hud-label");
  const progressBar = document.getElementById("progress-bar");
  const navLinks = document.querySelectorAll(".nav__link");
  const railLinks = document.querySelectorAll(".section-rail a");
  const sections = Array.from(document.querySelectorAll("[data-hud]"));
  let activeSectionId = "";

  function updateActiveSection() {
    const marker = window.innerHeight * 0.45;
    let current = sections[0];
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= marker) {
        current = sec;
      }
    }
    if (!current) return;
    const id = current.getAttribute("id");
    if (id === activeSectionId) return;
    activeSectionId = id;

    const num = current.getAttribute("data-hud");
    const label = current.getAttribute("data-label");
    if (hudNum && num) hudNum.textContent = num;
    if (hudLabel && label) hudLabel.textContent = label;
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("is-active", href === `#${id}` || (id === "sai-contributions" && href === "#work"));
    });
    railLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.sec === id);
    });
  }
  updateActiveSection();

  // Animated Stat Counters
  const countEls = document.querySelectorAll("[data-count]");
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count || 0);
        const suffix = el.dataset.suffix || "";
        const start = performance.now();
        const dur = 950;
        const step = (now) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${Math.round(target * eased)}${p >= 1 ? suffix : ""}`;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        countObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  countEls.forEach((el) => countObserver.observe(el));

  // Card Mouse-Tracking Spotlight Glow
  document.querySelectorAll(".exp__card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // 6. Pinned Shelf Showcase (#work)
  const SHELF_ITEMS = [
    {
      kicker: "Project 01 • Python Algorithms",
      title: "Codeforces & ICPC Assiut",
      blurb: "<strong>Problem & Architecture:</strong> 130+ Python solutions organized by Codeforces ratings (800, 900, 1500) and ICPC Assiut sheets.",
      stack: "Python 3 • Git • GitHub",
      links: [{ label: "GitHub Repo ↗", url: "https://github.com/satishsukhanandi007/Code_Forces_Problems", live: true }]
    },
    {
      kicker: "Project 03 • Portfolio Rubric",
      title: "Personal Developer Portfolio",
      blurb: "<strong>Problem & Architecture:</strong> Rubric-aligned developer portfolio showcasing education, projects, S&AI PR evidence, and an interactive Three.js 3D hostel room tour.",
      stack: "HTML5 • CSS3 • JavaScript • Three.js",
      links: [{ label: "Launch 3D Tour ↗", url: "room-tour.html", live: true }]
    },
    {
      kicker: "S&AI PR #112 • R38-T020 • CV",
      title: "Tensor-Shape Scenario Assessment",
      blurb: "<strong>Changes:</strong> N×H×W validation, [0,255]→[0,1] normalization, <code>assess_scenarios()</code>, 7 unit tests. Enforces strict boundary rejection.",
      stack: "lessons/4-ComputerVision/06-IntroCV/applied-labs/r38-t020",
      links: [{ label: "View PR #112 ↗", url: "https://github.com/S-AI-Projects/AI-For-Beginners/pull/112" }]
    },
    {
      kicker: "S&AI PR #111 • R38-T019 • CV",
      title: "Tensor-Shape Evaluation Experiment",
      blurb: "<strong>Changes:</strong> Controlled benchmarks across (1,2,2), (2,2,2), and (1,4,4) shapes with 6 unit tests isolating preprocessing latency.",
      stack: "lessons/4-ComputerVision/06-IntroCV/applied-labs/r38-t019",
      links: [{ label: "View PR #111 ↗", url: "https://github.com/S-AI-Projects/AI-For-Beginners/pull/111" }]
    },
    {
      kicker: "S&AI PR #110 • R38-T018 • CV",
      title: "Segmentation Failure & Recovery",
      blurb: "<strong>Changes:</strong> <code>SegmentationPipeline</code> computing per-class IoU with <code>None</code> for absent classes and stream recovery (5 tests).",
      stack: "lessons/4-ComputerVision/12-Segmentation/applied-labs/r38-t018",
      links: [{ label: "View PR #110 ↗", url: "https://github.com/S-AI-Projects/AI-For-Beginners/pull/110" }]
    },
    {
      kicker: "S&AI PR #109 • R38-T017 • NLP",
      title: "Cosine-Similarity Worked Example",
      blurb: "<strong>Changes:</strong> <code>explain_cosine_similarity</code> publishing step-by-step norm and dot-product traces with 6 regression tests.",
      stack: "lessons/5-NLP/15-LanguageModeling/applied-labs/r38-t017",
      links: [{ label: "View PR #109 ↗", url: "https://github.com/S-AI-Projects/AI-For-Beginners/pull/109" }]
    },
    {
      kicker: "S&AI PR #108 • R38-T016 • CV",
      title: "Segmentation Overlap Refactor",
      blurb: "<strong>Changes:</strong> Extracted <code>BinaryOverlapMetrics</code> from monolithic baseline with 6 equivalence unit tests.",
      stack: "lessons/4-ComputerVision/12-Segmentation/applied-labs/r38-t016",
      links: [{ label: "View PR #108 ↗", url: "https://github.com/S-AI-Projects/AI-For-Beginners/pull/108" }]
    },
    {
      kicker: "S&AI PR #107 • R38-T015 • CV",
      title: "Tensor-Shape Offline Adapter",
      blurb: "<strong>Changes:</strong> Abstract <code>ImagePreprocessorService</code> and deterministic <code>LocalPreprocessorAdapter</code> with 5 unit tests.",
      stack: "lessons/4-ComputerVision/10-GANs/applied-labs/r38-t015",
      links: [{ label: "View PR #107 ↗", url: "https://github.com/S-AI-Projects/AI-For-Beginners/pull/107" }]
    },
    {
      kicker: "S&AI PR #106 • R38-T014 • CV",
      title: "Tensor-Shape Invariant & Trace",
      blurb: "<strong>Changes:</strong> <code>PreprocessingStateTracer</code> recording intermediate states and asserting shape preservation (5 tests).",
      stack: "lessons/4-ComputerVision/10-GANs/applied-labs/r38-t014",
      links: [{ label: "View PR #106 ↗", url: "https://github.com/S-AI-Projects/AI-For-Beginners/pull/106" }]
    },
    {
      kicker: "S&AI PR #105 • R38-T013 • CV",
      title: "Training-Only Mean Imputation",
      blurb: "<strong>Changes:</strong> Stateful <code>TrainingMeanImputer</code> and functional <code>fit_mean</code>/<code>transform_with_mean</code> preventing validation leakage (6 tests).",
      stack: "lessons/4-ComputerVision/08-TransferLearning/applied-labs/r38-t013",
      links: [{ label: "View PR #105 ↗", url: "https://github.com/S-AI-Projects/AI-For-Beginners/pull/105" }]
    },
    {
      kicker: "S&AI PR #104 • R38-T012 • NLP",
      title: "Cosine-Similarity Boundary Cases",
      blurb: "<strong>Changes:</strong> 9 unit tests covering 1D vectors, orthogonal, opposite, subnormal floats, and zero-norm sentinels.",
      stack: "lessons/5-NLP/14-Embeddings/applied-labs/r38-t012",
      links: [{ label: "View PR #104 ↗", url: "https://github.com/S-AI-Projects/AI-For-Beginners/pull/104" }]
    },
    {
      kicker: "S&AI PR #103 • R38-T011 • NLP",
      title: "Cosine-Similarity Runnable Example",
      blurb: "<strong>Changes:</strong> Connected attention dot products to normalized cosine similarity with <code>UNDEFINED_SENTINEL</code> and 14 unit tests.",
      stack: "lessons/5-NLP/18-Transformers/applied-labs/r38-t011",
      links: [{ label: "View PR #103 ↗", url: "https://github.com/S-AI-Projects/AI-For-Beginners/pull/103" }]
    }
  ];

  const shelfCard = document.getElementById("shelf-card");
  const shelfRail = document.getElementById("shelf-rail");
  const workSection = document.getElementById("work");
  let activeShelfIdx = -1;

  function jumpToShelf(idx) {
    if (!workSection) return;
    const clamped = Math.max(0, Math.min(SHELF_ITEMS.length - 1, idx));
    const scrollable = workSection.offsetHeight - window.innerHeight;
    const targetY = workSection.offsetTop + (clamped / Math.max(1, SHELF_ITEMS.length - 1)) * scrollable;
    if (lenis) lenis.scrollTo(targetY);
    else window.scrollTo({ top: targetY, behavior: "smooth" });
  }

  if (shelfRail) {
    shelfRail.innerHTML = SHELF_ITEMS.map(
      (item, idx) =>
        `<button type="button" class="shelf-rail__tick ${idx === 0 ? "is-featured" : ""}" data-idx="${idx}" data-tip="${item.title}" aria-label="${item.title}">${String(idx + 1).padStart(2, "0")}</button>`
    ).join("");
    shelfRail.addEventListener("click", (e) => {
      const btn = e.target.closest(".shelf-rail__tick");
      if (!btn) return;
      jumpToShelf(Number(btn.dataset.idx));
    });
  }

  window.addEventListener("keydown", (e) => {
    if (!workSection) return;
    const rect = workSection.getBoundingClientRect();
    if (rect.top > 120 || rect.bottom < window.innerHeight - 120) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      jumpToShelf(activeShelfIdx + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      jumpToShelf(activeShelfIdx - 1);
    }
  });

  function renderShelf(idx) {
    if (idx === activeShelfIdx || !shelfCard) return;
    activeShelfIdx = idx;
    const item = SHELF_ITEMS[idx];
    if (window.__updateMacScreen) window.__updateMacScreen(item, idx, SHELF_ITEMS.length);
    shelfCard.style.animation = "none";
    void shelfCard.offsetWidth;
    shelfCard.style.animation = "";
    shelfCard.innerHTML = `
      <div class="shelf-card__kicker">
        <span>${item.kicker}</span>
        <span class="shelf-card__n">${String(idx + 1).padStart(2, "0")} / ${String(SHELF_ITEMS.length).padStart(2, "0")}</span>
      </div>
      <h3 class="shelf-card__name">${item.title}</h3>
      <p class="shelf-card__blurb">${item.blurb}</p>
      <div class="shelf-card__stack"><i></i><span>${item.stack}</span></div>
      <div class="shelf-card__links">
        ${item.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener noreferrer" class="${l.live ? "is-live" : ""}">${l.live ? "<i></i>" : ""}${l.label}</a>`).join("")}
        <a href="#sai-contributions">Full Index &darr;</a>
        <span class="shelf-step">
          <button type="button" id="shelf-prev" aria-label="Previous item">&larr;</button>
          <button type="button" id="shelf-next" aria-label="Next item">&rarr;</button>
        </span>
      </div>
    `;
    const prevBtn = document.getElementById("shelf-prev");
    const nextBtn = document.getElementById("shelf-next");
    if (prevBtn) prevBtn.addEventListener("click", () => jumpToShelf(idx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => jumpToShelf(idx + 1));
    if (shelfRail) {
      shelfRail.querySelectorAll(".shelf-rail__tick").forEach((t, i) => {
        t.setAttribute("aria-current", String(i === idx));
      });
    }
  }
  renderShelf(0);
  window.__stepShelf = (delta) =>
    jumpToShelf((activeShelfIdx + delta + SHELF_ITEMS.length) % SHELF_ITEMS.length);

  // 7. Filterable PR Index
  const filterBtns = document.querySelectorAll(".filter-btn");
  const prCards = document.querySelectorAll("#pr-grid .pr-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      prCards.forEach((c) => c.classList.toggle("hidden", f !== "all" && c.dataset.domain !== f));
    });
  });

  // 8. Contact Copy Icon Buttons & Direct Message Form
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
      } catch {
        const tmp = document.createElement("textarea");
        tmp.value = val;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }
      btn.classList.add("copied");
      setTimeout(() => btn.classList.remove("copied"), 1800);
    });
  });

  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(contactForm);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const subject = String(fd.get("subject") || "").trim() || "Portfolio Inquiry";
      const message = String(fd.get("message") || "").trim();
      if (!name || !email || !message) {
        if (formStatus) {
          formStatus.style.color = "#dfb274";
          formStatus.textContent = "Please fill in your name, email, and message.";
        }
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const btnText = submitBtn ? submitBtn.querySelector("span") : null;
      if (submitBtn) submitBtn.disabled = true;
      if (btnText) btnText.textContent = "Sending message...";
      if (formStatus) {
        formStatus.style.color = "var(--muted)";
        formStatus.textContent = "Delivering message...";
      }

      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=shyam.sukhanandi@icloud.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;
      const mailtoUrl = `mailto:shyam.sukhanandi@icloud.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;

      try {
        const res = await fetch("https://formsubmit.co/ajax/shyam.sukhanandi@icloud.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name, email, _subject: subject, message })
        });
        const data = await res.json();
        if (res.ok && (data.success === "true" || data.success === true)) {
          if (formStatus) {
            formStatus.style.color = "var(--ok)";
            formStatus.textContent = "Message sent! Satish will get back to you soon.";
          }
          contactForm.reset();
        } else {
          throw new Error("FormSubmit fallback");
        }
      } catch {
        if (formStatus) {
          formStatus.style.color = "#dfb274";
          formStatus.innerHTML = `Opening mail draft... Or <a href="${gmailUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;color:var(--ink)">compose in Gmail &nearr;</a>`;
        }
        window.location.href = mailtoUrl;
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnText) btnText.textContent = "Send to shyam.sukhanandi@icloud.com";
      }
    });
  }

  // 9. Custom Cursor Ring & Magnetic Buttons (Desktop pointer)
  const cursorRing = document.getElementById("cursor-ring");
  if (cursorRing && window.matchMedia("(pointer: fine)").matches) {
    let cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cursorRing.classList.add("is-on");
      cursorRing.classList.toggle("is-link", Boolean(e.target.closest("a, button")));
    });
    window.addEventListener("pointerdown", () => cursorRing.classList.add("is-down"));
    window.addEventListener("pointerup", () => cursorRing.classList.remove("is-down"));
    const loopCursor = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursorRing.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loopCursor);
    };
    requestAnimationFrame(loopCursor);
  }

  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--tx", `${(e.clientX - r.left - r.width / 2) * 0.18}px`);
      el.style.setProperty("--ty", `${(e.clientY - r.top - r.height / 2) * 0.18}px`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--tx", "0px");
      el.style.setProperty("--ty", "0px");
    });
  });

  // 10. Exact 3D Hostel Room Background Stage (verbatim room design from room-tour.html)
  let roomStage = null;
  if (typeof THREE !== "undefined") {
    try {
      const cv = document.getElementById("room-stage");
      const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputEncoding = THREE.sRGBEncoding;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0b1220);
      const cam = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.08, 40);

      function makeWoodTex(baseHex = "#bfa074", grainHex = "#9f7e52") {
        const c = document.createElement("canvas");
        c.width = 256; c.height = 256;
        const g = c.getContext("2d");
        g.fillStyle = baseHex;
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 90; i++) {
          g.strokeStyle = grainHex;
          g.globalAlpha = 0.08 + (i % 5) * 0.025;
          g.lineWidth = 1 + (i % 3);
          const x = (i * 19) % 256;
          g.beginPath();
          g.moveTo(x, 0);
          g.bezierCurveTo(x + 6, 85, x - 6, 170, x + 2, 256);
          g.stroke();
        }
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        return t;
      }

      function makeTileTex() {
        const c = document.createElement("canvas");
        c.width = 256; c.height = 256;
        const g = c.getContext("2d");
        g.fillStyle = "#dfd6c4";
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = "rgba(255,255,255,0.16)";
        g.fillRect(4, 4, 248, 248);
        g.strokeStyle = "#b9ae98";
        g.lineWidth = 4;
        g.strokeRect(0, 0, 256, 256);
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(7, 8.3);
        return t;
      }

      function makeCurtainTex() {
        const c = document.createElement("canvas");
        c.width = 256; c.height = 256;
        const g = c.getContext("2d");
        g.fillStyle = "#ede9e1";
        g.fillRect(0, 0, 256, 256);
        const palette = ["#d84d2a", "#9f9b95", "#1c4b8f", "#5fa7ba", "#9f9b95", "#d84d2a"];
        for (let row = 0; row < 12; row++) {
          g.fillStyle = palette[row % palette.length];
          for (let col = 0; col < 10; col++) {
            g.beginPath();
            g.arc(12 + col * 26, 10 + row * 21, 9, 0, Math.PI * 2);
            g.fill();
          }
        }
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(1.2, 1.8);
        return t;
      }

      function makeSatishSheetTex() {
        const c = document.createElement("canvas");
        c.width = 256; c.height = 256;
        const g = c.getContext("2d");
        g.fillStyle = "#5c6469";
        g.fillRect(0, 0, 256, 256);
        g.strokeStyle = "#b7ab97";
        g.lineWidth = 3;
        for (let i = -1; i < 6; i++) {
          g.beginPath();
          g.ellipse(i * 55 + 28, 64, 38, 22, 0.35, 0, Math.PI * 2);
          g.stroke();
          g.beginPath();
          g.ellipse(i * 55 + 12, 192, 40, 24, -0.35, 0, Math.PI * 2);
          g.stroke();
        }
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(2, 2);
        return t;
      }

      function makePlaidTex() {
        const c = document.createElement("canvas");
        c.width = 128; c.height = 128;
        const g = c.getContext("2d");
        g.fillStyle = "#8a7570";
        g.fillRect(0, 0, 128, 128);
        g.fillStyle = "rgba(45, 25, 25, 0.45)";
        for (let i = 0; i < 128; i += 16) {
          g.fillRect(i, 0, 4, 128);
          g.fillRect(0, i, 128, 4);
        }
        g.fillStyle = "rgba(235, 225, 215, 0.35)";
        for (let i = 8; i < 128; i += 32) {
          g.fillRect(i, 0, 2, 128);
          g.fillRect(0, i, 128, 2);
        }
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(2, 2);
        return t;
      }

      function makeWindowSkyTex(isNight) {
        const c = document.createElement("canvas");
        c.width = 512; c.height = 512;
        const g = c.getContext("2d");
        const grad = g.createLinearGradient(0, 0, 0, 512);
        if (isNight) {
          grad.addColorStop(0, "#090f24");
          grad.addColorStop(1, "#182442");
        } else {
          grad.addColorStop(0, "#6fb1e8");
          grad.addColorStop(1, "#dbeeff");
        }
        g.fillStyle = grad;
        g.fillRect(0, 0, 512, 512);

        const towers = [
          { x: 18, w: 86, top: 150, col: isNight ? "#111a2e" : "#7c8fa6" },
          { x: 112, w: 98, top: 85, col: isNight ? "#0d1526" : "#6b7f99" },
          { x: 218, w: 108, top: 120, col: isNight ? "#141f38" : "#8396ad" },
          { x: 334, w: 88, top: 65, col: isNight ? "#0e172a" : "#647892" },
          { x: 428, w: 74, top: 140, col: isNight ? "#121d33" : "#798ca3" }
        ];
        towers.forEach((b, bi) => {
          g.fillStyle = b.col;
          g.fillRect(b.x, b.top, b.w, 512 - b.top);
          const cols = Math.floor((b.w - 16) / 14);
          const rows = Math.floor((500 - b.top) / 18);
          for (let r = 0; r < rows; r++) {
            for (let col = 0; col < cols; col++) {
              const lit = (r * 7 + col * 3 + bi) % 3 !== 0;
              if (isNight) {
                g.fillStyle = lit ? ((r + col) % 4 === 0 ? "#7dd3fc" : "#ffd27d") : "rgba(255,255,255,0.05)";
              } else {
                g.fillStyle = lit ? "rgba(219,238,255,0.55)" : "rgba(30,45,65,0.22)";
              }
              g.fillRect(b.x + 10 + col * 14, b.top + 14 + r * 18, 8, 10);
            }
          }
        });

        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      }

      const woodMat = new THREE.MeshStandardMaterial({ map: makeWoodTex(), roughness: 0.68, metalness: 0.04 });
      const darkWoodMat = new THREE.MeshStandardMaterial({ map: makeWoodTex("#a6865b", "#876942"), roughness: 0.72 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.9 });
      const skirtMat = new THREE.MeshStandardMaterial({ color: 0xc8bfa8, roughness: 0.65 });
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x768091, roughness: 0.4, metalness: 0.65 });
      const graniteMat = new THREE.MeshStandardMaterial({ color: 0x2c3236, roughness: 0.45, metalness: 0.1 });

      function box(w, h, d, mat, x, y, z, parent = scene, cast = true) {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          typeof mat === "number" ? new THREE.MeshStandardMaterial({ color: mat, roughness: 0.8 }) : mat
        );
        m.position.set(x, y, z);
        m.castShadow = cast;
        m.receiveShadow = true;
        parent.add(m);
        return m;
      }

      // Lighting (starts in Night Mode to complement dark #07070a UI, toggleable to Day)
      const hemi = new THREE.HemisphereLight(0xf6f9ff, 0xc9bca5, 0.25);
      scene.add(hemi);

      const winLight = new THREE.DirectionalLight(0xfff5e4, 0.08);
      winLight.position.set(1.9, 2.2, -1.5);
      winLight.castShadow = true;
      winLight.shadow.mapSize.set(1024, 1024);
      winLight.shadow.bias = -0.0005;
      Object.assign(winLight.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
      scene.add(winLight);

      const tubeLight = new THREE.PointLight(0xf8fbff, 0.72, 8, 1.6);
      tubeLight.position.set(3.65, 2.5, 2.58);
      tubeLight.castShadow = true;
      tubeLight.shadow.bias = -0.001;
      scene.add(tubeLight);

      const tubeLight2 = new THREE.PointLight(0xf8fbff, 0.72, 8, 1.6);
      tubeLight2.position.set(3.65, 2.5, 3.88);
      scene.add(tubeLight2);

      const washLight = new THREE.PointLight(0xfff3de, 0.55, 4);
      washLight.position.set(0.35, 2.3, 2.75);
      scene.add(washLight);

      const laptopGlow = new THREE.PointLight(0xdfb274, 0.5, 2.2);
      laptopGlow.position.set(3.75, 1.05, 2.9);
      scene.add(laptopGlow);

      // Room shell: 4.2m (X) x 2.8m (Y) x 5.0m (Z)
      const floorMat = new THREE.MeshStandardMaterial({ map: makeTileTex(), roughness: 0.32, metalness: 0.05 });
      box(4.2, 0.1, 5.0, floorMat, 2.1, -0.05, 2.5, scene, false);
      box(4.2, 0.1, 5.0, 0xf6f4ee, 2.1, 2.85, 2.5, scene, false);

      // Right wall + floating beam + two LED tube lights
      box(0.1, 2.8, 5.0, wallMat, 4.25, 1.4, 2.5, scene, false);
      box(0.35, 0.38, 5.0, wallMat, 4.02, 2.61, 2.5, scene, false);
      box(0.03, 0.09, 5.0, skirtMat, 4.185, 0.045, 2.5, scene, false);
      box(0.36, 2.8, 0.28, wallMat, 4.02, 1.4, 1.56, scene, true);
      const tubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeef6ff, emissiveIntensity: 1.6 });
      box(0.035, 0.04, 1.15, tubeMat, 3.83, 2.54, 2.58, scene, false);
      box(0.035, 0.04, 1.15, tubeMat, 3.83, 2.54, 3.88, scene, false);

      // Entrance wall + Door + Switchboards
      box(2.75, 2.8, 0.1, wallMat, 2.825, 1.4, 5.05, scene, false);
      box(0.55, 2.8, 0.1, wallMat, 0.275, 1.4, 5.05, scene, false);
      box(0.92, 0.28, 0.1, wallMat, 1.0, 2.66, 5.05, scene, false);
      box(2.75, 0.09, 0.02, skirtMat, 2.825, 0.045, 4.99, scene, false);
      [2.1, 2.8, 3.55].forEach((sx) => box(0.18, 0.08, 0.02, 0xfafafa, sx, 0.88, 4.99, scene, false));
      box(0.24, 0.32, 0.04, 0xe8e8e4, 1.68, 2.35, 4.98, scene, false);

      box(0.92, 2.52, 0.08, 0x262e35, 1.0, 1.26, 4.98);
      box(0.84, 2.04, 0.05, 0x3b444c, 1.0, 1.02, 4.96);
      const transomMat = new THREE.MeshStandardMaterial({ color: 0xd9c2a3, emissive: 0x553b20, emissiveIntensity: 0.15, roughness: 0.25 });
      box(0.82, 0.38, 0.03, transomMat, 1.0, 2.28, 4.96, scene, false);
      box(0.16, 0.035, 0.06, 0xd0d4da, 1.32, 1.04, 4.91);

      // Left wall + Washroom & Bathroom Block + AC
      box(0.1, 2.8, 5.0, wallMat, -0.05, 1.4, 2.5, scene, false);
      box(0.85, 2.8, 0.2, wallMat, 0.425, 1.4, 3.48, scene, true);
      box(0.85, 2.8, 0.2, wallMat, 0.425, 1.4, 2.02, scene, true);
      box(0.85, 0.65, 1.26, wallMat, 0.425, 2.475, 2.75, scene, true);
      box(0.06, 2.15, 0.06, graniteMat, 0.84, 1.075, 3.38, scene, false);
      box(0.06, 2.15, 0.06, graniteMat, 0.84, 1.075, 2.12, scene, false);
      box(0.82, 0.02, 1.22, graniteMat, 0.42, 0.01, 2.75, scene, false);
      box(0.48, 2.05, 0.04, 0x3b525a, 0.48, 1.025, 3.35, scene, false);
      box(0.06, 0.12, 0.03, 0xd0d4da, 0.62, 1.02, 3.32, scene, false);
      box(0.48, 2.05, 0.04, 0x3b525a, 0.48, 1.025, 2.15, scene, false);
      box(0.06, 0.12, 0.03, 0xd0d4da, 0.62, 1.02, 2.18, scene, false);
      box(0.32, 0.04, 0.52, graniteMat, 0.18, 0.82, 2.75, scene, false);
      box(0.24, 0.14, 0.36, 0xfafafa, 0.2, 0.91, 2.75, scene, false);
      box(0.02, 0.48, 0.36, new THREE.MeshStandardMaterial({ color: 0xcfd9e2, roughness: 0.1, metalness: 0.85 }), 0.04, 1.55, 2.75, scene, false);
      box(0.38, 0.015, 0.56, 0x6b2727, 1.08, 0.008, 2.75, scene, false);
      box(0.22, 0.28, 0.92, 0xf3f4f6, 0.84, 2.48, 2.75);
      box(0.02, 0.05, 0.84, 0xcbd5e1, 0.95, 2.38, 2.75, scene, false);
      box(0.02, 0.08, 0.18, 0xfafafa, 0.86, 1.25, 2.02, scene, false);

      // Window Wall + Grill + Polka-dot Curtains
      box(1.1, 2.8, 0.1, wallMat, 0.55, 1.4, -0.05, scene, false);
      box(1.35, 2.8, 0.1, wallMat, 3.525, 1.4, -0.05, scene, false);
      box(1.75, 1.05, 0.1, wallMat, 1.975, 0.525, -0.05, scene, false);
      box(1.75, 0.45, 0.1, wallMat, 1.975, 2.575, -0.05, scene, false);
      box(4.2, 0.09, 0.02, skirtMat, 2.1, 0.045, 0.01, scene, false);

      const winBackdropMat = new THREE.MeshBasicMaterial({ map: makeWindowSkyTex(true) });
      const winBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), winBackdropMat);
      winBackdrop.position.set(1.975, 1.7, -0.22);
      scene.add(winBackdrop);

      for (let i = 0; i <= 5; i++) box(0.015, 1.3, 0.015, 0x22262a, 1.12 + i * 0.34, 1.7, -0.01, scene, false);
      [1.35, 1.7, 2.05].forEach((gy) => box(1.72, 0.015, 0.015, 0x22262a, 1.975, gy, -0.01, scene, false));

      const curtainMat = new THREE.MeshStandardMaterial({ map: makeCurtainTex(), roughness: 0.88 });
      box(2.2, 0.03, 0.03, 0x262626, 1.95, 2.38, 0.06, scene, false);
      box(0.55, 1.45, 0.05, curtainMat, 1.25, 1.65, 0.07, scene, true);
      box(0.55, 1.45, 0.05, curtainMat, 2.65, 1.65, 0.07, scene, true);

      // Ceiling Fan
      const fan = new THREE.Group();
      fan.position.set(2.1, 2.58, 2.5);
      scene.add(fan);
      fan.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 18), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 })));
      for (let i = 0; i < 3; i++) {
        const a = i * ((Math.PI * 2) / 3);
        const blade = box(0.62, 0.015, 0.12, 0xf1f5f9, Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38, fan, true);
        blade.rotation.y = -a;
      }
      box(0.03, 0.22, 0.03, 0xd1d5db, 2.1, 2.7, 2.5, scene, false);

      const stageHits = [];
      function tagStage(obj, targetId, openUrl = null, tip = "") {
        obj.traverse((o) => {
          if (o.isMesh) {
            o.userData.targetId = targetId;
            if (openUrl) o.userData.openUrl = openUrl;
            if (tip) o.userData.tip = tip;
            stageHits.push(o);
          }
        });
      }

      // 3 Wardrobes (two outside corner flush with X=0.85, one in entrance niche)
      function makeWardrobe(x, z, targetId, openUrl = null, tip = "") {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        scene.add(g);
        box(0.56, 1.88, 0.84, woodMat, 0, 1.0, 0, g);
        [[-0.23, -0.37], [0.23, -0.37], [-0.23, 0.37], [0.23, 0.37]].forEach(([lx, lz]) =>
          box(0.04, 0.06, 0.04, steelMat, lx, 0.03, lz, g)
        );
        box(0.01, 1.84, 0.01, 0x7c5d36, 0.285, 1.0, 0, g, false);
        box(0.01, 0.04, 0.04, 0xe5e7eb, 0.286, 0.98, -0.05, g, false);
        box(0.01, 0.04, 0.04, 0xe5e7eb, 0.286, 0.98, 0.05, g, false);
        if (targetId) tagStage(g, targetId, openUrl, tip);
      }
      makeWardrobe(0.29, 4.45, null);
      makeWardrobe(0.57, 1.48, "#about", null, "Wardrobe • About Me");
      makeWardrobe(0.57, 0.62, null);

      // Framed Hacktoberfest 26 Certificate on right wall above Satish's bed & desk
      const certCanvas = document.createElement("canvas");
      certCanvas.width = 512; certCanvas.height = 360;
      const cg = certCanvas.getContext("2d");
      cg.fillStyle = "#1a1438"; cg.fillRect(0, 0, 512, 360);
      cg.fillStyle = "#f4f1fa"; cg.fillRect(22, 22, 468, 316);
      cg.fillStyle = "#18181b"; cg.font = "700 22px sans-serif";
      cg.fillText("HACKTOBERFEST 26", 138, 64);
      cg.font = "700 28px serif";
      cg.fillText("CERTIFICATE", 162, 114);
      cg.font = "600 16px sans-serif"; cg.fillStyle = "#4c1d95";
      cg.fillText("OF ACHIEVEMENT  •  PARTICIPANT", 122, 145);
      cg.fillStyle = "#0f172a"; cg.font = "700 24px sans-serif";
      cg.fillText("Satish Sukhanandi", 148, 202);
      cg.fillStyle = "#475569"; cg.font = "500 14px sans-serif";
      cg.fillText("Date: Oct 24-25, 2026  •  MLH + DEV + NST", 112, 250);
      const certTex = new THREE.CanvasTexture(certCanvas);
      certTex.encoding = THREE.sRGBEncoding;
      const certGrp = new THREE.Group();
      certGrp.position.set(4.18, 1.68, 2.60);
      scene.add(certGrp);
      const certFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0xdfb274, emissiveIntensity: 0, roughness: 0.4 });
      box(0.025, 0.56, 0.78, certFrameMat, 0.005, 0, 0, certGrp);
      const certGlowMat = new THREE.MeshBasicMaterial({ color: 0xdfb274, transparent: true, opacity: 0, side: THREE.DoubleSide });
      const certGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.62), certGlowMat);
      certGlow.position.set(-0.014, 0, 0);
      certGlow.rotation.y = -Math.PI / 2;
      certGrp.add(certGlow);
      const certPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.50), new THREE.MeshBasicMaterial({ map: certTex }));
      certPlane.position.set(-0.01, 0, 0);
      certPlane.rotation.y = -Math.PI / 2;
      certGrp.add(certPlane);
      tagStage(certGrp, "#education", "assets/hacktoberfest-26-certificate.pdf", "Certificate • Click to open PDF ↗");

      // 3 Beds
      const satishSheetMat = new THREE.MeshStandardMaterial({ map: makeSatishSheetTex(), roughness: 0.88 });
      const plaidMat = new THREE.MeshStandardMaterial({ map: makePlaidTex(), roughness: 0.9 });
      function makeBed(z, sheetMat, blanketMat, hasPillow) {
        box(1.94, 0.32, 0.92, woodMat, 3.21, 0.16, z);
        box(1.9, 0.16, 0.88, sheetMat, 3.21, 0.4, z);
        box(0.05, 0.88, 0.92, darkWoodMat, 4.16, 0.54, z);
        if (hasPillow) box(0.32, 0.1, 0.52, 0xe7e2d8, 3.92, 0.53, z);
        if (blanketMat) box(1.18, 0.035, 0.86, blanketMat, 2.88, 0.495, z);
      }
      makeBed(0.50, new THREE.MeshStandardMaterial({ color: 0x3b4e5a, roughness: 0.88 }), null, true);
      makeBed(2.18, satishSheetMat, plaidMat, true);
      makeBed(3.93, new THREE.MeshStandardMaterial({ color: 0x821e33, roughness: 0.85 }), null, false);

      // 3 Desks + Laptop
      function makeDesk(z, width, chairColor, isSatishDesk) {
        box(0.52, 0.04, width, woodMat, 3.92, 0.74, z);
        box(0.46, 0.11, width - 0.06, darkWoodMat, 3.92, 0.665, z);
        [[-0.22, -width / 2 + 0.04], [0.22, -width / 2 + 0.04], [-0.22, width / 2 - 0.04], [0.22, width / 2 - 0.04]].forEach(([dx, dz]) =>
          box(0.035, 0.72, 0.035, steelMat, 3.92 + dx, 0.36, z + dz)
        );
        const cMat = new THREE.MeshStandardMaterial({ color: chairColor, roughness: 0.55 });
        box(0.4, 0.045, 0.4, cMat, 3.36, 0.45, z);
        box(0.045, 0.44, 0.4, cMat, 3.18, 0.68, z);
        [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]].forEach(([cx, cz]) =>
          box(0.025, 0.43, 0.025, steelMat, 3.36 + cx, 0.215, z + cz)
        );
        if (isSatishDesk) {
          box(0.06, 0.36, 0.32, satishSheetMat, 3.22, 0.68, z);
          box(0.02, 0.14, 0.14, 0xfafafa, 4.18, 0.88, z - 0.36, scene, false);

          const macGrp = new THREE.Group();
          macGrp.position.set(3.86, 0.768, z - 0.10);
          scene.add(macGrp);
          const aluMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.65, roughness: 0.3 });
          const keyMat = new THREE.MeshStandardMaterial({ color: 0x111622, roughness: 0.7 });
          box(0.24, 0.012, 0.34, aluMat, 0, 0, 0, macGrp);                  // sleek aluminum base
          const kbMesh = box(0.11, 0.003, 0.28, keyMat, 0.025, 0.007, 0, macGrp, false);   // keyboard recess
          box(0.075, 0.002, 0.12, 0x374151, -0.07, 0.007, 0, macGrp, false); // trackpad

          const lid = new THREE.Group();
          lid.position.set(0.11, 0.006, 0);
          lid.rotation.z = -0.24;
          macGrp.add(lid);
          const lidBack = box(0.009, 0.225, 0.34, aluMat, 0, 0.112, 0, lid);               // aluminum back lid
          const lidBezel = box(0.004, 0.215, 0.33, 0x090d16, -0.005, 0.112, 0, lid, false); // glass bezel

          const scrCanvas = document.createElement("canvas");
          scrCanvas.width = 512; scrCanvas.height = 320;
          const sg = scrCanvas.getContext("2d");
          const scrTex = new THREE.CanvasTexture(scrCanvas);
          scrTex.encoding = THREE.sRGBEncoding;

          function drawMacScreen(item, idx = 0, total = 11) {
            sg.fillStyle = "#0b0f17"; sg.fillRect(0, 0, 512, 320);
            sg.fillStyle = "#181c24"; sg.fillRect(0, 0, 512, 34);
            ["#f87171", "#fbbf24", "#4ade80"].forEach((c, ci) => {
              sg.fillStyle = c;
              sg.beginPath(); sg.arc(20 + ci * 18, 17, 5, 0, Math.PI * 2); sg.fill();
            });
            sg.fillStyle = "#9ca3af"; sg.font = "600 13px monospace";
            sg.fillText(`satish@nst — ${String(idx + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`, 84, 21);

            const kicker = item ? item.kicker : "S&AI Open-Source • Python";
            const title = item ? item.title : "AI-For-Beginners PRs #103-#112";
            const stack = item ? item.stack : "Python 3 • unittest • GitHub";

            sg.fillStyle = "#dfb274"; sg.font = "600 15px monospace";
            sg.fillText(kicker.slice(0, 46), 24, 72);

            sg.fillStyle = "#f5f2eb"; sg.font = "700 24px sans-serif";
            const words = title.split(" ");
            let line = "", y = 116;
            words.forEach((w) => {
              const test = line + w + " ";
              if (sg.measureText(test).width > 455) {
                sg.fillText(line, 24, y);
                y += 32; line = w + " ";
              } else line = test;
            });
            sg.fillText(line, 24, y);

            sg.fillStyle = "#5ee08a"; sg.font = "500 14px monospace";
            sg.fillText("$ python3 -m unittest  [OK]", 24, 224);
            sg.fillStyle = "#94a3b8"; sg.font = "400 13px monospace";
            sg.fillText(stack.slice(0, 54), 24, 256);
            scrTex.needsUpdate = true;
          }
          drawMacScreen(SHELF_ITEMS[0], 0, SHELF_ITEMS.length);
          window.__updateMacScreen = drawMacScreen;

          const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.195), new THREE.MeshBasicMaterial({ map: scrTex }));
          scr.position.set(-0.008, 0.114, 0);
          scr.rotation.y = -Math.PI / 2;
          lid.add(scr);
          tagStage(macGrp, "#sai-contributions", null, "MacBook • Live S&AI PR Preview");
          [scr, lidBack, lidBezel].forEach((o) => {
            o.userData.targetId = null;
            o.userData.tip = "Screen • Next Contribution →";
            o.userData.onClick = () => window.__stepShelf && window.__stepShelf(1);
          });
          kbMesh.userData.targetId = null;
          kbMesh.userData.tip = "Keyboard • Previous Contribution ←";
          kbMesh.userData.onClick = () => window.__stepShelf && window.__stepShelf(-1);

          const bookGrp = new THREE.Group();
          bookGrp.position.set(3.88, 0.776, z + 0.27);
          scene.add(bookGrp);
          box(0.22, 0.032, 0.17, 0x1d4ed8, 0, 0, 0, bookGrp);
          box(0.20, 0.024, 0.15, 0xf8fafc, -0.005, 0.002, 0, bookGrp);
          tagStage(bookGrp, "#education", null, "Book • Education Details");
          window.__popObjs = { certGrp, macGrp, bookGrp };
        }
      }
      makeDesk(1.19, 0.44, 0x1a1d23, false);
      makeDesk(3.05, 0.80, 0xf3f4f6, true);
      makeDesk(4.70, 0.54, 0x1a1d23, false);

      // Scroll-driven camera waypoints (right side toward Bed, Mac, Book & Certificate on right)
      const WAYPOINTS = [
        { p: new THREE.Vector3(1.55, 1.75, 4.45), l: new THREE.Vector3(2.85, 1.15, 2.15) },
        { p: new THREE.Vector3(1.85, 1.48, 2.20), l: new THREE.Vector3(3.85, 1.18, 2.55) },
        { p: new THREE.Vector3(2.25, 1.38, 2.82), l: new THREE.Vector3(3.92, 0.86, 2.98) },
        { p: new THREE.Vector3(3.15, 1.08, 2.96), l: new THREE.Vector3(3.89, 0.86, 2.95) },
        { p: new THREE.Vector3(2.15, 1.50, 1.95), l: new THREE.Vector3(4.10, 1.42, 1.85) },
        { p: new THREE.Vector3(1.95, 1.55, 3.45), l: new THREE.Vector3(3.75, 1.22, 2.75) }
      ];

      const cp = WAYPOINTS[0].p.clone();
      const cl = WAYPOINTS[0].l.clone();
      const tp = cp.clone();
      const tl = cl.clone();

      function isIndianDaytime() {
        const now = new Date();
        const istHour = Math.floor(((now.getUTCHours() * 60 + now.getUTCMinutes() + 330) % 1440) / 60);
        return istHour >= 6 && istHour < 20;
      }
      let isDay = isIndianDaytime();
      const stageThemeBtn = document.getElementById("stage-theme");
      function applyStageTheme() {
        if (isDay) {
          scene.background.setHex(0xcfd8e3);
          hemi.intensity = 0.75;
          winLight.intensity = 0.95;
          tubeLight.intensity = 0.45;
          tubeLight2.intensity = 0.45;
          tubeMat.emissiveIntensity = 1.0;
          washLight.intensity = 0.4;
          laptopGlow.intensity = 0.2;
          transomMat.emissiveIntensity = 0.35;
          winBackdropMat.map = makeWindowSkyTex(false);
          winBackdropMat.needsUpdate = true;
          if (stageThemeBtn) {
            stageThemeBtn.textContent = "Day Room";
            stageThemeBtn.classList.add("is-on");
          }
        } else {
          scene.background.setHex(0x0b1220);
          hemi.intensity = 0.25;
          winLight.intensity = 0.08;
          tubeLight.intensity = 0.72;
          tubeLight2.intensity = 0.72;
          tubeMat.emissiveIntensity = 1.6;
          washLight.intensity = 0.55;
          laptopGlow.intensity = 0.5;
          transomMat.emissiveIntensity = 0.15;
          winBackdropMat.map = makeWindowSkyTex(true);
          winBackdropMat.needsUpdate = true;
          if (stageThemeBtn) {
            stageThemeBtn.textContent = "Night Room";
            stageThemeBtn.classList.remove("is-on");
          }
        }
      }
      applyStageTheme();
      if (stageThemeBtn) {
        stageThemeBtn.addEventListener("click", () => {
          isDay = !isDay;
          applyStageTheme();
        });
      }

      window.addEventListener("resize", () => {
        cam.aspect = window.innerWidth / window.innerHeight;
        cam.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight, false);
      });
      renderer.setSize(window.innerWidth, window.innerHeight, false);

      // Clickable 3D objects + Mouse-Look Parallax + Hover Tooltip
      const stageRay = new THREE.Raycaster();
      const stagePt = new THREE.Vector2();
      const stageTip = document.getElementById("stage-tip");
      let mouseNX = 0, mouseNY = 0;
      const isUiTarget = (el) =>
        Boolean(el && el.closest("a, button, input, textarea, .contact-form-card, .contact-row, .exp__card, .shelf-card, .shelf-rail, .section-rail, .pr-grid, .roles, .stats, .header"));

      window.addEventListener("pointermove", (e) => {
        mouseNX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseNY = -(e.clientY / window.innerHeight) * 2 + 1;

        if (isUiTarget(e.target)) {
          document.body.style.cursor = "";
          if (stageTip) stageTip.hidden = true;
          return;
        }
        stagePt.set(mouseNX, mouseNY);
        stageRay.setFromCamera(stagePt, cam);
        const hit = stageRay.intersectObjects(stageHits, false)[0];
        document.body.style.cursor = hit ? "pointer" : "";
        if (stageTip) {
          if (hit && hit.object.userData.tip) {
            stageTip.textContent = hit.object.userData.tip;
            stageTip.style.left = `${e.clientX + 14}px`;
            stageTip.style.top = `${e.clientY + 14}px`;
            stageTip.hidden = false;
          } else {
            stageTip.hidden = true;
          }
        }
      });

      window.addEventListener("click", (e) => {
        if (isUiTarget(e.target)) return;
        stagePt.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
        stageRay.setFromCamera(stagePt, cam);
        const hit = stageRay.intersectObjects(stageHits, false)[0];
        if (hit) {
          if (hit.object.userData.onClick) {
            hit.object.userData.onClick();
            return;
          }
          if (hit.object.userData.openUrl) {
            window.open(hit.object.userData.openUrl, "_blank", "noopener,noreferrer");
          }
          if (hit.object.userData.targetId) {
            const el = document.querySelector(hit.object.userData.targetId);
            if (el) {
              if (lenis) lenis.scrollTo(el, { offset: 0 });
              else el.scrollIntoView({ behavior: "smooth" });
            }
          }
        }
      });

      roomStage = {
        update(scrollFrac) {
          const seg = scrollFrac * (WAYPOINTS.length - 1);
          const i = Math.min(WAYPOINTS.length - 2, Math.floor(seg));
          const f = seg - i;
          tp.lerpVectors(WAYPOINTS[i].p, WAYPOINTS[i + 1].p, f);
          tl.lerpVectors(WAYPOINTS[i].l, WAYPOINTS[i + 1].l, f);
          tl.z += mouseNX * 0.16;
          tl.y += mouseNY * 0.09;
          cp.lerp(tp, 0.08);
          cl.lerp(tl, 0.08);
          cam.position.copy(cp);
          cam.lookAt(cl);
          fan.rotation.y += 0.04;

          const workActive = activeSectionId === "work" || activeSectionId === "sai-contributions";
          const eduActive = activeSectionId === "education";
          const po = window.__popObjs;
          if (po) {
            const t = performance.now() * 0.0025;
            const macPop = workActive ? 1.28 : 1.0;
            const certPop = eduActive ? 1.65 : 1.0;
            const bookPop = eduActive ? 1.25 : 1.0;
            po.macGrp.scale.lerp(new THREE.Vector3(macPop, macPop, macPop), 0.1);
            po.macGrp.rotation.y += ((workActive ? -0.18 : 0) - po.macGrp.rotation.y) * 0.08;
            laptopGlow.intensity += ((workActive ? 0.85 : 0.45) - laptopGlow.intensity) * 0.1;

            po.certGrp.scale.lerp(new THREE.Vector3(certPop, certPop, certPop), 0.1);
            po.bookGrp.scale.lerp(new THREE.Vector3(bookPop, bookPop, bookPop), 0.1);

            const targetCertX = eduActive ? 3.65 : 4.18;
            const targetCertY = eduActive ? 1.66 + Math.sin(t) * 0.014 : 1.68;
            po.certGrp.position.x += (targetCertX - po.certGrp.position.x) * 0.08;
            po.certGrp.position.y += (targetCertY - po.certGrp.position.y) * 0.08;
            certFrameMat.emissiveIntensity += ((eduActive ? 0.65 : 0) - certFrameMat.emissiveIntensity) * 0.1;
            certGlowMat.opacity += ((eduActive ? 0.42 + 0.12 * Math.sin(t * 2) : 0) - certGlowMat.opacity) * 0.1;
          }

          renderer.render(scene, cam);
        }
      };
    } catch {
      roomStage = null;
    }
  }

  const scrollGuide = document.getElementById("scroll-guide");
  let guideDismissed = false;

  function dismissGuide() {
    if (!scrollGuide || guideDismissed) return;
    guideDismissed = true;
    scrollGuide.classList.add("is-dismissed");
    setTimeout(() => { scrollGuide.hidden = true; }, 450);
  }

  if (scrollGuide) {
    setTimeout(() => {
      if (!guideDismissed) {
        scrollGuide.hidden = false;
        setTimeout(dismissGuide, 2000);
      }
    }, 650);
    scrollGuide.addEventListener("click", () => {
      dismissGuide();
      const aboutEl = document.getElementById("about");
      if (aboutEl) {
        if (lenis) lenis.scrollTo(aboutEl, { offset: 0 });
        else aboutEl.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  // Main scroll/animation loop (Progress bar + Shelf + 3D Stage)
  const loop = () => {
    if (scrollGuide && !guideDismissed && window.scrollY > 40) {
      dismissGuide();
    }
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const frac = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (progressBar) progressBar.style.transform = `scaleX(${frac})`;

    if (workSection) {
      const scrollable = Math.max(1, workSection.offsetHeight - window.innerHeight);
      const local = Math.min(1, Math.max(0, (window.scrollY - workSection.offsetTop) / scrollable));
      const idx = Math.min(SHELF_ITEMS.length - 1, Math.floor(local * SHELF_ITEMS.length));
      renderShelf(idx);
    }

    updateActiveSection();
    if (roomStage) roomStage.update(frac);
    revealEls.forEach((el) => {
      if (!el.classList.contains("is-in") && el.getBoundingClientRect().top < window.innerHeight + 60) {
        el.classList.add("is-in");
      }
    });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
});
