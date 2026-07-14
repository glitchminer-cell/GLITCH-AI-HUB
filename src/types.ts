/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  name: string;
  email: string;
  plan: 'free' | 'pro';
  createdAt: string;
  stripeCustomerId?: string;
}

export interface ApkVersion {
  id: string;
  version: string;
  releaseNotes: string;
  filePath: string;
  fileName: string;
  downloadCount: number;
  createdAt: string;
}

export interface Apk {
  id: string;
  name: string;
  packageName: string;
  description: string;
  currentVersion: string;
  filePath: string;
  fileName: string;
  downloadCount: number;
  downloadsToday: number;
  qrCode: string; // Base64 or local URL
  createdAt: string;
  updatedAt: string;
  userId: string;
  versions: ApkVersion[];
}

export interface AiChat {
  id: string;
  userId: string;
  prompt: string;
  response: string;
  category: 'Blog' | 'Email' | 'Social' | 'General';
  createdAt: string;
}

export interface Usage {
  aiQueriesUsed: number;
  aiQueriesLimit: number;
  apksUploaded: number;
  apksLimit: number;
  downloadsTotal: number;
}

export interface PaymentInvoice {
  id: string;
  amount: number;
  plan: 'pro';
  status: 'paid';
  date: string;
}
