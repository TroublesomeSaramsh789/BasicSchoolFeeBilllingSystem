export type LineItemType = 'add' | 'subtract' | 'discount';

export interface BillTemplateItem {
  id: string;
  title: string;
  type: LineItemType;
  amount: number;
  quantity: number;
  sortOrder: number;
}

export interface BillTemplate {
  id: string;
  name: string;
  description?: string | null;
  items: BillTemplateItem[];
  createdAt: string;
  updatedAt: string;
}

export interface BillItem {
  id: string;
  title: string;
  type: LineItemType;
  amount: number;
  quantity: number;
  subtotal: number;
  sortOrder: number;
}

export interface Bill {
  id: string;
  userId: string;
  templateId?: string | null;
  template?: BillTemplate | null;
  date: string;
  notes?: string | null;
  total: number;
  items: BillItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  date: string;
  remarks: string;
  payment: number;
  method: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  bills: Bill[];
  transactions: Transaction[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  users: number;
  templates: number;
  bills: number;
  transactions: number;
  invoicedAmount: number;
  paymentsReceived: number;
  outstandingBalance: number;
}

export interface DashboardResponse {
  summary: DashboardSummary;
  users: User[];
  templates: BillTemplate[];
}
