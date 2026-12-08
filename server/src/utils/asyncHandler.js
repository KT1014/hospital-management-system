// Express 4 does not catch rejected promises, so every async controller
// is wrapped with this to forward errors to the error middleware.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
