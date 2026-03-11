const express = require('express');
const { showConverter, handleConversion, getHistory } = require('../controller/converterController');

const router = express.Router();

// ruta principal: muestra el formulario de conversión
router.get('/', showConverter);

// recibe POST de conversión y procesa el resultado
router.post('/convert', handleConversion);

// devuelve historial en JSON (para que el cliente AJAX lo consuma)
router.get('/history', getHistory);

module.exports = router;
