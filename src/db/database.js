const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// ruta del archivo donde se guardará la base de datos SQLite
const dbPath = path.join(__dirname, '..', '..', 'data', 'converter.db');
const db = new sqlite3.Database(dbPath);

/**
 * Asegura que exista la tabla para historial de conversiones.
 * Devuelve una promesa para poder esperar inicialización.
 */
function initializeDatabase() {
  return new Promise((resolve, reject) => {
    const sql = `
      CREATE TABLE IF NOT EXISTS conversion_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        from_currency TEXT NOT NULL,
        to_currency TEXT NOT NULL,
        rate REAL NOT NULL,
        result REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    db.run(sql, (error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}

/**
 * Inserta una fila en conversion_history.
 */
function saveConversion({ amount, fromCurrency, toCurrency, rate, result }) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO conversion_history (amount, from_currency, to_currency, rate, result)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.run(sql, [amount, fromCurrency, toCurrency, rate, result], function onInsert(error) {
      if (error) {
        reject(error);
        return;
      }
      resolve(this.lastID);
    });
  });
}

/**
 * Recupera las últimas conversiones guardadas, ordenadas por fecha.
 * `limit` especifica cuántos registros devolver.
 */
function getRecentConversions(limit = 10) {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT id, amount, from_currency, to_currency, rate, result, created_at
      FROM conversion_history
      ORDER BY created_at DESC
      LIMIT ?
    `;

    db.all(sql, [limit], (error, rows) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(rows);
    });
  });
}

module.exports = {
  initializeDatabase,
  saveConversion,
  getRecentConversions,
};
