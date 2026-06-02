import { Request, Response } from 'express';

import { AppDataSource } from '../config/data-source';
import { Bill } from '../entities/Bill';
import { BillTemplate } from '../entities/BillTemplate';
import { Transaction } from '../entities/Transaction';
import { User } from '../entities/User';
import type { LineItemInput } from '../types';
import { calculateBillTotal } from '../utils/billing';

const userRepository = () => AppDataSource.getRepository(User);
const billRepository = () => AppDataSource.getRepository(Bill);
const templateRepository = () => AppDataSource.getRepository(BillTemplate);
const transactionRepository = () => AppDataSource.getRepository(Transaction);

interface BillBody {
  items?: LineItemInput[];
  templateId?: string;
  date?: string;
  notes?: string;
}

interface TransactionBody {
  date?: string;
  remarks?: string;
  payment?: number;
  method?: string;
}

const loadUser = async (id: string) =>
  userRepository().findOne({
    where: { id },
    relations: {
      bills: { items: true, template: true },
      transactions: true,
    },
    order: {
      bills: { date: 'DESC' },
      transactions: { date: 'DESC' },
    },
  });

const resolveItems = async (body: BillBody) => {
  let items = (body.items ?? []) as LineItemInput[];

  if ((!items || items.length === 0) && body.templateId) {
    const template = await templateRepository().findOne({
      where: { id: body.templateId },
      relations: { items: true },
    });

    if (!template) {
      return { error: 'Template not found' as const };
    }

    items = template.items.map((item) => ({
      title: item.title,
      type: item.type,
      amount: Number(item.amount),
      quantity: item.quantity,
      sortOrder: item.sortOrder,
    }));
  }

  return { items };
};

export const createBill = async (
  request: Request<{ id: string }, unknown, Required<Pick<BillBody, 'date'>> & BillBody>,
  response: Response,
) => {
  const user = await userRepository().findOneBy({ id: request.params.id });

  if (!user) {
    return response.status(404).json({ message: 'User not found' });
  }

  const resolved = await resolveItems(request.body);
  if ('error' in resolved) {
    return response.status(404).json({ message: resolved.error });
  }

  const { items: normalizedItems, total } = calculateBillTotal(resolved.items);

  const bill = billRepository().create({
    userId: user.id,
    templateId: request.body.templateId ?? null,
    date: new Date(request.body.date),
    notes: request.body.notes,
    total,
    items: normalizedItems.map((item) => ({
      title: item.title,
      type: item.type,
      amount: Number(item.amount),
      quantity: item.quantity,
      subtotal: item.subtotal,
      sortOrder: item.sortOrder,
    })),
  });

  const savedBill = await billRepository().save(bill);
  return response.status(201).json(savedBill);
};

export const updateBill = async (
  request: Request<{ id: string }, unknown, BillBody>,
  response: Response,
) => {
  const repository = billRepository();
  const bill = await repository.findOne({
    where: { id: request.params.id },
    relations: { items: true },
  });

  if (!bill) {
    return response.status(404).json({ message: 'Bill not found' });
  }

  const resolved = await resolveItems(request.body);
  if ('error' in resolved) {
    return response.status(404).json({ message: resolved.error });
  }

  const incomingItems = resolved.items.length > 0
    ? resolved.items
    : bill.items.map((item) => ({
        title: item.title,
        type: item.type,
        amount: Number(item.amount),
        quantity: item.quantity,
        sortOrder: item.sortOrder,
      }));

  const { items: normalizedItems, total } = calculateBillTotal(incomingItems);

  repository.merge(bill, {
    date: request.body.date ? new Date(request.body.date) : bill.date,
    notes: request.body.notes ?? bill.notes,
    templateId: request.body.templateId ?? bill.templateId,
    total,
    items: normalizedItems.map((item) => ({
      title: item.title,
      type: item.type,
      amount: Number(item.amount),
      quantity: item.quantity,
      subtotal: item.subtotal,
      sortOrder: item.sortOrder,
    })),
  });

  const savedBill = await repository.save(bill);
  return response.json(savedBill);
};

export const deleteBill = async (request: Request<{ id: string }>, response: Response) => {
  const bill = await billRepository().findOneBy({ id: request.params.id });

  if (!bill) {
    return response.status(404).json({ message: 'Bill not found' });
  }

  await billRepository().remove(bill);
  return response.status(204).send();
};

export const createTransaction = async (
  request: Request<{ id: string }, unknown, Required<Pick<TransactionBody, 'date' | 'remarks' | 'payment' | 'method'>>>,
  response: Response,
) => {
  const user = await userRepository().findOneBy({ id: request.params.id });

  if (!user) {
    return response.status(404).json({ message: 'User not found' });
  }

  const transaction = transactionRepository().create({
    userId: user.id,
    date: new Date(request.body.date),
    remarks: request.body.remarks,
    payment: request.body.payment,
    method: request.body.method,
  });

  const savedTransaction = await transactionRepository().save(transaction);
  return response.status(201).json(savedTransaction);
};

export const updateTransaction = async (
  request: Request<{ id: string }, unknown, TransactionBody>,
  response: Response,
) => {
  const repository = transactionRepository();
  const transaction = await repository.findOneBy({ id: request.params.id });

  if (!transaction) {
    return response.status(404).json({ message: 'Transaction not found' });
  }

  repository.merge(transaction, {
    date: request.body.date ? new Date(request.body.date) : transaction.date,
    remarks: request.body.remarks ?? transaction.remarks,
    payment: request.body.payment ?? transaction.payment,
    method: request.body.method ?? transaction.method,
  });

  const savedTransaction = await repository.save(transaction);
  return response.json(savedTransaction);
};

export const deleteTransaction = async (request: Request<{ id: string }>, response: Response) => {
  const transaction = await transactionRepository().findOneBy({ id: request.params.id });

  if (!transaction) {
    return response.status(404).json({ message: 'Transaction not found' });
  }

  await transactionRepository().remove(transaction);
  return response.status(204).send();
};

export const getUserBilling = async (request: Request<{ id: string }>, response: Response) => {
  const user = await loadUser(request.params.id);

  if (!user) {
    return response.status(404).json({ message: 'User not found' });
  }

  response.json(user);
};
