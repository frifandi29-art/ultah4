import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  DESK_FOCAL_POINTS,
  computeBaseCameraPose,
} from './desk.js';

/**
 * GSAP Camera Rig Controller
 * Smoothly moves and zooms the 1920x1080 desk canvas using compositor transforms.
 */
export function createCameraController(state) {
  const rig = document.getElementById('camera-rig');
  const gsap = window.gsap;

  function applyImmediateBasePose() {
    if (!rig || !gsap) return;
    const pose = computeBaseCameraPose();
    gsap.set(rig, {
      scale: pose.scale,
      x: pose.x,
      y: pose.y,
    });
  }

  function applyIntroStartPose() {
    if (!rig || !gsap) return;
    const pose = computeBaseCameraPose();
    gsap.set(rig, {
      scale: pose.scale * 1.18,
      x: pose.x,
      y: pose.y - 36,
    });
  }

  function zoomToDesk(duration = 0.95) {
    if (!rig || !gsap) return Promise.resolve();
    const pose = computeBaseCameraPose();
    return new Promise((resolve) => {
      gsap.to(rig, {
        scale: pose.scale,
        x: pose.x,
        y: pose.y,
        duration,
        ease: 'power3.out',
        overwrite: 'auto',
        onComplete: resolve,
      });
    });
  }

  function zoomToObject(focalKey, zoomFactor = 1.65, duration = 0.85) {
    if (!rig || !gsap) return Promise.resolve();
    const base = computeBaseCameraPose();
    const target = DESK_FOCAL_POINTS[focalKey];
    const targetScale = base.scale * zoomFactor;
    const x = (CANVAS_WIDTH / 2 - target.x) * targetScale;
    const y = (CANVAS_HEIGHT / 2 - target.y) * targetScale;

    return new Promise((resolve) => {
      gsap.to(rig, {
        scale: targetScale,
        x,
        y,
        duration,
        ease: 'power3.out',
        overwrite: 'auto',
        onComplete: resolve,
      });
    });
  }

  window.addEventListener('resize', () => {
    if (!rig || !gsap) return;
    if (state.activeModal === 'letter') {
      zoomToObject('letter', 1.68, 0.25);
    } else if (state.activeModal === 'book') {
      zoomToObject('book', 1.56, 0.25);
    } else if (state.deskReady) {
      zoomToDesk(0.25);
    } else {
      applyIntroStartPose();
    }
  });

  return {
    applyImmediateBasePose,
    applyIntroStartPose,
    zoomToDesk,
    zoomToObject,
  };
}
