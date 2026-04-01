// =============================================
// WORKFLOW AI — sales.js
// Módulo de Vendas: adicionar, listar, deletar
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
import { updateStats, updateRecentSales } from './dashboard.js';

// Armazena vendas em memória para uso no gráfico
export let allSales = [];

// Aguarda usuário estar autenticado para inicializar
document.addEventListener('userReady', ({ detail: { user } }) => {
  initSales(user.uid);

  // Definir data de hoje como padrão no input de data
  const dateInput = document.getElementById('sale-date');
  if (dateInput) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }
});

// ---- INICIALIZAR LISTENER EM TEMPO REAL ----
function initSales(userId) {
  // Caminho: users/{userId}/sales
  const salesRef = collection(db, 'users', userId, 'sales');
  const q = query(salesRef, orderBy('createdAt', 'desc'));

  // onSnapshot: atualiza a UI automaticamente quando os dados mudam
  onSnapshot(q, (snapshot) => {
    allSales = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    renderSales(allSales);
    updateDashboardStats();
  });
}

// ---- ADICIONAR VENDA ----
window.addSale = async function() {
  const description = document.getElementById('sale-description').value.trim();
  const value       = parseFloat(document.getElementById('sale-value').value);
  const date        = document.getElementById('sale-date').value;
  const errorEl     = document.getElementById('sale-error');

  // Limpar erro
  errorEl.classList.add('hidden');

  // Validações
  if (!description) {
    showSaleError('Informe uma descrição para a venda.');
    return;
  }
  if (isNaN(value) || value <= 0) {
    showSaleError('Informe um valor válido.');
    return;
  }
  if (!date) {
    showSaleError('Informe a data da venda.');
    return;
  }

  // Importar usuário atual
  const { currentUser } = await import('./dashboard.js');
  if (!currentUser) return;

  try {
    await addDoc(collection(db, 'users', currentUser.uid, 'sales'), {
      description,
      value,
      date,
      createdAt: serverTimestamp()
    });

    // Limpar formulário
    document.getElementById('sale-description').value = '';
    document.getElementById('sale-value').value = '';
    document.getElementById('sale-date').value = new Date().toISOString().split('T')[0];
  } catch (err) {
    showSaleError('Erro ao salvar venda. Tente novamente.');
    console.error(err);
  }
};

// ---- DELETAR VENDA ----
window.deleteSale = async function(saleId) {
  if (!confirm('Deseja excluir esta venda?')) return;

  const { currentUser } = await import('./dashboard.js');
  if (!currentUser) return;

  try {
    await deleteDoc(doc(db, 'users', currentUser.uid, 'sales', saleId));
  } catch (err) {
    console.error('Erro ao deletar venda:', err);
  }
};

// ---- RENDERIZAR LISTA DE VENDAS ----
function renderSales(sales) {
  const container = document.getElementById('sales-list');
  const countEl   = document.getElementById('sales-count');
  if (!container) return;

  if (countEl) countEl.textContent = `${sales.length} registro${sales.length !== 1 ? 's' : ''}`;

  if (sales.length === 0) {
    container.innerHTML = '<p class="empty-msg">Nenhuma venda registrada ainda. Adicione sua primeira venda acima.</p>';
    return;
  }

  const fmt = (v) => new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(v);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  };

  container.innerHTML = sales.map(sale => `
    <div class="sale-item">
      <span class="sale-description">${escapeHtml(sale.description)}</span>
      <span class="sale-date">${formatDate(sale.date)}</span>
      <span class="sale-value">${fmt(sale.value)}</span>
      <button class="btn-delete" onclick="deleteSale('${sale.id}')" title="Excluir">✕</button>
    </div>
  `).join('');
}

// ---- ATUALIZAR ESTATÍSTICAS NO DASHBOARD ----
function updateDashboardStats() {
  const totalSales = allSales.reduce((sum, s) => sum + (s.value || 0), 0);

  // Importar dados de outros módulos para atualizar o card de resumo
  import('./tasks.js').then(({ allTasks }) => {
    import('./clients.js').then(({ allClients }) => {
      updateStats({
        totalSales,
        totalClients: allClients.length,
        totalTasks: allTasks.length,
        doneTasks: allTasks.filter(t => t.done).length
      });
    });
  });

  // Atualizar lista recente no overview
  updateRecentSales(allSales);

  // Atualizar gráfico se disponível
  import('./charts.js').then(({ updateChart }) => updateChart(allSales));
}

// ---- HELPERS ----
function showSaleError(msg) {
  const el = document.getElementById('sale-error');
  el.textContent = msg;
  el.classList.remove('hidden');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
