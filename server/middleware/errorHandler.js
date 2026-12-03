export function notFound(req, res, next) {
  const err = new Error(`Not found: ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
}

export function errorHandler(err, req, res, _next) {
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);
  const payload = {
    message: err.message || 'Internal server error',
  };
  if (err.errors) {
    payload.errors = err.errors;
  }
  if (process.env.NODE_ENV !== 'production' && status >= 500) {
    payload.stack = err.stack;
  }
  res.status(status).json(payload);
}
