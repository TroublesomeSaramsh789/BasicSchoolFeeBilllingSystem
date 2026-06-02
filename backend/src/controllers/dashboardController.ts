import { Request, Response } from 'express';

import { AppDataSource } from '../config/data-source';
import { Bill } from '../entities/Bill';
import { BillTemplate } from '../entities/BillTemplate';
import { Transaction } from '../entities/Transaction';
import { User } from '../entities/User';

export const getDashboard = async (_request: Request, response: Response) => {
  const userRepository = AppDataSource.getRepository(User);
  const templateRepository = AppDataSource.getRepository(BillTemplate);
  const billRepository = AppDataSource.getRepository(Bill);
  const transactionRepository = AppDataSource.getRepository(Transaction);

  const [users, templates, bills, transactions] = await Promise.all([
    userRepository.find({
      relations: {
        bills: { items: true, template: true },
        transactions: true,
      },
      order: {
        createdAt: 'DESC',
        bills: { date: 'DESC' },
        transactions: { date: 'DESC' },
      },
    }),
    templateRepository.find({ order: { createdAt: 'DESC' } }),
    billRepository.find(),
    transactionRepository.find(),
  ]);

  const invoicedAmount = bills.reduce((sum, bill) => sum + Number(bill.total), 0);
  const paymentsReceived = transactions.reduce(
    (sum, transaction) => sum + Number(transaction.payment),
    0,
  );

  response.json({
    summary: {
      users: users.length,
      templates: templates.length,
      bills: bills.length,
      transactions: transactions.length,
      invoicedAmount,
      paymentsReceived,
      outstandingBalance: Number((invoicedAmount - paymentsReceived).toFixed(2)),
    },
    users,
    templates,
  });
};
