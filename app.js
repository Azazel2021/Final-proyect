const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const converterRoutes = require('./src/routes');
const { initializeDatabase } = require('./src/db/database');

const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'view', 'pages'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', converterRoutes);

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('No se pudo iniciar la base de datos:', error.message);
    process.exit(1);
  });
