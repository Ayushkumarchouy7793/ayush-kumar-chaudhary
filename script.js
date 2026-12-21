(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js-enhanced');

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const coarsePointerQuery = window.matchMedia('(hover: none) and (pointer: coarse)');
  const isReducedMotion = () => reducedMotionQuery.matches;

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const lerp = (start, end, factor) => start + (end - start) * factor;

  /* Cubic speed-graph shaping curves */
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInCubic = (t) => t * t * t;
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

  /* --------------------------------------------------------------------------
     Footer Year
     -------------------------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* --------------------------------------------------------------------------
     Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  const setDrawerOpen = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('drawer-open', open);
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      setDrawerOpen(open);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* --------------------------------------------------------------------------
     Playful Kinetic Typography Builders (Screen-Reader Safe)
     -------------------------------------------------------------------------- */
  const splitElementChars = (container, startIndex = 0) => {
    let idx = startIndex;
    const processNode = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.nodeValue || '';
        const frag = document.createDocumentFragment();
        let buffer = '';

        const flushWord = () => {
          if (!buffer) return;
          const wordSpan = document.createElement('span');
          wordSpan.style.display = 'inline-block';
          wordSpan.style.whiteSpace = 'nowrap';
          for (const ch of buffer) {
            const mask = document.createElement('span');
            mask.className = 'char-mask';
            const inner = document.createElement('span');
            inner.className = 'char';
            inner.setAttribute('aria-hidden', 'true');
            inner.style.setProperty('--ci', String(idx));
            inner.textContent = ch;
            mask.appendChild(inner);
            wordSpan.appendChild(mask);
            idx += 1;
          }
          frag.appendChild(wordSpan);
          buffer = '';
        };

        for (const ch of text) {
          if (/\s/.test(ch)) {
            flushWord();
            frag.appendChild(document.createTextNode(' '));
          } else {
            buffer += ch;
          }
        }
        flushWord();
        node.replaceWith(frag);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        // Keep italic focal words and bouncing hero period intact as flourish beats
        if (node.tagName === 'EM' || node.classList.contains('period')) return;
        Array.from(node.childNodes).forEach(processNode);
      }
    };
    Array.from(container.childNodes).forEach(processNode);
    return idx;
  };

  const splitElementWords = (el) => {
    const rawText = el.textContent.replace(/\s+/g, ' ').trim();
    if (!rawText) return;
    el.setAttribute('aria-label', rawText);
    el.textContent = '';
    el.classList.add('has-word-slots');

    const frag = document.createDocumentFragment();
    const words = rawText.split(' ');
    words.forEach((word, index) => {
      const slot = document.createElement('span');
      slot.className = 'word-slot';
      const inner = document.createElement('span');
      inner.className = 'word-drop';
      inner.setAttribute('aria-hidden', 'true');
      inner.style.setProperty('--wi', String(index));
      inner.textContent = word;
      slot.appendChild(inner);
      frag.appendChild(slot);
      if (index < words.length - 1) frag.appendChild(document.createTextNode(' '));
    });
    el.appendChild(frag);
  };

  const wrapRollText = (el) => {
    if (!el || el.querySelector('.roll-wrap')) return;
    const label = el.textContent.trim();
    if (!label) return;
    const wrap = document.createElement('span');
    wrap.className = 'roll-wrap';
    const a = document.createElement('span');
    a.className = 'roll-a';
    a.textContent = label;
    const b = document.createElement('span');
    b.className = 'roll-b';
    b.setAttribute('aria-hidden', 'true');
    b.textContent = label;
    wrap.append(a, b);
    el.textContent = '';
    el.appendChild(wrap);
  };

  // Cinema slate character scramble-decode on eyebrows
  const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·';
  const scrambleTimers = new WeakMap();

  const runScramble = (el) => {
    if (isReducedMotion()) return;
    const target = el.dataset.scrambleText;
    if (!target) return;
    const prev = scrambleTimers.get(el);
    if (prev) window.clearInterval(prev);

    let frame = 0;
    const totalFrames = Math.max(22, Math.min(32, target.length + 12));
    const timer = window.setInterval(() => {
      frame += 1;
      const revealCount = Math.floor((frame / totalFrames) * target.length);
      let next = '';
      for (let i = 0; i < target.length; i += 1) {
        const ch = target[i];
        if (ch === ' ' || ch === '·' || i < revealCount) {
          next += ch;
        } else {
          next += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }
      el.textContent = next;
      if (frame >= totalFrames) {
        el.textContent = target;
        window.clearInterval(timer);
        scrambleTimers.delete(el);
      }
    }, 48);
    scrambleTimers.set(el, timer);
  };

  if (!isReducedMotion()) {
    // 1. Hero display title per-character 3D spring split
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
      heroTitle.setAttribute('aria-label', heroTitle.textContent.replace(/\s+/g, ' ').trim());
      let ci = 0;
      heroTitle.querySelectorAll('.line-inner').forEach((line) => {
        ci = splitElementChars(line, ci);
      });
    }

    // 2. Section display headings per-character 3D spring split
    document.querySelectorAll('[data-mask-reveal]').forEach((heading) => {
      heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());
      let ci = 0;
      heading.querySelectorAll('.line-inner').forEach((line) => {
        ci = splitElementChars(line, ci);
      });
    });

    // 3. Word-slot cascade on intro, aside, studio desc, contact intro & work note
    document.querySelectorAll('.hero-intro, .section-aside, .studio-desc, .contact-intro, .work-note').forEach(splitElementWords);

    // 4. Prep cinema-slate scramble text on section eyebrows
    document.querySelectorAll('[data-eyebrow]').forEach((el) => {
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      el.dataset.scrambleText = text;
      el.setAttribute('aria-label', text);
    });

    // 5. Interactive kinetic double-text hover roll on services, CTAs & social dock labels
    document.querySelectorAll('.service-name, .nav-cta > span, .hero-pill > span, .studio-link > span, .contact-button > span, .dock-label').forEach(wrapRollText);
  }

  /* --------------------------------------------------------------------------
     Scroll-Lit Manifesto Word Splitting (Screen-Reader Safe)
     -------------------------------------------------------------------------- */
  const wordElements = [];
  if (!isReducedMotion()) {
    document.querySelectorAll('[data-scroll-words]').forEach((block) => {
      const originalText = block.textContent.replace(/\s+/g, ' ').trim();
      block.setAttribute('aria-label', originalText);
      block.textContent = '';

      const fragment = document.createDocumentFragment();
      const words = originalText.split(' ');

      words.forEach((word, index) => {
        const span = document.createElement('span');
        span.className = 'scroll-word';
        span.setAttribute('aria-hidden', 'true');
        span.textContent = word;
        fragment.appendChild(span);
        wordElements.push(span);

        if (index < words.length - 1) {
          fragment.appendChild(document.createTextNode(' '));
        }
      });

      block.appendChild(fragment);
    });
  }

  /* --------------------------------------------------------------------------
     Intersection Observer: Replayable Playful Arrivals
     -------------------------------------------------------------------------- */
  const revealSelector = '[data-eyebrow], [data-mask-reveal], [data-plate-reveal], [data-soft-reveal], [data-rows-reveal]';
  const revealItems = Array.from(document.querySelectorAll(revealSelector));
  if (!isReducedMotion() && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            if (!el.classList.contains('is-visible')) {
              el.classList.add('is-visible');
              if (el.hasAttribute('data-eyebrow')) runScramble(el);
            }
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.96 || entry.boundingClientRect.bottom < -40) {
            el.classList.remove('is-visible');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -4% 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* --------------------------------------------------------------------------
     Active Section Tracking & Sliding Header Pill
     -------------------------------------------------------------------------- */
  const desktopNav = document.getElementById('desktop-nav');
  const navIndicator = document.getElementById('nav-indicator');
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const sections = Array.from(document.querySelectorAll('[data-section]'));
  let activeNavId = '';

  const moveNavIndicator = (activeLink) => {
    if (!desktopNav || !navIndicator || !activeLink) {
      if (navIndicator) navIndicator.style.opacity = '0';
      return;
    }
    const navRect = desktopNav.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    if (navRect.width === 0 || linkRect.width === 0) return;

    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translate3d(${linkRect.left - navRect.left}px, 0, 0)`;
    navIndicator.style.opacity = '1';
  };

  const setActiveNav = (id) => {
    if (id === activeNavId) return;
    activeNavId = id;
    let activeLink = null;
    navLinks.forEach((link) => {
      const match = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', match);
      if (match) activeLink = link;
    });
    moveNavIndicator(activeLink);
  };

  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('data-section') || '';
          setActiveNav(id);
        });
      },
      { rootMargin: '-42% 0px -48% 0px', threshold: 0 }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  window.addEventListener('resize', () => {
    const current = navLinks.find((link) => link.classList.contains('is-active'));
    moveNavIndicator(current || null);
  });

  /* --------------------------------------------------------------------------
     Damped Scroll Choreography Engine (Zero Layout Thrash · Sleeps When Idle)
     -------------------------------------------------------------------------- */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  const heroRunway = document.querySelector('.hero-runway');
  const heroStage = document.querySelector('.hero-stage');
  const manifestoStage = document.getElementById('manifesto-stage');
  const contactSection = document.getElementById('contact');
  const contactTitle = document.getElementById('contact-title');
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]'));
  const offsetParallaxCard = document.querySelector('[data-offset-parallax]');

  let currentScrollY = window.scrollY;
  let targetScrollY = window.scrollY;
  let rafId = null;
  const wordLastStep = new Array(wordElements.length).fill(-1);

  const updateScrollEffects = (scrollY) => {
    const vh = window.innerHeight || 1;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const totalProgress = clamp(scrollY / maxScroll);

    // Header optical glass state + top hairline scrubber
    const scrolled = scrollY > 48;
    if (header) header.classList.toggle('is-scrolled', scrolled);
    document.body.classList.toggle('has-scrolled', scrolled);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${totalProgress.toFixed(4)})`;
    }

    if (isReducedMotion()) return;

    // 1. Hero sticky anamorphic aperture expansion (cubic-shaped channels)
    if (heroRunway && heroStage) {
      const runwayRect = heroRunway.getBoundingClientRect();
      const runwayTravel = Math.max(1, runwayRect.height - vh);
      const rawP = clamp(-runwayRect.top / runwayTravel);
      const frameP = easeOutCubic(rawP);
      const textP = easeInCubic(clamp(rawP / 0.65));
      const captionP = easeInOutCubic(clamp((rawP - 0.36) / 0.42));

      heroStage.style.setProperty('--hero-p', rawP.toFixed(4));
      heroStage.style.setProperty('--hero-frame-p', frameP.toFixed(4));
      heroStage.style.setProperty('--hero-text-p', textP.toFixed(4));
      heroStage.style.setProperty('--hero-caption-p', captionP.toFixed(4));
    }

    // 2. Manifesto word-by-word crisp ink illumination (zero fuzzy blur)
    if (manifestoStage && wordElements.length > 0) {
      const rect = manifestoStage.getBoundingClientRect();
      const start = vh * 0.88;
      const end = vh * 0.16;
      const progress = clamp((start - rect.top) / (start - end + rect.height * 0.42));
      const count = wordElements.length;

      for (let i = 0; i < count; i += 1) {
        const wordStart = (i / count) * 0.86;
        const wordP = easeOutCubic(clamp((progress - wordStart) / 0.18));
        const step = Math.round(wordP * 20);
        if (step === wordLastStep[i]) continue;
        wordLastStep[i] = step;

        const eased = step / 20;
        const opacity = 0.14 + eased * 0.86;
        const y = (1 - eased) * 14;
        const rot = (1 - eased) * 3;
        wordElements[i].style.opacity = opacity.toFixed(3);
        wordElements[i].style.transform = eased >= 0.99 ? 'none' : `translate3d(0, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      }
    }

    // 3. Continuous plate parallax
    parallaxItems.forEach((item) => {
      const parent = item.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) return;

      const strength = Number(item.getAttribute('data-parallax')) || 30;
      const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / (vh * 0.85);
      const py = clamp(centerOffset, -1.2, 1.2) * -strength;
      item.style.setProperty('--py', `${py.toFixed(2)}px`);
    });

    // 4. Subtle counter-parallax on staggered right work card (desktop only)
    if (offsetParallaxCard) {
      if (window.innerWidth > 768) {
        const rect = offsetParallaxCard.getBoundingClientRect();
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const y = clamp(centerOffset, -1, 1) * 32;
        offsetParallaxCard.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      } else {
        offsetParallaxCard.style.transform = '';
      }
    }

    // 5. Contact closing headline cubic lock-in arrival
    if (contactSection && contactTitle) {
      const rect = contactSection.getBoundingClientRect();
      const contactP = easeOutQuart(clamp((vh - rect.top) / (vh * 0.85)));
      contactTitle.style.setProperty('--contact-p', contactP.toFixed(4));
    }
  };

  const animateScroll = () => {
    currentScrollY = lerp(currentScrollY, targetScrollY, 0.075);
    if (Math.abs(targetScrollY - currentScrollY) < 0.35) {
      currentScrollY = targetScrollY;
      updateScrollEffects(currentScrollY);
      rafId = null;
      return;
    }
    updateScrollEffects(currentScrollY);
    rafId = window.requestAnimationFrame(animateScroll);
  };

  const requestScrollFrame = () => {
    targetScrollY = window.scrollY;
    // Sync 1:1 on touch devices so JS lerp never fights native scroll momentum
    if (isReducedMotion() || coarsePointerQuery.matches) {
      currentScrollY = targetScrollY;
      updateScrollEffects(targetScrollY);
      return;
    }
    if (rafId === null) {
      rafId = window.requestAnimationFrame(animateScroll);
    }
  };

  window.addEventListener('scroll', requestScrollFrame, { passive: true });
  window.addEventListener('resize', requestScrollFrame, { passive: true });
  updateScrollEffects(window.scrollY);

  /* --------------------------------------------------------------------------
     Fine-Pointer Interactions: Magnetics, Specular Sheen, Spotlight Services
     -------------------------------------------------------------------------- */
  if (finePointerQuery.matches && !isReducedMotion()) {
    // Magnetic hover pull
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const strength = el.classList.contains('dock-btn') ? 0.18 : 0.22;

      el.addEventListener('pointermove', (event) => {
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - (rect.left + rect.width / 2)) * strength;
        const y = (event.clientY - (rect.top + rect.height / 2)) * strength;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });

      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });

    // Specular cursor sheen on cinema plates
    document.querySelectorAll('[data-specular]').forEach((frame) => {
      frame.addEventListener('pointermove', (event) => {
        const rect = frame.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        frame.style.setProperty('--mx', `${x.toFixed(1)}%`);
        frame.style.setProperty('--my', `${y.toFixed(1)}%`);
      });
    });
  }

  // Services optical focus sliding highlight bar
  const serviceList = document.getElementById('service-list');
  const serviceBar = document.getElementById('service-hover-bar');
  const serviceRows = Array.from(document.querySelectorAll('.service-row'));

  if (serviceList && serviceBar && serviceRows.length > 0) {
    const activateRow = (row) => {
      serviceList.classList.add('is-focusing');
      if (window.innerWidth <= 768) return;
      const listRect = serviceList.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();
      serviceBar.style.height = `${rowRect.height}px`;
      serviceBar.style.transform = `translate3d(0, ${(rowRect.top - listRect.top).toFixed(1)}px, 0)`;
      serviceBar.style.opacity = '1';
    };

    const resetRows = () => {
      serviceList.classList.remove('is-focusing');
      serviceBar.style.opacity = '0';
    };

    serviceRows.forEach((row) => {
      row.addEventListener('pointerenter', () => activateRow(row));
      row.addEventListener('focus', () => activateRow(row));
      row.addEventListener('blur', resetRows);
    });

    serviceList.addEventListener('pointerleave', resetRows);
  }

  /* --------------------------------------------------------------------------
     Honest Still-Frame Lightbox (<dialog>)
     -------------------------------------------------------------------------- */
  const lightbox = document.getElementById('frame-lightbox');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxImage = document.getElementById('lightbox-image');
  const lightboxIndex = document.getElementById('lightbox-index');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxCategory = document.getElementById('lightbox-category');
  let lastTrigger = null;
  let cursorRoot = null;
  let resetCursorState = null;
  let lightboxClosing = false;
  let closeTimer = null;

  const finishLightboxClose = () => {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    lightboxClosing = false;
    lightbox.classList.remove('is-closing');
    if (lightbox.open) lightbox.close();
  };

  const closeLightbox = () => {
    if (!lightbox || !lightbox.open || lightboxClosing) return;
    if (isReducedMotion()) {
      lightbox.close();
      return;
    }
    lightboxClosing = true;
    lightbox.classList.add('is-closing');
    closeTimer = window.setTimeout(finishLightboxClose, 480);
  };

  const openLightbox = (trigger) => {
    if (!lightbox || typeof lightbox.showModal !== 'function') return;
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    lightboxClosing = false;
    lightbox.classList.remove('is-closing');
    lastTrigger = trigger;

    // Reuse the already-decoded thumbnail immediately so the modal never jumps height on open
    const thumbImg = trigger.querySelector('img');
    const instantSrc = thumbImg && thumbImg.complete && thumbImg.naturalWidth > 0
      ? (thumbImg.currentSrc || thumbImg.src)
      : (trigger.dataset.image || '');

    lightboxImage.src = instantSrc;
    lightboxImage.alt = trigger.dataset.title || 'Selected still frame';
    if (thumbImg && thumbImg.naturalWidth > 0 && thumbImg.naturalHeight > 0) {
      lightboxImage.style.aspectRatio = `${thumbImg.naturalWidth} / ${thumbImg.naturalHeight}`;
    } else {
      lightboxImage.style.aspectRatio = '';
    }

    lightboxIndex.textContent = trigger.dataset.index || '';
    lightboxTitle.textContent = trigger.dataset.title || '';
    lightboxDesc.textContent = trigger.dataset.desc || '';
    lightboxCategory.textContent = trigger.dataset.category || '';

    lightbox.showModal();

    // Silently upgrade to higher-res URL only on wide desktop screens once decoded
    const fullSrc = trigger.dataset.image || '';
    if (!coarsePointerQuery.matches && fullSrc && fullSrc !== instantSrc) {
      const hiRes = new Image();
      hiRes.onload = () => {
        if (lightbox.open && lastTrigger === trigger) {
          lightboxImage.src = fullSrc;
        }
      };
      hiRes.src = fullSrc;
    }

    if (cursorRoot) {
      lightbox.appendChild(cursorRoot);
      resetCursorState?.();
    }
  };

  document.querySelectorAll('[data-lightbox-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  if (lightbox) {
    if (lightboxClose) {
      lightboxClose.addEventListener('click', () => closeLightbox());
    }

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeLightbox();
    });

    lightbox.addEventListener('close', () => {
      if (cursorRoot) {
        document.body.appendChild(cursorRoot);
        resetCursorState?.();
      }
      if (lastTrigger) {
        if (!coarsePointerQuery.matches) {
          lastTrigger.focus({ preventScroll: true });
        }
        lastTrigger = null;
      }
    });
  }

  /* --------------------------------------------------------------------------
     Option A: Optical Viewfinder Cursor (Zero Choke · Sleeps When Idle)
     -------------------------------------------------------------------------- */
  if (finePointerQuery.matches && !isReducedMotion()) {
    cursorRoot = document.createElement('div');
    cursorRoot.className = 'vf-cursor';
    cursorRoot.setAttribute('aria-hidden', 'true');

    const dot = document.createElement('div');
    dot.className = 'vf-dot';

    const ringPos = document.createElement('div');
    ringPos.className = 'vf-ring-pos';

    const ring = document.createElement('div');
    ring.className = 'vf-ring';

    const pill = document.createElement('span');
    pill.className = 'vf-pill';
    pill.textContent = 'VIEW';

    ringPos.appendChild(ring);
    cursorRoot.append(dot, ringPos, pill);
    document.body.appendChild(cursorRoot);

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let cursorRaf = null;
    let cursorReady = false;
    let lastHoverTarget = null;
    const interactiveSelector = 'a, button, [role="button"], .service-row';

    resetCursorState = () => {
      lastHoverTarget = null;
      cursorRoot.classList.remove('is-hover', 'is-view', 'is-press');
    };

    const syncCursorState = (target) => {
      if (!(target instanceof Element) || target === lastHoverTarget) return;
      lastHoverTarget = target;
      if (target.closest('.project-frame')) {
        cursorRoot.classList.add('is-view');
        cursorRoot.classList.remove('is-hover');
      } else if (target.closest(interactiveSelector)) {
        cursorRoot.classList.add('is-hover');
        cursorRoot.classList.remove('is-view');
      } else {
        cursorRoot.classList.remove('is-hover', 'is-view');
      }
    };

    const tickCursor = () => {
      curX = lerp(curX, targetX, 0.18);
      curY = lerp(curY, targetY, 0.18);

      ringPos.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
      pill.style.translate = `${curX.toFixed(2)}px ${curY.toFixed(2)}px`;

      if (Math.abs(targetX - curX) + Math.abs(targetY - curY) < 0.15) {
        curX = targetX;
        curY = targetY;
        ringPos.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
        pill.style.translate = `${curX.toFixed(2)}px ${curY.toFixed(2)}px`;
        cursorRaf = null;
        return;
      }

      cursorRaf = window.requestAnimationFrame(tickCursor);
    };

    document.addEventListener('pointermove', (event) => {
      if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;

      targetX = event.clientX;
      targetY = event.clientY;
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

      if (!cursorReady) {
        cursorReady = true;
        curX = targetX;
        curY = targetY;
        ringPos.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
        pill.style.translate = `${curX}px ${curY}px`;
        document.body.classList.add('has-custom-cursor');
        cursorRoot.classList.add('is-active');
      } else if (cursorRoot.classList.contains('is-hidden')) {
        cursorRoot.classList.remove('is-hidden');
        document.body.classList.add('has-custom-cursor');
      }

      syncCursorState(event.target);

      if (cursorRaf === null) {
        cursorRaf = window.requestAnimationFrame(tickCursor);
      }
    }, { passive: true });

    document.addEventListener('pointerover', (event) => {
      if (!cursorReady) return;
      syncCursorState(event.target);
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', () => {
      if (!cursorReady) return;
      cursorRoot.classList.remove('is-hover', 'is-view');
      cursorRoot.classList.add('is-hidden');
      lastHoverTarget = null;
    });

    document.addEventListener('pointerdown', () => {
      if (!cursorReady) return;
      cursorRoot.classList.add('is-press');
    }, { passive: true });

    document.addEventListener('pointerup', () => {
      cursorRoot.classList.remove('is-press');
    }, { passive: true });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Tab' && cursorReady) {
        cursorRoot.classList.add('is-hidden');
        document.body.classList.remove('has-custom-cursor');
        lastHoverTarget = null;
      }
    });
  }

  /* --------------------------------------------------------------------------
     Mobile Microinteractions (Tap Sheen, Center Focus, Swipes & Haptics)
     -------------------------------------------------------------------------- */
  const haptic = (ms = 8) => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms);
      }
    } catch {
      // Silently ignore on unsupported platforms
    }
  };

  // Prevent native long-press browser menus ("Open in new tab", "Download image") on touch UI & media
  if (coarsePointerQuery.matches) {
    const noContextSelector = 'img, button, a, .project-frame, .project-trigger, .lightbox-image-wrap, .service-row';
    document.addEventListener('contextmenu', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target && target.closest(noContextSelector)) {
        event.preventDefault();
      }
    });
  }

  if (coarsePointerQuery.matches && !isReducedMotion()) {
    // 1. Origin-aware radial tap sheen
    const sheenSelector = '.hero-pill, .contact-button, .dock-btn, .back-top, .service-row';
    document.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch') return;
      const target = event.target instanceof Element ? event.target.closest(sheenSelector) : null;
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const sheen = document.createElement('span');
      sheen.className = 'tap-sheen';
      sheen.setAttribute('aria-hidden', 'true');
      sheen.style.left = `${(event.clientX - rect.left).toFixed(1)}px`;
      sheen.style.top = `${(event.clientY - rect.top).toFixed(1)}px`;
      target.appendChild(sheen);
      sheen.addEventListener('animationend', () => sheen.remove(), { once: true });
    }, { passive: true });

    // 2. Viewport-center focus warming for project cards
    if ('IntersectionObserver' in window) {
      const cardFocusObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle('is-in-focus', entry.isIntersecting);
          });
        },
        { rootMargin: '-28% 0px -28% 0px', threshold: 0.15 }
      );
      document.querySelectorAll('.project-card').forEach((card) => cardFocusObserver.observe(card));
    }

    // 3. Subtle haptics on key taps
    if (menuToggle) {
      menuToggle.addEventListener('click', () => haptic(8));
    }
    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => haptic(6));
    });
    document.querySelectorAll('[data-lightbox-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', () => haptic(8));
    });
    if (lightboxClose) {
      lightboxClose.addEventListener('click', () => haptic(6));
    }

    // 4. Swipe-up to dismiss mobile drawer
    if (mobileDrawer) {
      let startY = 0;
      let dragY = 0;
      let dragging = false;

      mobileDrawer.addEventListener('touchstart', (event) => {
        if (!mobileDrawer.classList.contains('is-open')) return;
        startY = event.touches[0].clientY;
        dragY = 0;
        dragging = true;
        mobileDrawer.style.transition = 'none';
      }, { passive: true });

      mobileDrawer.addEventListener('touchmove', (event) => {
        if (!dragging) return;
        const delta = event.touches[0].clientY - startY;
        if (delta >= 0) {
          dragY = 0;
          mobileDrawer.style.transform = '';
          mobileDrawer.style.opacity = '';
          return;
        }
        dragY = delta;
        mobileDrawer.style.transform = `translate3d(0, ${delta}px, 0)`;
        mobileDrawer.style.opacity = String(Math.max(0.25, 1 + delta / 320));
      }, { passive: true });

      const finishDrawerDrag = () => {
        if (!dragging) return;
        dragging = false;
        mobileDrawer.style.transition = '';
        mobileDrawer.style.transform = '';
        mobileDrawer.style.opacity = '';
        if (dragY < -80) {
          haptic(8);
          setDrawerOpen(false);
        }
      };

      mobileDrawer.addEventListener('touchend', finishDrawerDrag, { passive: true });
      mobileDrawer.addEventListener('touchcancel', finishDrawerDrag, { passive: true });
    }

    // 5. Swipe-down to dismiss still-frame lightbox
    const lightboxSurface = lightbox ? lightbox.querySelector('.lightbox-surface') : null;
    if (lightbox && lightboxSurface) {
      let startY = 0;
      let dragY = 0;
      let dragging = false;

      lightboxSurface.addEventListener('touchstart', (event) => {
        if (!lightbox.open) return;
        startY = event.touches[0].clientY;
        dragY = 0;
        dragging = true;
        lightboxSurface.style.transition = 'none';
      }, { passive: true });

      lightboxSurface.addEventListener('touchmove', (event) => {
        if (!dragging) return;
        const delta = event.touches[0].clientY - startY;
        if (delta <= 8) {
          dragY = 0;
          lightboxSurface.style.transform = '';
          return;
        }
        dragY = delta;
        lightboxSurface.style.transform = `translate3d(0, ${delta}px, 0) scale(${Math.max(0.9, 1 - delta / 900).toFixed(3)})`;
      }, { passive: true });

      const finishLightboxDrag = () => {
        if (!dragging) return;
        dragging = false;
        lightboxSurface.style.transition = '';
        if (dragY > 85) {
          haptic(8);
          lightboxSurface.style.transform = `translate3d(0, ${dragY + 56}px, 0) scale(0.92)`;
          closeLightbox();
          window.setTimeout(() => {
            lightboxSurface.style.transform = '';
          }, 500);
          return;
        }
        lightboxSurface.style.transform = '';
      };

      lightboxSurface.addEventListener('touchend', finishLightboxDrag, { passive: true });
      lightboxSurface.addEventListener('touchcancel', finishLightboxDrag, { passive: true });
    }
  }
})();
