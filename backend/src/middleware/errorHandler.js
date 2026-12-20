/**
 * Centralized Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('[Error]', err.stack || err.message);

  const isJsonParseError = err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400);
  const statusCode = isJsonParseError
    ? 400
    : err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);

  res.setHeader('Content-Type', 'application/json');
  res.status(statusCode).json({
    success: false,
    message: isJsonParseError ? 'Invalid JSON request payload' : (err.message || 'Internal Server Error'),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;
