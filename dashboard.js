// =============================================
// WORKFLOW AI — dashboard.js
// Lógica principal do painel: auth, navegação, UI
// =============================================

import { auth } from './firebase-config.js';
import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Exporta o usuário atual para outros módulos
export let currentUser = null;

// ---- Verificar autenticação ----
// Se não estiver logado, redireciona para o login
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  currentUser = user;

  // Atualizar UI com dados do usuário
  updateUserUI(user);

  // Definir data atual no header
  setCurrentDate();

  // Disparar evento customizado para que outros módulos carreguem dados
  document.dispatchEvent(new CustomEvent('userReady', { detail: { user } }));
});

// ---- Atualizar interface com dados do usuário ----
function updateUserUI(user) {
  // Nome de boas-vindas (usa parte antes do @ do email)
  const name = user.email.split('@')[0];
  const welcomeEl = document.getElementById('welcome-name');
  if (welcomeEl) welcomeEl.textContent = name;

  // Email na sidebar
  const emailEl = document.getElementById('sidebar-email');
  if (emailEl) emailEl.textContent = user.email;

  // Avatar com inicial do email
  const avatarEl = document.getElementById('user-avatar');
  if (avatarEl) avatarEl.textContent = name[0].toUpperCase();
}

// ---- Data atual ----
function setCurrentDate() {
  const el = document.getElementById('current-date');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
}

// ---- NAVEGAÇÃO ENTRE SEÇÕES ----
window.switchSection = function(section, clickedEl) {
  // Remover active de todas as seções
  document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  // Ativar seção e nav item corretos
  const sectionEl = document.getElementById(`section-${section}`);
  if (sectionEl) sectionEl.classList.add('active');
  if (clickedEl) clickedEl.classList.add('active');

  // Fechar sidebar no mobile após navegar
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('open');

  // Prevenir comportamento padrão do link
  return false;
};

// ---- TOGGLE SIDEBAR MOBILE ----
window.toggleSidebar = function() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  sidebar.classList.toggle('open');
  overlay.classList.toggle('open');
};

// ---- LOGOUT ----
window.logoutUser = async function() {
  if (confirm('Deseja sair da sua conta?')) {
    await signOut(auth);
    window.location.href = 'login.html';
  }
};

// ---- ATUALIZAR CARDS DE RESUMO ----
// Chamada por outros módulos após carregar dados
export function updateStats({ totalSales, totalClients, totalTasks, doneTasks }) {
  const fmt = (v) => new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(v);

  const salesEl   = document.getElementById('total-sales');
  const clientsEl = document.getElementById('total-clients');
  const tasksEl   = document.getElementById('total-tasks');
  const doneEl    = document.getElementById('done-tasks');

  if (salesEl)   salesEl.textContent   = fmt(totalSales);
  if (clientsEl) clientsEl.textContent = totalClients;
  if (tasksEl)   tasksEl.textContent   = totalTasks;
  if (doneEl)    doneEl.textContent    = doneTasks;
}

// ---- ATUALIZAR LISTA RECENTE DE VENDAS NO OVERVIEW ----
export function updateRecentSales(sales) {
  const container = document.getElementById('recent-sales-list');
  if (!container) return;

  if (!sales || sales.length === 0) {
    container.innerHTML = '<p class="empty-msg">Nenhuma venda ainda.</p>';
    return;
  }

  const fmt = (v) => new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(v);

  // Mostra apenas as 4 mais recentes
  const recent = sales.slice(0, 4);
  container.innerHTML = recent.map(sale => `
    <div class="mini-item">
      <span class="mini-item-label">${sale.description || 'Venda'}</span>
      <span class="mini-item-value">${fmt(sale.value)}</span>
    </div>
  `).join('');
}

// ---- ATUALIZAR LISTA RECENTE DE TAREFAS NO OVERVIEW ----
export function updateRecentTasks(tasks) {
  const container = document.getElementById('recent-tasks-list');
  if (!container) return;

  const pending = tasks ? tasks.filter(t => !t.done) : [];

  if (pending.length === 0) {
    container.innerHTML = '<p class="empty-msg">Nenhuma tarefa pendente.</p>';
    return;
  }

  const recent = pending.slice(0, 4);
  container.innerHTML = recent.map(task => `
    <div class="mini-item">
      <span class="mini-item-label">${task.description}</span>
      <span class="priority-badge priority-${task.priority}">${task.priority}</span>
    </div>
  `).join('');
}
