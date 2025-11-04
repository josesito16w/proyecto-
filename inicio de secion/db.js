// Módulo responsable de conectar la aplicación a la base de datos MongoDB.
// Exporta la función `connect` para inicializar la conexión y el objeto `mongoose`
// por si otras partes del proyecto necesitan acceder a modelos o utilidades.
const mongoose = require('mongoose');
const path = require('path');

// Carga variables de entorno desde el archivo `.env` en este mismo directorio.
// Esto permite configurar la URI de MongoDB y el nombre de la base de datos sin
// hardcodearlos en el código fuente.
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Obtener la URI de conexión desde las variables de entorno.
const uri = process.env.MONGODB_URI;
// Si no está configurada, salimos con error porque la app no puede acceder a la DB.
if (!uri) {
  console.error('MONGODB_URI not set in .env');
  process.exit(1);
}

// Función que inicia la conexión con MongoDB usando Mongoose.
// - useNewUrlParser y useUnifiedTopology: opciones recomendadas para evitar
//   warnings de deprecación del driver.
// - dbName: permite sobreescribir la base de datos a usar desde `process.env.DB_NAME`.
async function connect() {
  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      dbName: process.env.DB_NAME || undefined,
    });
    // Confirmación en consola para desarrollo/depuración
    console.log('Conectado a MongoDB');
  } catch (err) {
    // Si hay un error de conexión, lo registramos y detenemos la aplicación
    // porque muchas rutas dependen de tener la base de datos disponible.
    console.error('Error conectando a MongoDB:', err);
    process.exit(1);
  }
}

// Exportamos la función `connect` para llamarla desde el servidor al arrancar,
// y además exportamos `mongoose` para que otros módulos puedan definir modelos
// o usar utilidades del ODM sin requerir `mongoose` por separado.
module.exports = { connect, mongoose };
