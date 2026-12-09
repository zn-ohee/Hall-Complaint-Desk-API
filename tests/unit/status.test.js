const { assertCanAssign, assertValidTransition } = require('../../src/services/status.service');
const { ERROR_CODES } = require('../../src/utils/errors');

describe('status.service', () => {
  test('allows assignment only in open or in_progress', () => {
    expect(() => assertCanAssign('open')).not.toThrow();
    expect(() => assertCanAssign('in_progress')).not.toThrow();

    expect(() => assertCanAssign('resolved')).toThrow(
      expect.objectContaining({ statusCode: 409, code: ERROR_CODES.INVALID_STATE })
    );
    expect(() => assertCanAssign('closed')).toThrow(
      expect.objectContaining({ statusCode: 409, code: ERROR_CODES.INVALID_STATE })
    );
  });

  test('enforces allowed status transitions and reopen lifecycle', () => {
    expect(() => assertValidTransition('open', 'in_progress', 'Mr. Karim')).not.toThrow();
    expect(() => assertValidTransition('in_progress', 'resolved', 'Mr. Karim')).not.toThrow();
    expect(() => assertValidTransition('resolved', 'closed', 'Mr. Karim')).not.toThrow();
    expect(() => assertValidTransition('resolved', 'in_progress', 'Mr. Karim')).not.toThrow();
  });

  test('requires assignee when moving open -> in_progress', () => {
    expect(() => assertValidTransition('open', 'in_progress', null)).toThrow(
      expect.objectContaining({ statusCode: 409, code: ERROR_CODES.ASSIGNEE_REQUIRED })
    );
  });

  test('rejects disallowed transitions with INVALID_TRANSITION (checked before ASSIGNEE_REQUIRED)', () => {
    expect(() => assertValidTransition('open', 'closed', null)).toThrow(
      expect.objectContaining({ statusCode: 409, code: ERROR_CODES.INVALID_TRANSITION })
    );
    expect(() => assertValidTransition('open', 'open', null)).toThrow(
      expect.objectContaining({ statusCode: 409, code: ERROR_CODES.INVALID_TRANSITION })
    );
    expect(() => assertValidTransition('in_progress', 'closed', 'Mr. Karim')).toThrow(
      expect.objectContaining({ statusCode: 409, code: ERROR_CODES.INVALID_TRANSITION })
    );
    expect(() => assertValidTransition('closed', 'in_progress', 'Mr. Karim')).toThrow(
      expect.objectContaining({ statusCode: 409, code: ERROR_CODES.INVALID_TRANSITION })
    );
  });
});