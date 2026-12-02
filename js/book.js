import { BOOK_PAGES } from './memories-data.js';
import { buildPhotoPageHTML, animatePageTurn } from './page-turn.js';

/**
 * 3D Photo Book Controller
 * - Preserves exact portrait book dimensions (727:1004) from closed cover to open pages.
 * - Renders 10 text-free pages with 4 photos per page (5 spreads on desktop, 10 pages on mobile).
 * - Smooth spine-anchored organic cover opening & closing animation.
 */
export function createBookController(state, camera) {
  const overlay = document.getElementById('book-overlay');
  const backdrop = document.getElementById('book-backdrop');
  const shell = document.getElementById('book-shell');
  const boardLeft = document.getElementById('book-board-left');
  const boardRight = document.getElementById('book-board-right');
  const spineCrease = document.getElementById('book-spine-crease');
  const spread = document.getElementById('book-spread');
  const frontCover = document.getElementById('book-front-cover');
  const coverSheen = document.getElementById('cover-sheen');
  const pageLeft = document.getElementById('book-page-left');
  const pageRight = document.getElementById('book-page-right');
  const flipLeaf = document.getElementById('book-flip-leaf');
  const leafFront = document.getElementById('leaf-front');
  const leafBack = document.getElementById('leaf-back');
  const leafSheen = document.getElementById('leaf-sheen');
  const turnShadow = document.getElementById('book-turn-shadow');
  const indicator = document.getElementById('book-page-indicator');
  const dotsWrap = document.getElementById('book-chapter-dots');

  const btnClose = document.getElementById('btn-close-book');
  const btnPrev = document.getElementById('btn-prev-page');
  const btnNext = document.getElementById('btn-next-page');
  const deskObj = document.getElementById('obj-buku');

  const gsap = window.gsap;
  let currentStep = 0; // Desktop: spread index 0..4; Mobile: page index 0..9
  let isTurning = false;

  function isSinglePageMobile() {
    return window.innerWidth <= 720;
  }

  function getTotalSteps() {
    return isSinglePageMobile() ? BOOK_PAGES.length : Math.ceil(BOOK_PAGES.length / 2);
  }

  function getSpreadPages(step) {
    if (isSinglePageMobile()) {
      const p = BOOK_PAGES[step] || BOOK_PAGES[0];
      return { left: p, right: p };
    }
    const leftIdx = step * 2;
    const rightIdx = leftIdx + 1;
    return {
      left: BOOK_PAGES[leftIdx] || BOOK_PAGES[0],
      right: BOOK_PAGES[rightIdx] || BOOK_PAGES[leftIdx],
    };
  }

  function renderDots() {
    if (!dotsWrap) return;
    const total = getTotalSteps();
    dotsWrap.innerHTML = Array.from({ length: total }, (_, i) => {
      const label = isSinglePageMobile()
        ? `Page ${i + 1}`
        : `Pages ${i * 2 + 1}–${i * 2 + 2}`;
      return `
        <button
          type="button"
          class="chapter-dot ${i === currentStep ? 'is-active' : ''}"
          data-step-index="${i}"
          aria-label="${label}"
          aria-selected="${i === currentStep}"
          role="tab"
        ></button>
      `;
    }).join('');

    dotsWrap.querySelectorAll('.chapter-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.getAttribute('data-step-index'));
        goToStep(idx);
      });
    });
  }

  function updateControlsUI() {
    const totalSteps = getTotalSteps();
    if (indicator) {
      if (isSinglePageMobile()) {
        const p = String(currentStep + 1).padStart(2, '0');
        indicator.textContent = `Page ${p} / 10`;
      } else {
        const p1 = String(currentStep * 2 + 1).padStart(2, '0');
        const p2 = String(currentStep * 2 + 2).padStart(2, '0');
        indicator.textContent = `Pages ${p1}–${p2} / 10`;
      }
    }

    if (btnPrev) btnPrev.disabled = currentStep === 0;
    if (btnNext) btnNext.disabled = currentStep >= totalSteps - 1;

    if (dotsWrap) {
      dotsWrap.querySelectorAll('.chapter-dot').forEach((dot, i) => {
        dot.classList.toggle('is-active', i === currentStep);
        dot.setAttribute('aria-selected', String(i === currentStep));
      });
    }
  }

  function renderCurrentPages() {
    const { left, right } = getSpreadPages(currentStep);
    if (pageLeft) pageLeft.innerHTML = buildPhotoPageHTML(left);
    if (pageRight) pageRight.innerHTML = buildPhotoPageHTML(right);
    updateControlsUI();
  }

  async function openBook() {
    if (state.isTransitioning || state.activeModal === 'book') return;
    if (state.activeModal === 'letter') return;

    state.isTransitioning = true;
    state.activeModal = 'book';
    currentStep = 0;
    renderCurrentPages();
    renderDots();

    if (deskObj) deskObj.style.opacity = '0.18';
    await camera.zoomToObject('book', 1.56, 0.7);

    if (!overlay || !shell || !frontCover) {
      state.isTransitioning = false;
      return;
    }

    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');

    if (gsap) {
      const mobile = isSinglePageMobile();
      const closedXPercent = mobile ? 0 : -25;

      gsap.set(overlay, { opacity: 0 });
      gsap.set(shell, {
        xPercent: closedXPercent,
        scale: 0.78,
        y: 28,
        rotateX: 14,
        rotateZ: -3,
        opacity: 0,
      });
      gsap.set(frontCover, { rotateY: 0, z: 4, opacity: 1 });
      if (coverSheen) gsap.set(coverSheen, { opacity: 0 });

      // While closed: ONLY right board & front cover exist; left side is completely hidden
      if (boardRight) gsap.set(boardRight, { opacity: 1 });
      if (pageRight) gsap.set(pageRight, { opacity: 0 });
      if (boardLeft) gsap.set(boardLeft, { opacity: 0 });
      if (pageLeft) gsap.set(pageLeft, { opacity: 0 });
      if (spineCrease) gsap.set(spineCrease, { opacity: 0 });
      if (spread) gsap.set(spread, { opacity: 1 });

      const tl = gsap.timeline({
        onComplete: () => {
          state.isTransitioning = false;
          if (btnNext) btnNext.focus();
        },
      });

      // Phase 1: Lift closed portrait book into center
      tl.to(overlay, { opacity: 1, duration: 0.34, ease: 'power2.out' }, 0)
        .to(
          shell,
          {
            scale: 1,
            y: 0,
            rotateX: 4,
            rotateZ: 0,
            opacity: 1,
            duration: 0.56,
            ease: 'power3.out',
          },
          0.06
        )
        // Reveal right page right as the cover begins lifting off it
        .set(pageRight, { opacity: 1 }, 0.62)
        // Phase 2: Cover swings 0deg -> -178deg while shell glides smoothly to center
        .to(
          shell,
          {
            xPercent: 0,
            rotateX: 2,
            duration: 1.05,
            ease: 'power2.inOut',
          },
          0.62
        )
        .to(
          frontCover,
          {
            rotateY: mobile ? -115 : -178,
            duration: 1.05,
            ease: 'power2.inOut',
          },
          0.62
        )
        // Only reveal left board, spine crease & left page AFTER cover crosses -90deg (halfway = ~1.14s)
        // while frontCover is physically covering the left side in 3D!
        .set([boardLeft, spineCrease], { opacity: 1 }, 1.15)
        .to(pageLeft, { opacity: 1, duration: 0.22, ease: 'power1.out' }, 1.36)
        .to(
          frontCover,
          {
            opacity: 0,
            duration: 0.26,
            ease: 'power1.out',
          },
          1.38
        );

      if (coverSheen) {
        tl.to(coverSheen, { opacity: 0.55, duration: 0.45, ease: 'sine.out' }, 0.64)
          .to(coverSheen, { opacity: 0, duration: 0.45, ease: 'sine.in' }, 1.12);
      }

      if (pageRight) {
        tl.fromTo(
          pageRight,
          { rotateY: -3 },
          { rotateY: 0, duration: 0.42, ease: 'power2.out' },
          1.35
        );
      }
    } else {
      overlay.style.opacity = '1';
      state.isTransitioning = false;
    }
  }

  async function closeBook() {
    if (state.isTransitioning || state.activeModal !== 'book' || isTurning) return;
    state.isTransitioning = true;

    if (gsap && overlay && shell && frontCover) {
      const mobile = isSinglePageMobile();
      const closedXPercent = mobile ? 0 : -25;

      await new Promise((resolve) => {
        const tl = gsap.timeline({ onComplete: resolve });
        // Bring front cover back over the left page before lifting it closed
        tl.to(
          frontCover,
          {
            opacity: 1,
            duration: 0.16,
            ease: 'power1.out',
          },
          0
        )
          .to(pageLeft, { opacity: 0, duration: 0.12 }, 0.12)
          .to(
            frontCover,
            {
              rotateY: 0,
              duration: 0.78,
              ease: 'power2.inOut',
            },
            0.14
          )
          .to(
            shell,
            {
              xPercent: closedXPercent,
              rotateX: 8,
              duration: 0.78,
              ease: 'power2.inOut',
            },
            0.14
          )
          // Hide left board & spine crease cleanly as cover passes -90deg (midpoint ~0.52s)
          .set([boardLeft, spineCrease], { opacity: 0 }, 0.52)
          .set(pageRight, { opacity: 0 }, 0.88)
          .to(
            shell,
            {
              scale: 0.8,
              y: 26,
              opacity: 0,
              duration: 0.36,
              ease: 'power2.in',
            },
            0.94
          )
          .to(
            overlay,
            {
              opacity: 0,
              duration: 0.28,
              ease: 'power2.out',
            },
            0.98
          );
      });
    }

    if (overlay) {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
    }
    if (deskObj) deskObj.style.opacity = '1';

    await camera.zoomToDesk(0.8);
    state.activeModal = null;
    state.isTransitioning = false;

    const trigger = document.getElementById('trigger-book');
    if (trigger) trigger.focus();
  }

  async function goToStep(targetStep) {
    const totalSteps = getTotalSteps();
    if (
      isTurning ||
      state.isTransitioning ||
      state.activeModal !== 'book' ||
      targetStep < 0 ||
      targetStep >= totalSteps ||
      targetStep === currentStep
    ) {
      return;
    }

    isTurning = true;
    const direction = targetStep > currentStep ? 'next' : 'prev';
    const currentPages = getSpreadPages(currentStep);
    const targetPages = getSpreadPages(targetStep);

    currentStep = targetStep;
    updateControlsUI();

    await animatePageTurn({
      direction,
      currentLeftPage: currentPages.left,
      currentRightPage: currentPages.right,
      targetLeftPage: targetPages.left,
      targetRightPage: targetPages.right,
      pageLeftEl: pageLeft,
      pageRightEl: pageRight,
      flipLeafEl: flipLeaf,
      leafFrontEl: leafFront,
      leafBackEl: leafBack,
      leafSheenEl: leafSheen,
      turnShadowEl: turnShadow,
      onCompleteSwap: () => {
        renderCurrentPages();
      },
    });

    isTurning = false;
  }

  if (btnNext) btnNext.addEventListener('click', () => goToStep(currentStep + 1));
  if (btnPrev) btnPrev.addEventListener('click', () => goToStep(currentStep - 1));
  if (pageRight) pageRight.addEventListener('click', () => goToStep(currentStep + 1));
  if (pageLeft) pageLeft.addEventListener('click', () => goToStep(currentStep - 1));
  if (btnClose) btnClose.addEventListener('click', closeBook);
  if (backdrop) backdrop.addEventListener('click', closeBook);

  // Sync spread/page mode if viewport crosses mobile breakpoint while book is open
  let lastMobile = isSinglePageMobile();
  window.addEventListener('resize', () => {
    const nowMobile = isSinglePageMobile();
    if (nowMobile !== lastMobile) {
      lastMobile = nowMobile;
      currentStep = nowMobile ? Math.min(currentStep * 2, BOOK_PAGES.length - 1) : Math.floor(currentStep / 2);
      if (state.activeModal === 'book') {
        renderCurrentPages();
        renderDots();
      }
    }
  });

  // Touch swipe support on the photo book
  let touchStartX = 0;
  if (shell) {
    shell.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    shell.addEventListener(
      'touchend',
      (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 48) {
          if (dx < 0) goToStep(currentStep + 1);
          else goToStep(currentStep - 1);
        }
      },
      { passive: true }
    );
  }

  return {
    openBook,
    closeBook,
    nextPage: () => goToStep(currentStep + 1),
    prevPage: () => goToStep(currentStep - 1),
  };
}
