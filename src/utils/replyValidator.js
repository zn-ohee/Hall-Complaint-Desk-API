const { charLength } = require('./normalize');

const BANGLA_CHAR_REGEX = /[\u0980-\u09FF]/;

function isValidReply(reply, { room, studentId, language }) {
  if (typeof reply !== 'string') {
    return false;
  }

  const trimmed = reply.trim();
  const len = charLength(trimmed);
  if (len < 20 || len > 600) {
    return false;
  }

  if (!trimmed.includes(room)) {
    return false;
  }

  if (trimmed.includes(studentId)) {
    return false;
  }

  if (language === 'bn' && !BANGLA_CHAR_REGEX.test(trimmed)) {
    return false;
  }

  return true;
}

module.exports = {
  isValidReply,
};