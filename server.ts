/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { User, ToolHistoryItem, SystemLog, AppConfig, SystemStats } from './src/types';

// Initialize Gemini API Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const DB_FILE = path.join(process.cwd(), 'saas_db.json');

// Default Config
const DEFAULT_CONFIG: AppConfig = {
  dailyFreeLimit: 3,
  sandboxMode: true,
  monthlyPrice: 9,
  yearlyPrice: 79,
};

// Default Database Structure
interface DBStructure {
  users: User[];
  history: ToolHistoryItem[];
  logs: SystemLog[];
  config: AppConfig;
}

const DEFAULT_DB: DBStructure = {
  users: [
    {
      id: 'admin_user',
      name: 'Ed Price (Admin)',
      email: 'edprice30@gmail.com',
      role: 'admin',
      subscription: 'premium',
      dailyUsageCount: 12,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'user_1',
      name: 'Sarah Jenkins',
      email: 'sarah.j@example.com',
      role: 'user',
      subscription: 'premium',
      subscriptionPlanId: 'monthly',
      dailyUsageCount: 5,
      createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'user_2',
      name: 'Michael Chen',
      email: 'm.chen@example.com',
      role: 'user',
      subscription: 'free',
      dailyUsageCount: 2,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'user_3',
      name: 'Emma Watson',
      email: 'emma.w@example.com',
      role: 'user',
      subscription: 'free',
      dailyUsageCount: 3,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    }
  ],
  history: [
    {
      id: 'h1',
      userId: 'user_1',
      toolType: 'Merge PDF',
      fileName: 'Q2_Report_Final.pdf',
      fileSize: 4200000,
      status: 'completed',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'h2',
      userId: 'user_1',
      toolType: 'PDF to Word',
      fileName: 'Legal_Agreement_Draft.pdf',
      fileSize: 1200000,
      status: 'completed',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'h3',
      userId: 'user_2',
      toolType: 'Compress PDF',
      fileName: 'Portfolio_Uncompressed.pdf',
      fileSize: 15400000,
      status: 'completed',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'h4',
      userId: 'user_3',
      toolType: 'Image to PDF',
      fileName: 'Receipt_Scanner_Invoice.pdf',
      fileSize: 850000,
      status: 'completed',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    }
  ],
  logs: [
    {
      id: 'log_1',
      type: 'system',
      message: 'SaaS App Engine successfully bootstrapped.',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'log_2',
      type: 'billing',
      message: 'Simulated subscription charge of $9.00 processed for Sarah Jenkins.',
      userId: 'user_1',
      userName: 'Sarah Jenkins',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    }
  ],
  config: DEFAULT_CONFIG,
};

// Helper: Read and Write database locally
function getDB(): DBStructure {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2));
      return DEFAULT_DB;
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading JSON database:', err);
    return DEFAULT_DB;
  }
}

function saveDB(db: DBStructure) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error('Error writing JSON database:', err);
  }
}

function writeLog(type: SystemLog['type'], message: string, userId?: string, userName?: string) {
  const db = getDB();
  const newLog: SystemLog = {
    id: 'log_' + Math.random().toString(36).substring(2, 9),
    type,
    message,
    userId,
    userName,
    createdAt: new Date().toISOString(),
  };
  db.logs.unshift(newLog);
  // Keep logs capped at 100
  if (db.logs.length > 100) {
    db.logs = db.logs.slice(0, 100);
  }
  saveDB(db);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  const ADMIN_SESSION_TOKEN = 'ADMIN_SESSION_TOKEN_2026';
  const ADMIN_EMAIL = 'edprice30@gmail.com';
  const ADMIN_PASSWORD = 'AdminSecure2026!';

  // Helper to get authorization token/user
  // In a simulated SaaS app, we can authorize using simple headers (X-User-Email)
  // this is standard for client-server sandbox communication
  app.use((req, res, next) => {
    const userEmail = req.headers['x-user-email'] as string;
    const adminToken = req.headers['x-admin-token'] as string;
    if (userEmail) {
      const db = getDB();
      // Auto register if not exists
      let user = db.users.find((u) => u.email.toLowerCase() === userEmail.toLowerCase());
      if (!user) {
        const isAdmin = userEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase();
        user = {
          id: isAdmin ? 'admin_user' : 'u_' + Math.random().toString(36).substring(2, 9),
          name: userEmail.split('@')[0].split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' '),
          email: userEmail,
          role: isAdmin ? 'admin' : 'user',
          subscription: isAdmin ? 'premium' : 'free',
          dailyUsageCount: 0,
          createdAt: new Date().toISOString(),
        };
        db.users.push(user);
        saveDB(db);
        writeLog('auth', `New user registered: ${user.name} (${user.email})`, user.id, user.name);
      }
      
      // Security: If they resolve to an admin role, but they did not supply the correct admin session token,
      // we must not grant admin privileges. Let's downgrade their role/user context to 'user' for safety!
      if (user.role === 'admin' && adminToken !== ADMIN_SESSION_TOKEN) {
        const secureUser: User = { ...user, role: 'user', subscription: 'free' };
        (req as any).user = secureUser;
      } else {
        // Daily reset logic: if lastUsedAt was on a different day, reset usage
        const todayStr = new Date().toDateString();
        const lastUsedStr = user.lastUsedAt ? new Date(user.lastUsedAt).toDateString() : '';
        if (lastUsedStr && todayStr !== lastUsedStr) {
          user.dailyUsageCount = 0;
          const index = db.users.findIndex(u => u.id === user?.id);
          if (index !== -1) db.users[index] = user;
          saveDB(db);
        }
        (req as any).user = user;
      }
    }
    next();
  });

  // --- API ROUTES ---

  // Auth: Get current user profile
  app.get('/api/auth/me', (req, res) => {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({ error: 'Unauthenticated. Set X-User-Email header.' });
    }
    res.json({ user });
  });

  // Auth: Login / Register manually
  app.post('/api/auth/login', (req, res) => {
    const { email, name, password } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const db = getDB();
    const isLoggingInAsAdmin = email.toLowerCase() === ADMIN_EMAIL.toLowerCase();

    if (isLoggingInAsAdmin) {
      if (password !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Incorrect password for Administrator account.' });
      }
    }

    let user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      user = {
        id: isLoggingInAsAdmin ? 'admin_user' : 'u_' + Math.random().toString(36).substring(2, 9),
        name: name || (isLoggingInAsAdmin ? 'Ed Price (Admin)' : email.split('@')[0]),
        email: email,
        role: isLoggingInAsAdmin ? 'admin' : 'user',
        subscription: isLoggingInAsAdmin ? 'premium' : 'free',
        dailyUsageCount: 0,
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      writeLog('auth', `Registered new account: ${user.name} (${user.email})`, user.id, user.name);
    } else {
      if (isLoggingInAsAdmin) {
        user.role = 'admin';
        user.subscription = 'premium';
      }
      writeLog('auth', `User logged in: ${user.name} (${user.email})`, user.id, user.name);
    }
    saveDB(db);

    if (isLoggingInAsAdmin) {
      res.json({ user, adminToken: ADMIN_SESSION_TOKEN });
    } else {
      res.json({ user });
    }
  });

  // Public config endpoint
  app.get('/api/config', (req, res) => {
    const db = getDB();
    res.json({ config: db.config });
  });

  // User History endpoint
  app.get('/api/usage/history', (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const db = getDB();
    const userHistory = db.history
      .filter(h => h.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json({ history: userHistory });
  });

  // Billing: Simulate checkout session / subscription upgrades
  app.post('/api/billing/checkout', (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { planId, cardNumber, cardExpiry, cardCvc, planName } = req.body;
    if (!planId) return res.status(400).json({ error: 'Plan ID is required' });

    const db = getDB();
    const config = db.config;
    const price = planId === 'yearly' ? config.yearlyPrice : config.monthlyPrice;

    // Simulate standard credit card checks
    if (cardNumber && cardNumber.replace(/\s/g, '').length < 16) {
      return res.status(400).json({ error: 'Invalid card details' });
    }

    const uIdx = db.users.findIndex(u => u.id === user.id);
    if (uIdx !== -1) {
      db.users[uIdx].subscription = 'premium';
      db.users[uIdx].subscriptionPlanId = planId;
      db.users[uIdx].lastUsedAt = new Date().toISOString();
      saveDB(db);

      writeLog(
        'billing',
        `Processed premium upgrade checkout for ${db.users[uIdx].name}. Charged $${price.toFixed(2)} (${planId}).`,
        user.id,
        db.users[uIdx].name
      );

      res.json({ success: true, user: db.users[uIdx] });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  });

  // Billing: Cancel Subscription
  app.post('/api/billing/cancel', (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const db = getDB();
    const uIdx = db.users.findIndex(u => u.id === user.id);
    if (uIdx !== -1) {
      db.users[uIdx].subscription = 'free';
      db.users[uIdx].subscriptionPlanId = undefined;
      saveDB(db);

      writeLog('billing', `Canceled premium subscription for ${db.users[uIdx].name}.`, user.id, db.users[uIdx].name);
      res.json({ success: true, user: db.users[uIdx] });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  });

  // Usage: Log operations & enforce limit check
  app.post('/api/usage/verify-and-log', (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { toolType, fileName, fileSize } = req.body;
    if (!toolType) return res.status(400).json({ error: 'Tool type is required' });

    const db = getDB();
    const config = db.config;
    const liveUser = db.users.find(u => u.id === user.id);

    if (!liveUser) return res.status(404).json({ error: 'User profile not found' });

    // Check limit if subscription is free
    const limit = config.dailyFreeLimit;
    if (liveUser.subscription === 'free' && liveUser.dailyUsageCount >= limit) {
      return res.status(403).json({
        error: 'Usage limit reached',
        limitReached: true,
        limit,
        message: `You've reached your free daily quota of ${limit} actions. Please upgrade to Premium for unlimited tools.`,
      });
    }

    // Increment Usage
    liveUser.dailyUsageCount += 1;
    liveUser.lastUsedAt = new Date().toISOString();

    // Add History Item
    const historyItem: ToolHistoryItem = {
      id: 'h_' + Math.random().toString(36).substring(2, 9),
      userId: liveUser.id,
      toolType,
      fileName: fileName || 'Document',
      fileSize: fileSize || 0,
      status: 'completed',
      createdAt: new Date().toISOString(),
    };
    db.history.push(historyItem);

    // Save
    saveDB(db);
    writeLog('tool', `Executed tool "${toolType}" for ${liveUser.name} on: ${historyItem.fileName}`, liveUser.id, liveUser.name);

    res.json({ success: true, user: liveUser, historyItem });
  });

  // AI-Powered Convert: PDF to Word
  app.post('/api/tools/ai-pdf-to-word', async (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { textContent, fileName } = req.body;
    if (!textContent) return res.status(400).json({ error: 'No text or content provided' });

    if (!ai) {
      return res.json({
        status: 'mock',
        markdown: `### AI Extracted Document: ${fileName || 'unnamed'}\n\n*Error: GEMINI_API_KEY not configured. Running offline extraction.*\n\n${textContent}\n\n---\n*End of parsed document layout.*`,
      });
    }

    try {
      const prompt = `You are an expert document OCR and Word (.docx) layout reconstructor. Given the following unstructured text extracted from a PDF named "${fileName || 'Document.pdf'}", reconstruct it into a beautifully styled, clear Markdown format that can be easily converted into a Word Document. Include proper headings, structured tables if present, highlighted blocks, bullet points, and clean typography layouts. Keep all important numbers and facts identical: \n\n${textContent}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
      });

      res.json({ status: 'success', markdown: response.text });
    } catch (err: any) {
      console.error('Gemini error during conversion:', err);
      res.status(500).json({ error: 'AI Translation failed', details: err.message });
    }
  });

  // AI-Powered Style: Word to PDF / Document Style Generator
  app.post('/api/tools/ai-word-to-pdf', async (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { textContent, stylePreset } = req.body;
    if (!textContent) return res.status(400).json({ error: 'No text provided' });

    if (!ai) {
      return res.json({
        status: 'mock',
        styledHtml: `<div style="font-family: sans-serif; padding: 20px;"><h2>Styled Offline Document</h2><p>${textContent}</p></div>`,
      });
    }

    try {
      const prompt = `You are a professional typesetter and graphic designer. Format the following user input text into a high-quality, professional, and visually stunning HTML layout that can fit nicely onto standard document sheets. Apply the "${stylePreset || 'modern minimal'}" style preset (use rich CSS styling, custom margins, elegant headers/footers, borders, colored highlights, serif or clean sans-serif typography). Return ONLY valid HTML wrapping the document body. No markdown blocks or extra explanations: \n\n${textContent}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
      });

      res.json({ status: 'success', styledHtml: response.text });
    } catch (err: any) {
      console.error('Gemini error during styling:', err);
      res.status(500).json({ error: 'AI document styling failed', details: err.message });
    }
  });

  // --- ADMIN PANEL API (Admin Required) ---

  const checkAdmin = (req: any, res: any, next: any) => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required.' });
    }
    const adminToken = req.headers['x-admin-token'] as string;
    if (adminToken !== ADMIN_SESSION_TOKEN) {
      return res.status(403).json({ error: 'Forbidden: Invalid or missing administrator session token.' });
    }
    next();
  };

  // Get SaaS administrative statistics
  app.get('/api/admin/stats', checkAdmin, (req, res) => {
    const db = getDB();
    const config = db.config;

    // Aggregate stats
    const totalUsers = db.users.length;
    const totalPremiumUsers = db.users.filter(u => u.subscription === 'premium').length;

    // Simulate simulated pricing counts
    let totalRevenue = 0;
    db.logs.forEach((log) => {
      if (log.type === 'billing' && log.message.includes('Charged')) {
        const match = log.message.match(/\$(\d+(\.\d+)?)/);
        if (match && match[1]) {
          totalRevenue += parseFloat(match[1]);
        }
      }
    });

    // Fallback if zero logs, count premium users * monthly/yearly price
    if (totalRevenue === 0) {
      db.users.forEach((u) => {
        if (u.subscription === 'premium') {
          totalRevenue += u.subscriptionPlanId === 'yearly' ? config.yearlyPrice : config.monthlyPrice;
        }
      });
    }

    const totalOperations = db.history.length;

    // Tool breakdown
    const toolUsageBreakdown: Record<string, number> = {
      'Merge PDF': 0,
      'Split PDF': 0,
      'Compress PDF': 0,
      'PDF to Image': 0,
      'Image to PDF': 0,
      'PDF to Word': 0,
      'Word to PDF': 0,
      'Format Conversion': 0,
    };

    db.history.forEach((h) => {
      if (toolUsageBreakdown[h.toolType] !== undefined) {
        toolUsageBreakdown[h.toolType]++;
      } else {
        toolUsageBreakdown[h.toolType] = 1;
      }
    });

    res.json({
      totalUsers,
      totalPremiumUsers,
      totalRevenue,
      totalOperations,
      toolUsageBreakdown,
      config,
    });
  });

  // Get Admin user list
  app.get('/api/admin/users', checkAdmin, (req, res) => {
    const db = getDB();
    res.json({ users: db.users });
  });

  // Override subscription status
  app.post('/api/admin/users/:userId/subscription', checkAdmin, (req, res) => {
    const { userId } = req.params;
    const { subscription, subscriptionPlanId } = req.body;

    const db = getDB();
    const uIdx = db.users.findIndex(u => u.id === userId);
    if (uIdx === -1) return res.status(404).json({ error: 'User not found' });

    db.users[uIdx].subscription = subscription;
    db.users[uIdx].subscriptionPlanId = subscriptionPlanId;
    saveDB(db);

    writeLog(
      'admin',
      `Admin changed subscription for ${db.users[uIdx].name} to: ${subscription} (${subscriptionPlanId || 'none'}).`,
      (req as any).user.id,
      (req as any).user.name
    );

    res.json({ success: true, user: db.users[uIdx] });
  });

  // Delete User
  app.delete('/api/admin/users/:userId', checkAdmin, (req, res) => {
    const { userId } = req.params;
    const db = getDB();
    const uIdx = db.users.findIndex(u => u.id === userId);
    if (uIdx === -1) return res.status(404).json({ error: 'User not found' });

    const deletedUser = db.users[uIdx];
    db.users.splice(uIdx, 1);
    saveDB(db);

    writeLog('admin', `Admin deleted user profile: ${deletedUser.name} (${deletedUser.email})`, (req as any).user.id, (req as any).user.name);
    res.json({ success: true });
  });

  // Get System Logs
  app.get('/api/admin/logs', checkAdmin, (req, res) => {
    const db = getDB();
    res.json({ logs: db.logs });
  });

  // Update SaaS Configurations
  app.post('/api/admin/config', checkAdmin, (req, res) => {
    const { dailyFreeLimit, sandboxMode, monthlyPrice, yearlyPrice } = req.body;

    const db = getDB();
    db.config = {
      dailyFreeLimit: dailyFreeLimit !== undefined ? Number(dailyFreeLimit) : db.config.dailyFreeLimit,
      sandboxMode: sandboxMode !== undefined ? Boolean(sandboxMode) : db.config.sandboxMode,
      monthlyPrice: monthlyPrice !== undefined ? Number(monthlyPrice) : db.config.monthlyPrice,
      yearlyPrice: yearlyPrice !== undefined ? Number(yearlyPrice) : db.config.yearlyPrice,
    };
    saveDB(db);

    writeLog('admin', 'Admin updated SaaS global parameter configurations.', (req as any).user.id, (req as any).user.name);
    res.json({ success: true, config: db.config });
  });


  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server successfully started and listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
