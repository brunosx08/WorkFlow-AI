// =============================================
// WORKFLOW AI — tasks.js
// Módulo de Tarefas: criar, concluir, filtrar, deletar
// =============================================

import { db } from './firebase-config.js';
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  updateDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { updateRecentTasks } from './dashboard.js';

// Armazena tarefas em memória
export let allTasks = [];

// Filtro ativo
let activeFilter = 'all';

// Aguarda usuário estar autenticado
document.addEventListener('userReady', ({ detail: { user } }) => {
  initTasks(user.uid);
});

// ---- INICIALIZAR LISTENER EM TEMPO REAL ----
function initTasks(userId) {
  const tasksRef = collection(db, 'users', userId, 'tasks');
  const q = query(tasksRef, orderBy('createdAt', 'desc'));

  onSnapshot(q, (snapshot) => {
    allTasks = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    renderTasks(getFilteredTasks());
    updateTaskStats();
    updateRecentTasks(allTasks);
  });
}

// ---- ADICIONAR TAREFA ----
window.addTask = async function() {
  const description = document.getElementById('task-description').value.trim();
  const priority    = document.getElementById('task-priority').value;
  const errorEl     = document.getElementById('task-error');

  errorEl.classList.add('hidden');

  if (!description) {
    showTaskError('Informe a descrição da tarefa.');
    return;
  }

  const { currentUser } = await import('./dashboard.js');
  if (!currentUser) return;

  try {
    await addDoc(collection(db, 'users', currentUser.uid, 'tasks'), {
      description,
      priority,
      done: false,
      createdAt: serverTimestamp()
    });

    document.getElementById('task-description').value = '';
    document.getElementById('task-priority').value = 'normal';
  } catch (err) {
    showTaskError('Erro ao salvar tarefa. Tente novamente.');
    console.error(err);
  }
};

// ---- MARCAR/DESMARCAR COMO CONCLUÍDA ----
window.toggleTask = async function(taskId, currentDone) {
  const { currentUser } = await import('./dashboard.js');
  if (!currentUser) return;

  try {
    await updateDoc(doc(db, 'users', currentUser.uid, 'tasks', taskId), {
      done: !currentDone
    });
  } catch (err) {
    console.error('Erro ao atualizar tarefa:', err);
  }
};

// ---- DELETAR TAREFA ----
window.deleteTask = async function(taskId) {
  if (!confirm('Deseja excluir esta tarefa?')) return;

  const { currentUser } = await import('./dashboard.js');
  if (!currentUser) return;

  try {
    await deleteDoc(doc(db, 'users', currentUser.uid, 'tasks', taskId));
  } catch (err) {
    console.error('Erro ao deletar tarefa:', err);
  }
};

// ---- FILTRAR TAREFAS ----
window.filterTasks = function(filter, btn) {
  activeFilter = filter;

  // Atualizar botões de filtro
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  renderTasks(getFilteredTasks());
};

function getFilteredTasks() {
  if (activeFilter === 'pending') return allTasks.filter(t => !t.done);
  if (activeFilter === 'done')    return allTasks.filter(t => t.done);
  return allTasks;
}

// ---- RENDERIZAR TAREFAS ----
function renderTasks(tasks) {
  const container = document.getElementById('tasks-list');
  const countEl   = document.getElementById('tasks-count');
  if (!container) return;

  if (countEl) countEl.textContent = `${tasks.length} tarefa${tasks.length !== 1 ? 's' : ''}`;

  if (tasks.length === 0) {
    container.innerHTML = '<p class="empty-msg">Nenhuma tarefa encontrada para este filtro.</p>';
    return;
  }

  container.innerHTML = tasks.map(task => `
    <div class="task-item ${task.done ? 'done' : ''}">
      <button
        class="task-check ${task.done ? 'checked' : ''}"
        onclick="toggleTask('${task.id}', ${task.done})"
        title="${task.done ? 'Desmarcar' : 'Marcar como concluída'}"
      >${task.done ? '✓' : ''}</button>

      <span class="task-text ${task.done ? 'task-done-text' : ''}">
        ${escapeHtml(task.description)}
      </span>

      <span class="priority-badge priority-${task.priority}">${task.priority}</span>

      <button class="btn-delete" onclick="deleteTask('${task.id}')" title="Excluir">✕</button>
    </div>
  `).join('');
}

// ---- ATUALIZAR STATS ----
function updateTaskStats() {
  import('./sales.js').then(({ allSales }) => {
    import('./clients.js').then(({ allClients }) => {
      import('./dashboard.js').then(({ updateStats }) => {
        const totalSales = allSales.reduce((sum, s) => sum + (s.value || 0), 0);
        updateStats({
          totalSales,
          totalClients: allClients.length,
          totalTasks: allTasks.length,
          doneTasks: allTasks.filter(t => t.done).length
        });
      });
    });
  });
}

// ---- HELPERS ----
function showTaskError(msg) {
  const el = document.getElementById('task-error');
  el.textContent = msg;
  el.classList.remove('hidden');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
