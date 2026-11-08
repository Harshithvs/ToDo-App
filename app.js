/**
 * NexusFlow - Expense Intelligence & Productivity Suite
 * Full interactive logic: Financial tracking, Chart.js analytics, TaskFlow manager,
 * Web Audio synthesizer sound FX, and LocalStorage persistence.
 */

(function () {
  'use strict';

  // ==========================================================================
  // STORAGE KEYS & CONSTANTS
  // ==========================================================================
  const STORAGE_EXPENSES_KEY = 'nexusflow_transactions_data';
  const STORAGE_TASKS_KEY = 'nexusflow_tasks_data';
  const STORAGE_THEME_KEY = 'nexusflow_theme_pref';
  const STORAGE_SOUND_KEY = 'nexusflow_sound_pref';
  const STORAGE_VIEW_KEY = 'nexusflow_active_view';

  const INITIAL_TRANSACTIONS = [
    { id: '1', title: 'Apartment Rent', category: 'Housing', amount: 1200, type: 'expense', date: '2026-09-18' },
    { id: '2', title: 'Tech Stipend / Salary', category: 'Income', amount: 3500, type: 'income', date: '2026-09-15' },
    { id: '3', title: 'Grocery Run', category: 'Food & Dining', amount: 145, type: 'expense', date: '2026-09-19' },
    { id: '4', title: 'Metro & Fuel', category: 'Transport', amount: 65, type: 'expense', date: '2026-09-20' },
    { id: '5', title: 'Cloud Hosting & Tools', category: 'Work/Utilities', amount: 80, type: 'expense', date: '2026-09-20' }
  ];

  const EXPENSE_CATEGORIES = ['Housing', 'Food & Dining', 'Transport', 'Work/Utilities', 'Entertainment'];
  const CATEGORY_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#8b5cf6'];

  const DEFAULT_TASKS = [
    {
      id: 'task-1',
      title: 'Review monthly cloud infrastructure expenditure',
      completed: false,
      priority: 'high',
      category: 'Work',
      dueDate: getTodayFormattedString(),
      createdAt: Date.now() - 3600000 * 4
    },
    {
      id: 'task-2',
      title: 'Allocate 20% savings reserve into index fund',
      completed: false,
      priority: 'medium',
      category: 'Finance',
      dueDate: getTomorrowFormattedString(),
      createdAt: Date.now() - 3600000 * 2
    },
    {
      id: 'task-3',
      title: 'Audit expense records and categorize weekly receipts',
      completed: true,
      priority: 'low',
      category: 'Personal',
      dueDate: '',
      createdAt: Date.now() - 3600000 * 1
    }
  ];

  // ==========================================================================
  // APPLICATION STATE
  // ==========================================================================
  let transactions = [];
  let currentTxType = 'expense';
  let doughnutChartInstance = null;
  let soundEnabled = true;

  let tasks = [];
  let currentTaskFilter = 'all';
  let searchTaskQuery = '';
  let currentTaskSort = 'newest';
  let lastDeletedTask = null;
  let undoTimeout = null;
  let editingTaskId = null;

  // ==========================================================================
  // WEB AUDIO API SYNTHESIZER
  // ==========================================================================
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

  function playTone(freq, type, duration, gainLevel = 0.1) {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(gainLevel, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Audio context might be restricted before user interaction
    }
  }

  function playPositiveChime() {
    if (!soundEnabled) return;
    playTone(523.25, 'sine', 0.12, 0.08); // C5
    setTimeout(() => playTone(659.25, 'sine', 0.18, 0.08), 80); // E5
  }

  function playDeleteSwoosh() {
    if (!soundEnabled) return;
    playTone(280, 'triangle', 0.15, 0.07);
    setTimeout(() => playTone(180, 'sine', 0.18, 0.05), 50);
  }

  function playTabTick() {
    if (!soundEnabled) return;
    playTone(800, 'sine', 0.05, 0.03);
  }

  // ==========================================================================
  // INITIALIZATION
  // ==========================================================================
  function init() {
    initTheme();
    initSound();
    loadExpenseData();
    loadTaskData();
    initViewTabs();
    initExpensesModule();
    initTasksModule();
    displayCurrentDate();
    refreshLucideIcons();
  }

  function refreshLucideIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // ==========================================================================
  // THEME & SOUND MANAGEMENT
  // ==========================================================================
  function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem(STORAGE_THEME_KEY, next);
        updateThemeIcon(next);
        playTabTick();
      });
    }
  }

  function updateThemeIcon(theme) {
    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) {
      themeIcon.setAttribute('data-lucide', theme === 'dark' ? 'sun' : 'moon');
      refreshLucideIcons();
    }
  }

  function initSound() {
    const savedSound = localStorage.getItem(STORAGE_SOUND_KEY);
    soundEnabled = savedSound !== null ? JSON.parse(savedSound) : true;
    updateSoundIcon();

    const soundToggleBtn = document.getElementById('sound-toggle-btn');
    if (soundToggleBtn) {
      soundToggleBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        localStorage.setItem(STORAGE_SOUND_KEY, JSON.stringify(soundEnabled));
        updateSoundIcon();
        if (soundEnabled) playPositiveChime();
      });
    }
  }

  function updateSoundIcon() {
    const soundIcon = document.getElementById('sound-icon');
    if (soundIcon) {
      soundIcon.setAttribute('data-lucide', soundEnabled ? 'volume-2' : 'volume-x');
      refreshLucideIcons();
    }
  }

  // ==========================================================================
  // VIEW TAB SWITCHER
  // ==========================================================================
  function initViewTabs() {
    const tabExpenses = document.getElementById('tab-btn-expenses');
    const tabTasks = document.getElementById('tab-btn-tasks');
    const expensesView = document.getElementById('expenses-view');
    const tasksView = document.getElementById('tasks-view');

    function switchView(target) {
      if (target === 'expenses') {
        tabExpenses.classList.add('active');
        tabExpenses.setAttribute('aria-selected', 'true');
        tabTasks.classList.remove('active');
        tabTasks.setAttribute('aria-selected', 'false');

        expensesView.classList.add('active-panel');
        tasksView.classList.remove('active-panel');
        localStorage.setItem(STORAGE_VIEW_KEY, 'expenses');
        // Render chart resize after visible
        if (doughnutChartInstance) {
          doughnutChartInstance.resize();
        }
      } else {
        tabTasks.classList.add('active');
        tabTasks.setAttribute('aria-selected', 'true');
        tabExpenses.classList.remove('active');
        tabExpenses.setAttribute('aria-selected', 'false');

        tasksView.classList.add('active-panel');
        expensesView.classList.remove('active-panel');
        localStorage.setItem(STORAGE_VIEW_KEY, 'tasks');
      }
      playTabTick();
      refreshLucideIcons();
    }

    if (tabExpenses && tabTasks) {
      tabExpenses.addEventListener('click', () => switchView('expenses'));
      tabTasks.addEventListener('click', () => switchView('tasks'));
    }

    const savedView = localStorage.getItem(STORAGE_VIEW_KEY) || 'expenses';
    switchView(savedView);
  }

  // ==========================================================================
  // EXPENSE INTELLIGENCE DASHBOARD LOGIC
  // ==========================================================================
  function loadExpenseData() {
    try {
      const stored = localStorage.getItem(STORAGE_EXPENSES_KEY);
      if (stored) {
        transactions = JSON.parse(stored);
      } else {
        transactions = [...INITIAL_TRANSACTIONS];
        saveExpenseData();
      }
    } catch {
      transactions = [...INITIAL_TRANSACTIONS];
    }
  }

  function saveExpenseData() {
    try {
      localStorage.setItem(STORAGE_EXPENSES_KEY, JSON.stringify(transactions));
    } catch (e) {
      console.error('Error saving transactions', e);
    }
  }

  function initExpensesModule() {
    const txForm = document.getElementById('tx-form');
    const typeBtnExpense = document.getElementById('type-btn-expense');
    const typeBtnIncome = document.getElementById('type-btn-income');
    const txCategorySelect = document.getElementById('tx-category');
    const txExportBtn = document.getElementById('tx-export-btn');

    // Type Toggle
    typeBtnExpense.addEventListener('click', () => {
      currentTxType = 'expense';
      typeBtnExpense.classList.add('active-expense');
      typeBtnIncome.classList.remove('active-income');
      txCategorySelect.disabled = false;
      playTabTick();
    });

    typeBtnIncome.addEventListener('click', () => {
      currentTxType = 'income';
      typeBtnIncome.classList.add('active-income');
      typeBtnExpense.classList.remove('active-expense');
      txCategorySelect.disabled = true;
      playTabTick();
    });

    // Form Submit
    txForm.addEventListener('submit', e => {
      e.preventDefault();
      const titleInput = document.getElementById('tx-title');
      const amountInput = document.getElementById('tx-amount');

      const title = titleInput.value.trim();
      const amountVal = parseFloat(amountInput.value);

      if (!title || isNaN(amountVal) || amountVal <= 0) {
        showToast('Please enter a valid description and amount.');
        return;
      }

      const newTx = {
        id: Date.now().toString(),
        title,
        category: currentTxType === 'income' ? 'Income' : txCategorySelect.value,
        amount: amountVal,
        type: currentTxType,
        date: new Date().toISOString().split('T')[0]
      };

      transactions.unshift(newTx);
      saveExpenseData();
      renderExpenseDashboard();

      titleInput.value = '';
      amountInput.value = '';
      titleInput.focus();

      playPositiveChime();
      showToast('Record logged successfully!');
    });

    // Export CSV Button
    if (txExportBtn) {
      txExportBtn.addEventListener('click', exportTransactionsCSV);
    }

    // Initial Render of Dashboard
    initDoughnutChart();
    renderExpenseDashboard();
  }

  function renderExpenseDashboard() {
    // 1. Calculations
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const totalBalance = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0;

    // 2. Update Top Metric Cards
    const metricBalance = document.getElementById('metric-total-balance');
    const metricInflow = document.getElementById('metric-total-inflow');
    const metricOutflow = document.getElementById('metric-total-outflow');
    const metricSavings = document.getElementById('metric-savings-rate');
    const balanceStatus = document.getElementById('metric-balance-status');

    if (metricBalance) metricBalance.textContent = formatCurrency(totalBalance);
    if (metricInflow) metricInflow.textContent = formatCurrency(totalIncome);
    if (metricOutflow) metricOutflow.textContent = formatCurrency(totalExpenses);
    if (metricSavings) metricSavings.textContent = `${savingsRate}%`;

    if (balanceStatus) {
      if (totalBalance >= 0) {
        balanceStatus.className = 'metric-subtext text-emerald';
        balanceStatus.innerHTML = '<i data-lucide="arrow-up-right" class="sub-icon"></i> <span>Healthy Reserve</span>';
      } else {
        balanceStatus.className = 'metric-subtext text-rose';
        balanceStatus.innerHTML = '<i data-lucide="arrow-down-right" class="sub-icon"></i> <span>Deficit Alert</span>';
      }
    }

    // 3. Category Breakdown & Doughnut Chart
    const categoryTotals = EXPENSE_CATEGORIES.map(cat =>
      transactions
        .filter(t => t.type === 'expense' && t.category === cat)
        .reduce((sum, t) => sum + t.amount, 0)
    );

    updateDoughnutChart(categoryTotals);
    renderCategoryBreakdownList(categoryTotals);

    // 4. Recent Activity Table
    renderTransactionsTable();

    // 5. Update Items Count Badge
    const countBadge = document.getElementById('tx-count-badge');
    if (countBadge) {
      countBadge.textContent = `${transactions.length} items logged`;
    }

    refreshLucideIcons();
  }

  function initDoughnutChart() {
    const canvas = document.getElementById('expense-doughnut-chart');
    if (!canvas || !window.Chart) return;

    const ctx = canvas.getContext('2d');
    doughnutChartInstance = new window.Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: EXPENSE_CATEGORIES,
        datasets: [
          {
            data: [0, 0, 0, 0, 0],
            backgroundColor: CATEGORY_COLORS,
            borderWidth: 0,
            hoverOffset: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '75%',
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            titleColor: '#f8fafc',
            bodyColor: '#cbd5e1',
            padding: 10,
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            callbacks: {
              label: function (context) {
                return ` $${context.raw.toLocaleString()}`;
              }
            }
          }
        }
      }
    });
  }

  function updateDoughnutChart(categoryTotals) {
    if (!doughnutChartInstance) return;
    const hasData = categoryTotals.some(val => val > 0);

    if (hasData) {
      doughnutChartInstance.data.datasets[0].data = categoryTotals;
      doughnutChartInstance.data.datasets[0].backgroundColor = CATEGORY_COLORS;
    } else {
      // Empty fallback ring
      doughnutChartInstance.data.datasets[0].data = [1];
      doughnutChartInstance.data.datasets[0].backgroundColor = ['rgba(51, 65, 85, 0.4)'];
    }
    doughnutChartInstance.update();
  }

  function renderCategoryBreakdownList(categoryTotals) {
    const listEl = document.getElementById('category-breakdown-list');
    if (!listEl) return;

    listEl.innerHTML = '';
    EXPENSE_CATEGORIES.forEach((cat, idx) => {
      const row = document.createElement('div');
      row.className = 'cat-breakdown-row';
      row.innerHTML = `
        <div class="cat-breakdown-left">
          <span class="cat-color-dot" style="background-color: ${CATEGORY_COLORS[idx]}"></span>
          <span>${escapeHtml(cat)}</span>
        </div>
        <span class="cat-amount-val">$${categoryTotals[idx].toLocaleString()}</span>
      `;
      listEl.appendChild(row);
    });
  }

  function renderTransactionsTable() {
    const tableBody = document.getElementById('tx-table-body');
    const emptyState = document.getElementById('tx-empty-state');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    if (transactions.length === 0) {
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');

    transactions.forEach(tx => {
      const tr = document.createElement('tr');
      const isIncome = tx.type === 'income';
      const amountPrefix = isIncome ? '+' : '-';
      const amountColorClass = isIncome ? 'text-emerald' : 'text-rose';

      tr.innerHTML = `
        <td class="tx-title-cell">${escapeHtml(tx.title)}</td>
        <td><span class="tx-cat-badge">${escapeHtml(tx.category)}</span></td>
        <td class="tx-date-cell">${escapeHtml(tx.date)}</td>
        <td class="tx-amount-cell ${amountColorClass}">
          ${amountPrefix}$${tx.amount.toFixed(2)}
        </td>
        <td class="text-right">
          <button class="btn-table-delete" data-tx-id="${tx.id}" title="Delete Record" aria-label="Delete Record">
            <i data-lucide="trash-2"></i>
          </button>
        </td>
      `;

      tableBody.appendChild(tr);
    });

    // Delegate Delete Buttons
    tableBody.querySelectorAll('.btn-table-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-tx-id');
        deleteTransaction(id);
      });
    });
  }

  function deleteTransaction(id) {
    const index = transactions.findIndex(t => t.id === id);
    if (index === -1) return;

    transactions.splice(index, 1);
    saveExpenseData();
    renderExpenseDashboard();
    playDeleteSwoosh();
    showToast('Record deleted');
  }

  function exportTransactionsCSV() {
    if (transactions.length === 0) {
      showToast('No transaction records to export.');
      return;
    }

    const headers = ['ID', 'Description', 'Category', 'Type', 'Amount', 'Date'];
    const rows = transactions.map(t => [
      `"${t.id}"`,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.category}"`,
      `"${t.type}"`,
      t.amount.toFixed(2),
      `"${t.date}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `NexusFlow_Expenses_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    playPositiveChime();
    showToast('CSV export downloaded!');
  }

  // ==========================================================================
  // TASKFLOW / GOALS MANAGER LOGIC
  // ==========================================================================
  function loadTaskData() {
    try {
      const stored = localStorage.getItem(STORAGE_TASKS_KEY);
      if (stored) {
        tasks = JSON.parse(stored);
      } else {
        tasks = [...DEFAULT_TASKS];
        saveTaskData();
      }
    } catch {
      tasks = [...DEFAULT_TASKS];
    }
  }

  function saveTaskData() {
    try {
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(tasks));
      updateNavTaskBadge();
    } catch (e) {
      console.error('Error saving tasks', e);
    }
  }

  function updateNavTaskBadge() {
    const navPending = document.getElementById('nav-pending-tasks-count');
    if (navPending) {
      const activeCount = tasks.filter(t => !t.completed).length;
      navPending.textContent = activeCount;
    }
  }

  function initTasksModule() {
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const prioritySelect = document.getElementById('priority-select');
    const categorySelect = document.getElementById('category-select');
    const dueDateInput = document.getElementById('due-date-input');

    const taskList = document.getElementById('task-list');
    const filterTabs = document.querySelectorAll('.filter-tab');
    const searchInput = document.getElementById('search-input');
    const searchClearBtn = document.getElementById('search-clear-btn');
    const sortSelect = document.getElementById('sort-select');

    const markAllBtn = document.getElementById('mark-all-btn');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');

    // Edit Modal Elements
    const editModal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-form');
    const editTaskText = document.getElementById('edit-task-text');
    const editPriority = document.getElementById('edit-priority');
    const editCategory = document.getElementById('edit-category');
    const editDueDate = document.getElementById('edit-due-date');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');

    // Add Task
    taskForm.addEventListener('submit', e => {
      e.preventDefault();
      const text = taskInput.value.trim();
      if (!text) return;

      const newTask = {
        id: 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        title: text,
        completed: false,
        priority: prioritySelect.value || 'medium',
        category: categorySelect.value || 'Work',
        dueDate: dueDateInput.value || '',
        createdAt: Date.now()
      };

      tasks.unshift(newTask);
      saveTaskData();
      renderTasks();

      taskInput.value = '';
      dueDateInput.value = '';
      taskInput.focus();

      playPositiveChime();
      showToast('Task added successfully!');
    });

    // Task Item Click Delegation
    taskList.addEventListener('click', e => {
      const toggleEl = e.target.closest('[data-action="toggle"]');
      if (toggleEl) {
        const id = toggleEl.getAttribute('data-id');
        toggleTask(id);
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
        deleteTaskItem(id);
        return;
      }
    });

    // Filters
    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentTaskFilter = tab.getAttribute('data-filter');
        playTabTick();
        renderTasks();
      });
    });

    // Search
    searchInput.addEventListener('input', () => {
      searchTaskQuery = searchInput.value;
      if (searchTaskQuery) {
        searchClearBtn.classList.remove('hidden');
      } else {
        searchClearBtn.classList.add('hidden');
      }
      renderTasks();
    });

    searchClearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchTaskQuery = '';
      searchClearBtn.classList.add('hidden');
      renderTasks();
      searchInput.focus();
    });

    // Sorting
    sortSelect.addEventListener('change', () => {
      currentTaskSort = sortSelect.value;
      renderTasks();
    });

    // Bulk actions
    markAllBtn.addEventListener('click', () => {
      if (tasks.length === 0) return;
      const hasIncomplete = tasks.some(t => !t.completed);
      tasks.forEach(t => t.completed = hasIncomplete);
      saveTaskData();
      renderTasks();
      if (hasIncomplete) {
        triggerConfetti();
        playPositiveChime();
        showToast('All tasks marked as completed!');
      } else {
        showToast('All tasks marked as active!');
      }
    });

    clearCompletedBtn.addEventListener('click', () => {
      const completedCount = tasks.filter(t => t.completed).length;
      if (completedCount === 0) {
        showToast('No completed tasks to clear.');
        return;
      }
      tasks = tasks.filter(t => !t.completed);
      saveTaskData();
      renderTasks();
      playDeleteSwoosh();
      showToast(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}.`);
    });

    // Edit Modal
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
      refreshLucideIcons();
    }

    function closeEditModal() {
      editModal.classList.add('hidden');
      editingTaskId = null;
      editForm.reset();
    }

    editForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!editingTaskId) return;
      const task = tasks.find(t => t.id === editingTaskId);
      if (!task) return;

      const newTitle = editTaskText.value.trim();
      if (!newTitle) return;

      task.title = newTitle;
      task.priority = editPriority.value;
      task.category = editCategory.value;
      task.dueDate = editDueDate.value;

      saveTaskData();
      closeEditModal();
      renderTasks();
      playPositiveChime();
      showToast('Task updated!');
    });

    closeModalBtn.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);
    editModal.addEventListener('click', e => {
      if (e.target === editModal) closeEditModal();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !editModal.classList.contains('hidden')) {
        closeEditModal();
      }
    });

    renderTasks();
    updateNavTaskBadge();
  }

  function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    task.completed = !task.completed;
    saveTaskData();
    renderTasks();

    if (task.completed) {
      playPositiveChime();
      const allDone = tasks.length > 0 && tasks.every(t => t.completed);
      if (allDone) {
        triggerConfetti();
        showToast('🎉 All tasks completed! Great work!');
      }
    } else {
      playTabTick();
    }
  }

  function deleteTaskItem(id) {
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return;

    const taskEl = document.querySelector(`[data-task-id="${id}"]`);
    if (taskEl) {
      taskEl.classList.add('removing');
      setTimeout(() => {
        lastDeletedTask = { task: tasks[index], index };
        tasks.splice(index, 1);
        saveTaskData();
        renderTasks();
        playDeleteSwoosh();
        showUndoToast('Task deleted');
      }, 250);
    } else {
      lastDeletedTask = { task: tasks[index], index };
      tasks.splice(index, 1);
      saveTaskData();
      renderTasks();
      playDeleteSwoosh();
      showUndoToast('Task deleted');
    }
  }

  function undoDeleteTask() {
    if (!lastDeletedTask) return;
    const { task, index } = lastDeletedTask;
    const insertIndex = Math.min(index, tasks.length);
    tasks.splice(insertIndex, 0, task);
    lastDeletedTask = null;
    saveTaskData();
    renderTasks();
    clearToast();
    playPositiveChime();
    showToast('Task restored!');
  }

  function getFilteredAndSortedTasks() {
    let result = [...tasks];

    if (currentTaskFilter === 'active') {
      result = result.filter(t => !t.completed);
    } else if (currentTaskFilter === 'completed') {
      result = result.filter(t => t.completed);
    }

    if (searchTaskQuery.trim() !== '') {
      const q = searchTaskQuery.toLowerCase().trim();
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    }

    const priorityWeights = { high: 3, medium: 2, low: 1 };
    result.sort((a, b) => {
      if (currentTaskFilter === 'all' && a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      if (currentTaskSort === 'newest') return b.createdAt - a.createdAt;
      if (currentTaskSort === 'oldest') return a.createdAt - b.createdAt;
      if (currentTaskSort === 'priority') return priorityWeights[b.priority] - priorityWeights[a.priority];
      if (currentTaskSort === 'due-date') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      return 0;
    });

    return result;
  }

  function renderTasks() {
    const totalCount = tasks.length;
    const completedCount = tasks.filter(t => t.completed).length;
    const activeCount = totalCount - completedCount;

    const countAll = document.getElementById('count-all');
    const countActive = document.getElementById('count-active');
    const countCompleted = document.getElementById('count-completed');

    if (countAll) countAll.textContent = totalCount;
    if (countActive) countActive.textContent = activeCount;
    if (countCompleted) countCompleted.textContent = completedCount;

    // Progress Bar
    const progressBarFill = document.getElementById('progress-bar-fill');
    const progressStats = document.getElementById('progress-stats');
    const progressBadge = document.getElementById('progress-badge');
    const activeTasksSummary = document.getElementById('active-tasks-summary');

    const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
    if (progressBarFill) progressBarFill.style.width = `${percent}%`;
    if (progressStats) progressStats.textContent = `${completedCount} of ${totalCount} tasks completed (${percent}%)`;

    if (progressBadge) {
      if (totalCount === 0) {
        progressBadge.textContent = 'Empty List';
      } else if (percent === 100) {
        progressBadge.textContent = '🎉 All Done!';
      } else if (percent >= 50) {
        progressBadge.textContent = '⚡ Halfway There';
      } else {
        progressBadge.textContent = '🎯 In Progress';
      }
    }

    if (activeTasksSummary) {
      activeTasksSummary.textContent = `${activeCount} task${activeCount === 1 ? '' : 's'} remaining`;
    }

    // Task List Items
    const taskList = document.getElementById('task-list');
    const emptyState = document.getElementById('empty-state');
    const emptyTitle = document.getElementById('empty-title');
    const emptySubtitle = document.getElementById('empty-subtitle');

    const displayed = getFilteredAndSortedTasks();
    if (!taskList) return;

    taskList.innerHTML = '';

    if (displayed.length === 0) {
      if (emptyState) emptyState.classList.remove('hidden');
      if (searchTaskQuery.trim() !== '') {
        if (emptyTitle) emptyTitle.textContent = 'No matching tasks';
        if (emptySubtitle) emptySubtitle.textContent = `No results found for "${escapeHtml(searchTaskQuery)}"`;
      } else if (currentTaskFilter === 'active') {
        if (emptyTitle) emptyTitle.textContent = 'No active tasks';
        if (emptySubtitle) emptySubtitle.textContent = 'You have tackled all your active goals!';
      } else if (currentTaskFilter === 'completed') {
        if (emptyTitle) emptyTitle.textContent = 'No completed tasks';
        if (emptySubtitle) emptySubtitle.textContent = 'Finish some tasks to see them catalogued here.';
      } else {
        if (emptyTitle) emptyTitle.textContent = 'Your list is clear';
        if (emptySubtitle) emptySubtitle.textContent = 'Add your first task above to kickstart your day!';
      }
    } else {
      if (emptyState) emptyState.classList.add('hidden');
      displayed.forEach(task => {
        const item = createTaskItemElement(task);
        taskList.appendChild(item);
      });
    }

    updateNavTaskBadge();
    refreshLucideIcons();
  }

  function createTaskItemElement(task) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.setAttribute('data-task-id', task.id);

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

    const catClass = `badge-${(task.category || 'other').toLowerCase()}`;
    const priorityLabels = { high: 'High', medium: 'Medium', low: 'Low' };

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
        <button class="action-btn" data-action="edit" data-id="${task.id}" title="Edit task" aria-label="Edit task">
          <i class="fa-regular fa-pen-to-square"></i>
        </button>
        <button class="action-btn btn-delete" data-action="delete" data-id="${task.id}" title="Delete task" aria-label="Delete task">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </div>
    `;

    return li;
  }

  // ==========================================================================
  // UTILITIES & NOTIFICATIONS
  // ==========================================================================
  function formatCurrency(val) {
    const isNegative = val < 0;
    const absVal = Math.abs(val);
    return `${isNegative ? '-' : ''}$${absVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function showToast(message) {
    clearToast();
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-message"><i class="fa-solid fa-circle-check"></i> ${escapeHtml(message)}</span>`;
    container.appendChild(toast);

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
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span class="toast-message"><i class="fa-regular fa-trash-can"></i> ${escapeHtml(message)}</span>
      <button class="toast-undo-btn" id="toast-undo">Undo</button>
    `;

    container.appendChild(toast);

    const undoBtn = document.getElementById('toast-undo');
    if (undoBtn) {
      undoBtn.addEventListener('click', undoDeleteTask);
    }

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
    const container = document.getElementById('toast-container');
    if (container) container.innerHTML = '';
  }

  function displayCurrentDate() {
    const dateEl = document.getElementById('current-date');
    if (dateEl) {
      const now = new Date();
      dateEl.textContent = now.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
    }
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

  // ==========================================================================
  // CONFETTI EFFECT
  // ==========================================================================
  function triggerConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6'];

    for (let i = 0; i < 90; i++) {
      particles.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 250,
        y: canvas.height / 2 + (Math.random() - 0.5) * 80,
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
        p.vy += 0.35;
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

  // Resize listener
  window.addEventListener('resize', () => {
    const canvas = document.getElementById('confetti-canvas');
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
  });

  // DOM Content Loaded Execution
  document.addEventListener('DOMContentLoaded', init);
})();
