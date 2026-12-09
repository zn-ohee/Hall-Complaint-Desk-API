const { ERROR_CODES } = require('../utils/errors');

function jsonErrorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        code: ERROR_CODES.INVALID_JSON,
        message: 'Malformed JSON in request body',
      },
    });
  }
  return next(err);
}

module.exports = jsonErrorHandler;