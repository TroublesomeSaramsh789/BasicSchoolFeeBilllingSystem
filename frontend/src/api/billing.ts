import { api } from './client';
import type { Bill, BillTemplate, DashboardResponse, Transaction, User } from '../types/models';

export interface UserInput {
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
}

export interface TemplateItemInput {
  title: string;
  type: 'add' | 'subtract' | 'discount';
  amount: number;
  quantity: number;
  sortOrder: number;
}

export interface TemplateInput {
  name: string;
  description?: string;
  items: TemplateItemInput[];
}

export interface BillInput {
  date: string;
  notes?: string;
  templateId?: string;
  items: TemplateItemInput[];
}

export interface TransactionInput {
  date: string;
  remarks: string;
  payment: number;
  method: string;
}

export const billingApi = {
  getDashboard: async () => (await api.get<DashboardResponse>('/dashboard')).data,
  getUserBilling: async (id: string) => (await api.get<User>(`/users/${id}/billing`)).data,
  createUser: async (payload: UserInput) => (await api.post<User>('/users', payload)).data,
  updateUser: async (id: string, payload: UserInput) =>
    (await api.put<User>(`/users/${id}`, payload)).data,
  deleteUser: async (id: string) => api.delete(`/users/${id}`),
  createTemplate: async (payload: TemplateInput) =>
    (await api.post<BillTemplate>('/templates', payload)).data,
  updateTemplate: async (id: string, payload: TemplateInput) =>
    (await api.put<BillTemplate>(`/templates/${id}`, payload)).data,
  deleteTemplate: async (id: string) => api.delete(`/templates/${id}`),
  createBill: async (userId: string, payload: BillInput) =>
    (await api.post<Bill>(`/users/${userId}/bills`, payload)).data,
  updateBill: async (id: string, payload: BillInput) => (await api.put<Bill>(`/bills/${id}`, payload)).data,
  deleteBill: async (id: string) => api.delete(`/bills/${id}`),
  createTransaction: async (userId: string, payload: TransactionInput) =>
    (await api.post<Transaction>(`/users/${userId}/transactions`, payload)).data,
  updateTransaction: async (id: string, payload: TransactionInput) =>
    (await api.put<Transaction>(`/transactions/${id}`, payload)).data,
  deleteTransaction: async (id: string) => api.delete(`/transactions/${id}`),
};
