// Esquema Mongoose para usuarios.
// Campos:
// - nombre: nombre completo del usuario
// - usuario: nombre de usuario (único)
// - correo: email (único)
// - password: contraseña hasheada
// timestamps: añade createdAt y updatedAt automáticamente
const { Schema, model } = require('mongoose');

const usuarioSchema = new Schema({
  nombre: { type: String, required: true },
  usuario: { type: String, required: true, unique: true },
  correo: { type: String, required: true, unique: true },
  password: { type: String, required: true },
}, { timestamps: true });

module.exports = model('Usuario', usuarioSchema);
