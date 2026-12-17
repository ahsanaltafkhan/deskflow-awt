import { AuditLog } from '../models/AuditLog.js';
import { paginate } from '../utils/paginate.js';

export const list = (query) => paginate(AuditLog, {}, query); // tenant filter added by the plugin
