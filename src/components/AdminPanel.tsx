/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, SystemLog, AppConfig, SystemStats } from '../types';
import {
  Shield,
  Users,
  CreditCard,
  Settings,
  Terminal,
  Activity,
  Crown,
  Trash2,
  Sliders,
  Check,
  RefreshCw,
  Search,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

interface AdminPanelProps {
  adminEmail: string;
  onUpdateConfig: (config: Partial<AppConfig>) => Promise<boolean>;
  onUpdateUserSubscription: (userId: string, subscription: 'free' | 'premium', planId?: string) => Promise<boolean>;
  onDeleteUser: (userId: string) => Promise<boolean>;
}

export default function AdminPanel({
  adminEmail,
  onUpdateConfig,
  onUpdateUserSubscription,
  onDeleteUser,
}: AdminPanelProps) {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLogType, setSelectedLogType] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Editable config fields
  const [dailyLimit, setDailyLimit] = useState(3);
  const [monthlyPrice, setMonthlyPrice] = useState(9);
  const [yearlyPrice, setYearlyPrice] = useState(79);
  const [sandboxMode, setSandboxMode] = useState(true);

  const fetchAdminData = async () => {
    setIsLoading(true);
    try {
      // Headers specifying admin email and session token
      const adminToken = localStorage.getItem('docu_admin_token') || '';
      const headers = {
        'X-User-Email': adminEmail,
        'X-Admin-Token': adminToken,
        'Content-Type': 'application/json'
      };

      // Fetch stats
      const statsRes = await fetch('/api/admin/stats', { headers });
      const statsData = await statsRes.json();
      if (!statsRes.ok) throw new Error(statsData.error || 'Failed to fetch admin stats');
      setStats(statsData);
      setConfig(statsData.config);
      setDailyLimit(statsData.config.dailyFreeLimit);
      setMonthlyPrice(statsData.config.monthlyPrice);
      setYearlyPrice(statsData.config.yearlyPrice);
      setSandboxMode(statsData.config.sandboxMode);

      // Fetch users
      const usersRes = await fetch('/api/admin/users', { headers });
      const usersData = await usersRes.json();
      setUsers(usersData.users || []);

      // Fetch logs
      const logsRes = await fetch('/api/admin/logs', { headers });
      const logsData = await logsRes.json();
      setLogs(logsData.logs || []);

    } catch (err) {
      console.error('Error fetching administrative details:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    setSaveSuccess(false);
    try {
      const success = await onUpdateConfig({
        dailyFreeLimit: Number(dailyLimit),
        sandboxMode,
        monthlyPrice: Number(monthlyPrice),
        yearlyPrice: Number(yearlyPrice),
      });
      if (success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        fetchAdminData();
      }
    } catch (err) {
      alert('Failed to update SaaS configurations');
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleToggleSubscription = async (userToModify: User) => {
    const nextSub = userToModify.subscription === 'premium' ? 'free' : 'premium';
    const planId = nextSub === 'premium' ? 'monthly' : undefined;
    const success = await onUpdateUserSubscription(userToModify.id, nextSub, planId);
    if (success) {
      fetchAdminData();
    }
  };

  const handleDelete = async (userId: string, name: string) => {
    if (window.confirm(`Are you absolutely sure you want to delete user ${name}? This action is irreversible.`)) {
      const success = await onDeleteUser(userId);
      if (success) {
        fetchAdminData();
      }
    }
  };

  // Filtered lists
  const filteredUsers = users.filter(
    u => u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLogs = logs.filter(log => selectedLogType === 'all' || log.type === selectedLogType);

  if (isLoading && !stats) {
    return (
      <div id="admin-loader" className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div id="admin-panel" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Title */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 mb-8">
        <div>
          <h1 className="font-sans text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl flex items-center gap-2">
            <Shield className="h-7 w-7 text-blue-600" />
            Administrative SaaS Console
          </h1>
          <p className="mt-1 text-sm text-slate-400 font-sans">
            Platform monitoring, configuration overrides, sandbox simulation controls, and transaction logging.
          </p>
        </div>
        <button
          onClick={fetchAdminData}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Stats
        </button>
      </div>

      {/* Grid of aggregated stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Users className="h-5 w-5 text-blue-500" />
            <p className="mt-3 text-2xl font-extrabold text-slate-850 font-mono">{stats.totalUsers}</p>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Accounts</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Crown className="h-5 w-5 text-amber-500" />
            <p className="mt-3 text-2xl font-extrabold text-slate-850 font-mono">{stats.totalPremiumUsers}</p>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Premium Users</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <CreditCard className="h-5 w-5 text-emerald-500" />
            <p className="mt-3 text-2xl font-extrabold text-slate-850 font-mono">${stats.totalRevenue.toFixed(2)}</p>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Simulated Revenue</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Activity className="h-5 w-5 text-indigo-500" />
            <p className="mt-3 text-2xl font-extrabold text-slate-850 font-mono">{stats.totalOperations}</p>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Operations</p>
          </div>
        </div>
      )}

      {/* Main Core Rows */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Row 1: Users Listing Table */}
        <div className="lg:col-span-2 space-y-8">
          {/* User Directory */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-800 font-sans">Registered Users</h3>
                <p className="text-xs text-slate-400">Manage client tiers and check active operations counts</p>
              </div>

              {/* Search */}
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="Search user email or name..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition w-full sm:w-60"
                />
                <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3">User</th>
                    <th className="py-3">Tier</th>
                    <th className="py-3 text-center">Daily Actions</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredUsers.map((user, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition">
                      <td className="py-3">
                        <div>
                          <p className="font-bold text-slate-700">{user.name}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{user.email}</p>
                        </div>
                      </td>
                      <td className="py-3">
                        {user.subscription === 'premium' ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-805 border border-amber-200/60">
                            <Crown className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                            Premium
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-md bg-slate-50 px-2 py-0.5 text-[9px] font-bold text-slate-500 border border-slate-200">
                            Free Plan
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-center font-bold text-slate-600 font-mono">
                        {user.dailyUsageCount}
                      </td>
                      <td className="py-3 text-right space-x-2">
                        <button
                          onClick={() => handleToggleSubscription(user)}
                          title="Toggle subscription"
                          className={`rounded px-2.5 py-1 text-[10px] font-bold border transition cursor-pointer ${
                            user.subscription === 'premium'
                              ? 'bg-red-55 text-red-700 border-red-200 hover:bg-red-100'
                              : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                          }`}
                        >
                          {user.subscription === 'premium' ? 'Downgrade' : 'Upgrade Premium'}
                        </button>
                        <button
                          onClick={() => handleDelete(user.id, user.name)}
                          disabled={user.email === adminEmail}
                          title="Delete user profile"
                          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 transition disabled:opacity-40 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* System event logs console */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-sm text-slate-100">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Terminal className="h-5 w-5 text-blue-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-150">Live Event Logging Stream</h3>
                  <p className="text-[10px] text-slate-400">Audits logins, billing transactions, and tool executions</p>
                </div>
              </div>

              {/* Log filter */}
              <div className="flex gap-1 text-[10px] font-bold">
                {['all', 'auth', 'tool', 'billing', 'admin'].map(type => (
                  <button
                    key={type}
                    onClick={() => setSelectedLogType(type)}
                    className={`rounded px-2.5 py-1 uppercase tracking-wide transition cursor-pointer ${
                      selectedLogType === type
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Scroll console box */}
            <div className="h-64 overflow-y-auto font-mono text-[11px] space-y-2 bg-slate-950 p-4 rounded-xl border border-slate-800">
              {filteredLogs.length === 0 ? (
                <div className="text-center text-slate-500 py-12 font-sans">
                  No logged events match current filter guidelines.
                </div>
              ) : (
                filteredLogs.map((log, idx) => {
                  let colorClass = 'text-slate-400';
                  if (log.type === 'billing') colorClass = 'text-emerald-400';
                  if (log.type === 'auth') colorClass = 'text-blue-400';
                  if (log.type === 'admin') colorClass = 'text-red-400';
                  if (log.type === 'tool') colorClass = 'text-amber-400';

                  return (
                    <div key={idx} className="flex items-start gap-1">
                      <span className="text-slate-600">[{new Date(log.createdAt).toLocaleTimeString()}]</span>
                      <span className={`font-bold ${colorClass}`}>[{log.type.toUpperCase()}]</span>
                      <span className="text-slate-300 leading-relaxed">{log.message}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Row 2: SaaS Settings & Tool usage metrics */}
        <div className="space-y-8">
          {/* SaaS Configurations */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5 font-sans">
              <Sliders className="h-4.5 w-4.5 text-blue-500" />
              SaaS Parameter Tuning
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Configure platform boundaries instantly</p>

            <form onSubmit={handleSaveConfig} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600">Daily Free Actions Limit</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={dailyLimit}
                  onChange={e => setDailyLimit(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600">Monthly Pro Pricing ($ USD)</label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={monthlyPrice}
                  onChange={e => setMonthlyPrice(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600">Yearly Pro Pricing ($ USD)</label>
                <input
                  type="number"
                  min="1"
                  max="5000"
                  value={yearlyPrice}
                  onChange={e => setYearlyPrice(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>

              {/* Sandbox mode toggle */}
              <div className="pt-2">
                <label className="relative flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sandboxMode}
                    onChange={e => setSandboxMode(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <span className="block text-xs font-bold text-slate-600">Sandbox Trial Mode</span>
                    <span className="block text-[10px] text-slate-400">Simulates payment gateways without physical charges</span>
                  </div>
                </label>
              </div>

              {saveSuccess && (
                <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-700 border border-emerald-200/50 font-semibold">
                  <CheckCircle className="h-4 w-4" />
                  <span>SaaS Configurations saved successfully.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSavingConfig}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-xs font-bold text-white shadow hover:shadow-md transition cursor-pointer"
              >
                {isSavingConfig ? 'Saving Params...' : 'Apply Modifications'}
              </button>
            </form>
          </div>

          {/* Popular Tools Metric indicator */}
          {stats && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-800 mb-4 font-sans">Popular Tools Breakdown</h3>
              <div className="space-y-4">
                {(Object.entries(stats.toolUsageBreakdown) as [string, number][]).map(([tool, count]) => {
                  const maxCount = Math.max(...(Object.values(stats.toolUsageBreakdown) as number[]), 1);
                  const percentage = Math.round((count / maxCount) * 100);

                  return (
                    <div key={tool}>
                      <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1">
                        <span>{tool}</span>
                        <span className="font-extrabold text-slate-805 font-mono">{count} uses</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                        <div
                          className="h-full bg-blue-500 transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
