/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import HeroLanding from './components/HeroLanding';
import SaaSTools from './components/SaaSTools';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import AuthPage from './components/AuthPage';
import SubscriptionModal from './components/SubscriptionModal';
import { User, ToolHistoryItem, AppConfig } from './types';
import { Crown, Sparkles, RefreshCw, X, ShieldAlert } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [history, setHistory] = useState<ToolHistoryItem[]>([]);
  const [appConfig, setAppConfig] = useState<AppConfig>({
    dailyFreeLimit: 3,
    sandboxMode: true,
    monthlyPrice: 9,
    yearlyPrice: 79,
  });

  const [activeTab, setActiveTab] = useState<'landing' | 'tools' | 'dashboard' | 'admin' | 'auth'>('landing');
  const [selectedTool, setSelectedTool] = useState<string>('Merge PDF');
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Auto-login with user email if available in additional metadata
  const EVALUATOR_EMAIL = 'edprice30@gmail.com';
  const DEMO_USER_EMAIL = 'm.chen@example.com';

  const syncProfile = async (email: string) => {
    try {
      const adminToken = localStorage.getItem('docu_admin_token') || '';
      const response = await fetch('/api/auth/me', {
        headers: {
          'X-User-Email': email,
          'X-Admin-Token': adminToken,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (response.ok && data.user) {
        setUser(data.user);
        localStorage.setItem('docu_user_email', email);
        await fetchHistory(email);
        await fetchStatsAndConfig(email);
      } else {
        // If profile sync fails (e.g. because admin token is invalid/stale), clear local storage
        if (email.toLowerCase() === 'edprice30@gmail.com') {
          localStorage.removeItem('docu_user_email');
          localStorage.removeItem('docu_admin_token');
          // Fallback to standard demo user so they aren't blocked
          await syncProfile(DEMO_USER_EMAIL);
        }
      }
    } catch (err) {
      console.error('Profile sync error:', err);
    }
  };

  const fetchHistory = async (email: string) => {
    try {
      const response = await fetch('/api/usage/history', {
        headers: {
          'X-User-Email': email,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (response.ok && data.history) {
        setHistory(data.history);
      }
    } catch (err) {
      console.error('Failed to sync histories:', err);
    }
  };

  const fetchStatsAndConfig = async (email: string) => {
    try {
      const res = await fetch('/api/config', {
        headers: { 'X-User-Email': email }
      });
      const data = await res.json();
      if (res.ok && data.config) {
        setAppConfig(data.config);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      setIsLoading(true);
      // Auto register/login as standard demo user first for a clean and secure sandbox out-of-the-box user experience.
      // Regular users won't see the Admin Panel in the navigation or have access to it.
      const cachedEmail = localStorage.getItem('docu_user_email') || DEMO_USER_EMAIL;
      await syncProfile(cachedEmail);
      setIsLoading(false);
    };
    initializeAuth();
  }, []);

  const handleLogin = async (email: string, name: string, password?: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, password }),
      });
      const data = await response.json();
      if (response.ok && data.user) {
        if (data.adminToken) {
          localStorage.setItem('docu_admin_token', data.adminToken);
        } else {
          localStorage.removeItem('docu_admin_token');
        }
        setUser(data.user);
        localStorage.setItem('docu_user_email', email);
        await syncProfile(email);
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('docu_user_email');
    localStorage.removeItem('docu_admin_token');
    setActiveTab('landing');
  };

  const handleUpgrade = async (planId: 'monthly' | 'yearly', cardDetails: any): Promise<boolean> => {
    if (!user) return false;
    try {
      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Email': user.email,
        },
        body: JSON.stringify({
          planId,
          cardNumber: cardDetails.cardNumber,
          cardExpiry: cardDetails.cardExpiry,
          cardCvc: cardDetails.cardCvc,
          planName: planId === 'monthly' ? 'Monthly Premium' : 'Yearly Premium',
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setUser(data.user);
        await syncProfile(user.email);
        setCheckoutModalOpen(false);
        alert('Simulated Order Complete! Welcome to SaaS Premium Unlimited access.');
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleCancelSubscription = async (): Promise<boolean> => {
    if (!user) return false;
    try {
      const response = await fetch('/api/billing/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Email': user.email,
        },
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setUser(data.user);
        await syncProfile(user.email);
        alert('Simulated Subscription Canceled. Switched back to Standard Free tier limits.');
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleLogUsage = async (toolType: string, fileName: string, fileSize: number) => {
    const activeEmail = user?.email || EVALUATOR_EMAIL;
    try {
      const response = await fetch('/api/usage/verify-and-log', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Email': activeEmail,
        },
        body: JSON.stringify({ toolType, fileName, fileSize }),
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        // Dynamically increment history item in state
        if (data.historyItem) {
          setHistory(prev => [data.historyItem, ...prev]);
        }
        if (user) {
          setUser(data.user);
        }
        return { success: true };
      } else if (response.status === 403 && data.limitReached) {
        return { success: false, limitReached: true, error: data.message };
      }
      
      return { success: false, error: data.error || 'Server processing error.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Connection failed' };
    }
  };

  const handleUpdateConfig = async (updatedConfig: Partial<AppConfig>): Promise<boolean> => {
    if (!user || user.role !== 'admin') return false;
    try {
      const adminToken = localStorage.getItem('docu_admin_token') || '';
      const response = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Email': user.email,
          'X-Admin-Token': adminToken,
        },
        body: JSON.stringify(updatedConfig),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setAppConfig(data.config);
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleUpdateUserSubscription = async (userId: string, subscription: 'free' | 'premium', planId?: string): Promise<boolean> => {
    if (!user || user.role !== 'admin') return false;
    try {
      const adminToken = localStorage.getItem('docu_admin_token') || '';
      const response = await fetch(`/api/admin/users/${userId}/subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Email': user.email,
          'X-Admin-Token': adminToken,
        },
        body: JSON.stringify({ subscription, subscriptionPlanId: planId }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleDeleteUser = async (userId: string): Promise<boolean> => {
    if (!user || user.role !== 'admin') return false;
    try {
      const adminToken = localStorage.getItem('docu_admin_token') || '';
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Email': user.email,
          'X-Admin-Token': adminToken,
        },
      });
      const data = await response.json();
      return response.ok && data.success;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleLaunchTool = (toolName: string) => {
    setSelectedTool(toolName);
    setActiveTab('tools');
  };

  if (isLoading) {
    return (
      <div id="global-loader" className="flex h-screen w-screen flex-col items-center justify-center bg-slate-50">
        <RefreshCw className="h-10 w-10 animate-spin text-indigo-600" />
        <p className="mt-4 text-sm font-semibold text-gray-500">Initializing SaaS Workspace Environment...</p>
      </div>
    );
  }

  return (
    <div id="main-app" className="min-h-screen bg-slate-50/30 text-gray-800 antialiased font-sans flex flex-col justify-between">
      <div>
        {/* Navigation Bar */}
        <Navigation
          user={user}
          activeTab={activeTab}
          onNavigate={(tab) => setActiveTab(tab)}
          onLogout={handleLogout}
          dailyFreeLimit={appConfig.dailyFreeLimit}
        />

        {/* Global Banner for Admin view */}
        {user && user.role === 'admin' && (
          <div id="admin-banner" className="bg-red-600 text-white py-2 px-4 text-center text-xs font-bold tracking-wide flex items-center justify-center gap-1.5 shadow-sm">
            <Crown className="h-4 w-4 fill-white text-white" />
            <span>Admin Active Sandbox Role Session ({user.email})</span>
          </div>
        )}

        {/* Routing Render views */}
        <main id="app-viewport">
          {activeTab === 'landing' && (
            <HeroLanding
              onLaunchTool={handleLaunchTool}
              onNavigate={(tab) => setActiveTab(tab)}
              dailyFreeLimit={appConfig.dailyFreeLimit}
            />
          )}

          {activeTab === 'tools' && (
            <SaaSTools
              user={user}
              onLogUsage={handleLogUsage}
              onUpgradeTrigger={() => setCheckoutModalOpen(true)}
              selectedToolName={selectedTool}
            />
          )}

          {activeTab === 'dashboard' && user && (
            <Dashboard
              user={user}
              history={history}
              dailyFreeLimit={appConfig.dailyFreeLimit}
              onUpgradeTrigger={() => setCheckoutModalOpen(true)}
              onCancelSubscription={handleCancelSubscription}
            />
          )}

          {activeTab === 'admin' && user && user.role === 'admin' && (
            <AdminPanel
              adminEmail={user.email}
              onUpdateConfig={handleUpdateConfig}
              onUpdateUserSubscription={handleUpdateUserSubscription}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {activeTab === 'auth' && (
            <AuthPage
              onLogin={handleLogin}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}
        </main>
      </div>

      {/* Subscription Checkout Modal Overlay */}
      {checkoutModalOpen && (
        <SubscriptionModal
          onClose={() => setCheckoutModalOpen(false)}
          onUpgrade={handleUpgrade}
          config={appConfig}
        />
      )}

      {/* Humble Footer */}
      <footer id="app-footer" className="bg-white border-t border-gray-100 py-8 text-center text-xs text-gray-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>&copy; {new Date().getFullYear()} DocuConvert. All rights reserved. Zero-Retention Sandbox Platform.</p>
          <div className="flex gap-4">
            <span className="hover:text-gray-600 cursor-pointer">Security Protocol</span>
            <span className="hover:text-gray-600 cursor-pointer">Terms of SaaS</span>
            <span className="hover:text-gray-600 cursor-pointer">Simulated Sandbox Status: Operational</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
