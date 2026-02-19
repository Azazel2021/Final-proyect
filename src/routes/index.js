const express = require('express');
const { showConverter, handleConversion } = require('../controller/converterController');

const router = express.Router();

router.get('/', showConverter);
router.post('/convert', handleConversion);

module.exports = router;
