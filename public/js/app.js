// script del lado del cliente para el conversor de divisas
// realiza validaciones y envía peticiones AJAX al servidor

const form = document.getElementById('converterForm');
const amountInput = document.getElementById('amount');
const fromSelect = document.getElementById('fromCurrency');
const toSelect = document.getElementById('toCurrency');
const invertBtn = document.getElementById('invertBtn');
const historyBody = document.getElementById('historyBody');
const errorElem = document.querySelector('.error');
const resultElem = document.querySelector('.result');

/** valida los campos antes de enviar al servidor */
function validate() {
  const amount = parseFloat(amountInput.value);
  if (!Number.isFinite(amount) || amount <= 0) {
    showError('El monto debe ser un número mayor que cero.');
    return false;
  }
  if (fromSelect.value === toSelect.value) {
    showError('Las monedas de origen y destino no pueden ser iguales.');
    return false;
  }
  clearMessages();
  return true;
}

/** muestra mensaje de error en la UI */
function showError(msg) {
  if (errorElem) {
    errorElem.textContent = msg;
  }
}

/** presenta el resultado de la conversión en la página */
function showResult(data) {
  if (resultElem) {
    resultElem.innerHTML =
      `${data.amount.toFixed(2)} ${data.fromCurrency} = ${data.result.toFixed(2)} ${data.toCurrency}`;
    // también actualiza la tasa si existe párrafo adicional
    const ratePara = document.querySelector('p.result + p');
    if (ratePara) {
      ratePara.textContent = `Tasa: 1 ${data.fromCurrency} = ${data.rate.toFixed(6)} ${data.toCurrency}`;
    }
  }
}

/** borra mensajes previos de error/resultado */
function clearMessages() {
  if (errorElem) errorElem.textContent = '';
  if (resultElem) resultElem.textContent = '';
}

// evento al enviar formulario
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validate()) return;
  const payload = {
    amount: amountInput.value,
    fromCurrency: fromSelect.value,
    toCurrency: toSelect.value,
  };
  fetch('/convert', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Accept': 'application/json',
    },
    body: JSON.stringify(payload),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.error) {
        showError(data.error);
        return;
      }
      showResult(data.result);
      populateHistory(data.history);
    })
    .catch((err) => {
      showError('Error en la comunicación con el servidor');
      console.error(err);
    });
});

// botón para intercambiar monedas
invertBtn.addEventListener('click', () => {
  const from = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = from;
});

/** rellena la tabla de historial con los datos recibidos */
function populateHistory(history) {
  if (!historyBody) return;
  historyBody.innerHTML = '';
  history.forEach((item) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.created_at}</td>
      <td>${Number(item.amount).toFixed(2)} ${item.from_currency} -> ${item.to_currency}</td>
      <td>${Number(item.result).toFixed(2)} ${item.to_currency}</td>
      <td>${Number(item.rate).toFixed(6)}</td>
    `;
    historyBody.appendChild(row);
  });
}

// obtiene historial cada 5 segundos
function refreshHistory() {
  fetch('/history')
    .then((res) => res.json())
    .then(populateHistory)
    .catch((err) => console.error('failed loading history', err));
}

setInterval(refreshHistory, 5000);
// carga inicial
refreshHistory();
