/**
 * TaskFlow - Smart & Elegant ToDo Application
 * Features: LocalStorage sync, filtering, search, sorting, undo toast, confetti & theme toggle.
 */

(function () {
  'use strict';

  // --- State & Constants ---
  const STORAGE_KEY = 'taskflow_tasks_data';
  const THEME_KEY = 'taskflow_theme_pref';

  const DEFAULT_TASKS = [
    {
      id: 'task-1',
      title: 'Welcome to TaskFlow! 👋 Click the circle to mark as complete',
      completed: false,
      priority: 'high',
      category: 'Personal',
      dueDate: getTodayFormattedString(),
      createdAt: Date.now() - 3600000 * 4
    },
    {
      id: 'task-2',
      title: 'Try creating a task with priority, category, and due date',
      completed: false,
      priority: 'medium',
      category: 'Work',
      dueDate: getTomorrowFormattedString(),
      createdAt: Date.now() - 3600000 * 2
    },
    {
      id: 'task-3',
      title: 'Switch between Dark and Light mode using the sun/moon icon',
      completed: true,
      priority: 'low',
      category: 'Other',
      dueDate: '',
      createdAt: Date.now() - 3600000 * 1
    }
  ];

  let tasks = [];
  let currentFilter = 'all';
  let searchQuery = '';
  let currentSort = 'newest';
  let lastDeletedTask = null;
  let undoTimeout = null;
  let editingTaskId = null;

  // --- DOM Elements ---
  const taskForm = document.getElementById('task-form');
  const taskInput = document.getElementById('task-input');
  const prioritySelect = document.getElementById('priority-select');
  const categorySelect = document.getElementById('category-select');
  const dueDateInput = document.getElementById('due-date-input');

  const taskList = document.getElementById('task-list');
  const emptyState = document.getElementById('empty-state');
  const emptyTitle = document.getElementById('empty-title');
  const emptySubtitle = document.getElementById('empty-subtitle');

  const progressStats = document.getElementById('progress-stats');
  const progressBadge = document.getElementById('progress-badge');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const activeTasksSummary = document.getElementById('active-tasks-summary');

  const countAll = document.getElementById('count-all');
  const countActive = document.getElementById('count-active');
  const countCompleted = document.getElementById('count-completed');

  const filterTabs = document.querySelectorAll('.filter-tab');
  const searchInput = document.getElementById('search-input');
  const searchClearBtn = document.getElementById('search-clear-btn');
  const sortSelect = document.getElementById('sort-select');

  const markAllBtn = document.getElementById('mark-all-btn');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');

  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const themeIcon = document.getElementById('theme-icon');
  const currentDateEl = document.getElementById('current-date');
  const toastContainer = document.getElementById('toast-container');

  // Edit Modal Elements
  const editModal = document.getElementById('edit-modal');
  const editForm = document.getElementById('edit-form');
  const editTaskText = document.getElementById('edit-task-text');
  const editPriority = document.getElementById('edit-priority');
  const editCategory = document.getElementById('edit-category');
  const editDueDate = document.getElementById('edit-due-date');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const cancelEditBtn = document.getElementById('cancel-edit-btn');

  // --- Initialization ---
  function init() {
    initTheme();
    displayCurrentDate();
    loadTasks();
    bindEvents();
    render();
  }

  // --- Theme Management ---
  function initTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
    updateThemeIcon(newTheme);
  }

  function updateThemeIcon(theme) {
    if (theme === 'dark') {
      themeIcon.className = 'fa-solid fa-sun';
      themeToggleBtn.setAttribute('title', 'Switch to Light Mode');
    } else {
      themeIcon.className = 'fa-solid fa-moon';
      themeToggleBtn.setAttribute('title', 'Switch to Dark Mode');
    }
  }

  // --- Date Formatter ---
  function displayCurrentDate() {
    const now = new Date();
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    currentDateEl.textContent = now.toLocaleDateString(undefined, options);
  }

  function getTodayFormattedString() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function getTomorrowFormattedString() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  // --- LocalStorage ---
  function loadTasks() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        tasks = JSON.parse(stored);
      } else {
        tasks = [...DEFAULT_TASKS];
        saveTasks();
      }
    } catch (e) {
      console.error('Error loading tasks from localStorage', e);
      tasks = [...DEFAULT_TASKS];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error('Error saving tasks', e);
    }
  }

  // --- Task Operations ---
  function addTask(title, priority, category, dueDate) {
    const newTask = {
      id: 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      title: title.trim(),
      completed: false,
      priority: priority || 'medium',
      category: category || 'Work',
      dueDate: dueDate || '',
      createdAt: Date.now()
    };

    tasks.unshift(newTask);
    saveTasks();
    render();

    showToast('Task added successfully!');
  }

  function toggleTaskCompletion(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    task.completed = !task.completed;
    saveTasks();
    render();

    // Trigger celebratory confetti if all tasks are completed
    const allCompleted = tasks.length > 0 && tasks.every(t => t.completed);
    if (allCompleted && task.completed) {
      triggerConfetti();
      showToast('🎉 All tasks completed! Great work!');
    }
  }

  function deleteTask(id) {
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return;

    const taskElement = document.querySelector(`[data-task-id="${id}"]`);
    if (taskElement) {
      taskElement.classList.add('removing');
      setTimeout(() => {
        lastDeletedTask = { task: tasks[index], index };
        tasks.splice(index, 1);
        saveTasks();
        render();
        showUndoToast(`Task deleted`);
      }, 250);
    } else {
      lastDeletedTask = { task: tasks[index], index };
      tasks.splice(index, 1);
      saveTasks();
      render();
      showUndoToast(`Task deleted`);
    }
  }

  function undoDelete() {
    if (!lastDeletedTask) return;
    const { task, index } = lastDeletedTask;
    const insertIndex = Math.min(index, tasks.length);
    tasks.splice(insertIndex, 0, task);
    lastDeletedTask = null;
    saveTasks();
    render();
    clearToast();
    showToast('Task restored!');
  }

  function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    editingTaskId = id;
    editTaskText.value = task.title;
    editPriority.value = task.priority;
    editCategory.value = task.category;
    editDueDate.value = task.dueDate || '';

    editModal.classList.remove('hidden');
    editTaskText.focus();
  }

  function closeEditModal() {
    editModal.classList.add('hidden');
    editingTaskId = null;
    editForm.reset();
  }

  function saveEditedTask() {
    if (!editingTaskId) return;
    const task = tasks.find(t => t.id === editingTaskId);
    if (!task) return;

    const newTitle = editTaskText.value.trim();
    if (!newTitle) return;

    task.title = newTitle;
    task.priority = editPriority.value;
    task.category = editCategory.value;
    task.dueDate = editDueDate.value;

    saveTasks();
    closeEditModal();
    render();
    showToast('Task updated!');
  }

  function markAllComplete() {
    if (tasks.length === 0) return;
    const hasIncomplete = tasks.some(t => !t.completed);
    tasks.forEach(t => t.completed = hasIncomplete);
    saveTasks();
    render();
    if (hasIncomplete) {
      triggerConfetti();
      showToast('All tasks marked as completed!');
    } else {
      showToast('All tasks marked as active!');
    }
  }

  function clearCompleted() {
    const completedCount = tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
      showToast('No completed tasks to clear.');
      return;
    }

    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    render();
    showToast(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}.`);
  }

  // --- Filtering & Sorting ---
  function getFilteredAndSortedTasks() {
    let result = [...tasks];

    // Filter by Tab
    if (currentFilter === 'active') {
      result = result.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
      result = result.filter(t => t.completed);
    }

    // Filter by Search Query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.category.toLowerCase().includes(q)
      );
    }

    // Sort
    const priorityWeights = { high: 3, medium: 2, low: 1 };
    result.sort((a, b) => {
      // Completed items always sort towards bottom if in 'all' view
      if (currentFilter === 'all' && a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      if (currentSort === 'newest') {
        return b.createdAt - a.createdAt;
      } else if (currentSort === 'oldest') {
        return a.createdAt - b.createdAt;
      } else if (currentSort === 'priority') {
        return priorityWeights[b.priority] - priorityWeights[a.priority];
      } else if (currentSort === 'due-date') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      return 0;
    });

    return result;
  }

  // --- UI Rendering ---
  function render() {
    const totalCount = tasks.length;
    const completedCount = tasks.filter(t => t.completed).length;
    const activeCount = totalCount - completedCount;

    // Update Counts
    countAll.textContent = totalCount;
    countActive.textContent = activeCount;
    countCompleted.textContent = completedCount;

    // Update Progress Bar
    const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
    progressBarFill.style.width = `${percent}%`;
    progressStats.textContent = `${completedCount} of ${totalCount} tasks completed (${percent}%)`;

    // Update Productivity Badge
    if (totalCount === 0) {
      progressBadge.textContent = 'Empty List';
      progressBadge.style.background = 'var(--primary-bg)';
      progressBadge.style.color = 'var(--primary-light)';
    } else if (percent === 100) {
      progressBadge.textContent = '🎉 All Done!';
      progressBadge.style.background = 'var(--accent-emerald-bg)';
      progressBadge.style.color = 'var(--accent-emerald)';
    } else if (percent >= 50) {
      progressBadge.textContent = '⚡ Halfway There';
      progressBadge.style.background = 'var(--accent-amber-bg)';
      progressBadge.style.color = 'var(--accent-amber)';
    } else {
      progressBadge.textContent = '🎯 In Progress';
      progressBadge.style.background = 'var(--primary-bg)';
      progressBadge.style.color = 'var(--primary-light)';
    }

    activeTasksSummary.textContent = `${activeCount} task${activeCount === 1 ? '' : 's'} remaining`;

    // Render Task List
    const displayedTasks = getFilteredAndSortedTasks();
    taskList.innerHTML = '';

    if (displayedTasks.length === 0) {
      emptyState.classList.remove('hidden');
      if (searchQuery.trim() !== '') {
        emptyTitle.textContent = 'No matching tasks';
        emptySubtitle.textContent = `No results found for "${escapeHtml(searchQuery)}"`;
      } else if (currentFilter === 'active') {
        emptyTitle.textContent = 'No active tasks';
        emptySubtitle.textContent = 'You have tackled all your active goals!';
      } else if (currentFilter === 'completed') {
        emptyTitle.textContent = 'No completed tasks';
        emptySubtitle.textContent = 'Finish some tasks to see them catalogued here.';
      } else {
        emptyTitle.textContent = 'Your list is clear';
        emptySubtitle.textContent = 'Add your first task above to kickstart your day!';
      }
    } else {
      emptyState.classList.add('hidden');
      displayedTasks.forEach(task => {
        const item = createTaskItemElement(task);
        taskList.appendChild(item);
      });
    }
  }

  function createTaskItemElement(task) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.setAttribute('data-task-id', task.id);

    // Due Date Badge Logic
    let dateBadgeHtml = '';
    if (task.dueDate) {
      const todayStr = getTodayFormattedString();
      let dateClass = '';
      let dateLabel = task.dueDate;

      if (task.dueDate < todayStr && !task.completed) {
        dateClass = 'overdue';
        dateLabel = `⚠️ Overdue (${formatDateDisplay(task.dueDate)})`;
      } else if (task.dueDate === todayStr) {
        dateClass = 'today';
        dateLabel = `📅 Due Today`;
      } else {
        dateLabel = `📅 ${formatDateDisplay(task.dueDate)}`;
      }

      dateBadgeHtml = `<span class="badge badge-date ${dateClass}">${dateLabel}</span>`;
    }

    // Category class
    const catClass = `badge-${(task.category || 'other').toLowerCase()}`;

    // Priority label
    const priorityLabels = {
      high: 'High',
      medium: 'Medium',
      low: 'Low'
    };

    li.innerHTML = `
      <div class="task-left">
        <label class="custom-checkbox" aria-label="Mark task as completed">
          <input type="checkbox" ${task.completed ? 'checked' : ''} data-action="toggle" data-id="${task.id}" />
          <span class="checkbox-visual">
            <i class="fa-solid fa-check"></i>
          </span>
        </label>
        <div class="task-content">
          <span class="task-title" data-action="toggle" data-id="${task.id}">${escapeHtml(task.title)}</span>
          <div class="task-badges">
            <span class="badge ${catClass}">${escapeHtml(task.category)}</span>
            <span class="badge priority-${task.priority}">${priorityLabels[task.priority] || task.priority}</span>
            ${dateBadgeHtml}
          </div>
        </div>
      </div>
      <div class="task-actions">
        <button class="action-btn btn-edit" data-action="edit" data-id="${task.id}" title="Edit task" aria-label="Edit task">
          <i class="fa-regular fa-pen-to-square"></i>
        </button>
        <button class="action-btn btn-delete" data-action="delete" data-id="${task.id}" title="Delete task" aria-label="Delete task">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </div>
    `;

    return li;
  }

  function formatDateDisplay(dateStr) {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length !== 3) return dateStr;
      const date = new Date(parts[0], parts[1] - 1, parts[2]);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // --- Toasts with Undo ---
  function showToast(message) {
    clearToast();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-message"><i class="fa-solid fa-circle-check"></i> ${escapeHtml(message)}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 250);
      }
    }, 3000);
  }

  function showUndoToast(message) {
    clearToast();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span class="toast-message"><i class="fa-regular fa-trash-can"></i> ${escapeHtml(message)}</span>
      <button class="toast-undo-btn" id="toast-undo">Undo</button>
    `;

    toastContainer.appendChild(toast);

    document.getElementById('toast-undo').addEventListener('click', () => {
      undoDelete();
    });

    undoTimeout = setTimeout(() => {
      if (toast.parentNode) {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 250);
      }
      lastDeletedTask = null;
    }, 4500);
  }

  function clearToast() {
    if (undoTimeout) {
      clearTimeout(undoTimeout);
      undoTimeout = null;
    }
    toastContainer.innerHTML = '';
  }

  // --- Particle Confetti Effect ---
  function triggerConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'];

    for (let i = 0; i < 90; i++) {
      particles.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 200,
        y: canvas.height / 2 + (Math.random() - 0.5) * 50,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 1.2) * 12,
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 10,
        alpha: 1
      });
    }

    let animationFrame;
    function renderConfetti() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35; // gravity
        p.rotation += p.vRot;
        p.alpha -= 0.012;

        if (p.alpha > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
      });

      if (alive) {
        animationFrame = requestAnimationFrame(renderConfetti);
      } else {
        cancelAnimationFrame(animationFrame);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    renderConfetti();
  }

  // --- Event Binding ---
  function bindEvents() {
    // Add Task Form
    taskForm.addEventListener('submit', e => {
      e.preventDefault();
      const text = taskInput.value;
      const priority = prioritySelect.value;
      const category = categorySelect.value;
      const dueDate = dueDateInput.value;

      if (!text.trim()) return;

      addTask(text, priority, category, dueDate);
      taskInput.value = '';
      dueDateInput.value = '';
      taskInput.focus();
    });

    // Delegated Task Actions (Toggle, Edit, Delete)
    taskList.addEventListener('click', e => {
      const toggleEl = e.target.closest('[data-action="toggle"]');
      if (toggleEl) {
        const id = toggleEl.getAttribute('data-id');
        toggleTaskCompletion(id);
        return;
      }

      const editBtn = e.target.closest('[data-action="edit"]');
      if (editBtn) {
        const id = editBtn.getAttribute('data-id');
        openEditModal(id);
        return;
      }

      const deleteBtn = e.target.closest('[data-action="delete"]');
      if (deleteBtn) {
        const id = deleteBtn.getAttribute('data-id');
        deleteTask(id);
        return;
      }
    });

    // Filter Tabs
    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentFilter = tab.getAttribute('data-filter');
        render();
      });
    });

    // Search Input
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      if (searchQuery) {
        searchClearBtn.classList.remove('hidden');
      } else {
        searchClearBtn.classList.add('hidden');
      }
      render();
    });

    searchClearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      searchClearBtn.classList.add('hidden');
      render();
      searchInput.focus();
    });

    // Sort Select
    sortSelect.addEventListener('change', () => {
      currentSort = sortSelect.value;
      render();
    });

    // Footer Actions
    markAllBtn.addEventListener('click', markAllComplete);
    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Theme Toggle
    themeToggleBtn.addEventListener('click', toggleTheme);

    // Edit Modal Events
    editForm.addEventListener('submit', e => {
      e.preventDefault();
      saveEditedTask();
    });

    closeModalBtn.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);

    editModal.addEventListener('click', e => {
      if (e.target === editModal) closeEditModal();
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !editModal.classList.contains('hidden')) {
        closeEditModal();
      }
    });

    // Resize canvas on resize
    window.addEventListener('resize', () => {
      const canvas = document.getElementById('confetti-canvas');
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    });
  }

  // Run on DOM load
  document.addEventListener('DOMContentLoaded', init);
})();
