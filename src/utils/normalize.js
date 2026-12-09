function charLength(str) {
  return [...str].length;
}

function normalizeForDuplicate(str) {
  return str.trim().toLowerCase().replace(/\s+/g, ' ');
}

function escapeLikePattern(str) {
  return str.replace(/[\\%_]/g, '\\$&');
}

module.exports = {
  charLength,
  normalizeForDuplicate,
  escapeLikePattern,
};