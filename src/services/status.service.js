const { AppError, ERROR_CODES } = require('../utils/errors');

const ALLOWED_TRANSITIONS = {
  open: new Set(['in_progress']),
  in_progress: new Set(['resolved']),
  resolved: new Set(['closed', 'in_progress']),
  closed: new Set(),
};

const ASSIGNABLE_STATUSES = new Set(['open', 'in_progress']);

function assertCanAssign(currentStatus) {
  if (!ASSIGNABLE_STATUSES.has(currentStatus)) {
    throw new AppError(
      409,
      ERROR_CODES.INVALID_STATE,
      `Cannot assign complaint when status is '${currentStatus}'`
    );
  }
}

function assertValidTransition(currentStatus, nextStatus, assignee) {
  const allowedNext = ALLOWED_TRANSITIONS[currentStatus];
  if (!allowedNext || !allowedNext.has(nextStatus)) {
    throw new AppError(
      409,
      ERROR_CODES.INVALID_TRANSITION,
      `Cannot transition status from '${currentStatus}' to '${nextStatus}'`
    );
  }

  if (currentStatus === 'open' && nextStatus === 'in_progress' && !assignee) {
    throw new AppError(
      409,
      ERROR_CODES.ASSIGNEE_REQUIRED,
      'An assignee is required before moving a complaint from open to in_progress'
    );
  }
}

module.exports = {
  assertCanAssign,
  assertValidTransition,
};