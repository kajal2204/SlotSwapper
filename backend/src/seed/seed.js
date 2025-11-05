import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDb } from '../utils/db.js';
import { User } from '../models/User.js';
import { Event, EVENT_STATUS } from '../models/Event.js';

async function run() {
  await connectDb();
  await mongoose.connection.dropDatabase();
  console.log('Database dropped. Seeding...');

  const passwordHash = await bcrypt.hash('password123', 10);

  const users = await User.insertMany([
    { name: 'Alice', email: 'alice@example.com', passwordHash },
    { name: 'Bob', email: 'bob@example.com', passwordHash },
    { name: 'Carol', email: 'carol@example.com', passwordHash }
  ]);

  const [alice, bob, carol] = users;
  const now = new Date();

  function addHours(d, h) { return new Date(d.getTime() + h * 3600 * 1000); }

  await Event.insertMany([
    { title: 'Alice Busy 1', startTime: addHours(now, 1), endTime: addHours(now, 2), status: EVENT_STATUS.BUSY, userId: alice._id },
    { title: 'Alice Swappable', startTime: addHours(now, 3), endTime: addHours(now, 4), status: EVENT_STATUS.SWAPPABLE, userId: alice._id },
    { title: 'Bob Swappable', startTime: addHours(now, 1), endTime: addHours(now, 2), status: EVENT_STATUS.SWAPPABLE, userId: bob._id },
    { title: 'Carol Busy', startTime: addHours(now, 5), endTime: addHours(now, 6), status: EVENT_STATUS.BUSY, userId: carol._id }
  ]);

  console.log('Seed complete. Users: alice@example.com / bob@example.com / carol@example.com (password123)');
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});


