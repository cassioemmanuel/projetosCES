/**
 * Camada de UI - responsável por renderização e interação com o usuário.
 * Depende exclusivamente de TaskStorage para acesso aos dados.
 */
(() => {
  const form = document.getElementById('task-form');
  const titleInput = document.getElementById('task-title');
  const deadlineInput = document.getElementById('task-deadline');
  const taskListEl = document.getElementById('task-list');
  const emptyMsg = document.getElementById('empty-message');
  const filterButtons = document.querySelectorAll('.filter-btn');

  let currentFilter = 'all';
  let tasks = [];

  // Define a data mínima do prazo como hoje
  deadlineInput.min = new Date().toISOString().split('T')[0];

  function formatDate(isoString) {
    if (!isoString) return '-';
    const date = new Date(isoString);
    return date.toLocaleDateString('pt-BR');
  }

  function isOverdue(deadline, completed) {
    if (completed) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(deadline + 'T23:59:59') < today;
  }

  function getFilteredTasks() {
    if (currentFilter === 'pending') return tasks.filter(t => !t.completed);
    if (currentFilter === 'completed') return tasks.filter(t => t.completed);
    return tasks;
  }

  function renderTasks() {
    const filtered = getFilteredTasks();
    taskListEl.innerHTML = '';

    if (filtered.length === 0) {
      emptyMsg.classList.remove('hidden');
      return;
    }

    emptyMsg.classList.add('hidden');

    // Ordenar: pendentes primeiro (por prazo), depois concluídas
    filtered.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });

    filtered.forEach(task => {
      const card = document.createElement('div');
      card.className = `task-card${task.completed ? ' completed' : ''}`;

      const overdue = isOverdue(task.deadline, task.completed);

      card.innerHTML = `
        <input type="checkbox" class="task-checkbox" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
        <div class="task-info">
          <div class="task-title">${escapeHtml(task.title)}</div>
          <div class="task-dates">
            <span class="${overdue ? 'overdue' : ''}">
              <span class="date-label">Prazo:</span> ${formatDate(task.deadline)}
              ${overdue ? ' (atrasada)' : ''}
            </span>
            ${task.completedAt ? `<span><span class="date-label">Concluída em:</span> ${formatDate(task.completedAt)}</span>` : ''}
          </div>
        </div>
        <button class="task-delete" data-id="${task.id}" title="Remover tarefa">&times;</button>
      `;

      taskListEl.appendChild(card);
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  async function loadTasks() {
    try {
      tasks = await TaskStorage.getAll();
      renderTasks();
    } catch (err) {
      console.error('Erro ao carregar tarefas:', err);
    }
  }

  // Adicionar tarefa
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const deadline = deadlineInput.value;
    if (!title || !deadline) return;

    try {
      const newTask = await TaskStorage.create(title, deadline);
      tasks.push(newTask);
      renderTasks();
      form.reset();
      deadlineInput.min = new Date().toISOString().split('T')[0];
    } catch (err) {
      console.error('Erro ao adicionar tarefa:', err);
      alert('Erro ao adicionar tarefa. Tente novamente.');
    }
  });

  // Checkbox e delete via delegação de eventos
  taskListEl.addEventListener('click', async (e) => {
    const target = e.target;

    // Toggle conclusão
    if (target.classList.contains('task-checkbox')) {
      const id = target.dataset.id;
      const completed = target.checked;
      try {
        const updated = await TaskStorage.toggleComplete(id, completed);
        const idx = tasks.findIndex(t => t.id === id);
        if (idx !== -1) tasks[idx] = updated;
        renderTasks();
      } catch (err) {
        console.error('Erro ao atualizar tarefa:', err);
        target.checked = !completed; // reverter
      }
    }

    // Remover tarefa
    if (target.classList.contains('task-delete')) {
      const id = target.dataset.id;
      if (!confirm('Remover esta tarefa?')) return;
      try {
        await TaskStorage.remove(id);
        tasks = tasks.filter(t => t.id !== id);
        renderTasks();
      } catch (err) {
        console.error('Erro ao remover tarefa:', err);
      }
    }
  });

  // Filtros
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTasks();
    });
  });

  // Carregar tarefas ao iniciar
  loadTasks();
})();
