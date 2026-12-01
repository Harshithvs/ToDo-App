/**
 * NexusFlow — Expense Intelligence & TaskFlow Productivity Suite Landing Script
 * Interactive Features: Looped video controller, soundtrack audio management,
 * 3-bar native neon search scene, interactive ToDo/Expense preview chips,
 * Workspace quick-launcher modal, horizontal carousel & 3D parallax.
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

  // Workspace Quick-Launcher Modal
  function setupProfileGate() {
    const modal = document.getElementById('profile-gate-modal');
    const closeBtn = document.getElementById('close-profile-gate');
    const triggers = document.querySelectorAll('[data-open-profile-gate]');
    if (!modal) return;

    function openGate() {
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    }

    function closeGate() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }

    triggers.forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openGate();
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openGate();
        }
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeGate);
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeGate();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeGate();
      }
    });
  }

  // Interactive Quick-Preview Chips (Tailored for NexusFlow ToDo & Expense Suite)
  function setupQueryChips() {
    const chips = document.querySelectorAll('.query-chip');
    const card = document.getElementById('routing-telemetry-card');
    const echoEl = document.getElementById('routing-query-echo');
    const latencyEl = document.getElementById('routing-latency-pill');
    const metaEl = document.getElementById('routing-meta-row');
    const summaryEl = document.getElementById('routing-summary-text');

    if (!chips.length || !card) return;

    const workflowProfiles = [
      {
        query: '"Log $145 Grocery Expense"',
        latency: 'Chart Redraw: 1.4 ms',
        tags: [
          { cls: 'route-active', text: 'Module → Expense Intelligence • Food & Dining' },
          { cls: 'route-safe', text: 'Net Reserve: Recalculated' },
          { cls: 'route-schema', text: 'LocalStorage Saved ✓' }
        ],
        summary: 'Logs the transaction into your local ledger, recalculates net reserve ratio, and updates the 5-category Chart.js doughnut in real time.',
        videoSeek: 3.7
      },
      {
        query: '"Add High-Priority Task"',
        latency: 'Sync: 0.35 ms',
        tags: [
          { cls: 'route-active', text: 'Module → TaskFlow Matrix • Priority: High' },
          { cls: 'route-pruned', text: 'Confetti & Web Audio FX: Armed' },
          { cls: 'route-schema', text: 'Undo Protected ✓' }
        ],
        summary: 'Creates a prioritized task with category tag, due date, instant search indexing, undo protection, and milestone confetti celebration.',
        videoSeek: 5.15
      },
      {
        query: '"Air-Gapped Local Sync"',
        latency: 'Cloud Calls: 0',
        tags: [
          { cls: 'route-safe', text: 'Storage → Browser LocalStorage Vault' },
          { cls: 'route-active', text: 'XSS-Escaped DOM Rendering' },
          { cls: 'route-schema', text: '100% Offline Ready ✓' }
        ],
        summary: 'Every task, transaction, theme mode, and audio preference stays privately on your device with zero external servers or telemetry.',
        videoSeek: 6.6
      }
    ];

    function selectWorkflow(idx, seekVideo) {
      const item = workflowProfiles[idx];
      if (!item) return;

      chips.forEach((c, i) => c.classList.toggle('active', i === idx));

      card.classList.add('is-updating');
      setTimeout(() => {
        if (echoEl) echoEl.textContent = item.query;
        if (latencyEl) latencyEl.textContent = item.latency;
        if (metaEl) {
          metaEl.innerHTML = item.tags
            .map(t => `<span class="route-tag ${t.cls}">${t.text}</span>`)
            .join('');
        }
        if (summaryEl) summaryEl.textContent = item.summary;
        card.classList.remove('is-updating');
      }, 130);

      if (seekVideo && video && !Number.isNaN(video.duration)) {
        try {
          video.currentTime = item.videoSeek;
        } catch (err) {}
      }
    }

    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        const idx = parseInt(chip.getAttribute('data-query-idx'), 10);
        if (!Number.isNaN(idx)) {
          selectWorkflow(idx, true);
        }
      });
    });
  }

  // Synced Native 3-Bar Neon Search Scene (3.6s - 8.05s) for NexusFlow Project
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
    setupProfileGate();
    setupQueryChips();
    setupPhoneSearchShowcase();
    setupWhatsNewCarousel();
  });
})();