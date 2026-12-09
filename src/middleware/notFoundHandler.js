const { ERROR_CODES } = require('../utils/errors');

function notFoundHandler(req, res) {
  return res.status(404).json({
    error: {
      code: ERROR_CODES.NOT_FOUND,
      message: `Route ${req.method} ${req.originalUrl} not found`,
    },
  });
}

module.exports = notFoundHandler;