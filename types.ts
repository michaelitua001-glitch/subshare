
export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  plan: 'Free' | 'Premium';
  watchlist: string[];
}

export interface Notification {
  id: number;
  text: string;
  time: string;
  read: boolean;
}

// --- Transaction Types ---
export type TransactionType = 'Purchase' | 'Deposit' | 'Sales' | 'Withdrawal';
export type TransactionStatus = 'Completed' | 'Pending' | 'Failed';

export interface Transaction {
  id: number;
  name: string;
  date: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  icon: string;
  color: string;
  bg: string;
}

// --- Subscription Types ---
export interface Subscription {
  id: string;
  name: string;
  plan: string;
  price: number;
  renewalDate: string;
  icon: string | any; // 'any' to support JSX elements if needed
  color: string;
  bg: string;
}

// --- Marketplace Types ---
export interface Listing {
  id: string;
  name: string;
  plan: string;
  price: number;
  cycle: string;
  slots: string;
  billing: string;
  icon: any;
  color: string;
  bg: string;
  verified: boolean;
  full: boolean;
  watched: boolean;
  category: string;
  renewable: boolean;
  timestamp: number;
  sellerId?: string;
}

// --- Toast Types ---
export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}
