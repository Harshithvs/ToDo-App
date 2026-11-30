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

  // Interactive 3-Search Project Showcase inside Phone Search Bar
  function setupPhoneSearchShowcase() {
    const typedTextEl = document.getElementById('search-typed-text');
    const searchPill = document.getElementById('glowing-search-pill');
    const stepPills = document.querySelectorAll('.step-pill');
    const expectedCard = document.getElementById('search-expected-card');
    const badgeEl = document.getElementById('expected-badge');
    const countEl = document.getElementById('expected-step-count');
    const titleEl = document.getElementById('expected-title');
    const descEl = document.getElementById('expected-desc');
    const tagsEl = document.getElementById('expected-tags');
    const ctaLinkEl = document.getElementById('expected-cta-link');

    if (!typedTextEl || !expectedCard) return;

    const projectSearches = [
      {
        query: 'Expense Intelligence',
        badge: 'LIVE TELEMETRY',
        title: 'Expense Intelligence',
        desc: 'Track income vs. expenses, net financial reserve, and interactive Chart.js category doughnut analytics in real time.',
        tags: ['5 Categories', 'Net Reserve', 'Doughnut Chart'],
        cta: 'Open Expense Engine'
      },
      {
        query: 'TaskFlow Manager',
        badge: 'PRIORITY ENGINE',
        title: 'TaskFlow Manager',
        desc: 'Organize daily tasks with High/Med/Low priorities, due dates, instant search, undo toast & celebration confetti.',
        tags: ['Priority Matrix', 'Undo Toast', 'Confetti FX'],
        cta: 'Open TaskFlow'
      },
      {
        query: 'Air-Gapped Privacy',
        badge: '100% LOCAL',
        title: 'Air-Gapped Privacy & Audio',
        desc: 'Zero cloud servers or tracking. All records stay encrypted in browser LocalStorage with Web Audio feedback.',
        tags: ['0 Cloud Calls', 'LocalStorage', 'Web Audio FX'],
        cta: 'Launch Full Suite'
      }
    ];

    let activeIndex = 0;
    let typeTimer = null;
    let cycleTimer = null;

    function typeQuery(text) {
      if (typeTimer) clearInterval(typeTimer);
      typedTextEl.textContent = '';
      let charIdx = 0;
      typeTimer = setInterval(() => {
        if (charIdx < text.length) {
          typedTextEl.textContent += text.charAt(charIdx);
          charIdx++;
        } else {
          clearInterval(typeTimer);
          typeTimer = null;
        }
      }, 38);
    }

    function renderSearchState(index) {
      activeIndex = index % projectSearches.length;
      const item = projectSearches[activeIndex];

      stepPills.forEach((pill, idx) => {
        pill.classList.toggle('active', idx === activeIndex);
      });

      typeQuery(item.query);

      expectedCard.classList.add('is-switching');
      setTimeout(() => {
        if (badgeEl) badgeEl.textContent = item.badge;
        if (countEl) countEl.textContent = `${activeIndex + 1} / ${projectSearches.length}`;
        if (titleEl) titleEl.textContent = item.title;
        if (descEl) descEl.textContent = item.desc;
        if (tagsEl) {
          tagsEl.innerHTML = item.tags.map(tag => `<span class="exp-tag">${tag}</span>`).join('');
        }
        if (ctaLinkEl) {
          const span = ctaLinkEl.querySelector('span');
          if (span) span.textContent = item.cta;
        }
        expectedCard.classList.remove('is-switching');
      }, 150);
    }

    function restartAutoCycle() {
      if (cycleTimer) clearInterval(cycleTimer);
      cycleTimer = setInterval(() => {
        renderSearchState((activeIndex + 1) % projectSearches.length);
      }, 4200);
    }

    stepPills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = parseInt(pill.getAttribute('data-search-index'), 10);
        if (!Number.isNaN(idx)) {
          renderSearchState(idx);
          restartAutoCycle();
        }
      });
    });

    if (searchPill) {
      searchPill.addEventListener('click', (e) => {
        e.stopPropagation();
        renderSearchState((activeIndex + 1) % projectSearches.length);
        restartAutoCycle();
      });
    }

    renderSearchState(0);
    restartAutoCycle();
  }

  // Document Ready Initialization
  document.addEventListener('DOMContentLoaded', () => {
    initIcons();
    setupVideo();
    setupAudio();
    setupParallax();
    setupSquircles();
    setupPhoneSearchShowcase();
  });
})();
