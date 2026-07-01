/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User } from '../types';
import { FileText, User as UserIcon, LogOut, Shield, Crown, Activity } from 'lucide-react';

interface NavigationProps {
  user: User | null;
  activeTab: 'landing' | 'tools' | 'dashboard' | 'admin' | 'auth';
  onNavigate: (tab: 'landing' | 'tools' | 'dashboard' | 'admin' | 'auth') => void;
  onLogout: () => void;
  dailyFreeLimit: number;
}

export default function Navigation({
  user,
  activeTab,
  onNavigate,
  onLogout,
  dailyFreeLimit,
}: NavigationProps) {
  return (
    <header id="app-header" className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Branding & Core Navigation */}
        <div className="flex items-center gap-8">
          <div
            id="brand-logo"
            onClick={() => onNavigate('landing')}
            className="flex cursor-pointer items-center gap-2.5 font-sans text-xl font-bold tracking-tight text-slate-800 transition hover:opacity-90"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-100">
              <FileText className="h-5 w-5" />
            </div>
            <span className="hidden sm:inline-block font-sans font-bold tracking-tight text-slate-800">DocuConvert</span>
          </div>

          {/* Nav Items */}
          <nav className="hidden md:flex items-center gap-1.5">
            <button
              id="nav-home"
              onClick={() => onNavigate('landing')}
              className={`rounded-lg px-3 py-2 text-sm font-semibold tracking-wide transition-all ${
                activeTab === 'landing' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              Home
            </button>
            <button
              id="nav-tools"
              onClick={() => onNavigate('tools')}
              className={`rounded-lg px-3 py-2 text-sm font-semibold tracking-wide transition-all ${
                activeTab === 'tools' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              Workspace Tools
            </button>
            {user && (
              <button
                id="nav-dashboard"
                onClick={() => onNavigate('dashboard')}
                className={`rounded-lg px-3 py-2 text-sm font-semibold tracking-wide transition-all ${
                  activeTab === 'dashboard' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                Dashboard
              </button>
            )}
            {user && user.role === 'admin' && (
              <button
                id="nav-admin"
                onClick={() => onNavigate('admin')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold tracking-wide transition-all ${
                  activeTab === 'admin'
                    ? 'bg-red-50 text-red-700'
                    : 'text-red-600 hover:bg-red-50 hover:text-red-800'
                }`}
              >
                <Shield className="h-4 w-4" />
                Admin Panel
              </button>
            )}
          </nav>
        </div>

        {/* Right: Auth, Usage Meter, & Settings */}
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Usage Meter for Free Users */}
              {user.subscription === 'free' ? (
                <div
                  id="nav-usage-meter"
                  className="hidden sm:flex flex-col items-end text-right cursor-pointer group"
                  onClick={() => onNavigate('dashboard')}
                >
                  <div className="flex justify-between items-center w-full gap-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Free Tier</span>
                    <span className="text-[11px] font-bold text-blue-600">{user.dailyUsageCount}/{dailyFreeLimit} Used</span>
                  </div>
                  <div className="w-24 bg-slate-200 rounded-full h-1.5 mt-1 overflow-hidden border border-slate-100">
                    <div
                      className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min((user.dailyUsageCount / dailyFreeLimit) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div
                  id="nav-premium-badge"
                  className="hidden sm:flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 border border-blue-100 cursor-pointer hover:bg-blue-100 transition-colors"
                  onClick={() => onNavigate('dashboard')}
                >
                  <Crown className="h-3.5 w-3.5 fill-blue-600 text-blue-600" />
                  Premium Subscriber
                </div>
              )}

              {/* User Avatar & Dropdown */}
              <div className="flex items-center gap-2">
                <button
                  id="profile-btn"
                  onClick={() => onNavigate('dashboard')}
                  className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 hover:border-slate-300"
                >
                  <UserIcon className="h-4 w-4 text-slate-500" />
                  <span className="max-w-[100px] truncate sm:inline-block hidden">{user.name || user.email}</span>
                </button>

                <button
                  id="logout-btn"
                  onClick={onLogout}
                  title="Logout"
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                id="login-redirect-btn"
                onClick={() => onNavigate('auth')}
                className="rounded-lg px-3.5 py-2 text-xs font-bold tracking-wide text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
              >
                Sign In
              </button>
              <button
                id="signup-redirect-btn"
                onClick={() => onNavigate('auth')}
                className="w-full py-2 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                Upgrade to Pro
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sub Navigation Row */}
      <div className="flex md:hidden border-t border-slate-100 bg-white px-4 py-2 justify-around text-xs">
        <button
          onClick={() => onNavigate('landing')}
          className={`font-semibold py-1 px-2.5 rounded-md ${activeTab === 'landing' ? 'bg-blue-50 text-blue-600' : 'text-slate-500'}`}
        >
          Home
        </button>
        <button
          onClick={() => onNavigate('tools')}
          className={`font-semibold py-1 px-2.5 rounded-md ${activeTab === 'tools' ? 'bg-blue-50 text-blue-600' : 'text-slate-500'}`}
        >
          Tools
        </button>
        {user && (
          <button
            onClick={() => onNavigate('dashboard')}
            className={`font-semibold py-1 px-2.5 rounded-md ${activeTab === 'dashboard' ? 'bg-blue-50 text-blue-600' : 'text-slate-500'}`}
          >
            Dashboard
          </button>
        )}
        {user && user.role === 'admin' && (
          <button
            onClick={() => onNavigate('admin')}
            className={`font-semibold py-1 px-2.5 rounded-md ${activeTab === 'admin' ? 'bg-red-50 text-red-600' : 'text-red-500'}`}
          >
            Admin
          </button>
        )}
      </div>
    </header>
  );
}
