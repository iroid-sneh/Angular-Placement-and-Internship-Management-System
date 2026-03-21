const express = require('express');
const router = express.Router();
const { getAll, create } = require('../controllers/applicationController');
const applicationController = require('../controllers/applicationController');

router.get('/', getAll);
router.post('/', create);
router.put('/:id', applicationController.updateStatus);

module.exports = router;
