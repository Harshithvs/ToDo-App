/**
 * Nova AI / NexusFlow Landing Page Script
 * Interactive features: Audio soundtrack management, Lucide icons,
 * 3D celestial orb hover dynamics, and bento card interactions.
 */

(function () {
  'use strict';

  // DOM Elements
  const audio = document.getElementById('hero-soundtrack');
  const soundBtn = document.getElementById('sound-toggle-btn');
  const soundText = document.getElementById('sound-status-text');
  const soundToast = document.getElementById('sound-toast');
  const orbStage = document.querySelector('.orb-stage');
  const floatingBadges = document.querySelectorAll('.floating-badge');

  let isAudioPlaying = false;
  let userGestureTriggered = false;

  // Initialize Lucide Icons
  function initIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // Audio Soundtrack Controls
  function setupAudio() {
    if (!audio || !soundBtn) return;

    // Set modest ambient volume
    audio.volume = 0.45;

    function playSoundtrack() {
      audio.play().then(() => {
        isAudioPlaying = true;
        soundBtn.classList.add('playing');
        if (soundText) soundText.textContent = 'Playing';
      }).catch(err => {
        // Autoplay policy prevented immediate playback
        console.log('Audio playback pending user interaction', err);
      });
    }

    function pauseSoundtrack() {
      audio.pause();
      isAudioPlaying = false;
      soundBtn.classList.remove('playing');
      if (soundText) soundText.textContent = 'Muted';
    }

    // Toggle button click
    soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isAudioPlaying) {
        pauseSoundtrack();
      } else {
        playSoundtrack();
      }
    });

    // Auto-attempt playback on first user interaction anywhere on page
    const enableAudioOnGesture = () => {
      if (!userGestureTriggered) {
        userGestureTriggered = true;
        playSoundtrack();
        showSoundToast();
      }
      document.removeEventListener('click', enableAudioOnGesture);
      document.removeEventListener('keydown', enableAudioOnGesture);
    };

    document.addEventListener('click', enableAudioOnGesture, { once: true });
    document.addEventListener('keydown', enableAudioOnGesture, { once: true });
  }

  // Toast Notification
  function showSoundToast() {
    if (!soundToast) return;
    soundToast.classList.add('show');
    setTimeout(() => {
      soundToast.classList.remove('show');
    }, 4000);
  }

  // Interactive 3D Cursor Tilt for Celestial Orb Stage
  function setupOrbParallax() {
    if (!orbStage) return;

    orbStage.addEventListener('mousemove', (e) => {
      const rect = orbStage.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      const tiltX = (y / (rect.height / 2)) * -12;
      const tiltY = (x / (rect.width / 2)) * 12;

      const sphere = orbStage.querySelector('.celestial-sphere');
      if (sphere) {
        sphere.style.transform = `translate(${x * 0.05}px, ${y * 0.05}px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
      }

      floatingBadges.forEach((badge, idx) => {
        const factor = (idx + 1) * 0.04;
        badge.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
      });
    });

    orbStage.addEventListener('mouseleave', () => {
      const sphere = orbStage.querySelector('.celestial-sphere');
      if (sphere) {
        sphere.style.transform = '';
      }
      floatingBadges.forEach(badge => {
        badge.style.transform = '';
      });
    });
  }

  // Badge Click Navigation to App
  function setupBadges() {
    floatingBadges.forEach(badge => {
      badge.addEventListener('click', () => {
        window.location.href = 'app.html';
      });
    });
  }

  // Document Ready Initialization
  document.addEventListener('DOMContentLoaded', () => {
    initIcons();
    setupAudio();
    setupOrbParallax();
    setupBadges();
  });
})();
