(() => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const THEME_KEY = "portfolio-theme";
  let activeCategory = "All";
  let searchQuery = "";
  let lastFocusedElement = null;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") {
      document.documentElement.setAttribute("data-theme", saved);
    }

    const toggleBtn = document.getElementById("theme-toggle");
    toggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  function renderProfile() {
    const { profile } = data;
    document.title = `${profile.name} — ${profile.role}`;
    document.getElementById("brand-name").textContent = profile.name;
    document.getElementById("hero-name").textContent = profile.name;
    document.getElementById("hero-status-text").textContent = profile.status;
    document.getElementById("hero-headline").textContent = profile.headline;
    document.getElementById("hero-subtitle").textContent = profile.subtitle;

    const socialsWrap = document.getElementById("hero-socials");
    socialsWrap.replaceChildren();
    const socials = Array.isArray(profile.socials) ? profile.socials : [];
    socialsWrap.hidden = socials.length === 0;
    socials.forEach((item) => {
      const link = el("a", "social-link", item.label);
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      socialsWrap.appendChild(link);
    });

    const previewEl = document.getElementById("hero-code-preview");
    if (previewEl) {
      const previewLines = [
        "const profile = {",
        `  name: "${profile.name}",`,
        `  role: "${profile.role}",`,
        ...(profile.location ? [`  location: "${profile.location}",`] : []),
        `  projects: ${data.projects.length},`,
        `  status: "${profile.status}"`,
        "};",
        "",
        "// Edit js/portfolio-data.js in VS Code",
        "// and save to preview live updates."
      ];
      previewEl.textContent = previewLines.join("\n");
    }

    const aboutCopy = document.getElementById("about-copy");
    aboutCopy.replaceChildren();
    profile.about.forEach((paragraph) => {
      aboutCopy.appendChild(el("p", "", paragraph));
    });

    const aboutStats = document.getElementById("about-stats");
    aboutStats.replaceChildren();
    profile.stats.forEach((stat) => {
      const card = el("div", "stat-card");
      card.appendChild(el("span", "stat-value", stat.value));
      card.appendChild(el("span", "stat-label", stat.label));
      aboutStats.appendChild(card);
    });

    const hasEmail = Boolean(profile.email && profile.email.trim());
    const contactSection = document.getElementById("contact");
    const heroContactCta = document.getElementById("hero-contact-cta");
    contactSection.hidden = !hasEmail;
    if (heroContactCta) heroContactCta.hidden = !hasEmail;
    document.querySelectorAll('[data-section-nav="contact"]').forEach((link) => {
      link.hidden = !hasEmail;
    });

    if (hasEmail) {
      const emailLink = document.getElementById("contact-email");
      emailLink.textContent = profile.email;
      emailLink.href = `mailto:${profile.email}`;
      const locEl = document.getElementById("contact-location");
      locEl.textContent = profile.location ? `Based in ${profile.location}` : "";
      locEl.hidden = !profile.location;
    }

    const footerCopy = document.getElementById("footer-copy");
    footerCopy.textContent = `© ${new Date().getFullYear()} ${profile.name}. Built with HTML, CSS & JS in VS Code.`;
  }

  function renderFilters() {
    const categories = ["All", ...new Set(data.projects.map((p) => p.category))];
    const container = document.getElementById("project-filters");
    container.replaceChildren();

    categories.forEach((category) => {
      const btn = el("button", `filter-pill${category === activeCategory ? " active" : ""}`, category);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(category === activeCategory));
      btn.addEventListener("click", () => {
        activeCategory = category;
        renderFilters();
        renderProjects();
      });
      container.appendChild(btn);
    });
  }

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    const emptyState = document.getElementById("projects-empty");
    const query = searchQuery.trim().toLowerCase();

    const filtered = data.projects.filter((project) => {
      const matchesCat = activeCategory === "All" || project.category === activeCategory;
      if (!matchesCat) return false;
      if (!query) return true;
      const haystack = [project.title, project.summary, project.category, ...project.tags]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });

    grid.replaceChildren();
    emptyState.hidden = filtered.length > 0;

    filtered.forEach((project) => {
      const card = el("article", "project-card");

      const top = el("div", "project-top");
      const cat = el("span", "project-category");
      const dot = el("span", "project-accent-dot");
      dot.style.backgroundColor = project.accent || "var(--accent)";
      cat.appendChild(dot);
      cat.appendChild(document.createTextNode(project.category));
      top.appendChild(cat);

      const metaRight = el("div", "project-meta-right");
      if (project.status) {
        const badgeClass = project.statusKey === "done" ? "is-done" : "is-wip";
        metaRight.appendChild(el("span", `project-status-badge ${badgeClass}`, project.status));
      }
      metaRight.appendChild(el("span", "project-year", project.year));
      top.appendChild(metaRight);
      card.appendChild(top);

      card.appendChild(el("h3", "project-title", project.title));
      card.appendChild(el("p", "project-summary", project.summary));

      const tags = el("div", "tag-list");
      project.tags.forEach((tag) => tags.appendChild(el("span", "tag", tag)));
      card.appendChild(tags);

      const actions = el("div", "project-actions");
      const detailsBtn = el("button", "btn btn-ghost btn-sm", "Case Study");
      detailsBtn.type = "button";
      detailsBtn.addEventListener("click", () => openModal(project, detailsBtn));
      actions.appendChild(detailsBtn);

      const links = el("div", "project-links");
      if (project.liveUrl) {
        const live = el("a", "text-link", "Live ↗");
        live.href = project.liveUrl;
        live.target = "_blank";
        live.rel = "noopener noreferrer";
        links.appendChild(live);
      }
      if (project.repoUrl) {
        const repo = el("a", "text-link", "Code ↗");
        repo.href = project.repoUrl;
        repo.target = "_blank";
        repo.rel = "noopener noreferrer";
        links.appendChild(repo);
      }
      actions.appendChild(links);
      card.appendChild(actions);

      grid.appendChild(card);
    });
  }

  function renderSkills() {
    const section = document.getElementById("skills");
    const grid = document.getElementById("skills-grid");
    grid.replaceChildren();

    const groups = Array.isArray(data.skillGroups) ? data.skillGroups : [];
    section.hidden = groups.length === 0;
    document.querySelectorAll('[data-section-nav="skills"]').forEach((link) => {
      link.hidden = groups.length === 0;
    });
    if (groups.length === 0) return;

    groups.forEach((group) => {
      const card = el("div", "skill-card reveal");
      card.appendChild(el("h3", "", group.title));
      card.appendChild(el("p", "skill-card-desc", group.description));

      const list = el("div", "skill-list");
      group.items.forEach((skill) => {
        const row = el("div", "skill-row");
        const rowTop = el("div", "skill-row-top");
        rowTop.appendChild(el("span", "", skill.name));
        rowTop.appendChild(el("span", "skill-level-label", `${skill.level}%`));
        row.appendChild(rowTop);

        const bar = el("div", "skill-bar");
        const fill = el("div", "skill-bar-fill");
        fill.style.width = `${Math.max(0, Math.min(100, skill.level))}%`;
        bar.appendChild(fill);
        row.appendChild(bar);
        list.appendChild(row);
      });

      card.appendChild(list);
      grid.appendChild(card);
    });
  }

  function renderExperience() {
    const timeline = document.getElementById("experience-timeline");
    timeline.replaceChildren();

    data.experience.forEach((item) => {
      const card = el("article", "timeline-item reveal");
      card.appendChild(el("span", "timeline-period", item.period));
      card.appendChild(el("h3", "timeline-role", item.role));
      card.appendChild(el("p", "timeline-company", item.company));
      card.appendChild(el("p", "timeline-summary", item.summary));
      timeline.appendChild(card);
    });
  }

  function openModal(project, triggerEl) {
    lastFocusedElement = triggerEl || document.activeElement;
    const modal = document.getElementById("project-modal");
    const statusText = project.status ? ` · ${project.status}` : "";
    document.getElementById("modal-category").textContent = `${project.category} · ${project.year}${statusText}`;
    document.getElementById("modal-title").textContent = project.title;

    const body = document.getElementById("modal-body");
    body.replaceChildren();
    body.appendChild(el("p", "", project.description));

    if (project.highlights && project.highlights.length) {
      const list = el("ul", "modal-highlights");
      project.highlights.forEach((point) => list.appendChild(el("li", "", point)));
      body.appendChild(list);
    }

    const tags = el("div", "tag-list");
    project.tags.forEach((tag) => tags.appendChild(el("span", "tag", tag)));
    body.appendChild(tags);

    const footer = document.getElementById("modal-footer");
    footer.replaceChildren();
    if (project.liveUrl) {
      const liveBtn = el("a", "btn btn-primary btn-sm", "Visit Live Demo");
      liveBtn.href = project.liveUrl;
      liveBtn.target = "_blank";
      liveBtn.rel = "noopener noreferrer";
      footer.appendChild(liveBtn);
    }
    if (project.repoUrl) {
      const repoBtn = el("a", "btn btn-secondary btn-sm", "View Repository");
      repoBtn.href = project.repoUrl;
      repoBtn.target = "_blank";
      repoBtn.rel = "noopener noreferrer";
      footer.appendChild(repoBtn);
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("modal-close").focus();
  }

  function closeModal() {
    const modal = document.getElementById("project-modal");
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function initInteractions() {
    document.getElementById("project-search").addEventListener("input", (event) => {
      searchQuery = event.target.value;
      renderProjects();
    });

    const modal = document.getElementById("project-modal");
    document.getElementById("modal-close").addEventListener("click", closeModal);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeModal();
    });

    const mobileBtn = document.getElementById("mobile-menu-toggle");
    const mobileNav = document.getElementById("mobile-nav");
    mobileBtn.addEventListener("click", () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      mobileBtn.setAttribute("aria-expanded", String(!isOpen));
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.hidden = true;
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });

    document.getElementById("copy-email-btn").addEventListener("click", async () => {
      const email = data.profile.email;
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard`);
      } catch {
        showToast(`Email: ${email}`);
      }
    });

    document.getElementById("contact-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.target;
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();

      if (!name || !email || !message) {
        showToast("Please complete all fields before sending.");
        return;
      }

      const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
      window.location.href = `mailto:${data.profile.email}?subject=${subject}&body=${body}`;
      showToast("Opening your email client...");
      form.reset();
    });
  }

  function initObservers() {
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((node) => revealObserver.observe(node));
    } else {
      revealEls.forEach((node) => node.classList.add("is-visible"));
    }

    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = `#${entry.target.id}`;
              navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === id);
              });
            }
          });
        },
        { rootMargin: "-40% 0px -50% 0px" }
      );
      sections.forEach((sec) => navObserver.observe(sec));
    }
  }

  function initClock() {
    const svgNs = "http://www.w3.org/2000/svg";
    const intro = document.getElementById("clock-intro");
    const stage = document.getElementById("clock-stage");
    const burstLayer = document.getElementById("clock-burst-layer");
    const shockwave = document.getElementById("clock-shockwave");
    const caption = document.querySelector(".clock-minimal-caption");
    const ticksGroup = document.getElementById("clock-ticks");
    const numeralsGroup = document.getElementById("clock-numerals");
    const hourHand = document.getElementById("clock-hour-hand");
    const minuteHand = document.getElementById("clock-minute-hand");
    const secondHand = document.getElementById("clock-second-hand");
    const readout = document.getElementById("clock-readout");
    const skipBtn = document.getElementById("clock-skip-btn");

    if (!intro || !stage || !ticksGroup || !numeralsGroup || !hourHand || !minuteHand || !secondHand) {
      document.body.classList.remove("intro-active");
      return;
    }

    const createSvg = (tag, attrs) => {
      const node = document.createElementNS(svgNs, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
      return node;
    };

    ticksGroup.replaceChildren();
    for (let i = 0; i < 60; i++) {
      const angle = (i * 6 * Math.PI) / 180;
      const isHour = i % 5 === 0;
      const isEighthMinute = i === 8;
      const outer = 166;
      const inner = isHour ? 152 : 159;
      const x1 = 200 + inner * Math.sin(angle);
      const y1 = 200 - inner * Math.cos(angle);
      const x2 = 200 + outer * Math.sin(angle);
      const y2 = 200 - outer * Math.cos(angle);

      ticksGroup.appendChild(
        createSvg("line", {
          x1: x1.toFixed(2),
          y1: y1.toFixed(2),
          x2: x2.toFixed(2),
          y2: y2.toFixed(2),
          stroke: isEighthMinute ? "#f3d678" : isHour ? "#d4af37" : "#7d7466",
          "stroke-width": isHour || isEighthMinute ? "2.2" : "1",
          "stroke-linecap": "round",
          opacity: isHour || isEighthMinute ? "0.95" : "0.55"
        })
      );
    }

    const numerals = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    numeralsGroup.replaceChildren();
    numerals.forEach((label, idx) => {
      const angle = (idx * 30 * Math.PI) / 180;
      const radius = 132;
      const x = 200 + radius * Math.sin(angle);
      const y = 200 - radius * Math.cos(angle);
      const text = createSvg("text", {
        x: x.toFixed(2),
        y: y.toFixed(2),
        "text-anchor": "middle",
        "dominant-baseline": "central",
        class: idx === 7 ? "clock-numeral is-target" : "clock-numeral"
      });
      text.textContent = label;
      numeralsGroup.appendChild(text);
    });

    const TARGET_MINUTES = 7 * 60 + 8; // 07:08
    let rafId = null;
    let explodeTimer = null;
    let closeTimer = null;

    const setClockAtMinutes = (minutes, secondDeg) => {
      const hourDeg = minutes * 0.5;
      const minuteDeg = minutes * 6;
      hourHand.setAttribute("transform", `rotate(${hourDeg.toFixed(2)} 200 200)`);
      minuteHand.setAttribute("transform", `rotate(${minuteDeg.toFixed(2)} 200 200)`);
      secondHand.setAttribute("transform", `rotate(${secondDeg.toFixed(2)} 200 200)`);

      const wholeMinutes = Math.round(minutes);
      const hh = String(Math.floor(wholeMinutes / 60)).padStart(2, "0");
      const mm = String(wholeMinutes % 60).padStart(2, "0");
      readout.textContent = `${hh}.${mm}`;
    };

    const enterPortfolio = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (explodeTimer) {
        clearTimeout(explodeTimer);
        explodeTimer = null;
      }
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      intro.classList.add("is-leaving");
      document.body.classList.remove("intro-active");
    };

    const triggerRomanExplosion = () => {
      stage.classList.add("is-exploding");
      if (caption) caption.classList.add("is-fading");
      if (shockwave) {
        shockwave.classList.remove("is-active");
        void shockwave.offsetWidth;
        shockwave.classList.add("is-active");
      }

      if (burstLayer) {
        burstLayer.replaceChildren();
        const stageRect = stage.getBoundingClientRect();
        const startScaleRadius = stageRect.width * 0.33;
        const maxBlast = Math.max(window.innerWidth, window.innerHeight) * 0.65;

        const totalShards = 36;
        for (let i = 0; i < totalShards; i++) {
          const roman = numerals[i % numerals.length];
          const shard = el("span", "roman-shard", roman);
          const angle = i < 12 ? (i * 30 * Math.PI) / 180 : Math.random() * Math.PI * 2;
          const startR = i < 12 ? startScaleRadius : Math.random() * startScaleRadius * 0.85;
          const endR = startR + maxBlast * (0.45 + Math.random() * 0.65);

          const startX = Math.sin(angle) * startR;
          const startY = -Math.cos(angle) * startR;
          const endX = Math.sin(angle) * endR;
          const endY = -Math.cos(angle) * endR;

          const size = i < 12 ? 24 : 14 + Math.random() * 24;
          const spin = (Math.random() - 0.5) * 320;

          shard.style.fontSize = `${size.toFixed(0)}px`;
          if (i % 3 === 0) shard.style.color = "#fff0b8";
          burstLayer.appendChild(shard);

          if (typeof shard.animate === "function") {
            shard.animate(
              [
                {
                  transform: `translate(-50%, -50%) translate(${startX.toFixed(1)}px, ${startY.toFixed(1)}px) scale(0.85) rotate(0deg)`,
                  opacity: 1
                },
                {
                  transform: `translate(-50%, -50%) translate(${(endX * 0.55).toFixed(1)}px, ${(endY * 0.55).toFixed(1)}px) scale(1.25) rotate(${(spin * 0.5).toFixed(0)}deg)`,
                  opacity: 0.95,
                  offset: 0.4
                },
                {
                  transform: `translate(-50%, -50%) translate(${endX.toFixed(1)}px, ${endY.toFixed(1)}px) scale(0.4) rotate(${spin.toFixed(0)}deg)`,
                  opacity: 0
                }
              ],
              {
                duration: 950 + Math.random() * 250,
                easing: "cubic-bezier(0.16, 1, 0.3, 1)",
                fill: "forwards"
              }
            );
          }
        }
      }

      closeTimer = setTimeout(enterPortfolio, 700);
    };

    const runAnimation = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (explodeTimer) clearTimeout(explodeTimer);
      if (closeTimer) clearTimeout(closeTimer);

      intro.classList.remove("is-leaving");
      stage.classList.remove("is-locked", "is-exploding");
      if (caption) caption.classList.remove("is-fading");
      if (shockwave) shockwave.classList.remove("is-active");
      if (burstLayer) burstLayer.replaceChildren();
      document.body.classList.add("intro-active");

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion) {
        setClockAtMinutes(TARGET_MINUTES, 0);
        stage.classList.add("is-locked");
        closeTimer = setTimeout(enterPortfolio, 700);
        return;
      }

      const duration = 2700;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 5);
        const currentMinutes = TARGET_MINUTES * eased;
        const secondDeg = eased * 360 * 10;

        setClockAtMinutes(currentMinutes, secondDeg);

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setClockAtMinutes(TARGET_MINUTES, 0);
          stage.classList.add("is-locked");
          rafId = null;
          explodeTimer = setTimeout(triggerRomanExplosion, 420);
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    if (skipBtn) {
      skipBtn.addEventListener("click", enterPortfolio);
    }

    runAnimation();
  }

  initTheme();
  renderProfile();
  initClock();
  renderFilters();
  renderProjects();
  renderSkills();
  renderExperience();
  initInteractions();
  initObservers();
})();
