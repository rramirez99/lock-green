(() => {
  // 1. Mobile Navigation Toggle
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Scroll Reveal Animation
  const revealEls = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => entry.target.classList.add("is-visible"), delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  revealEls.forEach((el) => observer.observe(el));

  // 3. Subtle 3D Tilt on Hero Hardware Stage
  const heroStage = document.getElementById("heroStage");
  if (heroStage && window.matchMedia("(pointer: fine)").matches) {
    heroStage.addEventListener("mousemove", (e) => {
      const rect = heroStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroStage.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${-y * 4}deg)`;
    });
    heroStage.addEventListener("mouseleave", () => {
      heroStage.style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg)";
    });
  }

  // 4. Interactive Night Vision Comparison Slider + Live Clock
  const viewport = document.getElementById("compareViewport");
  const beforeLayer = document.getElementById("compareBefore");
  const divider = document.getElementById("compareDivider");
  const aiOverlay = document.getElementById("aiOverlay");
  const toggleAiBoxes = document.getElementById("toggleAiBoxes");
  const btnSnapLockGreen = document.getElementById("btnSnapLockGreen");
  const btnSnapSplit = document.getElementById("btnSnapSplit");
  const visorClock = document.getElementById("visorClock");

  let sliderPercent = 50;

  function setSlider(pct) {
    sliderPercent = Math.max(0, Math.min(100, pct));
    if (beforeLayer) {
      beforeLayer.style.clipPath = `inset(0 ${100 - sliderPercent}% 0 0)`;
    }
    if (divider) {
      divider.style.left = `${sliderPercent}%`;
      divider.setAttribute("aria-valuenow", String(Math.round(sliderPercent)));
    }
  }

  if (viewport && divider) {
    let dragging = false;

    const updateFromClientX = (clientX) => {
      const rect = viewport.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setSlider(pct);
    };

    viewport.addEventListener("pointerdown", (e) => {
      dragging = true;
      viewport.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });

    viewport.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });

    viewport.addEventListener("pointerup", () => {
      dragging = false;
    });

    divider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") setSlider(sliderPercent - 5);
      if (e.key === "ArrowRight") setSlider(sliderPercent + 5);
    });
  }

  if (toggleAiBoxes && aiOverlay) {
    toggleAiBoxes.addEventListener("click", () => {
      const active = toggleAiBoxes.classList.toggle("active");
      toggleAiBoxes.setAttribute("aria-pressed", String(active));
      aiOverlay.classList.toggle("hidden", !active);
    });
  }

  if (btnSnapLockGreen) {
    btnSnapLockGreen.addEventListener("click", () => setSlider(0));
  }
  if (btnSnapSplit) {
    btnSnapSplit.addEventListener("click", () => setSlider(50));
  }

  if (visorClock) {
    let seconds = 3 * 3600 + 14 * 60 + 22;
    setInterval(() => {
      seconds = (seconds + 1) % 86400;
      const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
      const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
      const s = String(seconds % 60).padStart(2, "0");
      visorClock.textContent = `${h}:${m}:${s} AM`;
    }, 1000);
  }

  // 5. Real Catalog Brand + Type + Live Search Filters
  const brandTabs = document.querySelectorAll("#brandFilterTabs .filter-tab");
  const typeChips = document.querySelectorAll("#typeFilterChips .type-chip");
  const catalogSearch = document.getElementById("catalogSearch");
  const productCards = document.querySelectorAll(".product-card");
  const catalogCount = document.getElementById("catalogCount");
  const catalogEmpty = document.getElementById("catalogEmpty");
  const resetCatalogBtn = document.getElementById("resetCatalogBtn");

  const catalogState = {
    brand: "all",
    type: "all",
    query: "",
  };

  function applyCatalogFilters() {
    let visible = 0;
    const q = catalogState.query.trim().toLowerCase();

    productCards.forEach((card) => {
      const cardBrand = card.dataset.brand || "";
      const cardTypes = (card.dataset.types || "").split(" ");
      const cardSearch = (card.dataset.search || "").toLowerCase();

      const matchBrand = catalogState.brand === "all" || cardBrand === catalogState.brand;
      const matchType = catalogState.type === "all" || cardTypes.includes(catalogState.type);
      const matchQuery = !q || cardSearch.includes(q) || card.textContent.toLowerCase().includes(q);

      const show = matchBrand && matchType && matchQuery;
      card.classList.toggle("is-hidden", !show);
      if (show) {
        visible += 1;
        card.classList.add("is-visible");
      }
    });

    if (catalogCount) {
      catalogCount.textContent = `${visible} ${visible === 1 ? "modelo" : "modelos"}`;
    }
    if (catalogEmpty) {
      catalogEmpty.hidden = visible > 0;
    }
  }

  function selectCatalogBrand(brand) {
    catalogState.brand = brand;
    brandTabs.forEach((t) => {
      const isMatch = t.dataset.brand === brand;
      t.classList.toggle("active", isMatch);
      t.setAttribute("aria-selected", String(isMatch));
    });
    applyCatalogFilters();
  }

  brandTabs.forEach((tab) => {
    tab.addEventListener("click", () => selectCatalogBrand(tab.dataset.brand));
  });

  typeChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      typeChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      catalogState.type = chip.dataset.type;
      applyCatalogFilters();
    });
  });

  if (catalogSearch) {
    catalogSearch.addEventListener("input", () => {
      catalogState.query = catalogSearch.value;
      applyCatalogFilters();
    });
  }

  if (resetCatalogBtn) {
    resetCatalogBtn.addEventListener("click", () => {
      catalogState.brand = "all";
      catalogState.type = "all";
      catalogState.query = "";
      if (catalogSearch) catalogSearch.value = "";
      selectCatalogBrand("all");
      typeChips.forEach((c) => c.classList.toggle("active", c.dataset.type === "all"));
      applyCatalogFilters();
    });
  }

  // Brand ribbon & footer links jump cleanly to filtered catalog
  document.querySelectorAll("[data-jump-brand]").forEach((el) => {
    el.addEventListener("click", () => {
      selectCatalogBrand(el.dataset.jumpBrand);
      const sec = document.getElementById("camaras");
      if (sec) sec.scrollIntoView({ behavior: "smooth" });
    });
  });

  // 6. Interactive System Configurator (by City, Brand, Property, Solar, DVR/NVR)
  const configState = {
    city: "Caracas",
    brand: "imou",
    space: "casa",
    outdoor: 2,
    indoor: 1,
    solar: true,
    hub: true,
  };

  const brandCatalog = {
    imou: {
      badge: "IMOU Original",
      outdoorName: "IMOU Cruiser Dual 2 Exterior",
      outdoorSolarName: "IMOU Cell / Cruiser + Respaldo Solar",
      indoorName: "IMOU Ranger 2C 360°",
      hubName: "Grabador NVR IMOU / HDD 1TB",
      outdoorPrice: 95,
      solarExtra: 35,
      indoorPrice: 55,
      hubPrice: 165,
    },
    ezviz: {
      badge: "EZVIZ Original",
      outdoorName: "EZVIZ H8c Pro 2K+ Exterior",
      outdoorSolarName: "EZVIZ EB3 / CB8 + Panel Solar",
      indoorName: "EZVIZ C6N / H6c 360°",
      hubName: "Grabador NVR EZVIZ / HDD 1TB",
      outdoorPrice: 105,
      solarExtra: 45,
      indoorPrice: 59,
      hubPrice: 170,
    },
    hikvision: {
      badge: "Hikvision / HiLook",
      outdoorName: "Hikvision ColorVu Exterior IP67",
      outdoorSolarName: "Hikvision ColorVu + Respaldo UPS",
      indoorName: "HiLook Domo Interior",
      hubName: "DVR / NVR Hikvision + HDD 1TB",
      outdoorPrice: 89,
      solarExtra: 30,
      indoorPrice: 52,
      hubPrice: 175,
    },
    dahua: {
      badge: "Dahua WizSense",
      outdoorName: "Dahua TiOC 2.0 Full-Color",
      outdoorSolarName: "Dahua TiOC 2.0 + Respaldo UPS",
      indoorName: "Dahua Hero A1 360°",
      hubName: "XVR / NVR Dahua + HDD 1TB",
      outdoorPrice: 98,
      solarExtra: 32,
      indoorPrice: 58,
      hubPrice: 175,
    },
  };

  const cityDetails = {
    Caracas: "Instalación certificada en Caracas (sede Las Mercedes) en 24–48 h",
    Maracay: "Instalación certificada en Maracay en 24–48 h · Garantía directa",
    Charallave: "Instalación certificada en Charallave y Valles del Tuy en 24–48 h",
  };

  const spaceNames = {
    casa: "Pack Residencia",
    depto: "Pack Departamento",
    negocio: "Pack Negocio Pro",
  };

  const outdoorEl = document.getElementById("outdoorCount");
  const indoorEl = document.getElementById("indoorCount");
  const solarToggle = document.getElementById("solarToggle");
  const hubToggle = document.getElementById("hubToggle");
  const summaryTitle = document.getElementById("summaryTitle");
  const summaryList = document.getElementById("summaryList");
  const summaryPrice = document.getElementById("summaryPrice");
  const ecoBadge = document.getElementById("ecoBadge");
  const summaryCityNote = document.getElementById("summaryCityNote");
  const configQuoteBtn = document.getElementById("configQuoteBtn");
  const clientCitySelect = document.getElementById("clientCity");

  function renderConfigurator() {
    if (outdoorEl) outdoorEl.textContent = String(configState.outdoor);
    if (indoorEl) indoorEl.textContent = String(configState.indoor);

    const b = brandCatalog[configState.brand];
    const outdoorUnit = b.outdoorPrice + (configState.solar ? b.solarExtra : 0);
    const outdoorLabel = configState.solar ? b.outdoorSolarName : b.outdoorName;

    const items = [];
    let total = 0;

    if (configState.outdoor > 0) {
      const sub = configState.outdoor * outdoorUnit;
      total += sub;
      items.push([`${configState.outdoor}× ${outdoorLabel}`, `$${sub}`]);
    }
    if (configState.indoor > 0) {
      const sub = configState.indoor * b.indoorPrice;
      total += sub;
      items.push([`${configState.indoor}× ${b.indoorName}`, `$${sub}`]);
    }
    if (configState.hub) {
      total += b.hubPrice;
      items.push([`1× ${b.hubName}`, `$${b.hubPrice}`]);
    }
    items.push(["App oficial + Asesoría Ing. Steven Arias", "Incluido"]);

    if (summaryTitle) summaryTitle.textContent = `${spaceNames[configState.space]} · ${configState.city}`;
    if (summaryList) {
      summaryList.innerHTML = items
        .map(([label, price]) => `<li><span>${label}</span><strong>${price}</strong></li>`)
        .join("");
    }
    if (summaryPrice) summaryPrice.textContent = `~$${total.toLocaleString("en-US")}`;
    if (ecoBadge) ecoBadge.textContent = b.badge;
    if (summaryCityNote) summaryCityNote.textContent = cityDetails[configState.city];
  }

  document.querySelectorAll("#citySelector .select-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#citySelector .select-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      configState.city = pill.dataset.city;
      if (clientCitySelect) clientCitySelect.value = configState.city;
      renderConfigurator();
    });
  });

  document.querySelectorAll("#brandSelector .select-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#brandSelector .select-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      configState.brand = pill.dataset.brand;
      renderConfigurator();
    });
  });

  document.querySelectorAll("#spaceSelector .select-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#spaceSelector .select-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      configState.space = pill.dataset.space;
      if (configState.space === "depto") {
        configState.outdoor = 1;
        configState.indoor = 1;
      } else if (configState.space === "casa") {
        configState.outdoor = 2;
        configState.indoor = 1;
      } else {
        configState.outdoor = 4;
        configState.indoor = 2;
      }
      renderConfigurator();
    });
  });

  document.querySelectorAll(".step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.step;
      const delta = Number(btn.dataset.delta);
      const next = Math.max(0, Math.min(16, configState[key] + delta));
      if (key === "outdoor" && next === 0 && configState.indoor === 0) return;
      if (key === "indoor" && next === 0 && configState.outdoor === 0) return;
      configState[key] = next;
      renderConfigurator();
    });
  });

  if (solarToggle) {
    solarToggle.addEventListener("change", () => {
      configState.solar = solarToggle.checked;
      renderConfigurator();
    });
  }
  if (hubToggle) {
    hubToggle.addEventListener("change", () => {
      configState.hub = hubToggle.checked;
      renderConfigurator();
    });
  }

  renderConfigurator();

  // 7. Quote Modal -> Direct WhatsApp (+58 412-5664964) & Toast
  const modal = document.getElementById("quoteModal");
  const modalClose = document.getElementById("modalClose");
  const selectedPlanInput = document.getElementById("selectedPlan");
  const quoteForm = document.getElementById("quoteForm");
  const toast = document.getElementById("toast");

  function openModal(planText) {
    if (!modal) return;
    if (selectedPlanInput) selectedPlanInput.value = planText;
    if (clientCitySelect) clientCitySelect.value = configState.city;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 4500);
  }

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.openModal));
  });

  if (configQuoteBtn) {
    configQuoteBtn.addEventListener("click", () => {
      const b = brandCatalog[configState.brand];
      const summary = `${spaceNames[configState.space]} ${b.badge} · ${configState.city} (${configState.outdoor} ext, ${configState.indoor} int${configState.solar ? ", Solar/UPS" : ""})`;
      openModal(summary);
    });
  }

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  if (quoteForm) {
    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("clientName").value.trim();
      const phone = document.getElementById("clientPhone").value.trim();
      const city = clientCitySelect ? clientCitySelect.value : configState.city;
      const plan = selectedPlanInput ? selectedPlanInput.value : "Cámaras Lock Green";

      const msg = `Hola Distribuidora Lock Green, soy ${name} (${city}). Quiero cotizar: ${plan}. Mi teléfono: ${phone}.`;
      const waUrl = `https://wa.me/584125664964?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");

      closeModal();
      quoteForm.reset();
      showToast(`Abriendo WhatsApp directo de Lock Green (${city})...`);
    });
  }
})();
