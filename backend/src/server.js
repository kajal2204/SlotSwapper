import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDb } from './utils/db.js';

const port = process.env.PORT || 4000;

async function start() {
  await connectDb();
  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});


