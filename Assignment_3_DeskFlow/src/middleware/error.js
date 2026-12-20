import { ZodError } from 'zod';
import { AppError } from '../errors.js';
import { logger } from '../logger.js';

const normalize = (err) => {
  if (err instanceof AppError) return err;
  if (err instanceof ZodError)
    return new AppError(400, 'VALIDATION_ERROR', 'Invalid input',
      err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })));
  if (err.name === 'CastError') return new AppError(404, 'NOT_FOUND', 'Resource not found');
  if (err.code === 11000) return new AppError(409, 'DUPLICATE', 'Resource already exists');
  if (err.type === 'entity.parse.failed') return new AppError(400, 'INVALID_JSON', 'Malformed JSON body');
  if (err.type === 'entity.too.large') return new AppError(413, 'PAYLOAD_TOO_LARGE', 'Request body too large');
  logger.error('unhandled error', { error: err.message, stack: err.stack });
  return new AppError(500, 'INTERNAL_ERROR', 'Something went wrong');
};

export const notFound = (req, res, next) => next(new AppError(404, 'NOT_FOUND', 'Route not found'));

// The ONE error format of the API: { error: { code, message, details?, correlationId } }
export function errorHandler(err, req, res, next) {
  const e = normalize(err);
  res.status(e.status).json({ error: { code: e.code, message: e.message, details: e.details, correlationId: req.id } });
}
