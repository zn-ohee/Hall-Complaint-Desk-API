const express = require('express');
const systemController = require('../controllers/system.controller');

const router = express.Router();

router.get('/health', systemController.health);
router.post('/reset', systemController.reset);

module.exports = router;