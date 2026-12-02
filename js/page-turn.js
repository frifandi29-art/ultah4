/**
 * 3D CSS Page-Turning Engine for the 10-Page Photo Book
 * Renders 4 photos per page (zero text) and animates realistic flexible page turns.
 */

export function buildPhotoPageHTML(pageData) {
  if (!pageData || !Array.isArray(pageData.photos)) return '';

  const items = pageData.photos.slice(0, 4).map((slot, idx) => {
    const hasPhoto = Boolean(slot && slot.photo && slot.photo.trim() !== '');
    const emptyClass = hasPhoto ? '' : 'is-empty';

    return `
      <div class="photo-polaroid" style="--card-tilt: ${slot.tilt || '0deg'}">
        <div class="photo-tape" style="--tape-tilt: ${slot.tapeTilt || '-2deg'}"></div>
        <div class="photo-frame-inner ${emptyClass}">
          ${
            hasPhoto
              ? `<img
                  class="photo-img"
                  src="${slot.photo}"
                  alt="Memory photo ${pageData.page}-${idx + 1}"
                  referrerpolicy="no-referrer"
                  onerror="this.parentElement.classList.add('is-empty')"
                />`
              : ''
          }
          <div class="photo-empty-ornament" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <circle cx="8.5" cy="10" r="1.5" />
              <path d="M21 16l-5-4-4 3-3-2.5L3 17" />
            </svg>
          </div>
        </div>
      </div>
    `;
  });

  return `<div class="photo-grid-4">${items.join('')}</div>`;
}

/**
 * Animates a realistic flexible 3D page turn across the spine.
 * Includes paper flex (skewY), moving specular sheen, and cast shadow sweep.
 */
export function animatePageTurn({
  direction,
  currentLeftPage,
  currentRightPage,
  targetLeftPage,
  targetRightPage,
  pageLeftEl,
  pageRightEl,
  flipLeafEl,
  leafFrontEl,
  leafBackEl,
  leafSheenEl,
  turnShadowEl,
  onCompleteSwap,
}) {
  const gsap = window.gsap;
  const isSinglePageMobile = window.innerWidth <= 720;

  if (!gsap || !flipLeafEl || isSinglePageMobile) {
    if (gsap && pageRightEl) {
      return new Promise((resolve) => {
        const tl = gsap.timeline({ onComplete: resolve });
        tl.to(pageRightEl, {
          rotateY: direction === 'next' ? -18 : 18,
          opacity: 0,
          duration: 0.22,
          ease: 'power2.in',
          onComplete: () => {
            if (onCompleteSwap) onCompleteSwap();
          },
        }).fromTo(
          pageRightEl,
          { rotateY: direction === 'next' ? 18 : -18, opacity: 0 },
          { rotateY: 0, opacity: 1, duration: 0.28, ease: 'power2.out' }
        );
      });
    }
    if (onCompleteSwap) onCompleteSwap();
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    if (direction === 'next') {
      leafFrontEl.innerHTML = buildPhotoPageHTML(currentRightPage);
      leafBackEl.innerHTML = buildPhotoPageHTML(targetLeftPage);
      pageRightEl.innerHTML = buildPhotoPageHTML(targetRightPage);

      flipLeafEl.classList.add('is-flipping');
      gsap.set(flipLeafEl, { rotateY: 0, skewY: 0, scaleX: 1 });
      if (leafSheenEl) gsap.set(leafSheenEl, { opacity: 0 });
      if (turnShadowEl) gsap.set(turnShadowEl, { opacity: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          pageLeftEl.innerHTML = buildPhotoPageHTML(targetLeftPage);
          flipLeafEl.classList.remove('is-flipping');
          gsap.set(flipLeafEl, { rotateY: 0, skewY: 0, scaleX: 1 });
          if (turnShadowEl) gsap.set(turnShadowEl, { opacity: 0 });
          if (onCompleteSwap) onCompleteSwap();
          resolve();
        },
      });

      tl.to(
        flipLeafEl,
        {
          rotateY: -180,
          duration: 0.78,
          ease: 'power2.inOut',
        },
        0
      )
        // Subtle organic paper flex mid-turn so it feels supple, not stiff
        .to(
          flipLeafEl,
          {
            skewY: -2.4,
            scaleX: 0.985,
            duration: 0.36,
            ease: 'sine.out',
          },
          0
        )
        .to(
          flipLeafEl,
          {
            skewY: 0,
            scaleX: 1,
            duration: 0.42,
            ease: 'sine.inOut',
          },
          0.36
        );

      if (leafSheenEl) {
        tl.to(leafSheenEl, { opacity: 0.55, duration: 0.36, ease: 'sine.out' }, 0)
          .to(leafSheenEl, { opacity: 0, duration: 0.4, ease: 'sine.in' }, 0.38);
      }

      if (turnShadowEl) {
        tl.to(turnShadowEl, { opacity: 0.45, duration: 0.35, ease: 'sine.out' }, 0)
          .to(turnShadowEl, { opacity: 0, duration: 0.4, ease: 'sine.in' }, 0.38);
      }
    } else {
      leafFrontEl.innerHTML = buildPhotoPageHTML(targetRightPage);
      leafBackEl.innerHTML = buildPhotoPageHTML(currentLeftPage);
      pageLeftEl.innerHTML = buildPhotoPageHTML(targetLeftPage);

      flipLeafEl.classList.add('is-flipping');
      gsap.set(flipLeafEl, { rotateY: -180, skewY: 0, scaleX: 1 });
      if (leafSheenEl) gsap.set(leafSheenEl, { opacity: 0 });
      if (turnShadowEl) gsap.set(turnShadowEl, { opacity: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          pageRightEl.innerHTML = buildPhotoPageHTML(targetRightPage);
          flipLeafEl.classList.remove('is-flipping');
          gsap.set(flipLeafEl, { rotateY: 0, skewY: 0, scaleX: 1 });
          if (turnShadowEl) gsap.set(turnShadowEl, { opacity: 0 });
          if (onCompleteSwap) onCompleteSwap();
          resolve();
        },
      });

      tl.to(
        flipLeafEl,
        {
          rotateY: 0,
          duration: 0.78,
          ease: 'power2.inOut',
        },
        0
      )
        .to(
          flipLeafEl,
          {
            skewY: 2.4,
            scaleX: 0.985,
            duration: 0.36,
            ease: 'sine.out',
          },
          0
        )
        .to(
          flipLeafEl,
          {
            skewY: 0,
            scaleX: 1,
            duration: 0.42,
            ease: 'sine.inOut',
          },
          0.36
        );

      if (leafSheenEl) {
        tl.to(leafSheenEl, { opacity: 0.55, duration: 0.36, ease: 'sine.out' }, 0)
          .to(leafSheenEl, { opacity: 0, duration: 0.4, ease: 'sine.in' }, 0.38);
      }

      if (turnShadowEl) {
        tl.to(turnShadowEl, { opacity: 0.45, duration: 0.35, ease: 'sine.out' }, 0)
          .to(turnShadowEl, { opacity: 0, duration: 0.4, ease: 'sine.in' }, 0.38);
      }
    }
  });
}
