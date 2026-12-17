// Public, static pricing plans. Cached by browsers/CDNs for 2 minutes.
const PLANS = [
  { id: 'free', name: 'Free', priceMonthly: 0, agents: 2, features: ['Up to 2 agents', '100 tickets / month', 'Email notifications'] },
  { id: 'pro', name: 'Pro', priceMonthly: 29, agents: 10, features: ['Up to 10 agents', 'Unlimited tickets', 'Real-time updates', 'Audit log'] },
  { id: 'enterprise', name: 'Enterprise', priceMonthly: 99, agents: null, features: ['Unlimited agents', 'Dedicated tenant support', 'SLA reporting', 'Priority support'] },
];

export const list = (req, res) => {
  res.set('Cache-Control', 'public, max-age=120');
  res.json({ data: PLANS, generatedAt: new Date().toISOString() });
};
