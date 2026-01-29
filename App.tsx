
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Transaction, Budget, TransactionType, AppNotification } from './types';
import { CATEGORIES, INITIAL_TRANSACTIONS, INITIAL_BUDGETS } from './constants';
import { getFinancialAdvice } from './services/geminiService';
import StatCard from './components/StatCard';
import TransactionList from './components/TransactionList';
import BudgetChart from './components/BudgetChart';

// Icons (Simulated Lucide Icons for simplicity within Tailwind classes)
const WalletIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>;
const TrendingUpIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>;
const TrendingDownIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6" /></svg>;
const BellIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
const SparklesIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>;

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS as any);
  const [budgets, setBudgets] = useState<Budget[]>(INITIAL_BUDGETS);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);

  // New Transaction Form State
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: CATEGORIES[0],
    type: TransactionType.EXPENSE,
  });

  const totals = useMemo(() => {
    return transactions.reduce((acc, curr) => {
      if (curr.type === TransactionType.INCOME) acc.income += curr.amount;
      else acc.expense += curr.amount;
      acc.balance = acc.income - acc.expense;
      return acc;
    }, { income: 0, expense: 0, balance: 0 });
  }, [transactions]);

  const addNotification = useCallback((title: string, message: string, type: 'info' | 'warning' | 'success') => {
    const newNotif: AppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      type,
      timestamp: new Date(),
      read: false,
    };
    setNotifications(prev => [newNotif, ...prev]);
  }, []);

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.amount) return;

    const amountNum = parseFloat(formData.amount);
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      description: formData.description,
      amount: amountNum,
      category: formData.category,
      type: formData.type,
    };

    setTransactions(prev => [newTransaction, ...prev]);
    
    // Update budget if it's an expense
    if (formData.type === TransactionType.EXPENSE) {
      setBudgets(prev => prev.map(b => {
        if (b.category === formData.category) {
          const newSpent = b.spent + amountNum;
          if (newSpent > b.limit) {
            addNotification('Limite Atingido!', `Você ultrapassou o orçamento de ${b.category}.`, 'warning');
          }
          return { ...b, spent: newSpent };
        }
        return b;
      }));
    } else {
      addNotification('Receita Adicionada', `R$ ${amountNum} adicionado ao saldo.`, 'success');
    }

    setFormData({
      description: '',
      amount: '',
      category: CATEGORIES[0],
      type: TransactionType.EXPENSE,
    });
    setShowTransactionModal(false);
  };

  const getAiInsight = async () => {
    setIsAiLoading(true);
    try {
      const advice = await getFinancialAdvice(transactions, budgets);
      setAiAdvice(advice);
      addNotification('Novo Insight de IA', 'Sua análise financeira está pronta.', 'info');
    } catch (error) {
      console.error(error);
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    // Initial notifications mock
    setTimeout(() => {
      addNotification('Bem-vindo!', 'Comece adicionando suas transações para receber insights.', 'info');
    }, 1000);
  }, []);

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-2">
              <div className="bg-indigo-600 p-2 rounded-lg text-white">
                <WalletIcon />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900">FinAI</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                className="relative p-2 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
              >
                <BellIcon />
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-2 right-2 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
                )}
              </button>
              <button 
                onClick={() => setShowTransactionModal(true)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
              >
                Nova Transação
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            title="Saldo Total" 
            value={`R$ ${totals.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
            icon={<WalletIcon />} 
            color="blue" 
          />
          <StatCard 
            title="Entradas" 
            value={`R$ ${totals.income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
            icon={<TrendingUpIcon />} 
            color="green" 
          />
          <StatCard 
            title="Saídas" 
            value={`R$ ${totals.expense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
            icon={<TrendingDownIcon />} 
            color="red" 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            <TransactionList transactions={transactions} />
            <BudgetChart budgets={budgets} />
          </div>

          {/* Sidebar Area */}
          <div className="space-y-8">
            {/* AI Assistant Card */}
            <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-xl overflow-hidden relative">
              <div className="relative z-10">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <SparklesIcon />
                  </div>
                  <h3 className="text-lg font-bold">Assistente FinAI</h3>
                </div>
                
                {aiAdvice ? (
                  <div className="text-sm prose prose-invert max-w-none mb-6">
                    <div className="bg-indigo-800/50 p-4 rounded-xl text-indigo-100 italic">
                      {aiAdvice}
                    </div>
                  </div>
                ) : (
                  <p className="text-indigo-200 text-sm mb-6">
                    Deixe a nossa inteligência artificial analisar seus gastos e te dar as melhores dicas para economizar.
                  </p>
                )}

                <button 
                  onClick={getAiInsight}
                  disabled={isAiLoading}
                  className="w-full bg-white text-indigo-900 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isAiLoading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-900"></div>
                  ) : (
                    <>
                      <span>Analisar Agora</span>
                      <SparklesIcon />
                    </>
                  )}
                </button>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl"></div>
              <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl"></div>
            </div>

            {/* Notifications Panel (Inline for mobile, or static sidebar) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-900 text-lg">Notificações</h3>
                {notifications.length > 0 && (
                  <button 
                    onClick={() => setNotifications(notifications.map(n => ({...n, read: true})))}
                    className="text-xs font-medium text-slate-400 hover:text-indigo-600"
                  >
                    Marcar todas lidas
                  </button>
                )}
              </div>
              <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    Nenhuma notificação por enquanto.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-50">
                    {notifications.map((n) => (
                      <div key={n.id} className={`p-4 hover:bg-slate-50 transition-colors ${!n.read ? 'bg-indigo-50/30' : ''}`}>
                        <div className="flex items-start space-x-3">
                          <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                            n.type === 'warning' ? 'bg-red-500' : 
                            n.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
                          }`}></div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{n.title}</p>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{n.message}</p>
                            <p className="text-[10px] text-slate-400 mt-2 uppercase font-medium">
                              {n.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Transaction Modal */}
      {showTransactionModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all animate-in fade-in zoom-in duration-200">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-extrabold text-slate-900">Nova Transação</h2>
                <button onClick={() => setShowTransactionModal(false)} className="text-slate-400 hover:text-slate-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <form onSubmit={handleAddTransaction} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Descrição</label>
                  <input 
                    type="text" 
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Ex: Almoço, Netflix..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Valor (R$)</label>
                    <input 
                      type="number" 
                      required
                      step="0.01"
                      value={formData.amount}
                      onChange={(e) => setFormData({...formData, amount: e.target.value})}
                      placeholder="0,00"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Tipo</label>
                    <select 
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value as TransactionType})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white transition-all"
                    >
                      <option value={TransactionType.EXPENSE}>Saída</option>
                      <option value={TransactionType.INCOME}>Entrada</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Categoria</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white transition-all"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95"
                >
                  Confirmar
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
