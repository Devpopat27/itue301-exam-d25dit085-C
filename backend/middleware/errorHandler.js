// Global error handler (registered LAST). Never sends the stack trace.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Mongoose schema validation failed -> 400 with list of messages
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }
  // Duplicate unique key (e.g. same email) -> 409
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return res.status(409).json({ success: false, message: `Duplicate value for ${field}` });
  }
  // Bad ObjectId etc. -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${err.path}: ${err.value}` });
  }
  console.error(err.message);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
}

module.exports = errorHandler;
