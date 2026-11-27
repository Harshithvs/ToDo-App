/* ==========================================================================
   NexusFlow — Landing Page Interactive Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Storage key matching main dashboard app
  const STORAGE_THEME_KEY = 'nexusflow_theme_pref';

  /* --------------------------------------------------------------------------
     1. THEME MANAGEMENT (Dark / Light)
     -------------------------------------------------------------------------- */
  const themeBtn = document.getElementById('theme-btn');
  const themeIcon = document.getElementById('theme-icon');

  function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
  }

  function updateThemeIcon(theme) {
    if (!themeIcon) return;
    if (theme === 'dark') {
      themeIcon.setAttribute('data-lucide', 'sun');
    } else {
      themeIcon.setAttribute('data-lucide', 'moon');
    }
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(STORAGE_THEME_KEY, next);
      updateThemeIcon(next);
      playSoftClickSound();
    });
  }

  initTheme();

  /* --------------------------------------------------------------------------
     2. AUDIO FEEDBACK ENGINE (Web Audio API)
     -------------------------------------------------------------------------- */
  let audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playSuccessTone() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Note 1: E5 (659.25Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, now);
      gain1.gain.setValueAtTime(0.12, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.18);

      // Note 2: B5 (987.77Hz)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(987.77, now + 0.08);
      gain2.gain.setValueAtTime(0.14, now + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.35);
    } catch (e) {
      // Audio autoplay policy fallback
    }
  }

  function playSoftClickSound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {}
  }

  /* --------------------------------------------------------------------------
     3. CANON CONFETTI CELEBRATION
     -------------------------------------------------------------------------- */
  function fireConfettiBurst() {
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 75,
        spread: 65,
        origin: { y: 0.75 },
        colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6']
      });
    }
  }

  const testConfettiBtn = document.getElementById('trigger-confetti-btn');
  if (testConfettiBtn) {
    testConfettiBtn.addEventListener('click', () => {
      playSuccessTone();
      fireConfettiBurst();
    });
  }

  /* --------------------------------------------------------------------------
     4. INTERACTIVE SANDBOX PLAYGROUND
     -------------------------------------------------------------------------- */
  const demoInput = document.getElementById('demo-task-input');
  const demoPrioSelect = document.getElementById('demo-prio-select');
  const demoAddBtn = document.getElementById('demo-add-btn');
  const demoContainer = document.getElementById('demo-task-container');
  const demoCountSpan = document.getElementById('demo-task-count');

  function updateSandboxCount() {
    if (!demoContainer || !demoCountSpan) return;
    const items = demoContainer.querySelectorAll('.demo-task-row');
    demoCountSpan.textContent = items.length;
  }

  function attachRowListeners(row) {
    const checkBtn = row.querySelector('.demo-check-btn');
    const delBtn = row.querySelector('.demo-del-btn');

    if (checkBtn) {
      checkBtn.addEventListener('click', () => {
        row.classList.toggle('checked');
        if (row.classList.contains('checked')) {
          playSuccessTone();
          fireConfettiBurst();
        } else {
          playSoftClickSound();
        }
      });
    }

    if (delBtn) {
      delBtn.addEventListener('click', () => {
        playSoftClickSound();
        row.style.transform = 'translateX(20px)';
        row.style.opacity = '0';
        setTimeout(() => {
          row.remove();
          updateSandboxCount();
        }, 200);
      });
    }
  }

  // Attach to existing pre-rendered rows
  if (demoContainer) {
    demoContainer.querySelectorAll('.demo-task-row').forEach(attachRowListeners);
  }

  function addSandboxTask() {
    if (!demoInput || !demoContainer) return;
    const title = demoInput.value.trim();
    if (!title) {
      demoInput.focus();
      return;
    }

    const priority = demoPrioSelect ? demoPrioSelect.value : 'High';
    let badgeClass = 'badge-high';
    if (priority === 'Urgent') badgeClass = 'badge-urgent';
    if (priority === 'Medium') badgeClass = 'badge-medium';
    if (priority === 'Low') badgeClass = 'badge-low';

    const row = document.createElement('div');
    row.className = 'demo-task-row';
    row.innerHTML = `
      <button class="demo-check-btn" title="Mark Done" aria-label="Mark task done">
        <i data-lucide="check" class="check-mark-icon"></i>
      </button>
      <span class="demo-title">${escapeHTML(title)}</span>
      <span class="demo-badge ${badgeClass}">${priority}</span>
      <button class="demo-del-btn" title="Delete task"><i data-lucide="trash-2"></i></button>
    `;

    demoContainer.prepend(row);
    attachRowListeners(row);
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    playSoftClickSound();
    demoInput.value = '';
    demoInput.focus();
    updateSandboxCount();
  }

  if (demoAddBtn) {
    demoAddBtn.addEventListener('click', addSandboxTask);
  }

  if (demoInput) {
    demoInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        addSandboxTask();
      }
    });
  }

  function escapeHTML(str) {
    const p = document.createElement('p');
    p.textContent = str;
    return p.innerHTML;
  }

  /* --------------------------------------------------------------------------
     5. FAQ ACCORDION
     -------------------------------------------------------------------------- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const questionBtn = item.querySelector('.faq-question');
    if (questionBtn) {
      questionBtn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        // Close all others
        faqItems.forEach((other) => other.classList.remove('open'));
        if (!isOpen) {
          item.classList.add('open');
          playSoftClickSound();
        }
      });
    }
  });

  /* --------------------------------------------------------------------------
     6. MOBILE MENU TOGGLE
     -------------------------------------------------------------------------- */
  const mobileToggle = document.getElementById('mobile-toggle-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
    });

    mobileMenu.querySelectorAll('.mobile-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
      });
    });
  }
});
