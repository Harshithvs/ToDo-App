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

  // Document Ready Initialization
  document.addEventListener('DOMContentLoaded', () => {
    initIcons();
    setupVideo();
    setupAudio();
    setupParallax();
    setupSquircles();
  });
})();
