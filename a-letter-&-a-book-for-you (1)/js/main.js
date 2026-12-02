import { initDeskParallax } from './desk.js';
import { createCameraController } from './camera.js';
import { createAnimationsController } from './animations.js';
import { createLetterController } from './letter.js';
import { createBookController } from './book.js';
import { bindInteractions } from './interactions.js';

/**
 * Bootstrap: Vintage Memory Desk — A Letter & A Book For You
 */
document.addEventListener('DOMContentLoaded', () => {
  const state = {
    deskReady: false,
    isTransitioning: false,
    activeModal: null, // null | 'letter' | 'book'
  };

  const camera = createCameraController(state);
  const animations = createAnimationsController();
  const letter = createLetterController(state, camera);
  const book = createBookController(state, camera);

  // Set starting zoomed-in camera pose behind the intro screen
  camera.applyIntroStartPose();
  animations.playIntroEntrance();
  animations.setupPrimaryObjectHovers(state);
  initDeskParallax(state);

  bindInteractions({
    state,
    camera,
    animations,
    letter,
    book,
  });
});
