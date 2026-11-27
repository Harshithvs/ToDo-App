/* ==========================================================================
   Imagica — Exact Showcase Presentation & Audio Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  const video = document.getElementById('hero-video');
  const soundBtn = document.getElementById('sound-btn');
  const soundIcon = document.getElementById('sound-icon');
  const soundLabel = document.getElementById('sound-label');
  const audioBanner = document.getElementById('audio-banner');
  const playDemoBtn = document.getElementById('play-demo-btn');
  const modeBtn = document.getElementById('mode-btn');
  const modeLabel = document.getElementById('mode-label');
  const modeIcon = document.getElementById('mode-icon');
  const frame = document.querySelector('.showcase-frame');

  let isAudioActive = false;
  let isImageMode = false;

  /* --------------------------------------------------------------------------
     1. SOUNDTRACK AUDIO CONTROLLER
     -------------------------------------------------------------------------- */
  function updateSoundUI(active) {
    isAudioActive = active;
    if (soundBtn) {
      if (active) {
        soundBtn.style.color = '#38bdf8';
        soundBtn.style.borderColor = '#38bdf8';
        if (soundLabel) soundLabel.textContent = 'Sound On';
        if (soundIcon) soundIcon.setAttribute('data-lucide', 'volume-2');
      } else {
        soundBtn.style.color = '#94a3b8';
        soundBtn.style.borderColor = 'rgba(255, 255, 255, 0.25)';
        if (soundLabel) soundLabel.textContent = 'Sound Off';
        if (soundIcon) soundIcon.setAttribute('data-lucide', 'volume-x');
      }
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    if (audioBanner && active) {
      audioBanner.classList.add('hidden');
    }
  }

  function activateSound() {
    if (!video) return;
    video.muted = false;
    video.volume = 0.9;
    video.play().then(() => {
      updateSoundUI(true);
    }).catch(() => {
      // Browser autoplay policy requires user gesture
    });
  }

  function toggleSound() {
    if (!video) return;
    if (video.muted || !isAudioActive) {
      activateSound();
    } else {
      video.muted = true;
      updateSoundUI(false);
    }
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSound();
    });
  }

  if (playDemoBtn) {
    playDemoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      activateSound();
    });
  }

  if (audioBanner) {
    audioBanner.addEventListener('click', (e) => {
      e.stopPropagation();
      activateSound();
    });
  }

  // Unmute on first click anywhere on the page
  function onFirstUserGesture() {
    if (!isAudioActive) {
      activateSound();
    }
    document.removeEventListener('click', onFirstUserGesture);
    document.removeEventListener('keydown', onFirstUserGesture);
    document.removeEventListener('touchstart', onFirstUserGesture);
  }

  document.addEventListener('click', onFirstUserGesture, { once: true });
  document.addEventListener('keydown', onFirstUserGesture, { once: true });
  document.addEventListener('touchstart', onFirstUserGesture, { once: true });

  /* --------------------------------------------------------------------------
     2. MEDIA MODE SWITCHER (Animation vs Static Image)
     -------------------------------------------------------------------------- */
  if (modeBtn && frame) {
    modeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isImageMode = !isImageMode;
      if (isImageMode) {
        frame.classList.add('image-mode-active');
        if (modeLabel) modeLabel.textContent = 'Image Mode';
        if (modeIcon) modeIcon.setAttribute('data-lucide', 'image');
      } else {
        frame.classList.remove('image-mode-active');
        if (modeLabel) modeLabel.textContent = 'Animation';
        if (modeIcon) modeIcon.setAttribute('data-lucide', 'sparkles');
      }
      if (typeof lucide !== 'undefined') lucide.createIcons();
    });
  }

  /* --------------------------------------------------------------------------
     3. FORM SUBMISSION -> OPEN DASHBOARD (app.html)
     -------------------------------------------------------------------------- */
  const promptForm = document.getElementById('prompt-form');
  if (promptForm) {
    promptForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.location.href = 'app.html';
    });
  }

  /* --------------------------------------------------------------------------
     4. DYNAMIC TYPING PLACEHOLDER
     -------------------------------------------------------------------------- */
  const promptInput = document.getElementById('prompt-input');
  const phrases = [
    'Loading...',
    'Create an expense intelligence & productivity dashboard...',
    'Build a financial cashflow analyzer with Chart.js...',
    'Loading...'
  ];

  let pIdx = 0;
  let charIdx = 0;
  let isBackspacing = false;

  function runTyping() {
    if (!promptInput || document.activeElement === promptInput) {
      setTimeout(runTyping, 1000);
      return;
    }

    const currentPhrase = phrases[pIdx];

    if (isBackspacing) {
      promptInput.setAttribute('placeholder', currentPhrase.substring(0, charIdx - 1));
      charIdx--;
    } else {
      promptInput.setAttribute('placeholder', currentPhrase.substring(0, charIdx + 1));
      charIdx++;
    }

    let delay = isBackspacing ? 35 : 65;

    if (!isBackspacing && charIdx === currentPhrase.length) {
      delay = 2200;
      isBackspacing = true;
    } else if (isBackspacing && charIdx === 0) {
      isBackspacing = false;
      pIdx = (pIdx + 1) % phrases.length;
      delay = 400;
    }

    setTimeout(runTyping, delay);
  }

  setTimeout(runTyping, 1000);
});
