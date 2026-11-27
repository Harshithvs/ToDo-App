/* ==========================================================================
   NOVA AI — Interactive Engine & 3D Parallax
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  /* --------------------------------------------------------------------------
     1. 3D MOUSE PARALLAX ON ORB & SCENE
     -------------------------------------------------------------------------- */
  const heroRight = document.getElementById('interactive-scene');
  const parallaxTarget = document.getElementById('parallax-target');
  const sphere = document.getElementById('glowing-sphere');
  const floatingCards = document.querySelectorAll('.floating-glass-card');

  if (heroRight && parallaxTarget) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    window.addEventListener('mousemove', (e) => {
      const rect = heroRight.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Normalized coordinates (-1 to 1)
      const normX = (e.clientX - centerX) / (window.innerWidth / 2);
      const normY = (e.clientY - centerY) / (window.innerHeight / 2);

      targetX = Math.max(-1, Math.min(1, normX));
      targetY = Math.max(-1, Math.min(1, normY));
    });

    // Smooth animation loop
    function animateParallax() {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      const rotY = currentX * 18;
      const rotX = -currentY * 18;

      if (parallaxTarget) {
        parallaxTarget.style.transform = `perspective(1000px) rotateY(${rotY}deg) rotateX(${rotX}deg)`;
      }

      if (sphere) {
        sphere.style.transform = `translate3d(${currentX * 12}px, ${currentY * 12}px, 20px)`;
      }

      floatingCards.forEach((card, idx) => {
        const factor = (idx + 1) * 6;
        card.style.transform = `translate3d(${-currentX * factor}px, ${-currentY * factor}px, 30px)`;
      });

      requestAnimationFrame(animateParallax);
    }

    animateParallax();
  }

  /* --------------------------------------------------------------------------
     2. AUDIO FEEDBACK (Web Audio API)
     -------------------------------------------------------------------------- */
  let audioCtx = null;
  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playHarmonicTone() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Note 1: High ethereal chime (880Hz - A5)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, now);
      gain1.gain.setValueAtTime(0.08, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.35);

      // Note 2: E6 (1318.5Hz)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1318.5, now + 0.06);
      gain2.gain.setValueAtTime(0.06, now + 0.06);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.06);
      osc2.stop(now + 0.45);
    } catch (e) {}
  }

  /* --------------------------------------------------------------------------
     3. SPHERE CLICK INTERACTION & CONFETTI
     -------------------------------------------------------------------------- */
  if (sphere) {
    sphere.addEventListener('click', (e) => {
      playHarmonicTone();

      if (typeof confetti === 'function') {
        const rect = sphere.getBoundingClientRect();
        const originX = (rect.left + rect.width / 2) / window.innerWidth;
        const originY = (rect.top + rect.height / 2) / window.innerHeight;

        confetti({
          particleCount: 45,
          spread: 70,
          origin: { x: originX, y: originY },
          colors: ['#a7f3d0', '#38bdf8', '#818cf8', '#c084fc']
        });
      }
    });
  }

  /* --------------------------------------------------------------------------
     4. INTERACTIVE CARDS & MODAL
     -------------------------------------------------------------------------- */
  const modal = document.getElementById('nova-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalClose = document.getElementById('modal-close');
  const modalBackdrop = document.getElementById('modal-backdrop');

  function openCardModal(title, desc) {
    playHarmonicTone();
    if (modalTitle) modalTitle.textContent = title;
    if (modalDesc) modalDesc.textContent = desc;
    if (modal) modal.classList.add('active');
  }

  function closeModal() {
    if (modal) modal.classList.remove('active');
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

  floatingCards.forEach((card) => {
    card.addEventListener('click', () => {
      const title = card.getAttribute('data-title') || 'AI Platform Capability';
      const desc = card.getAttribute('data-desc') || 'Designed to work alongside your team.';
      openCardModal(title, desc);
    });
  });

  /* --------------------------------------------------------------------------
     5. MOBILE MENU TOGGLE
     -------------------------------------------------------------------------- */
  const mobileToggle = document.getElementById('nova-mobile-toggle');
  const mobileMenu = document.getElementById('nova-mobile-menu');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
    });
  }
});
