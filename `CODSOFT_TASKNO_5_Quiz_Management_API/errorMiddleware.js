exports.notFound = (req, res) => res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
exports.errorHandler = (err, _req, res, _next) => {
  const status = err.statusCode || (err.name === "ValidationError" ? 400 : err.code === 11000 ? 409 : 500);
  res.status(status).json({ success: false, message: status === 500 ? "Internal server error" : err.message,
    ...(err.errors ? { errors: Object.values(err.errors).map(e => e.message) } : {}) });
};
