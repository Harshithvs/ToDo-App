/**
 * velloX — AI Search Engine Operation Platform Landing Script
 * Interactive Features: Looped video controller, soundtrack audio management,
 * 3-bar native neon search scene, interactive 512-D query chips,
 * "Who's using velloX?" encrypted profile gate, carousel & 3D parallax.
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

  // "Who's using velloX?" Encrypted Profile Gate Modal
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

  // Interactive Query Chips (Test 512-D Semantic Routing & COPPA Safety Sandboxing)
  function setupQueryChips() {
    const chips = document.querySelectorAll('.query-chip');
    const card = document.getElementById('routing-telemetry-card');
    const echoEl = document.getElementById('routing-query-echo');
    const latencyEl = document.getElementById('routing-latency-pill');
    const metaEl = document.getElementById('routing-meta-row');
    const summaryEl = document.getElementById('routing-summary-text');

    if (!chips.length || !card) return;

    const queryProfiles = [
      {
        query: '"quantum computing lecture"',
        latency: 'Gate: 1.18 ms',
        tags: [
          { cls: 'route-active', text: 'Routed → YouTube • Wikipedia • Web Index' },
          { cls: 'route-safe', text: 'Safety: Standard (0.02 ms)' },
          { cls: 'route-schema', text: 'Pydantic Verified ✓' }
        ],
        summary: 'Academic & visual intent vector matched across all 3 vertical subspaces—concurrent asyncio + httpx fan-out dispatched.',
        videoSeek: 3.7
      },
      {
        query: '"cartoons for kids"',
        latency: 'COPPA Rewrite: 0.03 ms',
        tags: [
          { cls: 'route-safe', text: 'Sandbox → YouTube Kids (O(1) Regex)' },
          { cls: 'route-pruned', text: 'Pruned: Web Index + Wikipedia (~513 ms saved)' },
          { cls: 'route-schema', text: 'Pydantic Verified ✓' }
        ],
        summary: 'Child-directed media signal triggered COPPA-compliant inline regex sandboxing in <0.05ms while pruning non-kid verticals.',
        videoSeek: 5.15
      },
      {
        query: '"SDE roles in Bengaluru"',
        latency: 'Gate: 1.21 ms',
        tags: [
          { cls: 'route-active', text: 'Routed → Web Index (Career Vertical)' },
          { cls: 'route-pruned', text: 'Pruned: YouTube + Wikipedia (~513 ms saved)' },
          { cls: 'route-schema', text: 'Pydantic Verified ✓' }
        ],
        summary: 'Job-search entity trait pruned irrelevant media & encyclopedia endpoints locally before opening any external HTTP sockets.',
        videoSeek: 6.6
      }
    ];

    function selectQuery(idx, seekVideo) {
      const item = queryProfiles[idx];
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
          selectQuery(idx, true);
        }
      });
    });
  }

  // Synced Native 3-Bar Neon Search Scene (3.6s - 8.05s) with velloX Sample Queries
  function setupPhoneSearchShowcase() {
    const sceneEl = document.getElementById('video-search-scene');
    const bars = document.querySelectorAll('.neon-search-bar');
    if (!video || !sceneEl || !bars.length) return;

    const segments = [
      { start: 3.6, end: 5.1, prefix: 'quantum computing ', accent: 'lecture', el: document.getElementById('neon-text-0') },
      { start: 5.1, end: 6.55, prefix: 'cartoons for ', accent: 'kids', el: document.getElementById('neon-text-1') },
      { start: 6.55, end: 8.05, prefix: 'SDE roles in ', accent: 'Bengaluru', el: document.getElementById('neon-text-2') }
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