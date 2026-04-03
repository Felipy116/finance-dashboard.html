# 💰 FinFlow — Dashboard de Finanças Pessoais

![Preview do Projeto](./preview.png)

> **FinFlow** é um dashboard financeiro completo focado em proporcionar uma visão clara e objetiva da sua saúde financeira através de gráficos iterativos, categorização inteligente e monitoramento de transações.

---

## ✨ Funcionalidades Principais

- 📊 **Dashboards Dinâmicos**: Gráficos de barras para tendências mensais e gráficos de pizza para análise de categorias (via Chart.js).
- 💸 **Gestão de Fluxo**: Controle completo de entradas e saídas com filtragem por mês.
- 📂 **Categorização Inteligente**: Organize seus gastos em categorias pré-definidas (Moradia, Alimentação, Lazer, etc).
- 🕒 **Histórico de Transações**: Lista detalhada e editável de todos os seus registros financeiros.
- 💎 **Premium UI Design**: Interface inspirada em dashboards modernos com Glassmorphism e temas de cores harmônicos.
- 💾 **SPA (Single Page Application)**: Navegação fluida entre Dashboard, Transações e Categorias sem recarregamento de página.

---

## 🛠️ Tecnologias Utilizadas

Este projeto foi construído com foco em **Clean Code** e **Performance**:

- **HTML5**: Estrutura semântica para melhor SEO e acessibilidade.
- **CSS3 (Advanced)**: Variáveis CSS, Flexbox/Grid e efeitos visuais premium.
- **JavaScript Moderno**:
  - Padrões de projeto (State Management, Service Layer).
  - Manipulação de DOM otimizada.
  - Integração com **Chart.js** para visualizações de dados.
- **Responsividade**: Layout adaptável para diferentes tamanhos de tela.

---

## 🚀 Como Executar

### 1. Clonar o repositório
```bash
git clone https://github.com/Felipy116/dashboard-financas.git
```

### 2. Abrir o projeto
Basta abrir o arquivo `index.html` em qualquer navegador moderno.

---

## 📂 Arquitetura de Código

O projeto segue princípios de **SRP (Single Responsibility Principle)**:

- `AppState`: Gerencia o estado global (memória volátil) da aplicação.
- `TransactionService`: Lógica de negócio (cálculos, filtros e CRUD).
- `UIRenderer`: Responsável exclusivamente pela manipulação de DOM e exibição de dados.
- `ChartPluginsConfig`: Configurações centralizadas para os gráficos.

---

## 📄 Licença

Este projeto está sob a licença MIT.

---

<p align="center">Desenvolvido com dedicação por <strong>Felipy Aguiar</strong></p>
"# finance-dashboard.html" 
