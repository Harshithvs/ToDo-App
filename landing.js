/* ==========================================================================
   Imagica — Interactive Script, Mode Switcher & Audio Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  /* --------------------------------------------------------------------------
     1. MEDIA MODE TOGGLE (Animation vs Static Image)
     -------------------------------------------------------------------------- */
  const body = document.body;
  const modeBtn = document.getElementById('mode-toggle-btn');
  const modeLabel = document.getElementById('mode-label');
  const modeIcon = document.getElementById('mode-icon');
  const video = document.getElementById('hero-video');

  let isImageMode = false;

  if (modeBtn) {
    modeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isImageMode = !isImageMode;
      if (isImageMode) {
        body.classList.add('image-mode');
        if (modeLabel) modeLabel.textContent = 'Image Mode';
        if (modeIcon) modeIcon.setAttribute('data-lucide', 'image');
      } else {
        body.classList.remove('image-mode');
        if (modeLabel) modeLabel.textContent = 'Animation';
        if (modeIcon) modeIcon.setAttribute('data-lucide', 'sparkles');
      }
      if (typeof lucide !== 'undefined') lucide.createIcons();
    });
  }

  /* --------------------------------------------------------------------------
     2. VIDEO & SOUNDTRACK MANAGEMENT
     -------------------------------------------------------------------------- */
  const soundBtn = document.getElementById('sound-btn');
  const soundIcon = document.getElementById('sound-icon');
  const soundLabel = document.getElementById('sound-label');
  const soundToast = document.getElementById('sound-toast');
  const playDemoBtn = document.getElementById('play-demo-btn');

  let isAudioActive = false;

  function updateSoundUI(active) {
    isAudioActive = active;
    if (soundBtn) {
      if (active) {
        soundBtn.classList.add('playing');
        if (soundLabel) soundLabel.textContent = 'Sound On';
        if (soundIcon) soundIcon.setAttribute('data-lucide', 'volume-2');
      } else {
        soundBtn.classList.remove('playing');
        if (soundLabel) soundLabel.textContent = 'Sound Off';
        if (soundIcon) soundIcon.setAttribute('data-lucide', 'volume-x');
      }
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    if (soundToast && active) {
      soundToast.classList.add('hidden');
    }
  }

  function enableSound() {
    if (!video) return;
    video.muted = false;
    video.volume = 0.85;
    video.play().then(() => {
      updateSoundUI(true);
    }).catch(() => {
      // Autoplay with sound prevented until user gesture
    });
  }

  function toggleSound() {
    if (!video) return;
    if (video.muted || !isAudioActive) {
      enableSound();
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

  if (soundToast) {
    soundToast.addEventListener('click', (e) => {
      e.stopPropagation();
      enableSound();
    });
  }

  if (playDemoBtn) {
    playDemoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      enableSound();
    });
  }

  // First user interaction anywhere on the page unlocks the soundtrack
  function handleFirstUserGesture() {
    if (!isAudioActive) {
      enableSound();
    }
    document.removeEventListener('click', handleFirstUserGesture);
    document.removeEventListener('keydown', handleFirstUserGesture);
    document.removeEventListener('touchstart', handleFirstUserGesture);
  }

  document.addEventListener('click', handleFirstUserGesture, { once: true });
  document.addEventListener('keydown', handleFirstUserGesture, { once: true });
  document.addEventListener('touchstart', handleFirstUserGesture, { once: true });

  /* --------------------------------------------------------------------------
     3. DYNAMIC INPUT PLACEHOLDER ROTATION
     -------------------------------------------------------------------------- */
  const promptInput = document.getElementById('prompt-input');
  const placeholders = [
    'Loading...',
    'Create an expense intelligence & task productivity app...',
    'Build an autonomous budget tracking assistant...',
    'Generate real-time cashflow analytics with Chart.js...',
    'Loading...'
  ];

  let currentIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typeSpeed = 60;

  function typePlaceholder() {
    if (!promptInput || document.activeElement === promptInput) {
      setTimeout(typePlaceholder, 1000);
      return;
    }

    const currentText = placeholders[currentIdx];

    if (isDeleting) {
      promptInput.setAttribute('placeholder', currentText.substring(0, charIdx - 1));
      charIdx--;
      typeSpeed = 30;
    } else {
      promptInput.setAttribute('placeholder', currentText.substring(0, charIdx + 1));
      charIdx++;
      typeSpeed = 70;
    }

    if (!isDeleting && charIdx === currentText.length) {
      typeSpeed = 2400; // Pause at end of sentence
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      currentIdx = (currentIdx + 1) % placeholders.length;
      typeSpeed = 500; // Pause before new word
    }

    setTimeout(typePlaceholder, typeSpeed);
  }

  setTimeout(typePlaceholder, 1000);

  /* --------------------------------------------------------------------------
     4. FORM SUBMISSION -> OPEN DASHBOARD
     -------------------------------------------------------------------------- */
  const promptForm = document.getElementById('prompt-form');
  if (promptForm) {
    promptForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.location.href = 'app.html';
    });
  }

  /* --------------------------------------------------------------------------
     5. MOBILE MENU TOGGLE
     -------------------------------------------------------------------------- */
  const mobileBtn = document.getElementById('nav-mobile-btn');
  const mobileMenu = document.getElementById('imagica-mobile-dropdown');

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
