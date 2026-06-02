import dotenv from 'dotenv';

import { app } from './app';
import { AppDataSource } from './config/data-source';

dotenv.config();

const port = Number(process.env.PORT ?? 4000);

const start = async () => {
  await AppDataSource.initialize();
  app.listen(port, () => {
    console.log(`Backend listening on http://localhost:${port}`);
  });
};

void start();
