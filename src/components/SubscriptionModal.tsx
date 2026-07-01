/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Crown, Check, CreditCard, ShieldCheck, HelpCircle, Loader2 } from 'lucide-react';
import { AppConfig, SubscriptionPlan } from '../types';

interface SubscriptionModalProps {
  onClose: () => void;
  onUpgrade: (planId: 'monthly' | 'yearly', cardDetails: any) => Promise<boolean>;
  config: AppConfig;
}

export default function SubscriptionModal({ onClose, onUpgrade, config }: SubscriptionModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('monthly');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardNumber(formatCardNumber(e.target.value));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/[^0-9]/g, '');
    if (v.length >= 2) {
      v = v.slice(0, 2) + '/' + v.slice(2, 4);
    }
    setCardExpiry(v.slice(0, 5));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (cardNumber.replace(/\s/g, '').length < 16) {
      setError('Please enter a valid 16-digit credit card number.');
      return;
    }
    if (!cardExpiry || cardExpiry.length < 5) {
      setError('Please enter a valid card expiry date (MM/YY).');
      return;
    }
    if (!cardCvc || cardCvc.length < 3) {
      setError('Please enter a valid 3-digit CVC security code.');
      return;
    }
    if (!cardName) {
      setError('Please enter the cardholder\'s name.');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await onUpgrade(selectedPlan, {
        cardNumber,
        cardExpiry,
        cardCvc,
        cardName,
      });
      if (success) {
        onClose();
      } else {
        setError('Billing simulation declined the transaction. Check card inputs.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during simulated checkout.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const plans: SubscriptionPlan[] = [
    {
      id: 'monthly',
      name: 'Monthly Premium',
      price: config.monthlyPrice,
      interval: 'month',
      description: 'Perfect for short-term projects and dynamic document scaling.',
      features: [
        'Unlimited operations per day',
        'Large file size processing (up to 50MB)',
        'Server-Side Gemini AI PDF to Word reconstructor',
        'Advanced Word to styled PDF typesetting engine',
        'Bulk file conversions (up to 10 files at once)',
        'No watermarks, ads, or speed throttles',
        'Secure Cloud Dashboard and History log'
      ],
    },
    {
      id: 'yearly',
      name: 'Yearly Premium',
      price: config.yearlyPrice,
      interval: 'year',
      description: 'Ideal for power users, developers, and office administrators. Save up to 25%!',
      features: [
        'Unlimited operations per day',
        'Large file size processing (up to 100MB)',
        'Server-Side Gemini AI PDF to Word reconstructor',
        'Advanced Word to styled PDF typesetting engine',
        'Bulk file conversions (up to 20 files at once)',
        'No watermarks, ads, or speed throttles',
        'Secure Cloud Dashboard and History log',
        'Priority administrative API access'
      ],
    },
  ];

  const currentPlan = plans.find(p => p.id === selectedPlan)!;

  return (
    <div id="checkout-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm">
      <div id="checkout-modal-card" className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-2xl transition-all md:flex">
        {/* Left Side: Pricing Info & Benefits */}
        <div className="w-full bg-slate-950 p-6 text-white md:w-1/2 md:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-400 border border-amber-500/20 w-fit mb-6">
              <Crown className="h-3.5 w-3.5 fill-amber-500" />
              SaaS Premium Plan
            </div>

            <h3 className="font-sans text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Unlock Unlimited PDF & Image Tools
            </h3>
            <p className="mt-3 text-slate-300 text-sm leading-relaxed font-sans">
              Power through document conversions, merging, compressing, and extracting tasks with no daily limits or performance locks.
            </p>

            {/* Benefit Checkmarks */}
            <div className="mt-8 space-y-3.5">
              {currentPlan.features.slice(0, 6).map((feature, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm">
                  <div className="mt-0.5 rounded-full bg-blue-500/10 p-0.5 text-blue-400">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                  <span className="text-slate-300 font-sans">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-slate-850 pt-6">
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <ShieldCheck className="h-5 w-5 text-blue-400" />
              <div>
                <p className="font-bold text-slate-250">Simulated Sandbox Secure Checkout</p>
                <p className="mt-0.5 text-slate-400">No real charges occur. Test using any card credentials.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Plan Selector & Payment Form */}
        <div className="w-full p-6 md:w-1/2 md:p-10">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 transition cursor-pointer"
          >
            <span className="sr-only">Close</span>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <h4 className="font-sans text-xl font-bold text-slate-800">Complete Your Order</h4>
          <p className="mt-1 text-xs text-slate-450 font-sans">Select a payment billing cycle and enter checkout details.</p>

          {/* Plan Selection Toggle */}
          <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setSelectedPlan('monthly')}
              className={`rounded-lg py-2.5 text-xs font-bold tracking-wide transition cursor-pointer ${
                selectedPlan === 'monthly' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              Monthly (${config.monthlyPrice}/mo)
            </button>
            <button
              type="button"
              onClick={() => setSelectedPlan('yearly')}
              className={`relative rounded-lg py-2.5 text-xs font-bold tracking-wide transition cursor-pointer ${
                selectedPlan === 'yearly' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              Yearly (${config.yearlyPrice}/yr)
              <span className="absolute -top-2 right-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[8px] font-extrabold text-white uppercase tracking-wider">
                Save
              </span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700 border border-red-200/50">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-655">Cardholder Name</label>
              <input
                type="text"
                required
                placeholder="John Doe"
                value={cardName}
                onChange={e => setCardName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-655">Card Number</label>
              <div className="relative mt-1 flex items-center">
                <input
                  type="text"
                  required
                  placeholder="4111 2222 3333 4444"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  className="w-full rounded-lg border border-slate-200 bg-white pl-3 pr-10 py-2 text-sm placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
                <CreditCard className="absolute right-3 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-655">Expiry (MM/YY)</label>
                <input
                  type="text"
                  required
                  placeholder="12/28"
                  value={cardExpiry}
                  onChange={handleExpiryChange}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-655">CVC Code</label>
                <input
                  type="password"
                  required
                  placeholder="321"
                  value={cardCvc}
                  onChange={e => setCardCvc(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            <div className="mt-8 rounded-xl bg-slate-50 p-4 border border-slate-100">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Selected Plan</span>
                <span className="font-bold text-slate-705">{currentPlan.name}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-sm">
                <span className="font-bold text-slate-600">Total Charged</span>
                <span className="font-extrabold text-blue-600">${currentPlan.price.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-md hover:shadow-lg hover:shadow-blue-100 disabled:opacity-60 transition cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing Secure Payment...</span>
                </>
              ) : (
                <>
                  <Crown className="h-4 w-4 fill-amber-300 stroke-none" />
                  <span>Upgrade to Premium now</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
