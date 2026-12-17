// Demo data: 2 tenants (Acme, Globex), each 1 admin, 2 agents, 2 customers, 5 tickets.
// Password for every user: Password123!
import bcrypt from 'bcryptjs';
import { Tenant } from './models/Tenant.js';
import { User } from './models/User.js';
import { Ticket } from './models/Ticket.js';
import { Counter } from './models/Counter.js';
import { PRIORITIES } from './constants.js';

export async function seedDemo() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  for (const name of ['Acme', 'Globex']) {
    const tenant = await Tenant.create({ name });
    const make = (role, n) =>
      User.create({ tenantId: tenant._id, name: `${name} ${role} ${n}`, email: `${role}${n}@${name.toLowerCase()}.com`, role, passwordHash });

    await make('admin', 1);
    const agents = [await make('agent', 1), await make('agent', 2)];
    const customers = [await make('customer', 1), await make('customer', 2)];

    for (let i = 1; i <= 5; i++) {
      await Ticket.create({
        tenantId: tenant._id,
        number: i,
        title: `${name} issue #${i}`,
        description: 'Seeded ticket',
        priority: PRIORITIES[i % 3],
        createdBy: customers[i % 2]._id,
        assignee: agents[i % 2]._id,
      });
    }
    await Counter.create({ tenantId: tenant._id, seq: 5 });
  }
}
