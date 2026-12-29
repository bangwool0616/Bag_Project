(function () {
  const rail = document.getElementById("rail");
  const panoramaView = document.getElementById("panoramaView");
  const indexView = document.getElementById("indexView");
  const infoView = document.getElementById("infoView");
  const navLinks = document.querySelectorAll(".nav-link");

  const frameCounter = document.getElementById("frameCounter");
  const hudTitle = document.getElementById("hudTitle");
  const hudSub = document.getElementById("hudSub");
  const hudTag = document.getElementById("hudTag");
  const progressFill = document.getElementById("progressFill");

  const indexList = document.getElementById("indexList");
  const indexPreview = document.getElementById("indexPreview");
  const previewFrame = document.getElementById("previewFrame");

  const cursor = document.getElementById("cursor");
  const cursorLabel = document.getElementById("cursorLabel");

  // 모바일/터치 감지 헬퍼
  const isMobileView = () => window.matchMedia("(max-width: 720px)").matches;
  const isTouchDevice = () =>
    window.matchMedia("(hover: none) and (pointer: coarse)").matches || isMobileView();
  let revealedIdx = -1;

  function syncHudSub() {
    if (!hudSub) return;
    if (isTouchDevice()) {
      hudSub.textContent = revealedIdx >= 0 ? "tap again to open detail" : "tap to reveal bag · scroll down";
    } else {
      hudSub.textContent = "hover to reveal bag · drag or scroll";
    }
  }

  function clearMobileReveals() {
    revealedIdx = -1;
    rail.querySelectorAll(".frame.is-revealed").forEach((node) => {
      node.classList.remove("is-revealed");
    });
    syncHudSub();
  }

  // 프레임별 레이어 마스크 상태 (뒤의 선명한 가방 사진 노출 반경·위치 스무딩)
  const frameStates = [];

  // Viewer
  const viewer = document.getElementById("viewer");
  const viewerClose = document.getElementById("viewerClose");
  const viewerMedia = document.getElementById("viewerMedia");
  const viewerNum = document.getElementById("viewerNum");
  const viewerTitle = document.getElementById("viewerTitle");
  const viewerNote = document.getElementById("viewerNote");
  const viewerSpecs = document.getElementById("viewerSpecs");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const modeToggle = document.getElementById("modeToggle");
  const focusToggle = document.getElementById("focusToggle");

  const pad = (n) => String(n).padStart(2, "0");
  const isVideo = (src) => /\.(mp4|webm|mov)$/i.test(src || "");

  let activeMode = "panorama";
  let activeIndex = 0;
  let viewerShowsBag = true;

  // 관성 수평 스크롤 상태
  let currentX = 0;
  let targetX = 0;
  let maxScroll = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartTarget = 0;
  let dragMoved = false;

  // 커서 이탈 시 랜덤 컬러 픽셀 파편 캔버스
  const burstCanvas = document.createElement("canvas");
  burstCanvas.className = "pixel-burst-canvas";
  burstCanvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(burstCanvas);
  const burstCtx = burstCanvas.getContext("2d");
  const pixelParticles = [];
  let shatterTimer = null;

  function resizeBurstCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    burstCanvas.width = Math.floor(window.innerWidth * dpr);
    burstCanvas.height = Math.floor(window.innerHeight * dpr);
    burstCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnPixelBurst(x, y) {
    const count = 38;
    for (let i = 0; i < count; i++) {
      const spawnAngle = Math.random() * Math.PI * 2;
      const spawnRadius = Math.sqrt(Math.random()) * 26;
      const sx = x + Math.cos(spawnAngle) * spawnRadius;
      const sy = y + Math.sin(spawnAngle) * spawnRadius;
      const outAngle = spawnAngle + (Math.random() - 0.5) * 0.85;
      const speed = 2.2 + Math.random() * 5.8;
      const size = 4 + Math.floor(Math.random() * 6);
      const hue = Math.floor(Math.random() * 360);
      const sat = 78 + Math.floor(Math.random() * 20);
      const light = 50 + Math.floor(Math.random() * 18);
      pixelParticles.push({
        x: sx,
        y: sy,
        vx: Math.cos(outAngle) * speed,
        vy: Math.sin(outAngle) * speed - (0.6 + Math.random() * 1.4),
        size,
        color: `hsla(${hue}, ${sat}%, ${light}%, 0.92)`,
        life: 1,
        decay: 0.02 + Math.random() * 0.022,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.28,
      });
    }

    cursor.classList.add("is-shatter");
    if (shatterTimer) clearTimeout(shatterTimer);
    shatterTimer = setTimeout(() => {
      cursor.classList.remove("is-shatter");
    }, 110);
  }

  function updatePixelBurst() {
    if (!pixelParticles.length) return;
    burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = pixelParticles.length - 1; i >= 0; i--) {
      const p = pixelParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94;
      p.vy = p.vy * 0.94 + 0.14;
      p.rot += p.vRot;
      p.life -= p.decay;
      if (p.life <= 0) {
        pixelParticles.splice(i, 1);
        continue;
      }
      const s = p.size * (0.4 + 0.6 * p.life);
      burstCtx.save();
      burstCtx.globalAlpha = Math.max(0, p.life);
      burstCtx.translate(p.x, p.y);
      burstCtx.rotate(p.rot);
      burstCtx.fillStyle = p.color;
      burstCtx.fillRect(-s / 2, -s / 2, s, s);
      burstCtx.restore();
    }
    if (!pixelParticles.length) {
      burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  // 커서 스무딩
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let curX = mouseX;
  let curY = mouseY;

  function setCursor(mode, label = "") {
    const wasHover = cursor.classList.contains("is-hover");
    const nextHover = mode === "hover";
    if (wasHover && !nextHover) {
      spawnPixelBurst(curX, curY);
    }
    cursor.classList.toggle("is-hover", nextHover);
    cursor.classList.toggle("is-drag", mode === "drag");
    cursor.classList.toggle("is-lens", mode === "lens");
    cursorLabel.textContent = label;
  }

  function closeAllReveals() {
    frameStates.forEach((st) => {
      st.targetR = 0;
    });
  }

  function backMediaMarkup(item) {
    const src = item.media;
    if (src) {
      if (isVideo(src)) {
        return `<video class="frame-media" src="${src}" ${item.poster ? `poster="${item.poster}"` : ""} autoplay muted loop playsinline></video>`;
      }
      return `<img class="frame-media" src="${src}" alt="${item.title} bag" />`;
    }
    return `<div class="frame-surface" style="--bg:${item.bg}"></div>`;
  }

  function baseMediaMarkup(item) {
    const src = item.modelMedia || item.media;
    if (src) {
      if (isVideo(src)) {
        return `<video class="frame-media" src="${src}" ${item.poster ? `poster="${item.poster}"` : ""} autoplay muted loop playsinline></video>`;
      }
      return `<img class="frame-media" src="${src}" alt="${item.title}" />`;
    }
    return `<div class="frame-surface" style="--bg:${item.bg}"></div>`;
  }

  // 1) 파노라마 프레임 렌더링
  function renderRail() {
    frameStates.length = 0;
    rail.innerHTML = ARCHIVE_ITEMS.map(
      (item, idx) => `
        <article class="frame ${item.ratio}" data-idx="${idx}" style="--y-offset:${item.yOffset}px">
          <div class="frame-box">
            <div class="frame-back">${backMediaMarkup(item)}</div>
            <div class="frame-base">
              <div class="frame-base-blur">${baseMediaMarkup(item)}</div>
              <div class="frame-base-sharp">${baseMediaMarkup(item)}</div>
            </div>
            <div class="frame-glow" style="--glow:${item.glow}"></div>
          </div>
          <div class="frame-meta">
            <strong>${item.title}</strong>
            <span class="frame-num">${item.num}</span>
          </div>
        </article>
      `
    ).join("");

    rail.querySelectorAll(".frame").forEach((el) => {
      const idx = Number(el.dataset.idx);
      const box = el.querySelector(".frame-box");
      const item = ARCHIVE_ITEMS[idx];
      const state = { box, mx: 0, my: 0, targetMx: 0, targetMy: 0, r: 0, targetR: 0 };
      frameStates.push(state);

      box.addEventListener("mouseenter", (e) => {
        if (isTouchDevice()) return;
        const rect = box.getBoundingClientRect();
        state.mx = e.clientX - rect.left;
        state.my = e.clientY - rect.top;
        state.targetMx = state.mx;
        state.targetMy = state.my;
        state.targetR = 112;
        box.style.setProperty("--mx", `${state.mx.toFixed(1)}px`);
        box.style.setProperty("--my", `${state.my.toFixed(1)}px`);
        setCursor("lens", "");
        hudTitle.textContent = item.title;
        hudTag.textContent = `${item.category.toUpperCase()} / ${item.year}`;
      });

      box.addEventListener("mousemove", (e) => {
        if (isTouchDevice()) return;
        const rect = box.getBoundingClientRect();
        state.targetMx = e.clientX - rect.left;
        state.targetMy = e.clientY - rect.top;
        const px = ((e.clientX - rect.left) / rect.width - 0.5) * -10;
        const py = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
        box.style.setProperty("--px", `${px.toFixed(2)}px`);
        box.style.setProperty("--py", `${py.toFixed(2)}px`);
      });

      box.addEventListener("mouseleave", () => {
        if (isTouchDevice()) return;
        state.targetR = 0;
        setCursor("");
        box.style.setProperty("--px", "0px");
        box.style.setProperty("--py", "0px");
      });

      el.addEventListener("click", () => {
        if (dragMoved) return;
        if (isTouchDevice()) {
          if (revealedIdx !== idx) {
            rail.querySelectorAll(".frame.is-revealed").forEach((node) => {
              node.classList.remove("is-revealed");
            });
            el.classList.add("is-revealed");
            revealedIdx = idx;
            hudTitle.textContent = item.title;
            hudTag.textContent = `${item.category.toUpperCase()} / ${item.year}`;
            syncHudSub();
            return;
          }
          clearMobileReveals();
        }
        openViewer(idx);
      });
    });

    recalcBounds();
  }

  function recalcBounds() {
    maxScroll = Math.max(0, rail.scrollWidth - window.innerWidth);
    targetX = Math.max(0, Math.min(targetX, maxScroll));
  }

  // 2) 인덱스 뷰 렌더링 (마우스 따라다니는 단독 가방 프리뷰)
  function renderIndex() {
    indexList.innerHTML = ARCHIVE_ITEMS.map(
      (item, idx) => `
        <button class="index-row" data-idx="${idx}">
          <span class="num">${item.num}</span>
          <span class="title">${item.title}</span>
          <span class="cat">${item.category}</span>
          <span class="year">${item.year}</span>
        </button>
      `
    ).join("");

    indexList.querySelectorAll(".index-row").forEach((row) => {
      const idx = Number(row.dataset.idx);
      const item = ARCHIVE_ITEMS[idx];

      row.addEventListener("mouseenter", () => {
        setCursor("hover", "");
        previewFrame.style.backgroundImage = item.media
          ? `url("${item.media}")`
          : item.bg;
        indexPreview.classList.add("is-visible");
      });

      row.addEventListener("mouseleave", () => {
        setCursor("");
        indexPreview.classList.remove("is-visible");
      });

      row.addEventListener("click", () => openViewer(idx));
    });
  }

  // 모드 전환
  navLinks.forEach((btn) => {
    btn.addEventListener("mouseenter", () => setCursor("hover", ""));
    btn.addEventListener("mouseleave", () => setCursor(""));
    btn.addEventListener("click", () => {
      const mode = btn.dataset.mode;
      activeMode = mode;
      navLinks.forEach((b) => b.classList.toggle("active", b === btn));
      panoramaView.classList.toggle("is-active", mode === "panorama");
      indexView.classList.toggle("is-active", mode === "index");
      infoView.classList.toggle("is-active", mode === "about");
      closeAllReveals();
      clearMobileReveals();
      if (mode !== "index") indexPreview.classList.remove("is-visible");
    });
  });

  // 휠 스크롤 → 데스크톱에서는 부드러운 수평 관성 이동, 모바일은 기본 세로 스크롤 유지
  window.addEventListener(
    "wheel",
    (e) => {
      if (isMobileView() || activeMode !== "panorama" || viewer.classList.contains("open")) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      targetX = Math.max(0, Math.min(maxScroll, targetX + delta * 1.15));
    },
    { passive: false }
  );

  // 드래그로 릴 밀기 (데스크톱 전용)
  panoramaView.addEventListener("pointerdown", (e) => {
    if (isMobileView() || activeMode !== "panorama" || viewer.classList.contains("open")) return;
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartTarget = targetX;
    setCursor("drag");
    closeAllReveals();
  });

  window.addEventListener("pointermove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (isDragging) {
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) dragMoved = true;
      targetX = Math.max(0, Math.min(maxScroll, dragStartTarget - dx * 1.4));
    }
  });

  window.addEventListener("pointerup", () => {
    if (!isDragging) return;
    isDragging = false;
    setCursor("");
    setTimeout(() => {
      dragMoved = false;
    }, 30);
  });

  // 풀스크린 뷰어
  function renderViewerContent() {
    const item = ARCHIVE_ITEMS[activeIndex];
    const src = viewerShowsBag ? item.media : (item.modelMedia || item.media);
    viewerMedia.innerHTML = `<img src="${src}" alt="${item.title}" />`;
    modeToggle.textContent = viewerShowsBag ? "model view" : "bag view";
  }

  function openViewer(idx) {
    activeIndex = (idx + ARCHIVE_ITEMS.length) % ARCHIVE_ITEMS.length;
    const item = ARCHIVE_ITEMS[activeIndex];
    viewerShowsBag = true;
    viewerMedia.classList.add("is-sharp");
    focusToggle.textContent = "soft";

    renderViewerContent();
    viewerNum.textContent = item.num;
    viewerTitle.textContent = item.title;
    viewerNote.textContent = item.note;
    viewerSpecs.innerHTML = item.specs.map((s) => `<span>${s}</span>`).join("");

    closeAllReveals();
    viewer.classList.add("open");
    viewer.setAttribute("aria-hidden", "false");
    indexPreview.classList.remove("is-visible");
  }

  function closeViewer() {
    viewer.classList.remove("open");
    viewer.setAttribute("aria-hidden", "true");
    viewerMedia.innerHTML = "";
  }

  viewerClose.addEventListener("click", closeViewer);
  prevBtn.addEventListener("click", () => openViewer(activeIndex - 1));
  nextBtn.addEventListener("click", () => openViewer(activeIndex + 1));

  modeToggle.addEventListener("click", () => {
    viewerShowsBag = !viewerShowsBag;
    renderViewerContent();
  });

  focusToggle.addEventListener("click", () => {
    const sharp = viewerMedia.classList.toggle("is-sharp");
    focusToggle.textContent = sharp ? "soft" : "sharp";
  });

  window.addEventListener("keydown", (e) => {
    if (!viewer.classList.contains("open")) return;
    if (e.key === "Escape") closeViewer();
    if (e.key === "ArrowLeft") openViewer(activeIndex - 1);
    if (e.key === "ArrowRight") openViewer(activeIndex + 1);
  });

  // 실시간 rAF 루프
  function tick() {
    let ratio = 0;
    if (isMobileView()) {
      const maxY = Math.max(0, panoramaView.scrollHeight - panoramaView.clientHeight);
      ratio = maxY > 0 ? panoramaView.scrollTop / maxY : 0;
    } else {
      currentX += (targetX - currentX) * 0.085;
      rail.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;
      ratio = maxScroll > 0 ? currentX / maxScroll : 0;
    }

    progressFill.style.width = `${(ratio * 100).toFixed(2)}%`;

    const approxIdx = Math.min(
      ARCHIVE_ITEMS.length,
      Math.max(1, Math.round(ratio * (ARCHIVE_ITEMS.length - 1)) + 1)
    );
    frameCounter.textContent = `${pad(approxIdx)} / ${pad(ARCHIVE_ITEMS.length)}`;
    if (
      revealedIdx < 0 &&
      !cursor.classList.contains("is-hover") &&
      !cursor.classList.contains("is-lens")
    ) {
      hudTitle.textContent = ARCHIVE_ITEMS[approxIdx - 1].title;
    }

    if (!isTouchDevice()) {
      // 커스텀 커서 부드럽게 따라오기
      curX += (mouseX - curX) * 0.18;
      curY += (mouseY - curY) * 0.18;
      cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      indexPreview.style.transform = `translate3d(${(curX + 36).toFixed(1)}px, ${(curY - 120).toFixed(1)}px, 0)`;

      // 각 프레임 앞 레이어(블러 모델 샷)의 원형 마스크 구멍 부드럽게 보간 → 뒤의 선명한 가방 사진 노출
      frameStates.forEach((st) => {
        const dr = st.targetR - st.r;
        const dmx = st.targetMx - st.mx;
        const dmy = st.targetMy - st.my;
        if (Math.abs(dr) > 0.1 || Math.abs(dmx) > 0.1 || Math.abs(dmy) > 0.1) {
          st.r += dr * 0.14;
          st.mx += dmx * 0.2;
          st.my += dmy * 0.2;
          if (st.r < 0.2 && st.targetR === 0) st.r = 0;
          st.box.style.setProperty("--reveal-r", `${st.r.toFixed(1)}px`);
          st.box.style.setProperty("--mx", `${st.mx.toFixed(1)}px`);
          st.box.style.setProperty("--my", `${st.my.toFixed(1)}px`);
        }
      });

      updatePixelBurst();
    }

    requestAnimationFrame(tick);
  }

  // 모든 버튼·로고 링크(동적 생성 버튼 포함)에 반투명 셀로판지 호버 커서 + 이탈/클릭 시 픽셀 파편 효과 적용
  document.addEventListener("pointerover", (e) => {
    if (isTouchDevice()) return;
    const btn = e.target.closest("button, .mark");
    if (!btn) return;
    if (btn.contains(e.relatedTarget)) return;
    setCursor("hover", "");
  });

  document.addEventListener("pointerout", (e) => {
    if (isTouchDevice()) return;
    const btn = e.target.closest("button, .mark");
    if (!btn) return;
    if (btn.contains(e.relatedTarget)) return;
    setCursor("");
  });

  document.addEventListener("click", (e) => {
    if (isTouchDevice()) return;
    const btn = e.target.closest("button, .mark");
    if (!btn) return;
    spawnPixelBurst(curX, curY);
  });

  window.addEventListener("resize", () => {
    recalcBounds();
    resizeBurstCanvas();
    if (!isTouchDevice()) clearMobileReveals();
    syncHudSub();
  });

  resizeBurstCanvas();
  syncHudSub();
  renderRail();
  renderIndex();
  tick();
})();
