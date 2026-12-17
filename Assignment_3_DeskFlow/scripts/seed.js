// Wipes the database and creates 2 tenants (Acme, Globex): 1 admin, 2 agents, 2 customers, 5 tickets each.
// Password for every user: Password123!
import mongoose from 'mongoose';
import { connectMongo } from '../src/db.js';
import { seedDemo } from '../src/seedData.js';

await connectMongo();
await mongoose.connection.dropDatabase();
await seedDemo();
// Indexes must exist after dropDatabase (unique ticket number per tenant, unique eventId, ...)
await mongoose.syncIndexes();
console.log('Seeded Acme and Globex. Logins: admin1@acme.com, agent1@acme.com, customer1@acme.com, ... (same for globex.com), password Password123!');
await mongoose.disconnect();
