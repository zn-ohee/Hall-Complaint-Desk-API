const pool = require('../config/db');

function health(req, res) {
  return res.status(200).json({ status: 'ok' });
}

async function reset(req, res, next) {
  try {
    await pool.query('TRUNCATE TABLE complaints RESTART IDENTITY;');
    return res.status(200).json({ status: 'reset' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { health, reset };