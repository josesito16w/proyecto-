// Script corto para manejar el formulario de creación de cuenta.
// Pasos principales:
// 1) Validar campos en el cliente
// 2) Enviar POST a /register con los datos
// 3) Mostrar mensaje según la respuesta del servidor
document.querySelector('form').addEventListener('submit', async function(e) {
    e.preventDefault();

    // Leer valores del formulario
    const nombre = document.getElementById('nombreCompleto').value.trim();
    const usuario = document.getElementById('nuevoUsuario').value.trim();
    const correo = document.getElementById('nuevoCorreo').value.trim();
    const password = document.getElementById('nuevoPassword').value;
    const confirm = document.getElementById('confirmPassword').value;
    const help = document.getElementById('passwordHelp');
    help.textContent = '';

    // Validaciones sencillas (cliente)
    if (!nombre || !usuario || !correo || !password || !confirm) {
        help.textContent = "Por favor, completa todos los campos.";
        help.style.color = "#d32f2f";
        return;
    }
    if (password !== confirm) {
        help.textContent = "Las contraseñas no coinciden.";
        help.style.color = "#d32f2f";
        return;
    }

    // Enviar solicitud al servidor para crear la cuenta
    try {
        const res = await fetch('/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, usuario, correo, password })
        });
        const data = await res.json();

        // Mostrar resultado al usuario según la respuesta
        if (data.success) {
            help.textContent = "¡Cuenta creada exitosamente!";
            help.style.color = "#388e3c";
            setTimeout(() => { window.location.href = '/inicio de secion/login.html'; }, 1200);
        } else {
            help.textContent = data.error || "Error al crear la cuenta.";
            help.style.color = "#d32f2f";
        }
    } catch (err) {
        // Manejo básico de errores de red
        help.textContent = "Error de conexión con el servidor.";
        help.style.color = "#d32f2f";
    }
});
