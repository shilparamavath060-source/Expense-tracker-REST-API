/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MockDatabase, Transaction } from '../types';
import { Database, Table, Coins, UserCircle, RefreshCw, Plus, Check, AlertCircle } from 'lucide-react';

interface LiveDatabaseProps {
  db: MockDatabase;
  onReset: () => void;
  onUpdateDb?: (newDb: MockDatabase) => void;
}

export const LiveDatabase: React.FC<LiveDatabaseProps> = ({ db, onReset, onUpdateDb }) => {
  // Add new transaction simulation states
  const [showAddForm, setShowAddForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('3'); // Food default
  const [txType, setTxType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateDb) return;

    setErrorMsg('');
    setSuccessMsg('');

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('Enter a valid amount greater than 0.');
      return;
    }

    if (!description.trim()) {
      setErrorMsg('Please enter a description.');
      return;
    }

    const nextId = db.transactions.length > 0 
      ? Math.max(...db.transactions.map(t => t.id)) + 1 
      : 1;

    const newTx: Transaction = {
      id: nextId,
      amount: parsedAmount,
      description: description.trim(),
      type: txType,
      categoryId: parseInt(categoryId),
      userId: db.currentUserId || 1,
      date: new Date().toISOString().split('T')[0]
    };

    onUpdateDb({
      ...db,
      transactions: [newTx, ...db.transactions]
    });

    // Reset Form & Show Success Message
    setAmount('');
    setDescription('');
    setSuccessMsg('INSERT INTO transactions table successful!');
    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  // Calculate stats
  const totalIncome = db.transactions
    .filter(t => t.userId === (db.currentUserId || 1) && t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = db.transactions
    .filter(t => t.userId === (db.currentUserId || 1) && t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col h-full shadow-sm">
      <div className="bg-white p-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-green-600" />
          <h3 className="font-sans font-bold text-sm text-slate-900 tracking-tight animate-fadeIn">
            PostgreSQL Database Console
          </h3>
          <span className="bg-green-100 text-green-700 text-[10px] uppercase font-mono px-2 py-0.5 rounded border border-green-200">
            Connected (Live)
          </span>
        </div>
        <div className="flex items-center gap-2">
          {onUpdateDb && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg transition-all font-bold ${
                showAddForm 
                  ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200' 
                  : 'bg-green-600 hover:bg-green-700 text-white shadow-sm'
              }`}
              title="Add a custom transaction directly inside PostgreSQL database"
            >
              <Plus className={`w-3.5 h-3.5 transition-transform duration-300 ${showAddForm ? 'rotate-45' : ''}`} />
              {showAddForm ? 'Close' : 'Add Tx'}
            </button>
          )}
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-green-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors font-semibold"
            title="Reset PostgreSQL Database to Initial State"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset DB
          </button>
        </div>
      </div>

      {/* Database Quick Stats */}
      <div className="grid grid-cols-3 bg-slate-50 border-b border-slate-200">
        <div className="p-3.5 flex flex-col items-center justify-center">
          <span className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Total Income</span>
          <span className="font-mono text-green-600 font-extrabold text-xs mt-0.5">
            +${totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="p-3.5 flex flex-col items-center justify-center border-x border-slate-200">
          <span className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Total Expense</span>
          <span className="font-mono text-rose-600 font-extrabold text-xs mt-0.5">
            -${totalExpense.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="p-3.5 flex flex-col items-center justify-center">
          <span className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Net Balance</span>
          <span className={`font-mono font-black text-xs mt-0.5 ${balance >= 0 ? 'text-green-600' : 'text-rose-600'}`}>
            ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Live Table Views */}
      <div className="p-4 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
        {/* Quick Add Transaction Form (Expandable) */}
        {showAddForm && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3.5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-[11px] font-sans font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 matches-ignore">
                <Plus className="w-3.5 h-3.5 text-green-600 animate-pulse" />
                Quick Insert SQL Row (transactions)
              </span>
              <span className="text-[9px] font-mono text-slate-400 bg-slate-200/50 px-1.5 py-0.5 rounded border border-slate-300/30">
                Mock PostgreSQL
              </span>
            </div>

            <form onSubmit={handleAddTransaction} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase font-mono font-bold text-slate-400 mb-1">Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 24.99"
                    className="w-full text-xs font-mono bg-white border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-green-500 outline-none text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono font-bold text-slate-400 mb-1">Type</label>
                  <div className="flex bg-slate-200/60 p-0.5 rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        setTxType('EXPENSE');
                        setCategoryId('3'); // Food/Dining
                      }}
                      className={`flex-1 text-center py-1 text-[10px] font-bold rounded-md transition-all ${
                        txType === 'EXPENSE' 
                          ? 'bg-rose-600 text-white shadow-xs' 
                          : 'text-slate-600 hover:text-slate-800'
                      }`}
                    >
                      Expense
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTxType('INCOME');
                        setCategoryId('1'); // Salary
                      }}
                      className={`flex-1 text-center py-1 text-[10px] font-bold rounded-md transition-all ${
                        txType === 'INCOME' 
                          ? 'bg-green-600 text-white shadow-xs' 
                          : 'text-slate-600 hover:text-slate-800'
                      }`}
                    >
                      Income
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase font-mono font-bold text-slate-400 mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full text-xs font-sans bg-white border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-green-500 outline-none text-slate-800"
                  >
                    {db.categories
                      .filter(c => c.type === txType)
                      .map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono font-bold text-slate-400 mb-1">Description</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Sushi lunch"
                    className="w-full text-xs font-sans bg-white border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-green-500 outline-none text-slate-800"
                    required
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-center gap-1.5 p-2 bg-rose-50 text-rose-700 rounded-lg text-[10px] font-medium border border-rose-100">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2 bg-slate-900 text-white rounded-lg text-xs font-sans font-bold hover:bg-slate-800 transition active:scale-[0.99] flex items-center justify-center gap-1 hover:scale-[1.01]"
              >
                <Database className="w-3.5 h-3.5" />
                EXECUTE SQL INSERT STATEMENT
              </button>
            </form>
          </div>
        )}

        {successMsg && (
          <div className="flex items-start gap-2.5 p-3 bg-green-50 text-green-800 rounded-xl text-xs font-sans font-bold border border-green-200/80 animate-slideDown">
            <Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="block font-bold">{successMsg}</span>
              <span className="block text-[10px] font-mono text-green-600 font-normal mt-1 leading-relaxed">
                INSERT INTO transactions (amount, description, type, category_id, user_id, date) <br/>
                VALUES ({amount || '0'}, '{description || ''}', '{txType}', {categoryId}, {db.currentUserId || 1}, '{new Date().toISOString().split('T')[0]}');
              </span>
            </div>
          </div>
        )}

        {/* Table: transactions */}
        <div>
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono font-bold mb-2 uppercase tracking-widest">
            <Table className="w-3.5 h-3.5 text-slate-400" />
            <span>Table: transactions</span>
            <span className="text-slate-400 font-normal">({db.transactions.length} rows)</span>
          </div>
          <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
            <table className="w-full text-left font-mono text-[11px] text-slate-600">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[9px] font-bold border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2">id</th>
                  <th className="px-3 py-2">amount</th>
                  <th className="px-3 py-2">description</th>
                  <th className="px-3 py-2">type</th>
                  <th className="px-3 py-2">cat_id</th>
                  <th className="px-3 py-2">user_id</th>
                  <th className="px-3 py-2">date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.transactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-4 text-center text-slate-400 italic">
                      Empty table. Submit POST request to /api/transactions to insert data!
                    </td>
                  </tr>
                ) : (
                  db.transactions.map((tx) => {
                    const category = db.categories.find(c => c.id === tx.categoryId);
                    return (
                      <tr 
                        key={tx.id} 
                        className={`hover:bg-slate-50/50 transition-colors ${
                          tx.userId === db.currentUserId ? 'bg-green-500/5' : ''
                        }`}
                      >
                        <td className="px-3 py-2 text-slate-400 font-bold">{tx.id}</td>
                        <td className={`px-3 py-2 font-bold ${tx.type === 'INCOME' ? 'text-green-600' : 'text-rose-600'}`}>
                          {tx.type === 'INCOME' ? '+' : '-'}${tx.amount.toFixed(2)}
                        </td>
                        <td className="px-3 py-2 text-slate-800 truncate max-w-[120px]" title={tx.description}>
                          {tx.description}
                        </td>
                        <td className="px-3 py-2">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                            tx.type === 'INCOME' ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'
                          }`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <span 
                            className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200" 
                            style={{ borderLeftColor: category?.color, borderLeftWidth: category ? '3px' : '1px' }}
                          >
                            {tx.categoryId} {category ? `(${category.name})` : ''}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-slate-400">{tx.userId}</td>
                        <td className="px-3 py-2 text-slate-400 whitespace-nowrap">{tx.date}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Categories Table */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono font-bold mb-2 uppercase tracking-widest">
              <Coins className="w-3.5 h-3.5 text-slate-400" />
              <span>Table: categories</span>
            </div>
            <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white max-h-[180px] overflow-y-auto">
              <table className="w-full text-left font-mono text-[11px] text-slate-600">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[9px] font-bold border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="px-2 py-1.5">id</th>
                    <th className="px-2 py-1.5">name</th>
                    <th className="px-2 py-1.5">type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50/40">
                      <td className="px-2 py-1 text-slate-400">{cat.id}</td>
                      <td className="px-2 py-1 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full inline-block shrink-0" style={{ backgroundColor: cat.color }} />
                        <span className="text-slate-800 font-medium">{cat.name}</span>
                      </td>
                      <td className="px-2 py-1 text-slate-400 text-[10px]">{cat.type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Users Table */}
          <div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono font-bold mb-2 uppercase tracking-widest">
              <UserCircle className="w-3.5 h-3.5 text-slate-400" />
              <span>Table: users</span>
            </div>
            <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white max-h-[180px] overflow-y-auto">
              <table className="w-full text-left font-mono text-[11px] text-slate-600">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[9px] font-bold border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="px-2 py-1.5">id</th>
                    <th className="px-2 py-1.5">username</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.users.map((usr) => (
                    <tr 
                      key={usr.id} 
                      className={`hover:bg-slate-50/40 ${
                        usr.id === db.currentUserId ? 'bg-green-50 text-green-700' : ''
                      }`}
                    >
                      <td className="px-2 py-1 text-slate-400 font-bold">{usr.id}</td>
                      <td className="px-2 py-1 truncate max-w-[100px] text-slate-800 font-medium" title={usr.email}>
                        {usr.username}
                        {usr.id === db.currentUserId && (
                          <span className="ml-1 text-[9px] bg-green-100 text-green-700 px-1 py-0.5 rounded font-bold border border-green-200/50">
                            Active
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-200 flex items-center justify-between text-[9px] font-mono text-slate-400 uppercase tracking-wider">
        <span>Postgres instance: Local dev_db</span>
        <span>Driver: PostgreSQL JDBC 42.6.0</span>
      </div>
    </div>
  );
};
