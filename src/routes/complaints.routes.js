const express = require('express');
const complaintsController = require('../controllers/complaints.controller');
const validatePathId = require('../middleware/validatePathId');

const router = express.Router();

router.post('/', complaintsController.create);
router.get('/', complaintsController.list);
router.get('/:id', validatePathId, complaintsController.getById);
router.patch('/:id/assign', validatePathId, complaintsController.assign);
router.patch('/:id/status', validatePathId, complaintsController.updateStatus);
router.get('/:id/similar', validatePathId, complaintsController.getSimilar);
router.post('/:id/draft-reply', validatePathId, complaintsController.draftReply);

module.exports = router;