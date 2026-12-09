const { AppError, ERROR_CODES } = require('./errors');
const { charLength } = require('./normalize');

const VALID_HALLS = new Set(['Lalon', 'Shaheed', 'Zia']);
const VALID_CATEGORIES = new Set(['electrical', 'plumbing', 'internet', 'cleaning', 'other']);
const VALID_PRIORITIES = new Set(['urgent', 'high', 'medium', 'low']);
const VALID_STATUSES = new Set(['open', 'in_progress', 'resolved', 'closed']);
const VALID_SORTS = new Set(['id_asc', 'id_desc', 'priority_desc']);

function assertPlainObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Request body must be a JSON object');
  }
}

function validateCreateComplaint(body) {
  assertPlainObject(body);

  const { studentId, hall, room, text } = body;

  if (typeof studentId !== 'string' || !/^\d{7}$/.test(studentId)) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'studentId must be a string of exactly 7 digits');
  }

  if (typeof hall !== 'string' || !VALID_HALLS.has(hall)) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'hall must be one of Lalon, Shaheed, or Zia');
  }

  if (typeof room !== 'string') {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'room must be a string');
  }
  const trimmedRoom = room.trim();
  const roomLen = charLength(trimmedRoom);
  if (roomLen < 1 || roomLen > 10) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'room must be 1-10 characters after trim');
  }

  if (typeof text !== 'string') {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'text must be a string');
  }
  const trimmedText = text.trim();
  const textLen = charLength(trimmedText);
  if (textLen < 10 || textLen > 500) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'text must be 10-500 characters after trim');
  }

  return {
    studentId,
    hall,
    room: trimmedRoom,
    text: trimmedText,
  };
}

function parseStrictPositiveInt(value, fieldName) {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, `${fieldName} must be a positive integer`);
  }
  const num = Number(value);
  if (!Number.isSafeInteger(num) || num > 2147483647) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, `${fieldName} is out of valid integer range`);
  }
  return num;
}

function validateListQuery(query) {
  const filters = {};

  if (query.hall !== undefined) {
    if (typeof query.hall !== 'string' || !VALID_HALLS.has(query.hall)) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid hall filter');
    }
    filters.hall = query.hall;
  }

  if (query.category !== undefined) {
    if (typeof query.category !== 'string' || !VALID_CATEGORIES.has(query.category)) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid category filter');
    }
    filters.category = query.category;
  }

  if (query.priority !== undefined) {
    if (typeof query.priority !== 'string' || !VALID_PRIORITIES.has(query.priority)) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid priority filter');
    }
    filters.priority = query.priority;
  }

  if (query.status !== undefined) {
    if (typeof query.status !== 'string' || !VALID_STATUSES.has(query.status)) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid status filter');
    }
    filters.status = query.status;
  }

  if (query.q !== undefined) {
    if (typeof query.q !== 'string') {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid q filter');
    }
    filters.q = query.q;
  }

  let sort = 'id_asc';
  if (query.sort !== undefined) {
    if (typeof query.sort !== 'string' || !VALID_SORTS.has(query.sort)) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid sort value');
    }
    sort = query.sort;
  }

  let page = 1;
  if (query.page !== undefined) {
    page = parseStrictPositiveInt(query.page, 'page');
  }

  let limit = 10;
  if (query.limit !== undefined) {
    limit = parseStrictPositiveInt(query.limit, 'limit');
    if (limit > 50) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'limit must be between 1 and 50');
    }
  }

  return { filters, sort, page, limit };
}

module.exports = {
  VALID_HALLS,
  VALID_CATEGORIES,
  VALID_PRIORITIES,
  VALID_STATUSES,
  assertPlainObject,
  parseStrictPositiveInt,
  validateCreateComplaint,
  validateListQuery,
  validateAssignBody,
  validateStatusBody,   
  validateSimilarQuery,
  validateDraftReplyBody
};

function validateAssignBody(body) {
  assertPlainObject(body);

  const { assignee } = body;
  if (typeof assignee !== 'string') {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'assignee must be a string');
  }

  const trimmed = assignee.trim();
  const len = charLength(trimmed);
  if (len < 1 || len > 40) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'assignee must be 1-40 characters after trim');
  }

  return trimmed;
}

function validateStatusBody(body) {
  assertPlainObject(body);

  const { status } = body;
  if (typeof status !== 'string' || !VALID_STATUSES.has(status)) {
    throw new AppError(
      400,
      ERROR_CODES.VALIDATION_ERROR,
      'status must be one of open, in_progress, resolved, or closed'
    );
  }

  return status;
}

function validateSimilarQuery(query) {
  if (query.k === undefined) {
    return { k: 3 };
  }

  const k = parseStrictPositiveInt(query.k, 'k');
  if (k > 10) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'k must be an integer between 1 and 10');
  }

  return { k };
}

const VALID_LANGUAGES = new Set(['en', 'bn']);
const VALID_TONES = new Set(['formal', 'friendly']);

function validateDraftReplyBody(body) {
  assertPlainObject(body);

  const { language, tone } = body;

  if (typeof language !== 'string' || !VALID_LANGUAGES.has(language)) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'language must be "en" or "bn"');
  }

  let resolvedTone = 'formal';
  if (tone !== undefined) {
    if (typeof tone !== 'string' || !VALID_TONES.has(tone)) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'tone must be "formal" or "friendly"');
    }
    resolvedTone = tone;
  }

  return { language, tone: resolvedTone };
}