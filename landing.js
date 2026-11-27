/* ==========================================================================
   NexusNova — Dual Design Fusion Interactive Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  /* --------------------------------------------------------------------------
     1. WEB AUDIO API CHIMES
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

  function playHarmonicChime(freq = 659.25) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {}
  }

  /* --------------------------------------------------------------------------
     2. 4 VERTICAL CARDS INTERACTIVITY (From Reference Image 2)
     -------------------------------------------------------------------------- */
  const verticalCards = document.querySelectorAll('.vertical-glass-card');
  const cardFrequencies = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

  verticalCards.forEach((card, idx) => {
    card.addEventListener('click', (e) => {
      // Don't intercept if clicking direct link button
      if (e.target.closest('a')) return;

      // Make this card featured
      verticalCards.forEach(c => c.classList.remove('featured-glow-card'));
      card.classList.add('featured-glow-card');

      playHarmonicChime(cardFrequencies[idx] || 659.25);

      // Micro confetti on click
      if (typeof confetti === 'function') {
        const rect = card.getBoundingClientRect();
        const originX = (rect.left + rect.width / 2) / window.innerWidth;
        const originY = (rect.top + rect.height / 2) / window.innerHeight;

        confetti({
          particleCount: 25,
          spread: 45,
          origin: { x: originX, y: originY },
          colors: ['#a855f7', '#38bdf8', '#fb7185', '#6366f1']
        });
      }
    });
  });

  /* --------------------------------------------------------------------------
     3. INTERACTIVE PROTOCOL CIRCUIT NODES (From Reference Image 1)
     -------------------------------------------------------------------------- */
  const circuitNodes = document.querySelectorAll('.circuit-node');
  circuitNodes.forEach((node, i) => {
    node.style.cursor = 'pointer';
    node.addEventListener('click', () => {
      playHarmonicChime(880 + i * 110);
      node.style.transform = 'scale(1.15)';
      setTimeout(() => {
        node.style.transform = 'scale(1)';
      }, 300);
    });
  });

  /* --------------------------------------------------------------------------
     4. DIAMOND EMBLEM HOVER PULSE
     -------------------------------------------------------------------------- */
  const diamondFrame = document.querySelector('.hero-diamond-frame');
  if (diamondFrame) {
    diamondFrame.addEventListener('click', () => {
      playHarmonicChime(1046.50);
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.4 },
          colors: ['#38bdf8', '#a855f7', '#ffffff']
        });
      }
    });
  }

  /* --------------------------------------------------------------------------
     5. MOBILE CAPSULE MENU TOGGLE
     -------------------------------------------------------------------------- */
  const toggleBtn = document.getElementById('capsule-toggle');
  const dropdownMenu = document.getElementById('capsule-dropdown');

  if (toggleBtn && dropdownMenu) {
    toggleBtn.addEventListener('click', () => {
      dropdownMenu.classList.toggle('active');
    });

    dropdownMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        dropdownMenu.classList.remove('active');
      });
    });
  }
});
