/* =========================
   datajs.js
   - Home page mount/unmount
   - Render grids/sliders/reviews
   ========================= */

(function () {
  // ======= Demo DATA (bạn thay bằng data thật sau) =======
  const HOME_DATA = {
    exotic: [
      { title: "Vietnam", img: "./imgs/image1.png", href: "#" },
      { title: "Thailand", img: "./imgs/image1.png", href: "#" },
      { title: "Cambodia", img: "./imgs/image1.png", href: "#" },
      { title: "Laos", img: "./imgs/image1.png", href: "#" },
      { title: "Indonesia", img: "./imgs/image1.png", href: "#" },
      { title: "Bali", img: "./imgs/image1.png", href: "#" },
      { title: "Myanmar", img: "./imgs/image1.png", href: "#" },
      { title: "Singapore", img: "./imgs/image1.png", href: "#" }
    ],
    inspiration: [
      { title: "Cycling Tours", img: "./imgs/image.png", href: "#" },
      { title: "Family Trips", img: "./imgs/image.png", href: "#" },
      { title: "Culinary", img: "./imgs/image.png", href: "#" },
      { title: "Nature & Wildlife", img: "./imgs/image.png", href: "#" },
      { title: "Luxury", img: "./imgs/image.png", href: "#" },
      { title: "Culture", img: "./imgs/image.png", href: "#" },
      { title: "Beach", img: "./imgs/image.png", href: "#" },
      { title: "Adventure", img: "./imgs/image.png", href: "#" }
    ],
    experiences1: [
      { title: "Floating Market", img: "./imgs/image.png", href: "#" },
      { title: "Street Food Tour", img: "./imgs/image.png", href: "#" },
      { title: "Ancient Temples", img: "./imgs/image.png", href: "#" },
      { title: "Mountain Retreat", img: "./imgs/image.png", href: "#" },
      { title: "Island Hopping", img: "./imgs/image.png", href: "#" }
    ],
    experiences2: [
      { title: "Local Homestay", img: "./imgs/image.png", href: "#" },
      { title: "Safari Day", img: "./imgs/image.png", href: "#" },
      { title: "Cooking Class", img: "./imgs/image.png", href: "#" },
      { title: "Boat Cruise", img: "./imgs/image.png", href: "#" },
      { title: "Photo Journey", img: "./imgs/image.png", href: "#" }
    ],
    reviews: [
      {
        name: "Carolina B",
        date: "December, 29 2025",
        stars: 5,
        text: "One of my best trips I've ever taken! Everything was flawless and the guide was super friendly.",
        avatar: "./imgs/avatar.png"
      },
      {
        name: "Jason T",
        date: "January, 3 2026",
        stars: 5,
        text: "Amazing itinerary and great local experiences. Highly recommended if you want authentic vibes.",
        avatar: "./imgs/avatar.png"
      },
      {
        name: "Mina K",
        date: "January, 8 2026",
        stars: 4,
        text: "Very well-organized. Hotels were nice and transport smooth. Would love more free time in the city.",
        avatar: "./imgs/avatar.png"
      }
    ]
  };

  // ======= Utils =======
  function $(sel, root = document) {
    return root.querySelector(sel);
  }
  function $all(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }
  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  // ======= Home Controller (để cleanup) =======
  const homeState = {
    mounted: false,
    cleanups: [],
    slider1: null,
    slider2: null,
    review: null,
    search: null
  };

  function on(el, evt, handler, opts) {
    if (!el) return () => {};
    el.addEventListener(evt, handler, opts);
    return () => el.removeEventListener(evt, handler, opts);
  }

  // =============================
  // RENDER SECTION
  // =============================
  function renderExoticGrid() {
    const grid = $("#exoticGrid");
    if (!grid) return;

    grid.innerHTML = HOME_DATA.exotic
      .map(
        (x) => `
        <a class="exotic-card" href="${x.href}">
          <img src="${x.img}" alt="${x.title}">
          <span class="exotic-name">${x.title}</span>
        </a>`
      )
      .join("");
  }

  function renderInspirationGrid() {
    const grid = $("#inspGrid");
    if (!grid) return;

    grid.innerHTML = HOME_DATA.inspiration
      .map(
        (x) => `
        <a class="insp-card" href="${x.href}">
          <img src="${x.img}" alt="${x.title}">
          <span class="insp-name">${x.title}</span>
        </a>`
      )
      .join("");
  }

  function renderExperienceTrack(trackId, items) {
    const track = document.getElementById(trackId);
    if (!track) return;

    track.innerHTML = items
      .map(
        (x) => `
        <a class="exp-card" href="${x.href}">
          <img src="${x.img}" alt="${x.title}">
          <div class="exp-card-title">${x.title}</div>
        </a>`
      )
      .join("");
  }

  // =============================
  // SIMPLE SLIDER (track translateX)
  // - assumes .exp-track is horizontal flex/nowrap in CSS
  // =============================
  function createTrackSlider(trackEl, prevBtn, nextBtn) {
    if (!trackEl) return null;

    let index = 0;

    function getStep() {
      // step = width of 1 card + gap (approx)
      const card = trackEl.querySelector(".exp-card");
      if (!card) return 0;
      const cardRect = card.getBoundingClientRect();

      // try reading gap from computed style if flex gap used
      const style = getComputedStyle(trackEl);
      const gap = parseFloat(style.columnGap || style.gap || "0") || 0;

      return cardRect.width + gap;
    }

    function update() {
      const step = getStep();
      const maxIndex = Math.max(0, trackEl.children.length - 1);

      index = clamp(index, 0, maxIndex);
      trackEl.style.transform = `translateX(${-index * step}px)`;
    }

    const cleanups = [];
    cleanups.push(on(window, "resize", update));

    if (prevBtn) cleanups.push(on(prevBtn, "click", () => { index--; update(); }));
    if (nextBtn) cleanups.push(on(nextBtn, "click", () => { index++; update(); }));

    // initial
    update();

    return {
      destroy() { cleanups.forEach((fn) => fn()); }
    };
  }

  // =============================
  // REVIEWS
  // =============================
  function createReviews() {
    const avatar = $("#rvAvatar");
    const nameEl = $("#rvName");
    const dateEl = $("#rvDate");
    const textEl = $("#rvText");
    const starsEl = $("#rvStars");
    const dotsEl = $("#rvDots");
    const prevBtn = $("#rvPrev");
    const nextBtn = $("#rvNext");

    if (!avatar || !nameEl || !dateEl || !textEl || !starsEl || !dotsEl) return null;

    let idx = 0;
    const cleanups = [];

    function renderStars(n) {
      const full = "★".repeat(n);
      const empty = "☆".repeat(5 - n);
      return `<span class="stars">${full}${empty}</span>`;
    }

    function renderDots() {
      dotsEl.innerHTML = HOME_DATA.reviews
        .map((_, i) => `<button class="rv-dot ${i === idx ? "is-active" : ""}" data-i="${i}" type="button" aria-label="dot ${i + 1}"></button>`)
        .join("");

      // dot click
      $all(".rv-dot", dotsEl).forEach((b) => {
        cleanups.push(on(b, "click", () => {
          idx = Number(b.dataset.i || "0");
          update();
        }));
      });
    }

    function update() {
      const r = HOME_DATA.reviews[idx];
      avatar.src = r.avatar;
      nameEl.textContent = r.name;
      dateEl.textContent = r.date;
      textEl.textContent = r.text;
      starsEl.innerHTML = renderStars(r.stars);
      renderDots();
    }

    cleanups.push(on(prevBtn, "click", () => {
      idx = (idx - 1 + HOME_DATA.reviews.length) % HOME_DATA.reviews.length;
      update();
    }));

    cleanups.push(on(nextBtn, "click", () => {
      idx = (idx + 1) % HOME_DATA.reviews.length;
      update();
    }));

    update();

    return { destroy() { cleanups.forEach((fn) => fn()); } };
  }

  // =============================
  // SEARCH BAR (WHERE / DURATION dropdown + WHEN month picker)
  // =============================
  function createSearchBar() {
    const sb = $("#searchBar");
    if (!sb) return null;

    const cleanups = [];

    // --- WHERE / DURATION dropdowns ---
    const selects = $all(".sb-field.sb-select", sb);

    function closeAllDropdowns() {
      selects.forEach((s) => s.classList.remove("open"));
    }

    selects.forEach((field) => {
      const dropdown = $(".sb-dropdown", field);
      const valueEl = $(".sb-value", field);
      if (!dropdown || !valueEl) return;

      cleanups.push(on(field, "click", (e) => {
        // toggle open
        e.stopPropagation();
        const isOpen = field.classList.contains("open");
        closeAllDropdowns();
        if (!isOpen) field.classList.add("open");
      }));

      // option click
      $all(".sb-option", dropdown).forEach((btn) => {
        cleanups.push(on(btn, "click", (e) => {
          e.stopPropagation();
          valueEl.textContent = btn.textContent.trim();
          field.classList.remove("open");
        }));
      });
    });

    // --- WHEN month picker ---
    const whenField = $("#whenField");
    const whenValue = $("#whenValue");
    const monthPop = $("#monthPop");
    const monthGrid = $("#monthGrid");
    const yearTitle = $("#yearTitle");
    const prevYear = $("#prevYear");
    const nextYear = $("#nextYear");

    if (whenField && whenValue && monthPop && monthGrid && yearTitle && prevYear && nextYear) {
      let year = Number(yearTitle.textContent.trim() || "2026");

      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

      function renderMonths() {
        yearTitle.textContent = String(year);
        monthGrid.innerHTML = monthNames
          .map((m, i) => `<button class="mp-month" type="button" data-m="${i}">${m}</button>`)
          .join("");

        $all(".mp-month", monthGrid).forEach((b) => {
          cleanups.push(on(b, "click", (e) => {
            e.stopPropagation();
            const m = Number(b.dataset.m || "0");
            whenValue.textContent = `${monthNames[m]} ${year}`;
            monthPop.setAttribute("aria-hidden", "true");
            whenField.classList.remove("open");
          }));
        });
      }

      function openMonthPop() {
        closeAllDropdowns();
        whenField.classList.add("open");
        monthPop.setAttribute("aria-hidden", "false");
      }
      function closeMonthPop() {
        whenField.classList.remove("open");
        monthPop.setAttribute("aria-hidden", "true");
      }

      cleanups.push(on(whenField, "click", (e) => {
        e.stopPropagation();
        const isOpen = whenField.classList.contains("open");
        if (isOpen) closeMonthPop();
        else openMonthPop();
      }));

      cleanups.push(on(prevYear, "click", (e) => {
        e.stopPropagation();
        year -= 1;
        renderMonths();
      }));

      cleanups.push(on(nextYear, "click", (e) => {
        e.stopPropagation();
        year += 1;
        renderMonths();
      }));

      renderMonths();

      // close month pop when click outside will be handled below
    }

    // click outside -> close all
    cleanups.push(on(document, "click", () => {
      closeAllDropdowns();
      const whenField2 = $("#whenField");
      const monthPop2 = $("#monthPop");
      if (whenField2 && monthPop2) {
        whenField2.classList.remove("open");
        monthPop2.setAttribute("aria-hidden", "true");
      }
    }));

    // FIND NOW button
    const findBtn = $("#findNowBtn");
    if (findBtn) {
      cleanups.push(on(findBtn, "click", () => {
        const where = $("#whereValue")?.textContent?.trim() || "Anywhere";
        const duration = $("#durationValue")?.textContent?.trim() || "Any";
        const when = $("#whenValue")?.textContent?.trim() || "Anytime";

        // demo action
        alert(`Searching:\nWhere: ${where}\nDuration: ${duration}\nWhen: ${when}`);
      }));
    }

    return { destroy() { cleanups.forEach((fn) => fn()); } };
  }

  // =============================
  // PUBLIC API for router
  // =============================
  window.initHome = function initHome() {
    if (homeState.mounted) return;
    homeState.mounted = true;

    // render sections
    renderExoticGrid();
    renderInspirationGrid();
    renderExperienceTrack("expTrack", HOME_DATA.experiences1);
    renderExperienceTrack("expTrack2", HOME_DATA.experiences2);

    // sliders (find buttons near the tracks)
    const expTrack1 = $("#expTrack");
    const exp1Root = expTrack1 ? expTrack1.closest(".exp-slider") : null;
    const prev1 = exp1Root ? $(".exp-prev", exp1Root) : null;
    const next1 = exp1Root ? $(".exp-next", exp1Root) : null;

    const expTrack2 = $("#expTrack2");
    const exp2Root = expTrack2 ? expTrack2.closest(".exp-slider") : null;
    const prev2 = exp2Root ? $(".exp-prev", exp2Root) : null;
    const next2 = exp2Root ? $(".exp-next", exp2Root) : null;

    homeState.slider1 = createTrackSlider(expTrack1, prev1, next1);
    homeState.slider2 = createTrackSlider(expTrack2, prev2, next2);

    // reviews + search
    homeState.review = createReviews();
    homeState.search = createSearchBar();
  };

  window.destroyHome = function destroyHome() {
    // cleanup to avoid duplicated events after route change
    homeState.slider1?.destroy?.();
    homeState.slider2?.destroy?.();
    homeState.review?.destroy?.();
    homeState.search?.destroy?.();

    homeState.slider1 = null;
    homeState.slider2 = null;
    homeState.review = null;
    homeState.search = null;
    homeState.mounted = false;
  };
})();
