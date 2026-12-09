const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_JSON: 'INVALID_JSON',
  NOT_FOUND: 'NOT_FOUND',
  DUPLICATE_COMPLAINT: 'DUPLICATE_COMPLAINT',
  INVALID_STATE: 'INVALID_STATE',
  INVALID_TRANSITION: 'INVALID_TRANSITION',
  ASSIGNEE_REQUIRED: 'ASSIGNEE_REQUIRED',
  TOO_MANY_OPEN: 'TOO_MANY_OPEN',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
};

class AppError extends Error {
  constructor(statusCode, code, message, extra = {}) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.extra = extra;
  }
}

module.exports = { AppError, ERROR_CODES };