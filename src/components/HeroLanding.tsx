/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  FileText,
  FileDown,
  FileUp,
  FileCode,
  Image,
  RefreshCw,
  Zap,
  Shield,
  Clock,
  CheckCircle,
  HelpCircle,
  Star,
  Users,
} from 'lucide-react';

interface HeroLandingProps {
  onLaunchTool: (toolType: string) => void;
  onNavigate: (tab: 'landing' | 'tools' | 'dashboard' | 'admin' | 'auth') => void;
  dailyFreeLimit: number;
}

export default function HeroLanding({ onLaunchTool, onNavigate, dailyFreeLimit }: HeroLandingProps) {
  const tools = [
    {
      name: 'Merge PDF',
      desc: 'Combine multiple PDF files into one clean, ordered document instantly.',
      icon: FileUp,
      color: 'bg-red-100 text-red-600 group-hover:bg-red-600 group-hover:text-white',
      tag: 'Popular',
    },
    {
      name: 'Split PDF',
      desc: 'Extract specific pages or separate a PDF into individual files with precision.',
      icon: FileDown,
      color: 'bg-orange-100 text-orange-600 group-hover:bg-orange-600 group-hover:text-white',
    },
    {
      name: 'Compress PDF',
      desc: 'Reduce file size without sacrificing layout, imagery, or font readability.',
      icon: FileText,
      color: 'bg-green-100 text-green-600 group-hover:bg-green-600 group-hover:text-white',
    },
    {
      name: 'PDF to Image',
      desc: 'Convert PDF document sheets into crystal-clear standalone PNG/JPG images.',
      icon: Image,
      color: 'bg-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white',
    },
    {
      name: 'Image to PDF',
      desc: 'Bundle your pictures, receipts, or raw scans into a beautifully formatted PDF.',
      icon: FileCode,
      color: 'bg-purple-100 text-purple-600 group-hover:bg-purple-600 group-hover:text-white',
    },
    {
      name: 'PDF to Word',
      desc: 'Use Gemini AI to extract texts and layouts directly into clean document formats.',
      icon: FileText,
      color: 'bg-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white',
      tag: 'AI-Powered',
    },
    {
      name: 'Word to PDF',
      desc: 'Transform raw notes, texts, or doc logs into publication-ready styled sheets.',
      icon: RefreshCw,
      color: 'bg-pink-100 text-pink-600 group-hover:bg-pink-600 group-hover:text-white',
      tag: 'AI-Powered',
    },
    {
      name: 'Image Converter',
      desc: 'Convert WebP, PNG, JPG, and GIF images instantly using client-side canvas render.',
      icon: Image,
      color: 'bg-teal-100 text-teal-600 group-hover:bg-teal-600 group-hover:text-white',
    },
  ];

  return (
    <div id="landing-page" className="bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 lg:py-32 bg-white">
        <div className="absolute inset-y-0 right-0 -z-10 w-full max-w-7xl">
          <svg
            className="absolute inset-0 h-full w-full stroke-slate-100 [mask-image:radial-gradient(100%_100%_at_top_right,white,transparent)]"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id="grid-pattern"
                width={200}
                height={200}
                x="50%"
                y={-1}
                patternUnits="userSpaceOnUse"
              >
                <path d="M.5 200V.5H200" fill="none" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" strokeWidth={0} fill="url(#grid-pattern)" />
          </svg>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-100 mb-6">
            <Zap className="h-3.5 w-3.5 fill-blue-600" />
            Voted #1 Online PDF Utility Suite in 2026
          </div>

          <h1 className="font-sans text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl max-w-4xl mx-auto leading-tight sm:leading-none">
            High Fidelity PDF & Image <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">SaaS Suite</span>
          </h1>
          <p className="mt-6 text-lg text-slate-500 max-w-2xl mx-auto font-sans">
            Merge, split, compress, and convert your documents instantly. Supercharged with Gemini AI for intelligent text reconstructions and professional layouts.
          </p>

          <div className="mt-10 flex items-center justify-center gap-x-4">
            <button
              onClick={() => onNavigate('tools')}
              className="py-3 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
            >
              Get Started Free ({dailyFreeLimit} Daily Actions)
            </button>
            <button
              onClick={() => {
                const sec = document.getElementById('pricing-plans');
                if (sec) sec.scrollIntoView({ behavior: 'smooth' });
              }}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer shadow-sm"
            >
              View Premium Pricing
            </button>
          </div>

          {/* Core Trust Indicators */}
          <div className="mt-16 border-t border-slate-100 pt-8 grid grid-cols-2 gap-y-6 sm:grid-cols-4 max-w-4xl mx-auto text-left">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-50 p-2 text-blue-600 border border-slate-100">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Zero-Retention</p>
                <p className="text-xs text-slate-400 font-medium">All uploads auto-purged</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-50 p-2 text-blue-600 border border-slate-100">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Instant Processing</p>
                <p className="text-xs text-slate-400 font-medium">Under 2.5 seconds</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-50 p-2 text-blue-600 border border-slate-100">
                <CheckCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">99.9% Layout Match</p>
                <p className="text-xs text-slate-400 font-medium">Exact margins kept</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-50 p-2 text-blue-600 border border-slate-100">
                <Star className="h-5 w-5 fill-blue-100" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">4.9/5 Trust Rating</p>
                <p className="text-xs text-slate-400 font-medium">120,000+ happy users</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tools Catalog */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-sans text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">
            Choose a Conversion Utility
          </h2>
          <p className="mt-4 text-slate-500 text-sm">
            Our high-performance client and server tasks ensure pixel-perfect output layout. Select any tool below to launch:
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool, idx) => {
            const Icon = tool.icon;
            return (
              <div
                key={idx}
                id={`landing-tool-card-${idx}`}
                onClick={() => onLaunchTool(tool.name)}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-300 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${tool.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    {tool.tag && (
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        tool.tag === 'AI-Powered' ? 'bg-purple-50 text-purple-700 border border-purple-100' : 'bg-blue-50 text-blue-700 border border-blue-100'
                      }`}>
                        {tool.tag}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition">
                    {tool.name}
                  </h3>
                  <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                    {tool.desc}
                  </p>
                </div>
                <div className="mt-4 flex items-center text-xs font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition duration-300">
                  Launch Workspace &rarr;
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing section */}
      <section id="pricing-plans" className="py-16 sm:py-24 bg-white border-t border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-sans text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">
              Transparent, Simple Pricing
            </h2>
            <p className="mt-4 text-slate-500 text-sm">
              Use up to {dailyFreeLimit} tools per day for free, no account required. Upgrade anytime for unlimited access.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 max-w-3xl mx-auto">
            {/* Free Tier */}
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Standard Free Plan</h3>
                <p className="mt-2 text-xs text-slate-500">Perfect for quick, one-off document conversions.</p>
                <div className="mt-4 flex items-baseline text-slate-800">
                  <span className="text-4xl font-extrabold tracking-tight">$0</span>
                  <span className="ml-1 text-xs text-slate-400">/ forever</span>
                </div>

                <ul className="mt-6 space-y-3">
                  <li className="flex items-start gap-2.5 text-xs text-slate-600">
                    <CheckCircle className="h-4 w-4 text-blue-500 shrink-0" />
                    <span>Any {dailyFreeLimit} tools per day</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600">
                    <CheckCircle className="h-4 w-4 text-blue-500 shrink-0" />
                    <span>Up to 5MB file uploads</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600">
                    <CheckCircle className="h-4 w-4 text-blue-500 shrink-0" />
                    <span>Client-side conversions (Merge, Split)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600">
                    <CheckCircle className="h-4 w-4 text-blue-500 shrink-0" />
                    <span>Standard processing speed</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onNavigate('tools')}
                className="mt-8 w-full rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer text-center shadow-sm"
              >
                Use Standard Free
              </button>
            </div>

            {/* Premium Tier */}
            <div className="relative rounded-2xl border-2 border-blue-600 bg-white p-8 shadow-md flex flex-col justify-between">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-1 text-[10px] font-bold text-white uppercase tracking-wider">
                Most Popular
              </span>
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Premium Unlimited</h3>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-700 border border-blue-100">PRO</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">Perfect for professional users and high-volume managers.</p>
                <div className="mt-4 flex items-baseline text-slate-800">
                  <span className="text-4xl font-extrabold tracking-tight">$9</span>
                  <span className="ml-1 text-xs text-slate-400">/ month</span>
                </div>

                <ul className="mt-6 space-y-3">
                  <li className="flex items-start gap-2.5 text-xs text-slate-600 font-medium">
                    <CheckCircle className="h-4 w-4 text-blue-600 shrink-0" />
                    <span>Unlimited daily operations</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600">
                    <CheckCircle className="h-4 w-4 text-blue-600 shrink-0" />
                    <span>Up to 100MB file uploads</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600">
                    <CheckCircle className="h-4 w-4 text-blue-600 shrink-0" />
                    <span>All 8 conversions (incl. Gemini PDF to Word)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600">
                    <CheckCircle className="h-4 w-4 text-blue-600 shrink-0" />
                    <span>Ultra priority conversion servers</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600">
                    <CheckCircle className="h-4 w-4 text-blue-600 shrink-0" />
                    <span>No watermarks & pristine layout preservation</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onLaunchTool('Merge PDF')} // This triggers subscription checkout triggers
                className="mt-8 w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold rounded-lg shadow-sm hover:shadow-md transition-shadow text-center cursor-pointer"
              >
                Upgrade to Premium
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-sans text-3xl font-bold tracking-tight text-gray-900">
            Trusted by Document Managers
          </h2>
          <p className="mt-2 text-gray-500 text-xs">
            See how developers, accountants, and writers save hours of formatting work.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
              ))}
            </div>
            <p className="mt-4 text-xs text-gray-600 italic">
              "The PDF to Word AI conversion is magic. It didn't just dump raw text, it actually preserved my layout, complex table blocks, and spacing!"
            </p>
            <div className="mt-6 flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
                TL
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Thomas Lindqvist</p>
                <p className="text-[10px] text-slate-400 font-medium">Financial Auditor</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-600 italic">
              "I compress around 30 client documents daily. Switching from Acrobat to this has saved me more than $40 a month. It is incredibly fast."
            </p>
            <div className="mt-6 flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-600">
                AR
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Alisha Rodriguez</p>
                <p className="text-[10px] text-slate-400 font-medium">Real Estate Manager</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-600 italic">
              "Simple, clean, and has all the conversion tools in one tab. Also, the image format conversion runs completely offline on my browser!"
            </p>
            <div className="mt-6 flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-rose-100 flex items-center justify-center text-xs font-bold text-rose-600">
                DK
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">David Kim</p>
                <p className="text-[10px] text-slate-400 font-medium">Content Creator</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section className="bg-white py-16 sm:py-24 border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-sans text-3xl font-bold tracking-tight text-slate-800">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-slate-500 text-xs font-sans">
              Everything you need to know about our privacy protocols, limits, and AI engine.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 max-w-4xl mx-auto text-left">
            <div>
              <h4 className="font-sans text-sm font-bold text-slate-800 flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-blue-500 shrink-0" />
                Is my document data secure?
              </h4>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed pl-6 font-sans">
                Absolutely. Unlike other platforms that store uploads permanently to train models, our system operates on a zero-retention policy. Documents processed locally never leave your device. Documents sent for AI formatting are deleted from memory immediately upon completion.
              </p>
            </div>
            <div>
              <h4 className="font-sans text-sm font-bold text-slate-800 flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-blue-500 shrink-0" />
                How does the 3-tool daily free limit work?
              </h4>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed pl-6 font-sans">
                Any guest can process up to 3 files daily across any tool without signing up. The counter resets automatically every 24 hours. Sign up for a free account to track your usage history or upgrade to Premium for infinite actions.
              </p>
            </div>
            <div>
              <h4 className="font-sans text-sm font-bold text-slate-800 flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-blue-500 shrink-0" />
                What does Gemini AI do inside PDF/Word tools?
              </h4>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed pl-6 font-sans">
                When extracting a PDF to Word, standard programs create broken layouts, overlaps, or misaligned columns. Our system uses Gemini AI to comprehend the layout schema (paragraphs, tables, bullet items) and outputs clean, syntactically styled structures.
              </p>
            </div>
            <div>
              <h4 className="font-sans text-sm font-bold text-slate-800 flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-blue-500 shrink-0" />
                How does the premium billing simulation work?
              </h4>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed pl-6 font-sans">
                This is a fully functional sandbox. You can upgrade, test billing forms, view invoices, and customize SaaS subscription states without spending real money. It is perfect for demonstrating product deployment!
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
