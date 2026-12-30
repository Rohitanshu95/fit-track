import { AppError } from './errorHandler.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      const msg = firstIssue
        ? `${firstIssue.path.join('.') || 'body'}: ${firstIssue.message}`
        : 'Invalid request body';
      return next(new AppError(msg, 400, 'VALIDATION_ERROR'));
    }
    req.validatedBody = parsed.data;
    return next();
  };
}
