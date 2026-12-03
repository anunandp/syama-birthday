/* ==========================================================================
   Syama's birthday scrapbook
   Vanilla JavaScript: gallery, lightbox, cake, confetti and small comforts.
   ========================================================================== */
(() => {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const pad = (number) => String(number).padStart(2, "0");
  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const images = (Array.isArray(window.SYAMA_IMAGES) ? window.SYAMA_IMAGES : [])
    .filter((image) => image && typeof image.src === "string" && image.src)
    .map((image) => ({
      src: image.src,
      srcset: image.srcset || "",
      fallback: image.fallback || image.src,
      placeholder: image.placeholder || "",
      width: Number(image.width) || 720,
      height: Number(image.height) || 1000,
      alt: image.alt || "A friendship memory from Syama's birthday scrapbook."
    }));

  const header = $("#siteHeader");
  const progressBar = $("#scrollProgress");
  const menuToggle = $("#menuToggle");
  const nav = $("#primaryNav");
  const navLinks = $$(".site-nav a");
  const motionToggle = $("#motionToggle");
  const heroImage = $("#heroImage");
  const heroPhoto = $("#heroPhoto");
  const heroPlaceholder = $("#heroPlaceholder");
  const heroVisual = $("#heroVisual");
  const galleryGrid = $("#galleryGrid");
  const galleryStatus = $("#galleryStatus");
  const galleryCount = $("#galleryCount");
  const openSurprise = $("#openSurprise");
  const music = $("#bgMusic");
  const musicToggle = $("#musicToggle");
  const welcomeGate = $("#welcomeGate");
  const welcomeGateBtn = $("#welcomeGateBtn");
  const heroTitle = $("#heroTitle");
  const wishesSection = $("#wishes");
  const wishesTitle = $("#wishesTitle");
  const celebration = $("#celebration");
  const cake = $("#cake");
  const cakeWrap = $("#cakeWrap");
  const cakeHint = $("#cakeHint");
  const blowCandles = $("#blowCandles");
  const candleButtonLabel = $("#candleButtonLabel");
  const wishStatus = $("#wishStatus");
  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightboxImage");
  const lightboxFigure = $(".lightbox__figure");
  const lightboxCounter = $("#lightboxCounter");
  const lightboxNote = $("#lightboxNote");
  const lightboxClose = $("#lightboxClose");
  const lightboxPrev = $("#lightboxPrev");
  const lightboxNext = $("#lightboxNext");
  const lightboxStage = $("#lightboxStage");
  const confettiCanvas = $("#confettiCanvas");

  let currentPhoto = 0;
  let lastFocusedElement = null;
  let lightboxRequest = 0;
  let motionPaused = false;
  let menuOpen = false;

  /* Background music starts on load where allowed. A user gesture opens the
     scrapbook and retries playback on browsers that block audible autoplay. */
  if (music) music.volume = 0.5;

  function syncMusicControl() {
    if (!musicToggle || !music) return;
    const playing = !music.paused;
    musicToggle.setAttribute("aria-pressed", String(playing));
    const label = playing ? "Pause background music" : "Play background music";
    musicToggle.setAttribute("aria-label", label);
    musicToggle.setAttribute("title", label);
    musicToggle.classList.toggle("is-playing", playing);
  }

  if (music) {
    music.addEventListener("play", syncMusicControl);
    music.addEventListener("pause", syncMusicControl);
    music.addEventListener("ended", syncMusicControl);
    music.play().catch(() => {
      if (welcomeGate && !welcomeGate.open && typeof welcomeGate.showModal === "function") {
        welcomeGate.showModal();
      }
    });
  }

  musicToggle?.addEventListener("click", async () => {
    if (!music) return;
    if (music.paused) {
      try { await music.play(); } catch (_) { /* Keep the control ready to retry. */ }
    } else {
      music.pause();
    }
    syncMusicControl();
  });

  welcomeGateBtn?.addEventListener("click", () => {
    // Invoke play synchronously in the click gesture before other work.
    if (music) {
      music.volume = 0.5;
      const playback = music.play();
      playback?.catch(() => {});
    }
    if (welcomeGate?.open) welcomeGate.close();
    document.body.classList.add("birthday-open");
    if (heroTitle) {
      heroTitle.classList.remove("birthday-title-open");
      void heroTitle.offsetWidth;
      heroTitle.classList.add("birthday-title-open");
    }
    launchConfetti(heroTitle || welcomeGateBtn, 125);
    syncMusicControl();
  });

  /* 1 · Foreground motion preference ------------------------------------- */
  function setMotionPaused(paused) {
    motionPaused = paused;
    document.body.classList.toggle("motion-paused", paused);

    if (motionToggle) {
      motionToggle.setAttribute("aria-pressed", String(paused));
      const label = paused ? "Resume background motion" : "Pause background motion";
      motionToggle.setAttribute("aria-label", label);
      motionToggle.setAttribute("title", label);
    }

    if (paused) {
      revealEverything();
      stopConfetti();
    }
  }

  if (motionToggle) {
    motionToggle.addEventListener("click", () => setMotionPaused(!motionPaused));
  }

  /* 2 · Header, menu and reading progress -------------------------------- */
  function closeMenu(returnFocus = false) {
    if (!menuOpen) return;
    menuOpen = false;
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    if (returnFocus) menuToggle.focus();
  }

  function openMenu() {
    if (menuOpen) return;
    menuOpen = true;
    nav.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
    const firstLink = nav.querySelector("a");
    if (firstLink) {
      window.requestAnimationFrame(() => {
        if (menuOpen) firstLink.focus();
      });
    }
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      if (menuOpen) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });

    nav.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      closeMenu();
      const target = document.querySelector(link.getAttribute("href"));
      const heading = target ? target.querySelector("h2, h1") : null;
      if (heading && window.matchMedia("(max-width: 860px)").matches) {
        window.setTimeout(() => heading.focus({ preventScroll: true }), 500);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuOpen) {
        event.preventDefault();
        closeMenu(true);
      }
    });

    document.addEventListener("click", (event) => {
      if (menuOpen && !header.contains(event.target)) closeMenu();
    });

    window.matchMedia("(min-width: 861px)").addEventListener("change", (event) => {
      if (event.matches) closeMenu();
    });
  }

  let scrollFrame = 0;

  function updateScrollUI() {
    scrollFrame = 0;
    const top = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", top > 24);

    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, top / scrollable)) : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${progress})`;

    const marker = top + window.innerHeight * 0.34;
    let activeId = "";
    navLinks.forEach((link) => {
      const section = document.querySelector(link.getAttribute("href"));
      if (section && section.offsetTop <= marker) activeId = section.id;
    });

    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${activeId}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function requestScrollUI() {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener("scroll", requestScrollUI, { passive: true });
  window.addEventListener("resize", requestScrollUI, { passive: true });
  updateScrollUI();

  /* 3 · Scroll reveals ---------------------------------------------------- */
  let revealObserver = null;

  function revealEverything() {
    $$(".reveal").forEach((element) => element.classList.add("is-visible"));
  }

  function initReveals() {
    const elements = $$(".reveal");
    if (reduceMotionQuery.matches || motionPaused || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -7% 0px" }
    );

    elements.forEach((element) => revealObserver.observe(element));
  }

  reduceMotionQuery.addEventListener("change", (event) => {
    if (event.matches) {
      revealEverything();
      stopConfetti();
    }
  });

  /* 4 · Photo gallery ----------------------------------------------------- */
  const tilts = [-1.6, 1.1, -0.8, 1.4, -1.15, 0.85];

  function markPhotoLoaded(photoFrame) {
    photoFrame.classList.add("is-loaded");
  }

  function renderGallery() {
    if (!galleryGrid) return;

    if (!images.length) {
      if (galleryStatus) {
        galleryStatus.innerHTML = '<span class="gallery-status__dot" aria-hidden="true"></span> The photo frames are waiting for their pictures.';
      }
      if (galleryCount) galleryCount.textContent = "no photos yet";
      return;
    }

    const fragment = document.createDocumentFragment();

    images.forEach((image, index) => {
      const figure = document.createElement("figure");
      figure.className = "memory reveal";
      figure.style.setProperty("--tilt", `${tilts[index % tilts.length]}deg`);
      figure.style.setProperty("--reveal-delay", `${(index % 3) * 70}ms`);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "memory__button";
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute(
        "aria-label",
        `Photo ${pad(index + 1)} of ${pad(images.length)}. Open: ${image.alt}`
      );

      button.innerHTML = `
        <span class="memory__tape" aria-hidden="true"></span>
        <span class="memory__photo">
          <span class="memory__placeholder" aria-hidden="true"></span>
          <picture>
            <source type="image/webp">
            <img loading="lazy" decoding="async" alt="">
          </picture>
        </span>
        <span class="memory__meta" aria-hidden="true">
          <span class="memory__no">${pad(index + 1)}</span>
          <span class="memory__line"></span>
          <svg class="icon memory__star"><use href="#i-sparkle"></use></svg>
        </span>
      `;

      const photoFrame = button.querySelector(".memory__photo");
      const placeholder = button.querySelector(".memory__placeholder");
      const source = button.querySelector("source");
      const img = button.querySelector("img");

      if (image.placeholder) {
        placeholder.style.backgroundImage = `url("${image.placeholder}")`;
      }

      if (source) {
        source.srcset = image.srcset || image.src;
        source.sizes = "(max-width: 680px) 92vw, (max-width: 980px) 46vw, 30vw";
      }

      img.width = image.width;
      img.height = image.height;
      img.src = image.fallback;
      img.sizes = "(max-width: 680px) 92vw, (max-width: 980px) 46vw, 30vw";
      if (image.srcset) img.srcset = image.srcset;

      let usedFallback = false;
      img.addEventListener("error", () => {
        if (!usedFallback && image.fallback !== image.src) {
          usedFallback = true;
          img.src = image.src;
        }
      });

      img.addEventListener("load", () => markPhotoLoaded(photoFrame));
      if (img.complete && img.naturalWidth) markPhotoLoaded(photoFrame);

      button.addEventListener("click", () => openLightbox(index, button));
      figure.appendChild(button);
      fragment.appendChild(figure);
    });

    galleryGrid.appendChild(fragment);

    if (galleryStatus) {
      galleryStatus.classList.add("is-ready");
      galleryStatus.innerHTML = `<span class="gallery-status__dot" aria-hidden="true"></span> ${images.length} ${images.length === 1 ? "little memory" : "little memories"}`;
    }
    if (galleryCount) galleryCount.textContent = `${images.length} ${images.length === 1 ? "memory" : "memories"}`;

    if (revealObserver) {
      $$(".memory.reveal", galleryGrid).forEach((element) => revealObserver.observe(element));
    }
  }

  function setHeroPhoto() {
    if (!heroVisual || !heroImage || !heroPhoto) return;

    if (!images.length) {
      heroVisual.hidden = true;
      return;
    }

    const first = images[0];
    heroPhoto.style.aspectRatio = `${first.width} / ${first.height}`;

    if (heroPlaceholder && first.placeholder) {
      heroPlaceholder.style.backgroundImage = `url("${first.placeholder}")`;
    }

    heroImage.width = first.width;
    heroImage.height = first.height;
    heroImage.alt = first.alt;
    heroImage.src = first.src;
    heroImage.srcset = first.srcset || `${first.src} ${first.width}w`;
    heroImage.sizes = "(max-width: 980px) 38vw, 355px";

    const finish = () => markPhotoLoaded(heroPhoto);
    heroImage.addEventListener("load", finish);
    if (heroImage.complete && heroImage.naturalWidth) finish();
    heroImage.addEventListener("error", () => {
      if (heroImage.src !== first.fallback) {
        heroImage.removeAttribute("srcset");
        heroImage.src = first.fallback;
      }
    });
  }

  /* 5 · Lightbox ---------------------------------------------------------- */
  function updateLightbox(index) {
    if (!lightboxImage || !images.length) return;

    currentPhoto = (index + images.length) % images.length;
    const image = images[currentPhoto];
    const request = ++lightboxRequest;

    lightboxFigure.classList.remove("is-ready");
    lightboxFigure.classList.add("is-loading");
    if (lightboxNote) lightboxNote.textContent = "A memory, up close.";

    let attempt = 0;
    const finish = () => {
      if (request !== lightboxRequest) return;
      lightboxFigure.classList.remove("is-loading");
      lightboxFigure.classList.add("is-ready");
    };

    lightboxImage.onload = finish;
    lightboxImage.onerror = () => {
      if (request !== lightboxRequest) return;
      if (attempt === 0 && image.fallback && image.fallback !== image.src) {
        attempt += 1;
        lightboxImage.src = image.fallback;
        return;
      }
      finish();
      if (lightboxNote) lightboxNote.textContent = "This photo could not be loaded.";
    };

    lightboxImage.width = image.width;
    lightboxImage.height = image.height;
    lightboxImage.alt = image.alt;
    lightboxImage.removeAttribute("srcset");
    lightboxImage.src = image.src;
    if (lightboxImage.complete && lightboxImage.naturalWidth) finish();

    if (lightboxCounter) {
      lightboxCounter.textContent = `${pad(currentPhoto + 1)} / ${pad(images.length)}`;
    }

    const multiple = images.length > 1;
    if (lightboxPrev) lightboxPrev.hidden = !multiple;
    if (lightboxNext) lightboxNext.hidden = !multiple;

    // Warm the cache for the neighbours.
    if (multiple) {
      [1, -1].forEach((step) => {
        const neighbour = images[(currentPhoto + step + images.length) % images.length];
        const preload = new Image();
        preload.src = neighbour.src;
      });
    }
  }

  function openLightbox(index, trigger) {
    if (!lightbox || !images.length) return;
    lastFocusedElement = trigger || document.activeElement;
    updateLightbox(index);

    if (!lightbox.open) {
      lightbox.showModal();
      document.body.classList.add("is-locked");
    }

    lightboxClose?.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (lightbox?.open) lightbox.close();
  }

  function stepLightbox(step) {
    if (!lightbox?.open || images.length < 2) return;
    updateLightbox(currentPhoto + step);
  }

  if (lightbox && images.length) {
    lightboxClose?.addEventListener("click", closeLightbox);
    lightboxPrev?.addEventListener("click", () => stepLightbox(-1));
    lightboxNext?.addEventListener("click", () => stepLightbox(1));

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        stepLightbox(1);
      } else if (event.key === "Home") {
        event.preventDefault();
        updateLightbox(0);
      } else if (event.key === "End") {
        event.preventDefault();
        updateLightbox(images.length - 1);
      }
    });

    lightbox.addEventListener("close", () => {
      document.body.classList.remove("is-locked");
      lightboxFigure.classList.remove("is-loading");
      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus({ preventScroll: true });
      }
      lastFocusedElement = null;
    });

    if (lightboxStage) {
      let swipeStartX = null;

      lightboxStage.addEventListener(
        "pointerdown",
        (event) => {
          if (event.pointerType === "mouse" || event.target.closest("button")) return;
          swipeStartX = event.clientX;
        },
        { passive: true }
      );

      lightboxStage.addEventListener(
        "pointerup",
        (event) => {
          if (swipeStartX === null) return;
          const distance = event.clientX - swipeStartX;
          swipeStartX = null;
          if (Math.abs(distance) > 42) stepLightbox(distance < 0 ? 1 : -1);
        },
        { passive: true }
      );

      lightboxStage.addEventListener("pointercancel", () => {
        swipeStartX = null;
      });
    }
  }

  /* 6 · Confetti ---------------------------------------------------------- */
  const confettiColors = ["#e7a7b0", "#c9bde2", "#f0cf9e", "#aebfa7", "#f6dfe2", "#c97e8d"];
  let confettiContext = null;
  let confettiPieces = [];
  let confettiFrame = null;
  let lastConfettiTime = 0;

  function sizeConfettiCanvas() {
    if (!confettiCanvas) return;
    if (!confettiContext) confettiContext = confettiCanvas.getContext("2d");
    if (!confettiContext) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    confettiCanvas.width = Math.round(window.innerWidth * dpr);
    confettiCanvas.height = Math.round(window.innerHeight * dpr);
    confettiContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function stopConfetti() {
    confettiPieces = [];
    if (confettiFrame) {
      window.cancelAnimationFrame(confettiFrame);
      confettiFrame = null;
    }
    if (confettiContext) {
      confettiContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function launchConfetti(originElement, count = 90) {
    if (!confettiCanvas || motionPaused || reduceMotionQuery.matches) return;
    sizeConfettiCanvas();
    if (!confettiContext) return;

    const rect = originElement?.getBoundingClientRect?.();
    const originX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const originY = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.35;
    const amount = window.innerWidth < 640 ? Math.round(count * 0.68) : count;

    for (let index = 0; index < amount; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.4 + Math.random() * 5.4;
      confettiPieces.push({
        x: originX + (Math.random() - 0.5) * 90,
        y: originY + (Math.random() - 0.5) * 32,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2,
        gravity: 0.12 + Math.random() * 0.05,
        drag: 0.985,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.24,
        width: 5 + Math.random() * 5,
        height: 8 + Math.random() * 7,
        color: confettiColors[index % confettiColors.length],
        shape: index % 4 === 0 ? "circle" : "ribbon",
        opacity: 0.95,
        life: 0
      });
    }

    if (!confettiFrame) {
      lastConfettiTime = performance.now();
      confettiFrame = window.requestAnimationFrame(drawConfetti);
    }
  }

  function drawConfetti(now) {
    if (!confettiContext) {
      confettiFrame = null;
      return;
    }

    const delta = Math.min(2.5, Math.max(0.4, (now - lastConfettiTime) / 16.67));
    lastConfettiTime = now;
    confettiContext.clearRect(0, 0, window.innerWidth, window.innerHeight);

    confettiPieces = confettiPieces.filter((piece) => {
      piece.life += delta;
      piece.vx *= Math.pow(piece.drag, delta);
      piece.vy = piece.vy * Math.pow(piece.drag, delta) + piece.gravity * delta;
      piece.x += piece.vx * delta;
      piece.y += piece.vy * delta;
      piece.rotation += piece.rotationSpeed * delta;
      piece.opacity -= 0.0034 * delta;

      if (piece.opacity <= 0.02 || piece.y > window.innerHeight + 40) return false;

      confettiContext.save();
      confettiContext.translate(piece.x, piece.y);
      confettiContext.rotate(piece.rotation);
      confettiContext.globalAlpha = Math.max(0, piece.opacity);
      confettiContext.fillStyle = piece.color;

      if (piece.shape === "circle") {
        confettiContext.beginPath();
        confettiContext.arc(0, 0, piece.width * 0.45, 0, Math.PI * 2);
        confettiContext.fill();
      } else {
        confettiContext.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
      }

      confettiContext.restore();
      return true;
    });

    if (confettiPieces.length && !motionPaused && !reduceMotionQuery.matches) {
      confettiFrame = window.requestAnimationFrame(drawConfetti);
    } else {
      confettiContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
      confettiPieces = [];
      confettiFrame = null;
    }
  }

  window.addEventListener("resize", sizeConfettiCanvas, { passive: true });

  /* 7 · Welcome and cake interactions ------------------------------------ */
  if (openSurprise) {
    openSurprise.addEventListener("click", () => {
      if (music?.paused) music.play().catch(() => {});
      launchConfetti(openSurprise, 95);
      const behaviour = reduceMotionQuery.matches || motionPaused ? "auto" : "smooth";
      window.setTimeout(() => {
        wishesSection?.scrollIntoView({ behavior: behaviour, block: "start" });
        window.setTimeout(() => {
          wishesTitle?.focus({ preventScroll: true });
        }, behaviour === "smooth" ? 650 : 80);
      }, 120);
    });
  }

  if (blowCandles && cake) {
    blowCandles.addEventListener("click", () => {
      const blownOut = !cake.classList.contains("is-out");
      cake.classList.toggle("is-out", blownOut);
      blowCandles.setAttribute("aria-pressed", String(blownOut));

      if (candleButtonLabel) {
        candleButtonLabel.textContent = blownOut ? "Light the candles again" : "Blow out the candles";
      }
      if (cakeHint) {
        cakeHint.textContent = blownOut ? "wish made — keep shining ✨" : "make a wish, then blow ✨";
      }
      cake.setAttribute(
        "aria-label",
        blownOut
          ? "A two-tier birthday cake with two candles just blown out"
          : "A two-tier birthday cake with two lit candles"
      );

      if (wishStatus) {
        wishStatus.textContent = blownOut
          ? "Candles blown out. Birthday wish made!"
          : "Candles lit again.";
      }

      if (blownOut) launchConfetti(cakeWrap, 110);
    });
  }

  if (celebration && "IntersectionObserver" in window) {
    const finaleObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          finaleObserver.unobserve(entry.target);
          if (!reduceMotionQuery.matches && !motionPaused) {
            window.setTimeout(() => launchConfetti(cakeWrap, 55), 450);
          }
        });
      },
      { threshold: 0.38 }
    );
    finaleObserver.observe(celebration);
  }

  /* 8 · Boot -------------------------------------------------------------- */
  renderGallery();
  setHeroPhoto();
  initReveals();
  updateScrollUI();

  window.addEventListener("load", updateScrollUI, { once: true });
})();
