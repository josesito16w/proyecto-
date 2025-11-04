// Servidor principal de la aplicación.
// - Expone rutas para registro (/register), login (/login) y envío de confirmaciones (/enviar-confirmacion)
// - Se conecta a MongoDB usando el módulo `db.js` y usa el modelo `Usuario`.
// - Configura un transporter de nodemailer para enviar correos (leer .env para credenciales).
const express = require('express');
const path = require('path');
const app = express();
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { connect } = require('./db');
const Usuario = require('./models/Usuario');

// Configuración del transporter de nodemailer.
// Importante: para Gmail suele ser necesario configurar 2FA y usar un app-password.
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        rejectUnauthorized: false
    }
});

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Servir archivos estáticos desde la raíz del proyecto para que rutas como /styles.css funcionen
app.use(express.static(path.join(__dirname, '..')));

// Ruta principal: mostrar login.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

// Registro usando MongoDB
app.post('/register', async (req, res) => {
    try {
        const { nombre, usuario, correo, password } = req.body;
        if (!nombre || !usuario || !correo || !password) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
        }
        // Verificar existencia
        const exists = await Usuario.findOne({ $or: [{ usuario }, { correo }] }).exec();
        if (exists) return res.status(409).json({ error: 'Usuario o correo ya existe.' });
        // Hashear contraseña
        const saltRounds = 10;
        const hash = await bcrypt.hash(password, saltRounds);
        const nuevo = new Usuario({ nombre, usuario, correo, password: hash });
        await nuevo.save();
        res.json({ success: true });
    } catch (err) {
        console.error('Error /register:', err);
        res.status(500).json({ error: 'Error interno al registrar usuario.' });
    }
});

// Login usando MongoDB
app.post('/login', async (req, res) => {
    try {
        const { usuario, password } = req.body;
        if (!usuario || !password) return res.status(400).json({ error: 'Usuario y contraseña son requeridos.' });
        const user = await Usuario.findOne({ $or: [{ usuario }, { correo: usuario }] }).exec();
        if (!user) return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
        res.json({ success: true, nombre: user.nombre, email: user.correo });
    } catch (err) {
        console.error('Error /login:', err);
        res.status(500).json({ error: 'Error interno al iniciar sesión.' });
    }
});

// Endpoint para enviar correo de confirmación de compra
app.post('/enviar-confirmacion', async (req, res) => {
    try {
        console.log('Recibida solicitud de envío de correo:', req.body);
        const { email, detalleCompra, total } = req.body;
        
        if (!email) {
            console.error('Error: No se proporcionó dirección de correo');
            return res.status(400).json({ 
                success: false, 
                error: 'No se proporcionó dirección de correo electrónico' 
            });
        }

        if (!detalleCompra || !Array.isArray(detalleCompra) || detalleCompra.length === 0) {
            console.error('Error: Carrito vacío o inválido');
            return res.status(400).json({ 
                success: false, 
                error: 'El carrito está vacío o es inválido' 
            });
        }

        console.log('Intentando enviar correo a:', email);
        
        let totalCalculado = detalleCompra.reduce((sum, item) => sum + (parseFloat(item.precio) * item.cantidad), 0);
        
        console.log('Preparando envío de correo...');
        // Enviar el correo
        await transporter.sendMail({
            from: '"Dulcería Mary" <' + process.env.EMAIL_USER + '>',
            to: email,
            subject: '¡Gracias por tu compra en Dulcería Mary!',
            html: `
                <h1 style="color: #ff9800;">¡Gracias por tu compra en Dulcería Mary!</h1>
                <h2 style="color: #ff9800;">Detalles de tu pedido:</h2>
                <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                    <thead>
                        <tr style="background-color: #ffd180;">
                            <th style="padding: 10px; border: 1px solid #ddd;">Producto</th>
                            <th style="padding: 10px; border: 1px solid #ddd;">Cantidad</th>
                            <th style="padding: 10px; border: 1px solid #ddd;">Precio</th>
                            <th style="padding: 10px; border: 1px solid #ddd;">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${detalleCompra.map(item => `
                            <tr>
                                <td style="padding: 10px; border: 1px solid #ddd;">${item.nombre}</td>
                                <td style="padding: 10px; border: 1px solid #ddd;">${item.cantidad}</td>
                                <td style="padding: 10px; border: 1px solid #ddd;">$${parseFloat(item.precio).toFixed(2)}</td>
                                <td style="padding: 10px; border: 1px solid #ddd;">$${(parseFloat(item.precio) * item.cantidad).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                        <tr style="background-color: #fff3e0;">
                            <td colspan="3" style="padding: 10px; border: 1px solid #ddd; text-align: right;"><strong>Total:</strong></td>
                            <td style="padding: 10px; border: 1px solid #ddd;"><strong>$${totalCalculado.toFixed(2)}</strong></td>
                        </tr>
                    </tbody>
                </table>
                <div style="margin-top: 20px; padding: 20px; background-color: #fff3e0; border-radius: 8px;">
                    <p style="margin: 0;">¡Gracias por tu preferencia!</p>
                    <p style="margin: 5px 0;">Dulcería Mary</p>
                </div>
            `
        });

        res.json({ success: true, message: 'Correo enviado correctamente' });
    } catch (error) {
        console.error('Error al enviar el correo:', error);
        // Enviar detalle del error en desarrollo para depuración (no exponer en producción)
        res.status(500).json({ success: false, error: 'Error al enviar el correo de confirmación', detail: error && error.message ? error.message : String(error) });
    }
});

// Iniciar el servidor y conectar a la base de datos
connect().then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor iniciado en http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('Error al iniciar:', err);
});
