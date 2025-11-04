// Maneja el formulario de inicio de sesión.
// - Envía credenciales al endpoint /login
// - Si el login es exitoso guarda indicadores en localStorage (usuarioLogueado, nombreUsuario, userEmail)
// - Muestra mensajes de éxito/errores al usuario
document.querySelector('form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const usuario = document.getElementById('usuario').value;
    const password = document.getElementById('password').value;
    const loginHelp = document.getElementById('loginHelp');
    loginHelp.textContent = '';
    try {
        const res = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario, password })
        });
        const data = await res.json();
        if (data.success) {
            // Guardar estado simple de sesión en localStorage para uso en el frontend
            loginHelp.style.color = '#00a650';
            loginHelp.textContent = '¡Bienvenido, ' + data.nombre + '!';
            localStorage.setItem('usuarioLogueado', 'true');
            localStorage.setItem('nombreUsuario', data.nombre);
            localStorage.setItem('userEmail', data.email);
            setTimeout(() => { window.location.href = '/pagina prueba.html'; }, 1200);
        } else {
            loginHelp.style.color = '#d32f2f';
            loginHelp.textContent = data.error || 'Error al iniciar sesión.';
        }
    } catch (err) {
        // Error de red / servidor
        loginHelp.style.color = '#d32f2f';
        loginHelp.textContent = 'Error de conexión con el servidor.';
    }
});
