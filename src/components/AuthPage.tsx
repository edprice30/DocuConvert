/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, User as UserIcon, Lock, Loader2, ArrowRight, FileText } from 'lucide-react';

interface AuthPageProps {
  onLogin: (email: string, name: string, password?: string) => Promise<boolean>;
  onNavigate: (tab: 'landing' | 'tools' | 'dashboard' | 'admin' | 'auth') => void;
}

export default function AuthPage({ onLogin, onNavigate }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError('Please provide a valid email address.');
      return;
    }

    if (!isLogin && !name) {
      setError('Please enter your full name to register.');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await onLogin(email, name || email.split('@')[0], password);
      if (success) {
        onNavigate('tools');
      } else {
        setError('Login failed. Please verify credentials or try another email.');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const autofillUser = (role: 'admin' | 'user') => {
    if (role === 'admin') {
      setEmail('edprice30@gmail.com');
      setName('Ed Price');
      setPassword('AdminSecure2026!');
      setIsLogin(true);
    } else {
      setEmail('m.chen@example.com');
      setName('Michael Chen');
      setPassword('');
      setIsLogin(true);
    }
  };

  return (
    <div id="auth-page" className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div id="auth-card" className="w-full max-w-md space-y-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-100">
            <FileText className="h-5 w-5" />
          </div>
          <h2 className="mt-6 font-sans text-3xl font-extrabold tracking-tight text-slate-800">
            {isLogin ? 'Sign in to your account' : 'Create your free account'}
          </h2>
          <p className="mt-2 text-xs text-slate-400">
            {isLogin ? 'No password required for local session sandbox!' : 'Start converting and tracking operations.'}
          </p>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700 border border-red-200/50">
            {error}
          </div>
        )}

        {/* Demo Account Quick Logins */}
        <div className="rounded-xl bg-slate-50 p-4 border border-slate-200">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Sandbox Quick Logins:</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => autofillUser('admin')}
              className="rounded-lg border border-red-200 bg-red-50/50 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 transition cursor-pointer"
            >
              Log in as Admin
            </button>
            <button
              type="button"
              onClick={() => autofillUser('user')}
              className="rounded-lg border border-slate-200 bg-white py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              Log in as Demo User
            </button>
          </div>
          <div className="mt-3 border-t border-slate-200/60 pt-2 text-[10px] text-slate-500">
            <span className="font-bold text-slate-600">Admin Account Credentials:</span><br />
            Email: <span className="font-mono text-red-600">edprice30@gmail.com</span><br />
            Password: <span className="font-mono text-red-600">AdminSecure2026!</span>
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-slate-600">Full Name</label>
              <div className="relative mt-1 flex items-center">
                <input
                  type="text"
                  required
                  placeholder="Ed Price"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 py-2 text-sm placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
                <UserIcon className="absolute left-3.5 h-4 w-4 text-slate-400" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600">Email Address</label>
            <div className="relative mt-1 flex items-center">
              <input
                type="email"
                required
                placeholder="edprice30@gmail.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 py-2 text-sm placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
              />
              <Mail className="absolute left-3.5 h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600">Password (optional)</label>
            <div className="relative mt-1 flex items-center">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 py-2 text-sm placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
              />
              <Lock className="absolute left-3.5 h-4 w-4 text-slate-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 text-sm font-bold shadow-md hover:shadow-lg hover:shadow-blue-100 disabled:opacity-60 transition cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Entering SaaS Suite...</span>
              </>
            ) : (
              <>
                <span>{isLogin ? 'Sign In' : 'Register Free'}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 transition cursor-pointer"
          >
            {isLogin ? 'Don\'t have an account? Sign up free' : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
