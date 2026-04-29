import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Target, Trash2, Calendar, DollarSign } from 'lucide-react';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const getLocalMonth = () => {
    return new Date().toISOString().slice(0, 7);
  };

  const [newBudget, setNewBudget] = useState({
    amount: '',
    month: getLocalMonth()
  });

  const fetchBudgets = async () => {
    try {
      const response = await api.get('/budgets');
      console.log('Fetched budgets data:', response.data);
      const data = response.data;
      setBudgets(Array.isArray(data) ? data : (data ? [data] : []));
    } catch (error) {
      console.error("Error fetching budgets", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    try {
      await api.post('/budgets', newBudget);
      fetchBudgets();
      setNewBudget({ ...newBudget, amount: '' });
    } catch (error) {
      console.error("Error saving budget", error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await api.delete(`/budgets/${id}`);
        // Refresh budgets after deletion to sync with server
        fetchBudgets();
      } catch (error) {
        console.error("Error deleting budget", error);
      }
    }
  };

  // Helper to format YYYY-MM to readable month year
  const formatMonth = (monthStr) => {
    if (!monthStr) return "N/A";
    const parts = (monthStr || "").split('-');
    if (parts.length < 2) return "N/A";
    const [year, month] = parts;
    const date = new Date(year, month - 1);
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Budgets</h1>
        <p className="text-gray-400 mt-2">Set monthly spending limits</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Set Budget Form */}
        <div className="card lg:col-span-1 h-fit bg-gray-800/50 border-primary-500/30">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary-500" />
            Set Monthly Budget
          </h3>
          <form onSubmit={handleSaveBudget} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Month</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="month"
                  required
                  className="input-field pl-10"
                  value={newBudget.month}
                  onChange={(e) => setNewBudget({...newBudget, month: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Budget Amount</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="number"
                  step="0.01"
                  required
                  className="input-field pl-10"
                  placeholder="0.00"
                  value={newBudget.amount}
                  onChange={(e) => setNewBudget({...newBudget, amount: e.target.value})}
                />
              </div>
            </div>

            <button type="submit" className="w-full btn-primary">
              Save Budget
            </button>
          </form>
        </div>

        {/* Budgets List */}
        <div className="card lg:col-span-2">
          <h3 className="text-xl font-semibold text-white mb-6">Budget History</h3>
          <div className="overflow-hidden">
            {Array.isArray(budgets) && budgets.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(Array.isArray(budgets) ? budgets : []).map((budget) => (
                  <div key={budget.id} className="bg-dark-bg p-5 rounded-lg border border-gray-800 flex justify-between items-center group">
                    <div>
                      <p className="text-gray-400 text-sm font-medium">{formatMonth(budget.month)}</p>
                      <p className="text-2xl font-bold text-white mt-1">${budget?.amount ? Number(budget.amount).toFixed(2) : "0.00"}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(budget.id)}
                      className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete Budget"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500 border border-dashed border-gray-800 rounded-lg">
                <Target className="w-12 h-12 mx-auto mb-3 text-gray-600" />
                <p>No budgets set yet.</p>
                <p className="text-sm mt-1">Set a budget to start tracking your spending.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Budgets;
