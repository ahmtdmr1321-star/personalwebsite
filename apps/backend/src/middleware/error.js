const { ZodError } = require('zod');
const { ApiError } = require('../utils/apiError');

function notFoundHandler(req, res, next) {
  next(new ApiError(404, 'Route nicht gefunden.'));
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof ZodError) {
    return res.status(400).json({
      message: 'Validierung fehlgeschlagen.',
      errors: error.errors.map((issue) => ({
        feld: issue.path.join('.'),
        nachricht: issue.message
      }))
    });
  }

  const statusCode = error.statusCode || 500;
  const message = statusCode === 500 ? 'Interner Serverfehler.' : error.message;

  return res.status(statusCode).json({
    message,
    details: error.details
  });
}

module.exports = { notFoundHandler, errorHandler };
