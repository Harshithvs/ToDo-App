/* ==========================================================================
   Reflect — Soundtrack Audio Controller & Interactivity
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  /* --------------------------------------------------------------------------
     1. SOUNDTRACK AUDIO CONTROLLER (Plays the uploaded video soundtrack)
     -------------------------------------------------------------------------- */
  const audio = document.getElementById('bg-soundtrack');
  const soundBtn = document.getElementById('sound-btn');
  const soundIcon = document.getElementById('sound-icon');
  const soundLabel = document.getElementById('sound-label');
  const soundToast = document.getElementById('sound-toast');

  let isPlaying = false;

  function updateAudioUI(playing) {
    isPlaying = playing;
    if (soundBtn) {
      if (playing) {
        soundBtn.classList.remove('muted');
        if (soundLabel) soundLabel.textContent = 'Sound On';
        if (soundIcon) soundIcon.setAttribute('data-lucide', 'volume-2');
      } else {
        soundBtn.classList.add('muted');
        if (soundLabel) soundLabel.textContent = 'Sound Off';
        if (soundIcon) soundIcon.setAttribute('data-lucide', 'volume-x');
      }
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    if (soundToast && playing) {
      soundToast.classList.add('hidden');
    }
  }

  function startAudio() {
    if (!audio) return;
    audio.volume = 0.85;
    audio.play().then(() => {
      updateAudioUI(true);
    }).catch(() => {
      // User gesture needed
    });
  }

  function toggleAudio() {
    if (!audio) return;
    if (audio.paused || !isPlaying) {
      startAudio();
    } else {
      audio.pause();
      updateAudioUI(false);
    }
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleAudio();
    });
  }

  if (soundToast) {
    soundToast.addEventListener('click', (e) => {
      e.stopPropagation();
      startAudio();
    });
  }

  // Auto-start soundtrack on first user gesture anywhere on the page
  function onFirstUserGesture() {
    if (!isPlaying) {
      startAudio();
    }
    document.removeEventListener('click', onFirstUserGesture);
    document.removeEventListener('keydown', onFirstUserGesture);
    document.removeEventListener('touchstart', onFirstUserGesture);
  }

  document.addEventListener('click', onFirstUserGesture, { once: true });
  document.addEventListener('keydown', onFirstUserGesture, { once: true });
  document.addEventListener('touchstart', onFirstUserGesture, { once: true });

  // Attempt autoplay immediately
  startAudio();

  /* --------------------------------------------------------------------------
     2. MOBILE MENU TOGGLE
     -------------------------------------------------------------------------- */
  const mobileBtn = document.getElementById('nav-mobile-btn');
  const mobileMenu = document.getElementById('reflect-mobile-dropdown');

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      mobileMenu.classList.toggle('active');
    });

    document.addEventListener('click', () => {
      mobileMenu.classList.remove('active');
    });
  }
});
