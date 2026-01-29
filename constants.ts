
export const CATEGORIES = [
  'Alimentação',
  'Moradia',
  'Transporte',
  'Lazer',
  'Saúde',
  'Educação',
  'Investimentos',
  'Outros'
];

export const INITIAL_TRANSACTIONS = [
  { id: '1', date: '2023-10-25', description: 'Salário Mensal', amount: 5000, category: 'Outros', type: 'INCOME' },
  { id: '2', date: '2023-10-26', description: 'Supermercado', amount: 450.50, category: 'Alimentação', type: 'EXPENSE' },
  { id: '3', date: '2023-10-27', description: 'Aluguel', amount: 1200, category: 'Moradia', type: 'EXPENSE' },
  { id: '4', date: '2023-10-28', description: 'Academia', amount: 150, category: 'Saúde', type: 'EXPENSE' },
];

export const INITIAL_BUDGETS = [
  { category: 'Alimentação', limit: 800, spent: 450.50 },
  { category: 'Lazer', limit: 300, spent: 0 },
  { category: 'Transporte', limit: 400, spent: 0 },
];
