const express = require('express');
const router = express.Router();
const elementsController = require('../controllers/elements.controller');

router.get('/', elementsController.getElements);

module.exports = router;
