const complaintService = require('../services/complaint.service');

async function getStats(req, res, next) {
  try {
    const stats = await complaintService.getStats();
    return res.status(200).json(stats);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getStats };