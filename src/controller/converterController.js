const { convertCurrency } = require('../services/exchangeService');
const { saveConversion, getRecentConversions } = require('../db/database');

async function showConverter(req, res) {
  const history = await getRecentConversions();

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

async function handleConversion(req, res) {
  const { amount, fromCurrency, toCurrency } = req.body;

  try {
    const conversion = await convertCurrency(amount, fromCurrency, toCurrency);
    await saveConversion(conversion);
    const history = await getRecentConversions();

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

module.exports = {
  showConverter,
  handleConversion,
};
