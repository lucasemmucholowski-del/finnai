
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Budget } from '../types';

interface BudgetChartProps {
  budgets: Budget[];
}

const BudgetChart: React.FC<BudgetChartProps> = ({ budgets }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-[350px]">
      <h3 className="font-bold text-slate-900 text-lg mb-6">Orçamentos por Categoria</h3>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={budgets} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
          <XAxis type="number" hide />
          <YAxis dataKey="category" type="category" width={100} tick={{ fontSize: 12 }} />
          <Tooltip 
            cursor={{ fill: '#f8fafc' }}
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
          />
          <Bar dataKey="spent" name="Gasto" radius={[0, 4, 4, 0]}>
            {budgets.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.spent > entry.limit ? '#ef4444' : '#6366f1'} />
            ))}
          </Bar>
          <Bar dataKey="limit" name="Limite" fill="#e2e8f0" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BudgetChart;
