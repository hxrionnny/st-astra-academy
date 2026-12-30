(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const data = window.ASTRA_DATA;
  if (!data) return;

  // -----------------------------
  // Mobile navigation
  // -----------------------------
  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");
  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    mainNav.classList.toggle("is-open", !isOpen);
  });
  $$(".main-nav a").forEach((link) => link.addEventListener("click", () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    mainNav?.classList.remove("is-open");
  }));

  // -----------------------------
  // Scroll reveal + active nav
  // -----------------------------
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((element) => revealObserver.observe(element));

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      $$(".main-nav a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  ["world", "characters", "experience"].forEach((id) => {
    const section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
  });

  // -----------------------------
  // Subtle starfield canvas
  // -----------------------------
  const canvas = $("#starfield");
  const ctx = canvas?.getContext("2d");
  let stars = [];
  let canvasWidth = 0;
  let canvasHeight = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resizeStarfield() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    canvas.width = Math.floor(canvasWidth * dpr);
    canvas.height = Math.floor(canvasHeight * dpr);
    canvas.style.width = `${canvasWidth}px`;
    canvas.style.height = `${canvasHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const amount = Math.min(110, Math.floor((canvasWidth * canvasHeight) / 12500));
    stars = Array.from({ length: amount }, () => ({
      x: Math.random() * canvasWidth,
      y: Math.random() * canvasHeight,
      r: Math.random() * 1.35 + 0.25,
      alpha: Math.random() * 0.55 + 0.15,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.012 + 0.003
    }));
  }
  let animationFrame;
  function drawStarfield(time = 0) {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    stars.forEach((star) => {
      const twinkle = reducedMotion ? 1 : 0.6 + Math.sin(time * star.speed + star.phase) * 0.4;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232, 218, 177, ${star.alpha * twinkle})`;
      ctx.fill();
    });
    if (!reducedMotion) animationFrame = requestAnimationFrame(drawStarfield);
  }
  resizeStarfield();
  drawStarfield();
  window.addEventListener("resize", () => {
    cancelAnimationFrame(animationFrame);
    resizeStarfield();
    drawStarfield();
  });

  // -----------------------------
  // Render world topics and zodiac index
  // -----------------------------
  const topicContainer = $("#worldTopics");
  if (topicContainer) {
    topicContainer.innerHTML = data.worldTopics.map((topic, index) => `
      <article class="topic-card reveal" style="--delay:${index * 70}ms">
        <div class="topic-top"><span>${topic.number}</span><b>${topic.symbol}</b></div>
        <div><p>${topic.title}</p><h3>${topic.korean}</h3></div>
        <p class="topic-description">${topic.description}</p>
        <span class="topic-arrow">↗</span>
      </article>
    `).join("");
    $$(".topic-card").forEach((el) => revealObserver.observe(el));
  }
  const worldIntroText = $("#worldIntroText");
  if (worldIntroText) worldIntroText.textContent = data.intro;

  const zodiacGrid = $("#zodiacGrid");
  const zodiacDetail = $("#zodiacDetail");
  if (zodiacGrid) {
    zodiacGrid.innerHTML = data.zodiacs.map((zodiac, index) => `
      <button class="zodiac-tile" data-zodiac="${zodiac.key}" style="--delay:${index * 35}ms" aria-pressed="false">
        <span class="zodiac-symbol">${zodiac.symbol}</span>
        <span class="zodiac-name">${zodiac.name}</span>
        <span class="zodiac-korean">${zodiac.korean}</span>
      </button>
    `).join("");
    $$(".zodiac-tile", zodiacGrid).forEach((button) => {
      button.addEventListener("click", () => {
        const zodiac = data.zodiacs.find((item) => item.key === button.dataset.zodiac);
        $$(".zodiac-tile", zodiacGrid).forEach((tile) => tile.setAttribute("aria-pressed", String(tile === button)));
        if (zodiacDetail && zodiac) {
          zodiacDetail.innerHTML = `<span class="detail-star">${zodiac.symbol}</span><div><small>${zodiac.gem} · SYMBOLIC GEM</small><h4>${zodiac.name} <em>· ${zodiac.korean}</em></h4><p>${zodiac.description}</p><p class="zodiac-meta"><b>대표 속성</b> ${zodiac.domain}<br><b>수호 동물</b> ${zodiac.guardian}</p></div>`;
          zodiacDetail.classList.add("has-selection");
        }
      });
    });
  }

  // -----------------------------
  // Character images (Imgur CDN format fallback)
  // -----------------------------
  function loadImgurImage(image, imageId, alt = "") {
    if (!image || !imageId) return;
    const extensions = ["png", "jpg", "jpeg", "webp", "gif"];
    let attempt = 0;
    image.alt = alt;
    image.onerror = () => {
      attempt += 1;
      if (attempt < extensions.length) {
        image.src = `https://i.imgur.com/${imageId}.${extensions[attempt]}`;
      } else {
        image.classList.add("image-unavailable");
        image.removeAttribute("src");
      }
    };
    image.src = `https://i.imgur.com/${imageId}.${extensions[attempt]}`;
  }

  // -----------------------------
  // Character cards + modal
  // -----------------------------
  const characterGrid = $("#characterGrid");
  const modal = $("#characterModal");
  const modalClose = $("#modalClose");
  const modalBackdrop = $("#modalBackdrop");
  let lastFocusedElement = null;

  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  }[char]));

  function openCharacterModal(character, trigger) {
    if (!modal) return;
    lastFocusedElement = trigger;
    $("#modalCode").textContent = `PERSONNEL FILE · ${character.code}`;
    $("#modalName").textContent = character.name;
    $("#modalAlias").textContent = `${character.korean} / ${character.code}`;
    const details = $("#modalDetails");
    const sections = [
      { label: "성별", value: character.gender ? [character.gender] : [] , kind: "chips" },
      { label: "성격 키워드", value: character.personality || [], kind: "chips" },
      { label: "평상시 외형 · 변신 전", value: character.normalAppearance ? [character.normalAppearance] : [], kind: "text" },
      { label: "변신 후 외형", value: character.transformedAppearance ? [character.transformedAppearance] : [], kind: "text" },
      { label: "능력", value: character.abilities || [], kind: "list" },
      { label: "계약 동물", value: character.contractAnimal ? [character.contractAnimal] : [], kind: "text" }
    ];
    details.innerHTML = sections.map((section) => {
      const values = section.value.filter(Boolean);
      const content = section.kind === "chips"
        ? `<div class="profile-chips">${values.map((value) => `<span>${escapeHTML(value)}</span>`).join("")}</div>`
        : section.kind === "list"
          ? `<ul class="profile-ability-list">${values.map((value) => {
              const splitAt = value.indexOf(" — ");
              const title = splitAt >= 0 ? value.slice(0, splitAt) : value;
              const description = splitAt >= 0 ? value.slice(splitAt + 3) : "";
              return `<li><strong>${escapeHTML(title)}</strong>${description ? ` — ${escapeHTML(description)}` : ""}</li>`;
            }).join("")}</ul>`
          : `<p>${escapeHTML(values[0] || "설정 미기재")}</p>`;
      return `<section class="profile-section"><h4>${escapeHTML(section.label)}</h4>${content}</section>`;
    }).join("");
    const portrait = $("#modalPortrait");
    portrait.innerHTML = `<span>${escapeHTML(character.code.slice(0, 1))}</span>`;
    if (character.imageId) {
      const img = new Image();
      img.onload = () => { portrait.innerHTML = ""; portrait.appendChild(img); };
      loadImgurImage(img, character.imageId, `${character.name} portrait`);
    }
    const meta = $("#modalMeta");
    meta.innerHTML = (character.tags || []).map((tag) => `<span>${escapeHTML(tag)}</span>`).join("");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modalClose?.focus();
  }
  function closeCharacterModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    lastFocusedElement?.focus?.();
  }
  modalClose?.addEventListener("click", closeCharacterModal);
  modalBackdrop?.addEventListener("click", closeCharacterModal);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCharacterModal();
  });

  if (characterGrid) {
    characterGrid.innerHTML = data.characters.map((character, index) => `
      <button class="character-card reveal" data-character="${character.id}" style="--delay:${index * 90}ms">
        <span class="character-card-number">FILE 0${index + 1}</span>
        <span class="character-image-frame">
          <span class="character-image-placeholder">${character.code.slice(0, 1)}</span>
          <img data-imgur-id="${character.imageId || ""}" alt="${character.name}" loading="lazy" />
          <span class="character-image-glow"></span>
        </span>
        <span class="character-card-copy">
          <small>${character.code}</small>
          <strong>${character.name}</strong>
          <em>${character.korean}</em>
          <span class="character-card-keywords">${(character.profileSummary || character.role || "").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</span>
        </span>
        <span class="character-card-more">VIEW RECORD <b>↗</b></span>
      </button>
    `).join("");
    $$(".character-card", characterGrid).forEach((card) => {
      revealObserver.observe(card);
      const image = $("img[data-imgur-id]", card);
      if (image?.dataset.imgurId) loadImgurImage(image, image.dataset.imgurId, image.alt);
      card.addEventListener("click", () => {
        const character = data.characters.find((item) => item.id === card.dataset.character);
        if (character) openCharacterModal(character, card);
      });
    });
  }

  // -----------------------------
  // Experience flow
  // -----------------------------
  const steps = ["stepIntro", "stepMeteorite", "stepReveal", "stepCard"].map((id) => document.getElementById(id));
  const state = { name: "", portraitData: null, portraitImage: null, zodiac: null, ability: null, taps: 0, studentNumber: "" };

  function showStep(targetId) {
    steps.forEach((step) => step?.classList.toggle("hidden", step?.id !== targetId));
    const content = $("#experienceContent");
    if (content) content.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
  }

  const nameInput = $("#studentName");
  const portraitInput = $("#studentPortrait");
  const uploadText = $("#uploadText");
  portraitInput?.addEventListener("change", () => {
    const file = portraitInput.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      uploadText.textContent = "이미지 파일만 선택할 수 있습니다.";
      portraitInput.value = "";
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      uploadText.textContent = "8MB 이하의 이미지를 선택해 주세요.";
      portraitInput.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      state.portraitData = reader.result;
      const img = new Image();
      img.onload = () => { state.portraitImage = img; };
      img.src = reader.result;
      uploadText.textContent = file.name;
    };
    reader.readAsDataURL(file);
  });

  $("#beginAwakening")?.addEventListener("click", () => {
    const name = nameInput?.value.trim();
    if (!name) {
      nameInput?.focus();
      nameInput?.classList.add("input-error");
      window.setTimeout(() => nameInput?.classList.remove("input-error"), 900);
      return;
    }
    state.name = name;
    showStep("stepMeteorite");
  });

  const meteoriteButton = $("#meteoriteButton");
  const tapCount = $("#tapCount");
  const meteoriteHint = $("#meteoriteHint");
  const hints = ["별빛이 희미하게 반응합니다.", "표면에 작은 균열이 생겼습니다.", "안쪽에서 빛이 새어 나옵니다.", "운석이 흔들리기 시작합니다.", "마지막으로 한 번 더 두드려보세요."];
  meteoriteButton?.addEventListener("click", () => {
    if (state.taps >= 5) return;
    state.taps += 1;
    meteoriteButton.classList.remove("crack-1", "crack-2", "crack-3", "crack-4", "is-burst");
    meteoriteButton.classList.add(`crack-${Math.min(state.taps, 4)}`);
    if (tapCount) tapCount.textContent = `TAP THE METEORITE · ${state.taps} / 5`;
    if (meteoriteHint) meteoriteHint.textContent = hints[state.taps - 1];
    if (state.taps >= 5) {
      meteoriteButton.classList.add("is-burst");
      if (meteoriteHint) meteoriteHint.textContent = "별이 깨어났습니다.";
      window.setTimeout(revealDestiny, reducedMotion ? 100 : 950);
    }
  });

  function revealDestiny() {
    const zodiac = data.zodiacs[Math.floor(Math.random() * data.zodiacs.length)];
    const abilityPool = data.abilities[zodiac.key] || [];
    const ability = abilityPool.length ? abilityPool[Math.floor(Math.random() * abilityPool.length)] : null;
    state.zodiac = zodiac;
    state.ability = ability;
    $("#revealedZodiac").textContent = `${zodiac.name} · ${zodiac.korean}`;
    $("#revealedSymbol").textContent = zodiac.symbol;
    $("#revealedAbilityType").textContent = ability?.type || "분류 미등록";
    $("#revealedAbility").textContent = ability?.name || "능력 정보 준비 중";
    $("#abilityDescription").textContent = ability?.description || "이 별자리의 체험용 능력 후보가 아직 등록되지 않았습니다.";
    showStep("stepReveal");
  }

  $("#toStudentCard")?.addEventListener("click", () => {
    state.studentNumber = `AST-${Math.floor(100000 + Math.random() * 900000)}`;
    $("#cardName").textContent = state.name;
    $("#cardZodiac").textContent = `${state.zodiac?.name || "—"} / ${state.zodiac?.korean || "—"}`;
    $("#cardAbility").textContent = state.ability?.name || "RECORD PENDING";
    $("#cardAbilityClass").textContent = state.ability?.type || "EXPERIENCE ABILITY";
    $("#cardNumber").textContent = state.studentNumber;
    const cardPortrait = $("#cardPortrait");
    cardPortrait.innerHTML = state.portraitData ? `<img src="${state.portraitData}" alt="student portrait" />` : "<span>✧</span>";
    showStep("stepCard");
  });

  $("#restartExperience")?.addEventListener("click", () => {
    state.name = "";
    state.portraitData = null;
    state.portraitImage = null;
    state.zodiac = null;
    state.ability = null;
    state.taps = 0;
    state.studentNumber = "";
    if (nameInput) nameInput.value = "";
    if (portraitInput) portraitInput.value = "";
    if (uploadText) uploadText.textContent = "이미지를 선택해 주세요";
    meteoriteButton?.classList.remove("crack-1", "crack-2", "crack-3", "crack-4", "is-burst");
    if (tapCount) tapCount.textContent = "TAP THE METEORITE · 0 / 5";
    if (meteoriteHint) meteoriteHint.textContent = "별빛이 희미하게 반응합니다.";
    showStep("stepIntro");
  });

  // -----------------------------
  // Draw and download actual PNG ID card
  // -----------------------------
  function roundedRect(context, x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
  }
  function drawImageCover(context, image, x, y, width, height) {
    const scale = Math.max(width / image.width, height / image.height);
    const sw = width / scale;
    const sh = height / scale;
    const sx = (image.width - sw) / 2;
    const sy = (image.height - sh) / 2;
    context.drawImage(image, sx, sy, sw, sh, x, y, width, height);
  }
  function downloadStudentCard() {
    const output = document.createElement("canvas");
    output.width = 900;
    output.height = 1260;
    const c = output.getContext("2d");
    if (!c) return;

    const bg = c.createLinearGradient(0, 0, 900, 1260);
    bg.addColorStop(0, "#111a36");
    bg.addColorStop(0.56, "#182344");
    bg.addColorStop(1, "#090f23");
    c.fillStyle = bg;
    c.fillRect(0, 0, 900, 1260);

    // Soft celestial glow
    const glow = c.createRadialGradient(690, 390, 20, 690, 390, 550);
    glow.addColorStop(0, "rgba(194,165,104,.22)");
    glow.addColorStop(1, "rgba(194,165,104,0)");
    c.fillStyle = glow;
    c.fillRect(0, 0, 900, 1260);

    // Double antique-gold frame
    c.strokeStyle = "#b99d68";
    c.lineWidth = 4;
    roundedRect(c, 30, 30, 840, 1200, 20); c.stroke();
    c.strokeStyle = "rgba(224,204,157,.5)";
    c.lineWidth = 1.5;
    roundedRect(c, 47, 47, 806, 1166, 14); c.stroke();

    c.textAlign = "center";
    c.fillStyle = "#e5d2a5";
    c.font = "600 31px Georgia, serif";
    c.fillText("✧  ST. ASTRA ACADEMY  ✧", 450, 112);
    c.fillStyle = "rgba(229,210,165,.68)";
    c.font = "18px Georgia, serif";
    c.fillText("STUDENT IDENTIFICATION", 450, 151);
    c.strokeStyle = "rgba(185,157,104,.7)";
    c.beginPath(); c.moveTo(110, 185); c.lineTo(790, 185); c.stroke();

    // Portrait frame
    const px = 100, py = 260, pw = 310, ph = 440;
    c.fillStyle = "#d7c39a";
    c.fillRect(px - 7, py - 7, pw + 14, ph + 14);
    c.fillStyle = "#0d142b";
    c.fillRect(px, py, pw, ph);
    if (state.portraitImage) {
      c.save();
      c.beginPath(); c.rect(px, py, pw, ph); c.clip();
      drawImageCover(c, state.portraitImage, px, py, pw, ph);
      c.restore();
    } else {
      c.textAlign = "center"; c.fillStyle = "#d2bd8c";
      c.font = "120px Georgia, serif"; c.fillText("✧", px + pw / 2, py + ph / 2 + 40);
    }

    // Profile information
    const ix = 470;
    c.textAlign = "left";
    c.fillStyle = "#bda879";
    c.font = "20px Georgia, serif";
    c.fillText("STUDENT NAME", ix, 300);
    c.fillStyle = "#f2ead6";
    c.font = "600 38px 'Noto Serif KR', Georgia, serif";
    c.fillText(state.name.slice(0, 13), ix, 355);

    c.fillStyle = "#bda879"; c.font = "20px Georgia, serif";
    c.fillText("CONSTELLATION", ix, 450);
    c.fillStyle = "#f2ead6"; c.font = "600 33px Georgia, serif";
    c.fillText(state.zodiac?.name || "—", ix, 500);
    c.font = "24px 'Noto Serif KR', Georgia, serif";
    c.fillText(state.zodiac?.korean || "—", ix, 540);

    c.fillStyle = "#bda879"; c.font = "20px Georgia, serif";
    c.fillText("AWAKENED ABILITY", ix, 625);
    c.fillStyle = "#d8bd82"; c.font = "18px 'Noto Serif KR', Georgia, serif";
    c.fillText(state.ability?.type || "체험용 능력", ix, 657);
    c.fillStyle = "#f2ead6"; c.font = "600 27px 'Noto Serif KR', Georgia, serif";
    const abilityName = state.ability?.name || "기록 대기 중";
    c.fillText(abilityName, ix, 700, 350);

    c.strokeStyle = "rgba(185,157,104,.7)";
    c.beginPath(); c.moveTo(100, 780); c.lineTo(800, 780); c.stroke();
    c.textAlign = "left";
    c.fillStyle = "#bda879"; c.font = "19px Georgia, serif";
    c.fillText("ACADEMY RECORD NUMBER", 110, 850);
    c.fillStyle = "#f2ead6"; c.font = "600 34px Georgia, serif";
    c.fillText(state.studentNumber || "AST-000000", 110, 905);

    // Constellation-like decorative dots
    c.strokeStyle = "rgba(220,198,148,.5)"; c.lineWidth = 2;
    const points = [[650, 850], [710, 820], [770, 875], [730, 940], [650, 970]];
    c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    points.forEach(([x, y], i) => { c.beginPath(); c.arc(x, y, i === 2 ? 8 : 5, 0, Math.PI * 2); c.fillStyle = "#e0c68d"; c.fill(); });

    c.textAlign = "center";
    c.fillStyle = "rgba(229,210,165,.8)";
    c.font = "14px Georgia, serif";
    c.fillText("FAN EXPERIENCE ONLY · NOT CANON", 450, 1082);
    c.font = "22px Georgia, serif";
    c.fillText("THE STARS REMEMBER YOUR NAME", 450, 1120);
    c.font = "18px Georgia, serif";
    c.fillText("✧  ST. ASTRA ACADEMY  ✧", 450, 1165);

    const link = document.createElement("a");
    link.download = `ST-ASTRA-STUDENT-${(state.name || "STUDENT").replace(/[^a-z0-9가-힣_-]/gi, "-")}.png`;
    link.href = output.toDataURL("image/png");
    link.click();
  }
  $("#downloadCard")?.addEventListener("click", downloadStudentCard);
})();
