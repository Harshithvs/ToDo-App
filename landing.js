/**
 * Agex AI Workspace Landing Page Script
 * Reference: Behance AI Notes Landing Page (Project 245146907)
 * Interactive Features: Audio soundtrack controller, Lucide icons,
 * 3D dashboard tilt parallax, interactive chart hover, and seamless app forwarding.
 */

(function () {
  'use strict';

  // DOM Elements
  const audio = document.getElementById('hero-soundtrack');
  const soundBtn = document.getElementById('sound-toggle-btn');
  const soundText = document.getElementById('sound-status-text');
  const soundToast = document.getElementById('sound-toast');
  const launchForm = document.getElementById('launch-form');
  const taskInput = document.getElementById('task-input-prompt');
  const dashboard = document.getElementById('interactive-dashboard');
  const chartBars = document.querySelectorAll('.bar-col');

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

    audio.volume = 0.45;

    function playAudio() {
      audio.play().then(() => {
        isAudioPlaying = true;
        soundBtn.classList.add('playing');
        if (soundText) soundText.textContent = 'Playing';
      }).catch(err => {
        console.log('Audio playback pending user interaction', err);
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

  // Launch Form Submission Handler
  function setupForm() {
    if (!launchForm) return;

    launchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = taskInput ? taskInput.value.trim() : '';
      if (val) {
        // Save prompt into session for pre-filling in app if needed
        try {
          sessionStorage.setItem('agex_incoming_task', val);
        } catch (err) {}
      }
      window.location.href = 'app.html';
    });
  }

  // 3D Parallax Tilt for Dashboard Mockup
  function setupDashboardTilt() {
    if (!dashboard) return;

    dashboard.addEventListener('mousemove', (e) => {
      const rect = dashboard.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      const tiltX = (y / (rect.height / 2)) * -4;
      const tiltY = (x / (rect.width / 2)) * 4;

      dashboard.style.transform = `perspective(1200px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.01)`;
    });

    dashboard.addEventListener('mouseleave', () => {
      dashboard.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)';
    });
  }

  // Interactive Chart Bar Hovers
  function setupChartBars() {
    chartBars.forEach(bar => {
      bar.addEventListener('mouseenter', () => {
        const fill = bar.querySelector('.bar-fill');
        if (fill && !fill.classList.contains('highlight')) {
          fill.style.background = '#38BDF8';
        }
      });

      bar.addEventListener('mouseleave', () => {
        const fill = bar.querySelector('.bar-fill');
        if (fill && !fill.classList.contains('highlight') && !fill.classList.contains('teal-tone')) {
          fill.style.background = '#1E293B';
        }
      });
    });
  }

  // Initialize all modules when DOM is loaded
  document.addEventListener('DOMContentLoaded', () => {
    initIcons();
    setupAudio();
    setupForm();
    setupDashboardTilt();
    setupChartBars();
  });
})();
