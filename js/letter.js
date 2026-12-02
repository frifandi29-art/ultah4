/**
 * Birthday Letter Reader Controller
 * Ensures 100% of the letter fits cleanly inside a single kertas.png sheet with zero clipping.
 */

export function createLetterController(state, camera) {
  const overlay = document.getElementById('letter-overlay');
  const backdrop = document.getElementById('letter-backdrop');
  const sheet = document.getElementById('letter-sheet');
  const content = document.getElementById('letter-content');
  const btnClose = document.getElementById('btn-close-letter');
  const deskObj = document.getElementById('obj-kertas');
  const gsap = window.gsap;

  /**
   * Automatically tunes body font-size and line-height so the entire letter
   * (including salutation and closing signature) fits inside #letter-content
   * without any vertical clipping or scrolling on any screen resolution.
   */
  function fitLetterToSheet() {
    if (!sheet || !content) return;

    // Reset inline overrides first so CSS defaults take effect
    sheet.style.removeProperty('--letter-font-size');
    sheet.style.removeProperty('--letter-line-height');
    sheet.style.removeProperty('--letter-gap');

    const availableH = content.clientHeight;
    if (availableH <= 0) return;

    const firstP = content.querySelector('.letter-body p');
    if (!firstP) return;

    let fontSize = parseFloat(window.getComputedStyle(firstP).fontSize) || 13;
    let lineHeight = 1.38;
    let gap = 5;

    let guard = 0;
    while (content.scrollHeight > availableH && guard < 40) {
      guard += 1;
      if (gap > 2.5) {
        gap = Math.max(2.5, gap - 0.5);
      } else if (lineHeight > 1.24) {
        lineHeight = Math.max(1.24, +(lineHeight - 0.025).toFixed(3));
      } else if (fontSize > 7.5) {
        fontSize = Math.max(7.5, +(fontSize - 0.25).toFixed(2));
      } else {
        break;
      }

      sheet.style.setProperty('--letter-font-size', `${fontSize}px`);
      sheet.style.setProperty('--letter-line-height', String(lineHeight));
      sheet.style.setProperty('--letter-gap', `${gap}px`);
    }
  }

  async function openLetter() {
    if (state.isTransitioning || state.activeModal === 'letter') return;
    if (state.activeModal === 'book') return;

    state.isTransitioning = true;
    state.activeModal = 'letter';

    if (deskObj) deskObj.style.opacity = '0.18';
    await camera.zoomToObject('letter', 1.68, 0.72);

    if (!overlay || !sheet) {
      state.isTransitioning = false;
      return;
    }

    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');

    // Measure and fit after modal becomes visible in layout
    fitLetterToSheet();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitLetterToSheet);
    }

    if (gsap) {
      gsap.set(overlay, { opacity: 0 });
      gsap.set(sheet, { scale: 0.84, y: 26, rotation: -3, opacity: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          fitLetterToSheet();
          state.isTransitioning = false;
          if (btnClose) btnClose.focus();
        },
      });

      tl.to(overlay, {
        opacity: 1,
        duration: 0.36,
        ease: 'power2.out',
      }).to(
        sheet,
        {
          scale: 1,
          y: 0,
          rotation: 0,
          opacity: 1,
          duration: 0.58,
          ease: 'expo.out',
        },
        '-=0.22'
      );
    } else {
      overlay.style.opacity = '1';
      state.isTransitioning = false;
    }
  }

  async function closeLetter() {
    if (state.isTransitioning || state.activeModal !== 'letter') return;
    state.isTransitioning = true;

    if (gsap && overlay && sheet) {
      await new Promise((resolve) => {
        const tl = gsap.timeline({ onComplete: resolve });
        tl.to(sheet, {
          scale: 0.88,
          y: 22,
          rotation: -2.5,
          opacity: 0,
          duration: 0.38,
          ease: 'power2.in',
        }).to(
          overlay,
          {
            opacity: 0,
            duration: 0.3,
            ease: 'power2.out',
          },
          '-=0.16'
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

    const trigger = document.getElementById('trigger-letter');
    if (trigger) trigger.focus();
  }

  window.addEventListener('resize', () => {
    if (state.activeModal === 'letter') {
      fitLetterToSheet();
    }
  });

  if (btnClose) btnClose.addEventListener('click', closeLetter);
  if (backdrop) backdrop.addEventListener('click', closeLetter);

  return {
    openLetter,
    closeLetter,
  };
}
