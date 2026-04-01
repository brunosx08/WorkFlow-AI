// =============================================
// WORKFLOW AI — clients.js
// Módulo de Clientes: adicionar, listar, deletar
// =============================================

import { db } from './firebase-config.js';
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Armazena clientes em memória
export let allClients = [];

// Aguarda usuário estar autenticado
document.addEventListener('userReady', ({ detail: { user } }) => {
  initClients(user.uid);
});

// ---- INICIALIZAR LISTENER EM TEMPO REAL ----
function initClients(userId) {
  const clientsRef = collection(db, 'users', userId, 'clients');
  const q = query(clientsRef, orderBy('createdAt', 'asc'));

  onSnapshot(q, (snapshot) => {
    allClients = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    renderClients(allClients);
    updateClientsStats();
  });
}

// ---- ADICIONAR CLIENTE ----
window.addClient = async function() {
  const name    = document.getElementById('client-name').value.trim();
  const contact = document.getElementById('client-contact').value.trim();
  const errorEl = document.getElementById('client-error');

  errorEl.classList.add('hidden');

  if (!name) {
    showClientError('Informe o nome do cliente.');
    return;
  }
  if (!contact) {
    showClientError('Informe um contato para o cliente.');
    return;
  }

  const { currentUser } = await import('./dashboard.js');
  if (!currentUser) return;

  try {
    await addDoc(collection(db, 'users', currentUser.uid, 'clients'), {
      name,
      contact,
      createdAt: serverTimestamp()
    });

    document.getElementById('client-name').value = '';
    document.getElementById('client-contact').value = '';
  } catch (err) {
    showClientError('Erro ao salvar cliente. Tente novamente.');
    console.error(err);
  }
};

// ---- DELETAR CLIENTE ----
window.deleteClient = async function(clientId) {
  if (!confirm('Deseja excluir este cliente?')) return;

  const { currentUser } = await import('./dashboard.js');
  if (!currentUser) return;

  try {
    await deleteDoc(doc(db, 'users', currentUser.uid, 'clients', clientId));
  } catch (err) {
    console.error('Erro ao deletar cliente:', err);
  }
};

// ---- RENDERIZAR LISTA DE CLIENTES ----
function renderClients(clients) {
  const container = document.getElementById('clients-list');
  const countEl   = document.getElementById('clients-count');
  if (!container) return;

  if (countEl) countEl.textContent = `${clients.length} cliente${clients.length !== 1 ? 's' : ''}`;

  if (clients.length === 0) {
    container.innerHTML = '<p class="empty-msg">Nenhum cliente cadastrado ainda. Adicione seu primeiro cliente acima.</p>';
    return;
  }

  container.innerHTML = clients.map(client => `
    <div class="client-item">
      <div class="client-avatar">${getInitial(client.name)}</div>
      <div class="client-info">
        <div class="client-name">${escapeHtml(client.name)}</div>
        <div class="client-contact">${escapeHtml(client.contact)}</div>
      </div>
      <button class="btn-delete" onclick="deleteClient('${client.id}')" title="Excluir">✕</button>
    </div>
  `).join('');
}

// ---- ATUALIZAR CONTAGEM NO STATS ----
function updateClientsStats() {
  import('./sales.js').then(({ allSales }) => {
    import('./tasks.js').then(({ allTasks }) => {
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
function showClientError(msg) {
  const el = document.getElementById('client-error');
  el.textContent = msg;
  el.classList.remove('hidden');
}

function getInitial(name) {
  return name ? name.trim()[0].toUpperCase() : '?';
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
