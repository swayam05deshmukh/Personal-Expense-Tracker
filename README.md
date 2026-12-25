# FinFlow — Personal Expense Tracker

A responsive, modern Personal Expense Tracker built with **React 19**, **Vite**, **React Router DOM**, **Recharts**, **Lucide React**, and plain **CSS3**. All transactions, monthly budgets, and user preferences persist locally using **LocalStorage**.

## Features

- **Authentication & Multi-Account Workspaces (Simulated)**:
  - **Landing Page**, **Sign Up**, and **Sign In** screens with form validation, password requirements, Show/Hide password toggle, Remember Me (`localStorage` vs `sessionStorage`), duplicate email prevention, and loading states.
  - **Protected Routes**: Unauthenticated users can only access `/`, `/signin`, and `/signup`; authenticated users are routed to `/dashboard`, `/transactions`, `/analytics`, and `/settings`.
  - **User-Specific Storage**: Each registered account stores its own isolated transactions, budgets, and preferences under user-scoped keys (`finflow_user_<userId>_*`).
  - *Note*: Authentication is simulated client-side using LocalStorage strictly for portfolio demonstration and is not production-secure.
- **Dashboard**: Real-time Total Balance, Total Income, Total Expenses, Monthly Savings cards, monthly Income vs Expense bar chart, Expense Breakdown pie chart, recent transactions list, monthly budget progress bars, and warning/exceeded alerts (80% & 100%).
- **Transactions Management**: Full CRUD with modal add/edit form, input validation, search by title, filter by type/category/date range, sort by newest/oldest/amount, filtered totals summary, and delete confirmation dialog.
- **Financial Analytics**: Interactive Recharts visualizations for monthly income vs expenses, category-wise breakdown, monthly spending trends, savings trend, highest spending category, average monthly expenses, and date-range / specific month filters.
- **Budget Management**: Overall monthly expense budget and individual category budgets with utilization progress bars, remaining amounts, and automatic 80% warning and 100% exceeded notifications.
- **Settings**: Editable user profile name & email, currency selection (INR ₹ default, USD $, EUR €), light and dark themes, clear all transactions option, and reset application data option.
- **Demo Data**: Automatically populates realistic sample INR transactions on first launch only—never overwrites user changes on reload.

## Tech Stack

- React 19 + Vite
- JavaScript (ES6+)
- React Router DOM
- Plain CSS3 (CSS Custom Properties for Light & Dark themes)
- Lucide React Icons
- Recharts
- LocalStorage Persistence

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Project Structure

```text
src/
  components/
    BudgetCard.jsx
    BudgetModal.jsx
    ConfirmationModal.jsx
    EmptyState.jsx
    ExpenseChart.jsx
    Header.jsx
    IncomeExpenseChart.jsx
    SavingsTrendChart.jsx
    Sidebar.jsx
    SummaryCard.jsx
    ToastContainer.jsx
    TransactionForm.jsx
    TransactionTable.jsx
  context/
    AuthContext.jsx
    ExpenseContext.jsx
  pages/
    Analytics.jsx
    Dashboard.jsx
    Landing.jsx
    Settings.jsx
    SignIn.jsx
    SignUp.jsx
    Transactions.jsx
  utils/
    authStorage.js
    calculations.js
    constants.js
    demoData.js
    formatCurrency.js
    storage.js
  App.jsx
  index.css
  main.jsx
```

## Deployment (Vercel)

1. Push this repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com/).
3. Vercel automatically detects Vite (`npm run build` / `dist` output). `vercel.json` is preconfigured for React Router SPA rewrites.
