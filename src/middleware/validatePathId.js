const { parseStrictPositiveInt } = require('../utils/validators');

function validatePathId(req, res, next) {
  try {
    req.complaintId = parseStrictPositiveInt(req.params.id, 'id');
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = validatePathId;