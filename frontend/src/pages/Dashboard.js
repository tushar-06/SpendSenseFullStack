import React, { useState, useEffect, useCallback } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import api from '../services/api';
import { Wallet, TrendingUp, TrendingDown, Target } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [expenseRes, budgetRes] = await Promise.all([
        api.get('/expenses'),
        api.get('/budgets')
      ]);
      
      console.log('Dashboard - Expenses data:', expenseRes.data);
      console.log('Dashboard - Budgets data:', budgetRes.data);

      const expData = expenseRes.data;
      setExpenses(Array.isArray(expData) ? expData : (expData ? [expData] : []));

      const budData = budgetRes.data;
      setBudgets(Array.isArray(budData) ? budData : (budData ? [budData] : []));
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div></div>;
  }

  if (!loading && (!Array.isArray(expenses) || !Array.isArray(budgets))) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">No Data Available</div>;
  }

  // Calculate totals
  const currentMonth = new Date().toISOString().slice(0, 7);
  
  const currentMonthExpenses = expenses.filter(e => (e?.date || "").startsWith(currentMonth));
  const totalSpent = currentMonthExpenses.reduce((sum, e) => sum + Number(e?.amount || 0), 0);
  
  // Find current month budget or the latest one available
  let currentBudget = budgets.find(b => b.month === currentMonth);
  if (!currentBudget && budgets.length > 0) {
    // Sort budgets by month descending and pick the first one
    currentBudget = [...budgets].sort((a, b) => b.month.localeCompare(a.month))[0];
  }

  const budgetAmount = currentBudget?.amount || 0;
  const remainingBudget = Math.max(0, budgetAmount - totalSpent);

  // Group expenses by category
  const expensesByCategory = (Array.isArray(currentMonthExpenses) ? currentMonthExpenses : []).reduce((acc, curr) => {
    const cat = curr?.category || "Uncategorized";
    acc[cat] = (acc[cat] || 0) + (Number(curr?.amount) || 0);
    return acc;
  }, {});

  const doughnutData = {
    labels: Object.keys(expensesByCategory),
    datasets: [
      {
        data: Object.values(expensesByCategory),
        backgroundColor: [
          '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'
        ],
        borderWidth: 0,
      },
    ],
  };

  // Group expenses by month for bar chart
  const last6Months = Array.from({length: 6}, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return d.toISOString().substring(0, 7);
  }).reverse();

  const monthlyData = last6Months.map(month => {
    return (Array.isArray(expenses) ? expenses : [])
      .filter(e => (e?.date || "").startsWith(month))
      .reduce((sum, e) => sum + Number(e?.amount || 0), 0);
  });

  const barData = {
    labels: last6Months,
    datasets: [
      {
        label: 'Monthly Expenses',
        data: monthlyData,
        backgroundColor: '#3b82f6',
        borderRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#e2e8f0' }
      }
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 mt-2">Overview of your finances for {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card flex items-center p-6 bg-gradient-to-br from-gray-800 to-gray-900">
          <div className="p-3 rounded-full bg-blue-500/20 text-blue-500 mr-4">
            <Target className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">Monthly Budget</p>
            <p className="text-2xl font-bold text-white">${Number(budgetAmount || 0).toFixed(2)}</p>
          </div>
        </div>

        <div className="card flex items-center p-6 bg-gradient-to-br from-gray-800 to-gray-900">
          <div className="p-3 rounded-full bg-red-500/20 text-red-500 mr-4">
            <TrendingDown className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">Total Spent</p>
            <p className="text-2xl font-bold text-white">${Number(totalSpent || 0).toFixed(2)}</p>
          </div>
        </div>

        <div className="card flex items-center p-6 bg-gradient-to-br from-gray-800 to-gray-900">
          <div className="p-3 rounded-full bg-green-500/20 text-green-500 mr-4">
            <TrendingUp className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">Remaining</p>
            <p className={`text-2xl font-bold ${remainingBudget === 0 && budgetAmount > 0 ? 'text-red-500' : 'text-white'}`}>
              ${Number(remainingBudget || 0).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card h-96">
          <h3 className="text-lg font-medium text-white mb-4">Expenses by Category</h3>
          <div className="h-[300px] flex justify-center">
            {Object.keys(expensesByCategory).length > 0 ? (
              <Doughnut data={doughnutData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#e2e8f0' } } } }} />
            ) : (
              <div className="flex items-center justify-center text-gray-500 w-full">No expenses this month</div>
            )}
          </div>
        </div>

        <div className="card h-96">
          <h3 className="text-lg font-medium text-white mb-4">6-Month Trend</h3>
          <div className="h-[300px]">
             <Bar data={barData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <h3 className="text-lg font-medium text-white mb-4">Recent Transactions</h3>
        {Array.isArray(expenses) && expenses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-800">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {(Array.isArray(expenses) ? expenses : []).slice(0, 5).map((expense) => (
                  <tr key={expense.id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{expense.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {expense?.category || "Uncategorized"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{expense.description}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-400 text-right font-medium">
                      -${expense?.amount ? Number(expense.amount).toFixed(2) : "0.00"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 py-4 text-center">No recent transactions found.</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
