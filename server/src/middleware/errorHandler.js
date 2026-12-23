export function errorHandler(err, _req, res, _next) {
  console.error('[API ERROR]', err);

  if (err.code === 'ECONNREFUSED') {
    return res.status(503).json({
      error: 'Cannot connect to MySQL database. Make sure MySQL Server is running and server/.env is configured.'
    });
  }

  if (err.code === 'ER_BAD_DB_ERROR' || err.code === 'ER_NO_SUCH_TABLE') {
    return res.status(503).json({
      error: 'Database or tables not initialized. Run "npm run db:init" to set up MySQL.'
    });
  }

  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal server error'
  });
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
