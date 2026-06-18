/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Category {
  id: number;
  name: string;
  type: 'INCOME' | 'EXPENSE';
  color: string;
}

export interface Transaction {
  id: number;
  amount: number;
  description: string;
  type: 'INCOME' | 'EXPENSE';
  categoryId: number;
  date: string;
  userId: number;
}

export interface Step {
  id: number;
  title: string;
  shortDesc: string;
  details: string;
  badge: string;
  objectives: string[];
  tips: string[];
  codeFiles: {
    name: string;
    language: string;
    filepath: string;
    content: string;
  }[];
}

export interface TestResult {
  name: string;
  status: 'passed' | 'failed' | 'pending';
  executionTime: number;
  log: string[];
}

export interface MockDatabase {
  users: User[];
  categories: Category[];
  transactions: Transaction[];
  currentUserId: number | null;
  jwtToken: string | null;
}
