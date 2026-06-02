import { Router } from 'express';

import {
  createBill,
  createTransaction,
  deleteBill,
  deleteTransaction,
  getUserBilling,
  updateBill,
  updateTransaction,
} from '../controllers/billingController';
import { getDashboard } from '../controllers/dashboardController';
import {
  createTemplate,
  deleteTemplate,
  updateTemplate,
} from '../controllers/templateController';
import { createUser, deleteUser, updateUser } from '../controllers/userController';

export const apiRouter = Router();

apiRouter.get('/dashboard', getDashboard);

apiRouter.post('/users', createUser);
apiRouter.put('/users/:id', updateUser);
apiRouter.delete('/users/:id', deleteUser);
apiRouter.get('/users/:id/billing', getUserBilling);
apiRouter.post('/users/:id/bills', createBill);
apiRouter.post('/users/:id/transactions', createTransaction);

apiRouter.post('/templates', createTemplate);
apiRouter.put('/templates/:id', updateTemplate);
apiRouter.delete('/templates/:id', deleteTemplate);

apiRouter.put('/bills/:id', updateBill);
apiRouter.delete('/bills/:id', deleteBill);
apiRouter.put('/transactions/:id', updateTransaction);
apiRouter.delete('/transactions/:id', deleteTransaction);
