const axios = require('axios'); // cliente HTTP para llamadas externas

// URL base de servicio de cambio; se puede configurar via .env
const API_BASE_URL = process.env.EXCHANGE_API_URL || 'https://api.frankfurter.app';

/**
 * Llama a un servicio externo para convertir divisas.
 * Valida los parámetros y estructura la respuesta.
 */
async function convertCurrency(amount, fromCurrency, toCurrency) {
  const normalizedAmount = Number(amount);

  // validaciones básicas
  if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
    throw new Error('El monto debe ser un numero mayor que cero.');
  }

  const from = String(fromCurrency || '').toUpperCase();
  const to = String(toCurrency || '').toUpperCase();

  if (!from || !to) {
    throw new Error('Debes indicar moneda origen y destino.');
  }

  if (from === to) {
    // misma moneda, tasa 1
    return {
      amount: normalizedAmount,
      fromCurrency: from,
      toCurrency: to,
      rate: 1,
      result: normalizedAmount,
    };
  }

  const url = `${API_BASE_URL}/latest`;
  const response = await axios.get(url, {
    params: {
      amount: normalizedAmount,
      from,
      to,
    },
    timeout: 8000,
  });

  const result = response?.data?.rates?.[to];

  if (!Number.isFinite(result)) {
    throw new Error('No fue posible obtener la tasa de cambio para esas monedas.');
  }

  return {
    amount: normalizedAmount,
    fromCurrency: from,
    toCurrency: to,
    rate: result / normalizedAmount,
    result,
  };
}

module.exports = {
  convertCurrency,
};
