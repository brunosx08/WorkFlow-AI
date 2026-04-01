// =============================================
// WORKFLOW AI — charts.js
// Gráficos com Chart.js
// =============================================

// Referência ao gráfico para poder atualizá-lo
let salesChartInstance = null;

// ---- INICIALIZAR GRÁFICO ----
function initChart() {
  const canvas = document.getElementById('salesChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  // Destruir gráfico anterior se existir
  if (salesChartInstance) {
    salesChartInstance.destroy();
  }

  salesChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: [],
      datasets: [{
        label: 'Vendas (R$)',
        data: [],
        backgroundColor: 'rgba(108, 99, 255, 0.6)',
        borderColor: 'rgba(108, 99, 255, 1)',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        hoverBackgroundColor: 'rgba(139, 132, 255, 0.8)',
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1e2230',
          titleColor: '#eef0f6',
          bodyColor: '#9aa3b8',
          borderColor: '#2a2f42',
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: (ctx) => {
              const val = ctx.parsed.y;
              return ` R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: {
            color: 'rgba(42, 47, 66, 0.5)',
            drawBorder: false
          },
          ticks: {
            color: '#5c6478',
            font: { family: "'DM Sans', sans-serif", size: 12 }
          }
        },
        y: {
          grid: {
            color: 'rgba(42, 47, 66, 0.5)',
            drawBorder: false
          },
          ticks: {
            color: '#5c6478',
            font: { family: "'DM Sans', sans-serif", size: 12 },
            callback: (val) => `R$ ${val.toLocaleString('pt-BR')}`
          },
          beginAtZero: true
        }
      }
    }
  });
}

// ---- ATUALIZAR GRÁFICO COM DADOS REAIS ----
export function updateChart(sales) {
  if (!salesChartInstance) {
    initChart();
  }
  if (!salesChartInstance) return;

  if (!sales || sales.length === 0) {
    salesChartInstance.data.labels = ['Sem dados'];
    salesChartInstance.data.datasets[0].data = [0];
    salesChartInstance.update();
    return;
  }

  // Agrupar vendas por data e somar valores
  const salesByDate = {};
  sales.forEach(sale => {
    const date = sale.date || 'S/D';
    if (!salesByDate[date]) salesByDate[date] = 0;
    salesByDate[date] += sale.value || 0;
  });

  // Ordenar por data (crescente) e pegar últimas 7
  const sorted = Object.entries(salesByDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7);

  // Formatar datas para exibição no formato DD/MM
  const formatDate = (dateStr) => {
    if (dateStr === 'S/D') return dateStr;
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}`;
  };

  const labels = sorted.map(([date]) => formatDate(date));
  const data   = sorted.map(([, value]) => value);

  salesChartInstance.data.labels = labels;
  salesChartInstance.data.datasets[0].data = data;
  salesChartInstance.update('active');
}

// Inicializar quando o documento estiver pronto
document.addEventListener('userReady', () => {
  // Pequeno delay para garantir que o canvas está renderizado
  setTimeout(initChart, 100);
});
