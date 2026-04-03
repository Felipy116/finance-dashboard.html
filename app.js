/**
 * Dashboard de Finanças - Lógica Principal
 * Refatorado com princípios de Clean Code e SOLID
 * Suporte para navegação anual e interatividade na barra lateral
 */

// ─── CONFIGURAÇÃO GLOBAL DO CHART.JS ───────────────────────────────────────
if (typeof Chart !== 'undefined') {
  Chart.defaults.font.family = 'Arial, Helvetica, sans-serif';
  Chart.defaults.color = '#6b6b80';
}

// ─── CONSTANTES E CONFIGURAÇÕES ─────────────────────────────────────────────
const UI_CONFIG = {
  months: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
  categories: {
    'Moradia':     { color: '#6ab3ff', icon: '🏠' },
    'Alimentação': { color: '#ffd76a', icon: '🍔' },
    'Transporte':  { color: '#ff6a8a', icon: '🚗' },
    'Saúde':       { color: '#c06aff', icon: '💊' },
    'Lazer':       { color: '#ff9b6a', icon: '🎮' },
    'Educação':    { color: '#6affda', icon: '📚' },
    'Salário':     { color: '#7fff6a', icon: '💼' },
    'Freelance':   { color: '#b3ff6a', icon: '💻' },
    'Outros':      { color: '#6b6b80', icon: '📦' }
  }
};

// ─── ESTADO GLOBAL (Toda a memória volátil) ─────────────────────────────────
const AppState = {
  currentMonth: new Date().getMonth(),
  currentView: 'dashboard',
  transactionType: 'income',
  editingTransactionId: null,
  nextTransactionId: 19,
  charts: {
    bar: null,
    pie: null
  },
  transactions: [
    { id:1, desc:'Salário', value:8500, type:'income', cat:'Salário', date:'2025-03-05', month:2 },
    { id:2, desc:'Aluguel', value:2200, type:'expense', cat:'Moradia', date:'2025-03-07', month:2 },
    { id:3, desc:'Supermercado', value:680, type:'expense', cat:'Alimentação', date:'2025-03-10', month:2 },
    { id:4, desc:'Freelance React', value:3200, type:'income', cat:'Freelance', date:'2025-03-12', month:2 },
    { id:5, desc:'Uber', value:140, type:'expense', cat:'Transporte', date:'2025-03-14', month:2 },
    { id:6, desc:'Academia', value:120, type:'expense', cat:'Saúde', date:'2025-03-15', month:2 },
    { id:7, desc:'Netflix + Spotify', value:75, type:'expense', cat:'Lazer', date:'2025-03-16', month:2 },
    { id:8, desc:'Curso Udemy', value:90, type:'expense', cat:'Educação', date:'2025-03-18', month:2 },
    { id:9, desc:'Restaurante', value:180, type:'expense', cat:'Alimentação', date:'2025-03-20', month:2 },
    { id:10, desc:'Freelance Design', value:1800, type:'income', cat:'Freelance', date:'2025-03-22', month:2 },
    { id:11, desc:'Salário', value:8500, type:'income', cat:'Salário', date:'2025-04-05', month:3 },
    { id:12, desc:'Aluguel', value:2200, type:'expense', cat:'Moradia', date:'2025-04-07', month:3 },
    { id:13, desc:'Supermercado', value:720, type:'expense', cat:'Alimentação', date:'2025-04-09', month:3 },
    { id:14, desc:'Gasolina', value:200, type:'expense', cat:'Transporte', date:'2025-04-11', month:3 },
    { id:15, desc:'Consulta médica', value:250, type:'expense', cat:'Saúde', date:'2025-04-13', month:3 },
    { id:16, desc:'ProjetoApp', value:4500, type:'income', cat:'Freelance', date:'2025-04-15', month:3 },
    { id:17, desc:'Jantar fora', value:220, type:'expense', cat:'Alimentação', date:'2025-04-18', month:3 },
    { id:18, desc:'Livros', value:130, type:'expense', cat:'Educação', date:'2025-04-20', month:3 }
  ]
};

// ─── UTILITÁRIOS GENÉRICOS ──────────────────────────────────────────────────
const formatCurrency = (value) => {
  return 'R$ ' + value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatDateToBR = (dateString) => {
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
};

const getRelativeMonthIndex = (offset) => {
  return (AppState.currentMonth + offset + 12) % 12;
};

// ─── SELETORES DOM ────────────────────────────────────────────────────────
const DOM = {
  monthFilter: () => document.getElementById('monthFilter'),
  totalIncome: () => document.getElementById('totalIncome'),
  totalExpense: () => document.getElementById('totalExpense'),
  totalBalance: () => document.getElementById('totalBalance'),
  txCount: () => document.getElementById('txCount'),
  currentMonthLabel: () => document.getElementById('currentMonthLabel'),
  txTableBody: () => document.getElementById('txTableBody'),
  fullTxTableBody: () => document.getElementById('fullTxTableBody'),
  barChart: () => document.getElementById('barChart'),
  pieChart: () => document.getElementById('pieChart'),
  pieLegend: () => document.getElementById('pieLegend'),
  resumoList: () => document.getElementById('resumoList'),
  modalOverlay: () => document.getElementById('modalOverlay'),
  modalTitle: () => document.getElementById('modalTitle'),
  btnConfirm: () => document.getElementById('btnConfirm'),
  btnIn: () => document.getElementById('btnIn'),
  btnOut: () => document.getElementById('btnOut'),
  txDesc: () => document.getElementById('txDesc'),
  txValue: () => document.getElementById('txValue'),
  txCat: () => document.getElementById('txCat'),
  txDate: () => document.getElementById('txDate'),
  toast: () => document.getElementById('toast'),
  navItems: () => document.querySelectorAll('.nav-item'),
  contentViews: () => document.querySelectorAll('.content-view')
};

// ─── SERVIÇOS DE DADOS E CÁLCULOS (SRP) ───────────────────────────────────
const TransactionService = {
  getTransactionsByCurrentMonth: () => {
    return AppState.transactions.filter(t => t.month === AppState.currentMonth);
  },

  calculateTotals: (transactions) => {
    const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.value, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.value, 0);
    const balance = income - expense;
    return { income, expense, balance };
  },

  groupExpensesByCategory: (transactions) => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const grouped = {};
    expenses.forEach(t => {
      grouped[t.cat] = (grouped[t.cat] || 0) + t.value;
    });
    return grouped;
  },

  addTransaction: (description, value, category, dateString) => {
    const month = new Date(dateString + 'T12:00:00').getMonth();
    const newTransaction = {
      id: AppState.nextTransactionId++,
      desc: description,
      value: value,
      type: AppState.transactionType,
      cat: category,
      date: dateString,
      month: month
    };
    AppState.transactions.push(newTransaction);
    AppState.currentMonth = month; 
  },

  editTransaction: (id, description, value, category, dateString) => {
    const transactionIndex = AppState.transactions.findIndex(t => t.id === id);
    if (transactionIndex > -1) {
      const month = new Date(dateString + 'T12:00:00').getMonth();
      AppState.transactions[transactionIndex] = {
        ...AppState.transactions[transactionIndex],
        desc: description,
        value: value,
        type: AppState.transactionType,
        cat: category,
        date: dateString,
        month: month
      };
      AppState.currentMonth = month;
    }
  },

  deleteTransaction: (id) => {
    AppState.transactions = AppState.transactions.filter(t => t.id !== id);
  }
};

// ─── RENDERIZAÇÃO DA INTERFACE (VIEW) ─────────────────────────────────────
const UIRenderer = {
  renderMonthFilter: () => {
    const container = DOM.monthFilter();
    container.innerHTML = '';
    
    // Agora renderiza todos os 12 meses
    UI_CONFIG.months.forEach((monthName, index) => {
      const isCurrent = index === AppState.currentMonth;
      
      const btn = document.createElement('button');
      btn.className = `month-btn ${isCurrent ? 'active' : ''}`;
      btn.textContent = monthName;
      btn.dataset.month = index;
      
      btn.onclick = () => {
        document.querySelectorAll('.month-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        AppState.currentMonth = index;
        updateDashboard();
        
        // Scroll suave para o botão selecionado se houver overflow
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      };
      
      container.appendChild(btn);
    });
  },

  renderSummaryCards: (totals, transactionCount) => {
    DOM.totalIncome().textContent = formatCurrency(totals.income);
    DOM.totalExpense().textContent = formatCurrency(totals.expense);
    DOM.totalBalance().textContent = formatCurrency(totals.balance);
    DOM.txCount().textContent = `${transactionCount} registros`;
    DOM.currentMonthLabel().textContent = UI_CONFIG.months[AppState.currentMonth];
  },

  renderTransactionsTable: (transactions) => {
    const tbody = DOM.txTableBody();
    const fullTbody = DOM.fullTxTableBody();
    
    const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Tabela resumida (Dashboard)
    const dashboardList = sorted.slice(0, 8);
    tbody.innerHTML = dashboardList.map(t => UIRenderer.createTableRowHTML(t)).join('');
    
    // Tabela completa (View Transações)
    if (fullTbody) {
      fullTbody.innerHTML = sorted.map(t => UIRenderer.createTableRowHTML(t)).join('');
    }
  },

  createTableRowHTML: (t) => {
    const catColor = UI_CONFIG.categories[t.cat]?.color || '#6ab3ff';
    const catIcon = UI_CONFIG.categories[t.cat]?.icon || '📦';
    const isIncome = t.type === 'income';
    const typeBadgeClass = isIncome ? 'badge-in' : 'badge-out';
    const typeLabel = isIncome ? 'Receita' : 'Despesa';
    const amountClass = isIncome ? 'positive' : 'negative';
    const amountPrefix = isIncome ? '+' : '-';

    return `
      <tr>
        <td>
          <div class="tx-cat">
            <div class="tx-icon" style="background:${catColor}22">${catIcon}</div>
            <div class="tx-name">${t.desc}</div>
          </div>
        </td>
        <td><span class="tx-date">${formatDateToBR(t.date)}</span></td>
        <td><span class="badge ${typeBadgeClass}">${typeLabel}</span></td>
        <td><div class="tx-amount ${amountClass}">${amountPrefix}${formatCurrency(t.value)}</div></td>
        <td>
          <div class="tx-actions">
            <button class="btn-action edit" onclick="openEditModal(${t.id})" title="Editar">✏️</button>
            <button class="btn-action delete" onclick="deleteTransaction(${t.id})" title="Excluir">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  },

  renderBarChart: () => {
    // Para o gráfico de barras, mostramos o mês atual e os 2 anteriores para tendência
    const labels = [-2, -1, 0].map(offset => UI_CONFIG.months[getRelativeMonthIndex(offset)]);
    
    const incomeData = [-2, -1, 0].map(offset => {
      const monthIdx = getRelativeMonthIndex(offset);
      return AppState.transactions
        .filter(t => t.month === monthIdx && t.type === 'income')
        .reduce((sum, t) => sum + t.value, 0);
    });

    const expenseData = [-2, -1, 0].map(offset => {
      const monthIdx = getRelativeMonthIndex(offset);
      return AppState.transactions
        .filter(t => t.month === monthIdx && t.type === 'expense')
        .reduce((sum, t) => sum + t.value, 0);
    });

    if (AppState.charts.bar) {
      AppState.charts.bar.destroy();
    }

    const ctx = DOM.barChart();
    if (!ctx) return;

    AppState.charts.bar = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Receitas', data: incomeData, backgroundColor: 'rgba(127,255,106,0.7)', borderRadius: 6, borderSkipped: false },
          { label: 'Despesas', data: expenseData, backgroundColor: 'rgba(255,106,138,0.7)', borderRadius: 6, borderSkipped: false }
        ]
      },
      options: ChartPluginsConfig.getBarChartOptions()
    });
  },

  renderPieChart: (groupedExpenses) => {
    const labels = Object.keys(groupedExpenses);
    const values = Object.values(groupedExpenses);
    const colors = labels.map(label => UI_CONFIG.categories[label]?.color || '#6b6b80');
    const total = values.reduce((sum, val) => sum + val, 0);

    if (AppState.charts.pie) {
      AppState.charts.pie.destroy();
    }

    const ctx = DOM.pieChart();
    if (!ctx) return;

    AppState.charts.pie = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{ data: values, backgroundColor: colors, borderWidth: 0, hoverOffset: 6 }]
      },
      options: ChartPluginsConfig.getPieChartOptions(total)
    });

    UIRenderer.renderPieLegend(labels, values, colors, total);
  },

  renderPieLegend: (labels, values, colors, total) => {
    const legendContainer = DOM.pieLegend();
    if (!legendContainer) return;
    
    legendContainer.innerHTML = labels.map((label, index) => {
      const icon = UI_CONFIG.categories[label]?.icon || '📦';
      const percentage = total > 0 ? Math.round((values[index] / total) * 100) : 0;
      
      return `
        <div class="legend-item">
          <div class="legend-left">
            <div class="legend-dot" style="background:${colors[index]}"></div>
            <span class="legend-name">${icon} ${label}</span>
          </div>
          <span class="legend-pct">${percentage}%</span>
        </div>
      `;
    }).join('');
  },

  renderCategorySummary: (groupedExpenses, totalExpense) => {
    const sortedExpenses = Object.entries(groupedExpenses)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const container = DOM.resumoList();
    if (!container) return;

    container.innerHTML = sortedExpenses.map(([category, value]) => {
      const percentage = totalExpense > 0 ? Math.round((value / totalExpense) * 100) : 0;
      const icon = UI_CONFIG.categories[category]?.icon || '📦';
      const color = UI_CONFIG.categories[category]?.color || '#6b6b80';

      return `
        <div class="resumo-item">
          <div class="resumo-header">
            <span class="resumo-cat">${icon} ${category}</span>
            <span class="resumo-val">${formatCurrency(value)} <span style="color:var(--muted);font-size:11px">(${percentage}%)</span></span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${percentage}%;background:${color}"></div>
          </div>
        </div>
      `;
    }).join('');
  },

  showToastNotification: () => {
    const toast = DOM.toast();
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }
};

// ─── CONFIGURAÇÕES DE PLUGINS DOS GRÁFICOS ────────────────────────────────
const ChartPluginsConfig = {
  getBarChartOptions: () => ({
    responsive: true, 
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        labels: { color: '#6b6b80', font: { family: "Arial, sans-serif", size: 11 }, boxWidth: 10, boxHeight: 10 }
      },
      tooltip: { 
        backgroundColor: '#18181f', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1,
        titleColor: '#f0f0f8', bodyColor: '#6b6b80', titleFont: { family: "Arial", weight: '700' },
        callbacks: { 
          label: ctx => ' R$ ' + ctx.raw.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) 
        }
      }
    },
    scales: {
      x: { 
        grid: { color: 'rgba(255,255,255,0.04)' }, 
        ticks: { color: '#6b6b80', font: { family: "Arial", size: 11 } }
      },
      y: { 
        grid: { color: 'rgba(255,255,255,0.04)' }, 
        ticks: { 
          color: '#6b6b80', font: { family: "Arial", size: 11 },
          callback: v => 'R$' + v.toLocaleString('pt-BR')
        }
      }
    }
  }),

  getPieChartOptions: (totalDataValue) => ({
    cutout: '70%',
    responsive: true, 
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { 
        backgroundColor: '#18181f', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1,
        titleColor: '#f0f0f8', bodyColor: '#6b6b80',
        callbacks: { 
          label: ctx => {
            const percentage = totalDataValue > 0 ? Math.round((ctx.raw / totalDataValue) * 100) : 0;
            return ' R$ ' + ctx.raw.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) + ` (${percentage}%)`;
          }
        }
      }
    }
  })
};

// ─── CONTROLADORES DA APLICAÇÃO (CONTROLLERS) ─────────────────────────────
const updateDashboard = () => {
  const currentMonthTransactions = TransactionService.getTransactionsByCurrentMonth();
  const totals = TransactionService.calculateTotals(currentMonthTransactions);
  const groupedExpenses = TransactionService.groupExpensesByCategory(currentMonthTransactions);

  UIRenderer.renderSummaryCards(totals, currentMonthTransactions.length);
  UIRenderer.renderTransactionsTable(currentMonthTransactions);
  UIRenderer.renderBarChart();
  UIRenderer.renderPieChart(groupedExpenses);
  UIRenderer.renderCategorySummary(groupedExpenses, totals.expense);
};

const switchView = (viewName) => {
  AppState.currentView = viewName;
  
  // Atualiza botões da barra lateral
  DOM.navItems().forEach(item => {
    item.classList.toggle('active', item.dataset.view === viewName);
  });
  
  // Atualiza containers de conteúdo
  DOM.contentViews().forEach(view => {
    view.style.display = view.id === `view-${viewName}` ? 'block' : 'none';
  });
  
  // Se for transações, garante que a tabela esteja atualizada
  if (viewName === 'transactions' || viewName === 'dashboard') {
     updateDashboard();
  }
};

// ─── FUNÇÕES GLOBAIS (EXPOSTAS PARA EVENTOS INLINE NO HTML) ────────────────
window.setType = (type) => {
  AppState.transactionType = type;
  DOM.btnIn().className = 'type-btn' + (type === 'income' ? ' active-in' : '');
  DOM.btnOut().className = 'type-btn' + (type === 'expense' ? ' active-out' : '');
};

window.openModal = () => {
  AppState.editingTransactionId = null;
  DOM.modalTitle().textContent = 'Nova Transação';
  DOM.btnConfirm().textContent = 'Adicionar';
  
  const today = new Date().toISOString().split('T')[0];
  DOM.txDate().value = today;
  DOM.txDesc().value = '';
  DOM.txValue().value = '';
  window.setType('income');
  DOM.modalOverlay().classList.add('open');
};

window.openEditModal = (id) => {
  const t = AppState.transactions.find(tx => tx.id === id);
  if (!t) return;
  
  AppState.editingTransactionId = id;
  DOM.modalTitle().textContent = 'Editar Transação';
  DOM.btnConfirm().textContent = 'Salvar Alteração';
  
  DOM.txDate().value = t.date;
  DOM.txDesc().value = t.desc;
  DOM.txValue().value = t.value;
  DOM.txCat().value = t.cat;
  window.setType(t.type);
  
  DOM.modalOverlay().classList.add('open');
};

window.closeModal = () => {
  DOM.modalOverlay().classList.remove('open');
  AppState.editingTransactionId = null;
};

window.deleteTransaction = (id) => {
  if (confirm('Tem certeza que deseja excluir esta transação?')) {
    TransactionService.deleteTransaction(id);
    updateDashboard();
  }
};

window.saveTransaction = () => {
  const desc = DOM.txDesc().value.trim();
  const value = parseFloat(DOM.txValue().value);
  const category = DOM.txCat().value;
  const date = DOM.txDate().value;

  if (!desc || isNaN(value) || value <= 0 || !date) {
    return; // Validação básica
  }

  if (AppState.editingTransactionId) {
    TransactionService.editTransaction(AppState.editingTransactionId, desc, value, category, date);
  } else {
    TransactionService.addTransaction(desc, value, category, date);
  }
  
  UIRenderer.renderMonthFilter();
  updateDashboard();
  
  window.closeModal();
  UIRenderer.showToastNotification();
};

// ─── EVENTOS FIXOS DE INICIALIZAÇÃO E UI GERAL ────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Inicializa a interface
  UIRenderer.renderMonthFilter();
  updateDashboard();

  // Listeners da Barra Lateral
  DOM.navItems().forEach(item => {
    item.addEventListener('click', () => switchView(item.dataset.view));
  });

  // Encerramento de modal via clique na camada escura
  DOM.modalOverlay().addEventListener('click', function(e) {
    if (e.target === this) {
      window.closeModal();
    }
  });
});
