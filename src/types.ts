/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'user' | 'admin';
export type SubscriptionType = 'free' | 'premium';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  subscription: SubscriptionType;
  subscriptionPlanId?: string; // 'monthly' | 'yearly'
  dailyUsageCount: number;
  lastUsedAt?: string;
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  description: string;
  features: string[];
}

export interface ToolHistoryItem {
  id: string;
  userId: string;
  toolType: string;
  fileName: string;
  fileSize?: number;
  status: 'completed' | 'failed';
  createdAt: string;
}

export interface SystemLog {
  id: string;
  type: 'auth' | 'tool' | 'billing' | 'system' | 'admin';
  message: string;
  userId?: string;
  userName?: string;
  createdAt: string;
}

export interface AppConfig {
  dailyFreeLimit: number;
  sandboxMode: boolean;
  monthlyPrice: number;
  yearlyPrice: number;
}

export interface SystemStats {
  totalUsers: number;
  totalPremiumUsers: number;
  totalRevenue: number;
  totalOperations: number;
  toolUsageBreakdown: Record<string, number>;
}
