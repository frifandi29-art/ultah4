/**
 * Desk geometry & coordinate system relative to the 1920x1080 vintage desk canvas.
 */

export const CANVAS_WIDTH = 1920;
export const CANVAS_HEIGHT = 1080;

// Exact focal coordinates on the 1920x1080 canvas
export const DESK_FOCAL_POINTS = {
  letter: { x: 722, y: 685 },
  book: { x: 1266, y: 722 },
  heroCluster: { x: 995, y: 675 },
};

/**
 * Computes the base camera transform { scale, x, y } for the current viewport.
 * - On desktop/landscape: preserves the full 1920x1080 reference composition.
 * - On narrow portrait smartphones: scales around the letter + book cluster so
 *   both primary objects stay generous, unclipped, and easy to tap.
 */
export function computeBaseCameraPose() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isPortraitMobile = vw < 768 && vh > vw;

  if (isPortraitMobile) {
    // Frame roughly 1060px width (covering kertas + buku side by side)
    const targetClusterWidth = 1060;
    const scale = Math.min(vw / targetClusterWidth, vh / 860);
    const dx = (CANVAS_WIDTH / 2 - DESK_FOCAL_POINTS.heroCluster.x) * scale;
    const dy = (CANVAS_HEIGHT / 2 - DESK_FOCAL_POINTS.heroCluster.y) * scale;
    return { scale, x: dx, y: dy };
  }

  // Always fill 100% of viewport width & height (cover) so no outer wood background shows
  const scaleX = vw / CANVAS_WIDTH;
  const scaleY = vh / CANVAS_HEIGHT;
  const scale = Math.max(scaleX, scaleY);

  // Maximum safe pan without ever exposing any edge of the 1920x1080 canvas
  const maxOffsetX = Math.max(0, (CANVAS_WIDTH * scale - vw) / 2);
  const maxOffsetY = Math.max(0, (CANVAS_HEIGHT * scale - vh) / 2);

  // Bias slightly toward the letter & book focal area within safe bounds
  const desiredX = (CANVAS_WIDTH / 2 - DESK_FOCAL_POINTS.heroCluster.x) * scale;
  const desiredY = (CANVAS_HEIGHT / 2 - 585) * scale;

  const x = Math.max(-maxOffsetX, Math.min(maxOffsetX, desiredX));
  const y = Math.max(-maxOffsetY, Math.min(maxOffsetY, desiredY));

  return { scale, x, y };
}

/**
 * Initializes subtle depth parallax across desk objects on desktop pointer move.
 */
export function initDeskParallax(state) {
  const stage = document.getElementById('desk-stage');
  if (!stage) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  if (prefersReduced || isTouch) return;

  const objects = Array.from(stage.querySelectorAll('.desk-object[data-depth]'));
  const gsap = window.gsap;
  if (!gsap || !objects.length) return;

  window.addEventListener('pointermove', (event) => {
    if (!state.deskReady || state.activeModal !== null) return;

    const nx = (event.clientX / window.innerWidth - 0.5) * 2;
    const ny = (event.clientY / window.innerHeight - 0.5) * 2;

    for (const el of objects) {
      const depth = Number(el.getAttribute('data-depth') || 1);
      gsap.to(el, {
        x: nx * -5 * depth,
        y: ny * -4 * depth,
        duration: 0.75,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  });
}
