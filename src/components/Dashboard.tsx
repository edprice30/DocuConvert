/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User, ToolHistoryItem } from '../types';
import { Crown, HardDrive, CheckCircle2, History, CreditCard, Receipt, FileText, ArrowUpRight, Ban } from 'lucide-react';

interface DashboardProps {
  user: User;
  history: ToolHistoryItem[];
  dailyFreeLimit: number;
  onUpgradeTrigger: () => void;
  onCancelSubscription: () => Promise<boolean>;
}

export default function Dashboard({
  user,
  history,
  dailyFreeLimit,
  onUpgradeTrigger,
  onCancelSubscription,
}: DashboardProps) {
  // Filter history for current user
  const userHistory = history
    .filter((h) => h.userId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Aggregate stats
  const totalProcessed = userHistory.length;
  const totalSize = userHistory.reduce((acc, h) => acc + (h.fileSize || 0), 0);
  const sizeFormatted =
    totalSize > 1024 * 1024
      ? (totalSize / (1024 * 1024)).toFixed(1) + ' MB'
      : (totalSize / 1024).toFixed(1) + ' KB';

  // Generate simulated billing items
  const mockBillingInvoices = [
    {
      id: 'inv_1234',
      plan: user.subscriptionPlanId === 'yearly' ? 'Yearly Premium Plan' : 'Monthly Premium Plan',
      amount: user.subscriptionPlanId === 'yearly' ? 79.0 : 9.0,
      date: user.lastUsedAt ? new Date(user.lastUsedAt).toLocaleDateString() : new Date().toLocaleDateString(),
      status: 'Paid',
    }
  ];

  const handleCancel = async () => {
    if (window.confirm('Are you sure you want to cancel your Premium subscription? You will lose unlimited tool access immediately.')) {
      await onCancelSubscription();
    }
  };

  return (
    <div id="user-dashboard" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Overview Greeting */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-sans text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
            Welcome, {user.name || user.email}!
          </h1>
          <p className="mt-1 text-sm text-slate-500 font-sans">
            Monitor your conversion audits, simulated billing invoice summaries, and tier privileges.
          </p>
        </div>

        {/* Upgrade/Manage CTA */}
        {user.subscription === 'free' ? (
          <button
            onClick={onUpgradeTrigger}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-md hover:shadow-lg transition cursor-pointer"
          >
            <Crown className="h-4 w-4 fill-amber-300 text-amber-300" />
            Upgrade to Premium Unlimited
          </button>
        ) : (
          <button
            onClick={handleCancel}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100 transition cursor-pointer"
          >
            <Ban className="h-4 w-4" />
            Cancel Subscription
          </button>
        )}
      </div>

      {/* Grid Layout */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Side: Stats & Metrics */}
        <div className="space-y-6 lg:col-span-1">
          {/* Status Panel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800">Current Plan Status</h3>
            <div className="mt-4 flex items-center gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                user.subscription === 'premium' ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'bg-slate-100 text-slate-500'
              }`}>
                <Crown className={`h-6 w-6 ${user.subscription === 'premium' ? 'fill-amber-500' : ''}`} />
              </div>
              <div>
                <p className="font-sans text-lg font-extrabold text-slate-800">
                  {user.subscription === 'premium' ? 'Premium Unlimited' : 'Standard Free'}
                </p>
                <p className="text-xs text-slate-400 font-medium">
                  {user.subscription === 'premium' ? 'Billing cycle: Active' : 'Daily limit active'}
                </p>
              </div>
            </div>

            {/* Free Usage Progress */}
            {user.subscription === 'free' && (
              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="flex justify-between text-xs font-bold text-slate-600 mb-2">
                  <span>Daily Free Actions Used</span>
                  <span className="text-blue-600">{user.dailyUsageCount} / {dailyFreeLimit}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-300"
                    style={{ width: `${Math.min((user.dailyUsageCount / dailyFreeLimit) * 100, 100)}%` }}
                  />
                </div>
                <p className="mt-2.5 text-[11px] text-slate-400 leading-relaxed font-sans font-medium">
                  Need more? Premium subscribers enjoy unrestricted operations and larger uploads.
                </p>
              </div>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <CheckCircle2 className="h-5 w-5 text-blue-500" />
              <p className="mt-3 text-2xl font-extrabold text-slate-800 font-mono">{totalProcessed}</p>
              <p className="text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-wider">Operations</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <HardDrive className="h-5 w-5 text-emerald-500" />
              <p className="mt-3 text-2xl font-extrabold text-slate-800 font-mono">{sizeFormatted}</p>
              <p className="text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-wider">Processed</p>
            </div>
          </div>

          {/* Billing & Simulated Invoices */}
          {user.subscription === 'premium' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Receipt className="h-4.5 w-4.5 text-slate-400" />
                <h3 className="text-sm font-bold text-slate-800">Simulated Billing Invoices</h3>
              </div>
              <div className="space-y-3">
                {mockBillingInvoices.map((inv, idx) => (
                  <div key={idx} className="flex items-center justify-between border-b border-slate-100 pb-3 text-xs last:border-0 last:pb-0 font-sans">
                    <div>
                      <p className="font-bold text-slate-700">{inv.plan}</p>
                      <p className="text-[10px] text-slate-400 font-medium">{inv.date} &bull; {inv.id}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-800">${inv.amount.toFixed(2)}</p>
                      <span className="inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 border border-emerald-100">
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Tool History Log */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
              <History className="h-5 w-5 text-slate-400" />
              <div>
                <h3 className="text-base font-bold text-slate-800">Conversion Operations History</h3>
                <p className="text-xs text-slate-400 font-sans">Auditing of your converted documents</p>
              </div>
            </div>

            {userHistory.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-slate-200" />
                <h4 className="mt-4 font-sans text-sm font-bold text-slate-700">No tools used yet</h4>
                <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto font-sans">
                  Launch the conversions workspace and upload your files to populate your dashboard history logs.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3">Operation / File</th>
                      <th className="py-3">Size</th>
                      <th className="py-3">Status</th>
                      <th className="py-3">Processed At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-sans">
                    {userHistory.map((item, idx) => {
                      const fSize = item.fileSize || 0;
                      const sizeStr = fSize === 0 ? 'N/A' : fSize > 1024 * 1024 
                        ? (fSize / (1024 * 1024)).toFixed(1) + ' MB'
                        : (fSize / 1024).toFixed(1) + ' KB';

                      return (
                        <tr key={idx} className="hover:bg-slate-50/50 transition">
                          <td className="py-3.5 pr-4">
                            <div className="flex items-center gap-2">
                              <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold shrink-0 ${
                                item.toolType.includes('PDF') 
                                  ? 'bg-red-50 text-red-700 border border-red-100' 
                                  : 'bg-blue-50 text-blue-700 border border-blue-100'
                              }`}>
                                {item.toolType}
                              </span>
                              <span className="font-semibold text-slate-700 truncate max-w-[200px]" title={item.fileName}>
                                {item.fileName}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 text-slate-500 font-mono">
                            {sizeStr}
                          </td>
                          <td className="py-3.5">
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-100">
                              <span className="h-1 w-1 rounded-full bg-emerald-500" />
                              Success
                            </span>
                          </td>
                          <td className="py-3.5 text-slate-400 font-mono">
                            {new Date(item.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
