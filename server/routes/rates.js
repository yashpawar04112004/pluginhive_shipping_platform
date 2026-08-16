const express = require('express');
const router = express.Router();
const rateController = require('../controllers/rateController');

router.post('/calculate', rateController.calculateRates);

module.exports = router;
