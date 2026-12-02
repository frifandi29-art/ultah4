import { createAmbientChime } from './animations.js';

/**
 * Central Event Wiring for Intro, Desk Objects, Quiet HUD & Keyboard Shortcuts
 */
export function bindInteractions({ state, camera, animations, letter, book }) {
  const btnOpenDesk = document.getElementById('btn-open-desk');
  const triggerLetter = document.getElementById('trigger-letter');
  const triggerBook = document.getElementById('trigger-book');
  const hudBtnLetter = document.getElementById('hud-btn-letter');
  const hudBtnBook = document.getElementById('hud-btn-book');
  const hudBtnMusic = document.getElementById('hud-btn-music');

  const chime = createAmbientChime();

  if (btnOpenDesk) {
    btnOpenDesk.addEventListener('click', async () => {
      if (state.isTransitioning || state.deskReady) return;
      state.isTransitioning = true;
      await animations.revealDeskSequence(camera);
      state.deskReady = true;
      state.isTransitioning = false;
    });
  }

  const handleOpenLetter = () => {
    if (!state.deskReady) return;
    letter.openLetter();
  };

  const handleOpenBook = () => {
    if (!state.deskReady) return;
    book.openBook();
  };

  if (triggerLetter) triggerLetter.addEventListener('click', handleOpenLetter);
  if (hudBtnLetter) hudBtnLetter.addEventListener('click', handleOpenLetter);

  if (triggerBook) triggerBook.addEventListener('click', handleOpenBook);
  if (hudBtnBook) hudBtnBook.addEventListener('click', handleOpenBook);

  if (hudBtnMusic) {
    hudBtnMusic.addEventListener('click', () => {
      const playing = chime.toggle();
      hudBtnMusic.setAttribute('aria-pressed', String(playing));
      hudBtnMusic.textContent = playing ? 'Ambient Chime: On' : 'Ambient Chime: Off';
    });
  }

  // Global Keyboard Navigation (Escape to close, ArrowLeft/Right inside Book)
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (state.activeModal === 'letter') letter.closeLetter();
      else if (state.activeModal === 'book') book.closeBook();
    } else if (state.activeModal === 'book') {
      if (event.key === 'ArrowRight') book.nextPage();
      else if (event.key === 'ArrowLeft') book.prevPage();
    }
  });
}
