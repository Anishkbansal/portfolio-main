const express = require('express');
const router = express.Router();
const thumbnailController = require('../controllers/thumbnail.controller');

router.post('/', thumbnailController.saveThumbnail);

module.exports = router;
