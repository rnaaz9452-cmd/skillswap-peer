import React, { useMemo, useState } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  Download,
  ShieldCheck,
  Filter,
} from 'lucide-react';
import { STARTING_CREDITS } from '../config';
import { WalletSummary } from '../engine/skillSwapEngine';
import { Member, TransactionType } from '../types';
import { exportTransactionsToCsv, formatDateTime } from '../utils/formatters';

interface WalletViewProps {
  activeMember: Member;
  wallet: WalletSummary;
}

export const WalletView: React.FC<WalletViewProps> = ({ activeMember, wallet }) => {
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'All'>('All');

  const filteredTransactions = useMemo(() => {
    if (typeFilter === 'All') return wallet.transactions;
    return wallet.transactions.filter((tx) => tx.type === typeFilter);
  }, [wallet.transactions, typeFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Credit Wallet & Ledger
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Transparent time-credit accounting for <strong className="text-slate-800 dark:text-slate-200">{activeMember.name}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportTransactionsToCsv(wallet.transactions, activeMember.name)}
          disabled={wallet.transactions.length === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Download className="h-4 w-4 text-indigo-500" />
          Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-600/15 to-violet-600/10 p-5">
          <div className="flex items-center justify-between text-indigo-600 dark:text-indigo-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Current Balance</span>
            <Wallet className="h-5 w-5" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
            {wallet.balance} <span className="text-sm font-medium text-slate-500">credits</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Starting: {STARTING_CREDITS} cr
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5">
          <div className="flex items-center justify-between text-emerald-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Earned</span>
            <TrendingUp className="h-5 w-5" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
            +{wallet.totalEarned}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            From mentoring & refunds
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5">
          <div className="flex items-center justify-between text-rose-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Spent</span>
            <TrendingDown className="h-5 w-5" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
            -{wallet.totalSpent}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            On booked sessions
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5">
          <div className="flex items-center justify-between text-sky-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Transactions</span>
            <Receipt className="h-5 w-5" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
            {wallet.transactionCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Verified ledger entries
          </p>
        </div>
      </div>

      {/* Accounting Invariant Notice */}
      <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>
          <strong>Ledger Verified:</strong> Starting Credits ({STARTING_CREDITS}) + Net Transactions (
          {wallet.totalEarned - wallet.totalSpent >= 0 ? '+' : ''}
          {wallet.totalEarned - wallet.totalSpent}) = <strong>{wallet.balance} Credits</strong>
        </span>
      </div>

      {/* Ledger Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 overflow-hidden shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Transaction Ledger
          </h3>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            {(['All', 'Booking', 'Refund', 'Earning'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  typeFilter === t
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No transactions found for this filter yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Transaction ID</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Description</th>
                  <th className="px-5 py-3 font-semibold">Session ID</th>
                  <th className="px-5 py-3 font-semibold">Date & Time</th>
                  <th className="px-5 py-3 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {tx.id}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${
                          tx.type === 'Earning'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : tx.type === 'Refund'
                            ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-800 dark:text-slate-200">
                      {tx.description}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {tx.sessionId}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDateTime(tx.timestamp)}
                    </td>
                    <td
                      className={`px-5 py-3.5 text-right font-bold whitespace-nowrap ${
                        tx.amount > 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
