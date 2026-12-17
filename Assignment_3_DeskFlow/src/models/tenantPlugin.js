import mongoose from 'mongoose';
import { AsyncLocalStorage } from 'node:async_hooks';

// The auth middleware (and socket handlers) run each request inside this context,
// storing the tenantId taken from the verified JWT.
export const tenantContext = new AsyncLocalStorage();

// THE central multi-tenancy enforcement. Every schema that uses this plugin:
//  - gets a tenantId field
//  - has tenantId set automatically on save
//  - has tenantId added to every query / aggregate (overriding anything the caller passed)
// Outside a request (login, seed, Kafka consumers) there is no context, so nothing is added.
export default function tenantPlugin(schema) {
  schema.add({ tenantId: { type: mongoose.Schema.Types.ObjectId, required: true } });

  schema.pre('validate', function () {
    const ctx = tenantContext.getStore();
    if (ctx) this.tenantId = ctx.tenantId;
  });

  schema.pre(
    ['find', 'findOne', 'findOneAndUpdate', 'findOneAndDelete', 'updateOne', 'updateMany',
     'deleteOne', 'deleteMany', 'countDocuments'],
    function () {
      const ctx = tenantContext.getStore();
      if (ctx) this.where({ tenantId: ctx.tenantId });
    },
  );

  schema.pre('aggregate', function () {
    const ctx = tenantContext.getStore();
    if (ctx) this.pipeline().unshift({ $match: { tenantId: new mongoose.Types.ObjectId(ctx.tenantId) } });
  });
}
