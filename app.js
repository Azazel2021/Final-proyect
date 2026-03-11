/*
  Archivo principal de la aplicación.
  Configura Express, middleware, rutas y arranca la base de datos.
*/

const express = require('express'); // framework web
const path = require('path'); // utilidades para manejar rutas de archivos
require('dotenv').config(); // cargar variables de entorno desde .env

const app = express(); // crear instancia de express
const converterRoutes = require('./src/routes'); // importar el enrutador
const { initializeDatabase } = require('./src/db/database'); // inicializador de SQLite

const PORT = process.env.PORT || 3000; // puerto por defecto 3000

// configurar motor de plantillas y carpeta de vistas
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'view', 'pages'));

// middleware para procesar datos
app.use(express.urlencoded({ extended: true })); // formularios HTML
app.use(express.json()); // JSON en peticiones AJAX
app.use(express.static(path.join(__dirname, 'public'))); // archivos estáticos

// montar rutas definidas en src/routes
app.use('/', converterRoutes);

// arrancar base de datos y luego levantar el servidor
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
