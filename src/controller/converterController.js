// controlador de conversiones de divisas
// aquí se definen los manejadores de ruta que usa express

const { convertCurrency } = require('../services/exchangeService');
const { saveConversion, getRecentConversions } = require('../db/database');

/**
 * Muestra la página principal con el formulario vacío y el historial.
 * Invocada en GET /
 */
async function showConverter(req, res) {
  const history = await getRecentConversions(); // recuperar historial reciente

  res.render('index', {
    result: null,
    error: null,
    form: {
      amount: '',
      fromCurrency: 'USD',
      toCurrency: 'EUR',
    },
    history,
  });
}

/**
 * Procesa la conversión enviada por el usuario.
 * Puede devolver HTML o JSON dependiendo de si la petición es AJAX.
 */
async function handleConversion(req, res) {
  const { amount, fromCurrency, toCurrency } = req.body;

  try {
    const conversion = await convertCurrency(amount, fromCurrency, toCurrency);
    await saveConversion(conversion); // guardar en base de datos
    const history = await getRecentConversions();

    // si la solicitud viene de un fetch/ajax, respondemos con JSON
    if (req.xhr || req.accepts('json')) {
      return res.json({ result: conversion, history });
    }

    // si no, renderizamos la vista normal
    res.render('index', {
      result: conversion,
      error: null,
      form: {
        amount,
        fromCurrency,
        toCurrency,
      },
      history,
    });
  } catch (error) {
    const history = await getRecentConversions();

    if (req.xhr || req.accepts('json')) {
      return res.status(400).json({ error: error.message, history });
    }

    res.status(400).render('index', {
      result: null,
      error: error.message,
      form: {
        amount,
        fromCurrency,
        toCurrency,
      },
      history,
    });
  }
}

/**
 * Devuelve el historial en formato JSON.
 * Utilizado por la petición periódica del cliente (/history).
 */
async function getHistory(req, res) {
  try {
    const history = await getRecentConversions();
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: 'Error leyendo historial' });
  }
}

module.exports = {
  showConverter,
  handleConversion,
  getHistory,
};
