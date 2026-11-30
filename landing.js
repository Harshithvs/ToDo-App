/**
 * NexusMotion — Modern SaaS Opener Landing Page Script
 * Interactive Features: Looped video controller, soundtrack audio management,
 * Lucide icons, 3D cursor stage parallax, and squircle card dynamics.
 */

(function () {
  'use strict';

  // DOM Elements
  const audio = document.getElementById('hero-soundtrack');
  const soundBtn = document.getElementById('sound-toggle-btn');
  const soundText = document.getElementById('sound-status-text');
  const soundToast = document.getElementById('sound-toast');
  const motionStage = document.getElementById('motion-stage');
  const video = document.getElementById('saas-video-loop');
  const squircleCards = document.querySelectorAll('.floating-squircle');

  let isAudioPlaying = false;
  let userGestureTriggered = false;

  // Initialize Lucide Icons
  function initIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // Ensure Video Autoplays
  function setupVideo() {
    if (!video) return;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(err => {
        console.log('Video autoplay deferred:', err);
      });
    }
  }

  // Audio Soundtrack Controls
  function setupAudio() {
    if (!audio || !soundBtn) return;

    audio.volume = 0.45;

    function playAudio() {
      audio.play().then(() => {
        isAudioPlaying = true;
        soundBtn.classList.add('playing');
        if (soundText) soundText.textContent = 'Playing';
      }).catch(err => {
        console.log('Audio autoplay prevented:', err);
      });
    }

    function pauseAudio() {
      audio.pause();
      isAudioPlaying = false;
      soundBtn.classList.remove('playing');
      if (soundText) soundText.textContent = 'Muted';
    }

    soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isAudioPlaying) {
        pauseAudio();
      } else {
        playAudio();
      }
    });

    const enableOnFirstGesture = () => {
      if (!userGestureTriggered) {
        userGestureTriggered = true;
        playAudio();
        showToast();
      }
      document.removeEventListener('click', enableOnFirstGesture);
      document.removeEventListener('keydown', enableOnFirstGesture);
    };

    document.addEventListener('click', enableOnFirstGesture, { once: true });
    document.addEventListener('keydown', enableOnFirstGesture, { once: true });
  }

  function showToast() {
    if (!soundToast) return;
    soundToast.classList.add('show');
    setTimeout(() => {
      soundToast.classList.remove('show');
    }, 4000);
  }

  // 3D Parallax Tilt for Video Showcase Stage
  function setupParallax() {
    if (!motionStage) return;

    motionStage.addEventListener('mousemove', (e) => {
      const rect = motionStage.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      const tiltX = (y / (rect.height / 2)) * -8;
      const tiltY = (x / (rect.width / 2)) * 8;

      const card = motionStage.querySelector('.video-showcase-card');
      if (card) {
        card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
      }

      squircleCards.forEach((sq, idx) => {
        const factor = (idx + 1) * 0.05;
        sq.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
      });
    });

    motionStage.addEventListener('mouseleave', () => {
      const card = motionStage.querySelector('.video-showcase-card');
      if (card) {
        card.style.transform = '';
      }
      squircleCards.forEach(sq => {
        sq.style.transform = '';
      });
    });
  }

  // Squircle Click Forwarding
  function setupSquircles() {
    squircleCards.forEach(sq => {
      sq.addEventListener('click', () => {
        window.location.href = 'app.html';
      });
    });
  }

  // Synced Native 3-Bar Neon Search Scene (3.6s - 8.05s)
  function setupPhoneSearchShowcase() {
    const sceneEl = document.getElementById('video-search-scene');
    const bars = document.querySelectorAll('.neon-search-bar');
    if (!video || !sceneEl || !bars.length) return;

    const segments = [
      { start: 3.6, end: 5.1, prefix: 'Expense ', accent: 'Intelligence', el: document.getElementById('neon-text-0') },
      { start: 5.1, end: 6.55, prefix: 'TaskFlow ', accent: 'Manager', el: document.getElementById('neon-text-1') },
      { start: 6.55, end: 8.05, prefix: 'Air-Gapped ', accent: 'Privacy', el: document.getElementById('neon-text-2') }
    ];

    function renderBarText(seg, progress) {
      if (!seg.el) return;
      const full = seg.prefix + seg.accent;
      const count = Math.max(1, Math.ceil(progress * full.length));
      const pLen = seg.prefix.length;
      if (count <= pLen) {
        seg.el.textContent = seg.prefix.slice(0, count);
      } else {
        const aPart = seg.accent.slice(0, count - pLen);
        seg.el.innerHTML = `${seg.prefix}<span class="accent-word">${aPart}</span>`;
      }
    }

    function syncScene() {
      const t = video.currentTime;
      if (t >= 3.6 && t < 8.05) {
        sceneEl.classList.add('active');
        const activeIdx = segments.findIndex(seg => t >= seg.start && t < seg.end);

        bars.forEach((bar, idx) => {
          bar.classList.toggle('is-focused', idx === activeIdx);
          const seg = segments[idx];
          if (idx < activeIdx) {
            renderBarText(seg, 1);
          } else if (idx === activeIdx) {
            const elapsed = t - seg.start;
            const progress = Math.min(1, elapsed / 0.55);
            renderBarText(seg, progress);
          } else if (seg.el) {
            renderBarText(seg, 1);
          }
        });
      } else {
        sceneEl.classList.remove('active');
      }

      requestAnimationFrame(syncScene);
    }

    requestAnimationFrame(syncScene);
  }

  // Horizontal "What's new" Carousel Arrow Controls
  function setupWhatsNewCarousel() {
    const track = document.getElementById('whats-new-track');
    const prevBtn = document.getElementById('whats-new-prev');
    const nextBtn = document.getElementById('whats-new-next');
    if (!track || !prevBtn || !nextBtn) return;

    const scrollStep = 384;

    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -scrollStep, behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: scrollStep, behavior: 'smooth' });
    });
  }

  // Document Ready Initialization
  document.addEventListener('DOMContentLoaded', () => {
    initIcons();
    setupVideo();
    setupAudio();
    setupParallax();
    setupSquircles();
    setupPhoneSearchShowcase();
    setupWhatsNewCarousel();
  });
})();
