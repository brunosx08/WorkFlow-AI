// =============================================
// WORKFLOW AI — app.js
// Inicialização e orquestração geral do app
// =============================================

// Este arquivo serve como ponto de entrada principal do dashboard.
// Ele garante que todos os módulos sejam carregados corretamente e
// faz a ligação entre eles quando necessário.

// Nota: os módulos são carregados via <script type="module"> no HTML,
// então o app.js apenas cuida de funcionalidades globais de UI.

// ---- ATALHOS DE TECLADO ----
document.addEventListener('keydown', (e) => {
  // ESC fecha a sidebar no mobile
  if (e.key === 'Escape') {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
  }
});

// ---- PREVENÇÃO DE SCROLL QUANDO SIDEBAR ESTIVER ABERTA (MOBILE) ----
const sidebar  = document.getElementById('sidebar');
const observer = new MutationObserver(() => {
  if (sidebar && sidebar.classList.contains('open')) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
});

if (sidebar) {
  observer.observe(sidebar, { attributes: true, attributeFilter: ['class'] });
}

// ---- FEEDBACK VISUAL NO PRESSIONAR DO ENTER EM INPUTS ----
// Permite submit via Enter nos formulários do dashboard
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;

  const activeSection = document.querySelector('.content-section.active');
  if (!activeSection) return;

  const sectionId = activeSection.id;

  if (sectionId === 'section-sales') {
    window.addSale && window.addSale();
  } else if (sectionId === 'section-clients') {
    window.addClient && window.addClient();
  } else if (sectionId === 'section-tasks') {
    // Só ativa se o foco estiver no input de tarefa
    const focused = document.activeElement;
    if (focused && focused.id === 'task-description') {
      window.addTask && window.addTask();
    }
  }
});

console.log('%cWorkFlow AI iniciado com sucesso!', 'color: #6c63ff; font-size: 16px; font-weight: bold;');
