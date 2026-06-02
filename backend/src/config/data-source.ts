import 'reflect-metadata';
import dotenv from 'dotenv';
import { DataSource } from 'typeorm';

import { Bill } from '../entities/Bill';
import { BillItem } from '../entities/BillItem';
import { BillTemplate } from '../entities/BillTemplate';
import { BillTemplateItem } from '../entities/BillTemplateItem';
import { Transaction } from '../entities/Transaction';
import { User } from '../entities/User';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  database: process.env.DB_NAME ?? 'billing_system',
  synchronize: true,
  logging: false,
  entities: [User, BillTemplate, BillTemplateItem, Bill, BillItem, Transaction],
});
