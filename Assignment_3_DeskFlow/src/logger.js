// Structured (JSON) logging: one JSON object per line
const log = (level) => (msg, extra = {}) =>
  console.log(JSON.stringify({ time: new Date().toISOString(), level, msg, ...extra }));

export const logger = { info: log('info'), warn: log('warn'), error: log('error') };
