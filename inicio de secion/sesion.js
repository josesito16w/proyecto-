// sesion.js
// Controla la UI del header/nav según si el usuario está logueado.
// Usa las claves en localStorage: 'usuarioLogueado' y 'nombreUsuario'.
// Reemplaza el enlace de login por un saludo y un enlace para cerrar sesión.
document.addEventListener('DOMContentLoaded', function() {
    // Verifica si el usuario está logueado
    const isLoggedIn = localStorage.getItem('usuarioLogueado');
    const nombreUsuario = localStorage.getItem('nombreUsuario');
    const nav = document.querySelector('nav');
    
    if (!nav) return;
    let loginLink = nav.querySelector('a[href*="login.html"]');
    
    if (isLoggedIn && loginLink) {
    // Crear el contenedor para nombre de usuario y cerrar sesión
        const userContainer = document.createElement('div');
        userContainer.style.display = 'inline-block';
        
        // Mostrar el nombre del usuario
        if (nombreUsuario) {
            const userSpan = document.createElement('span');
            userSpan.textContent = `¡Hola, ${nombreUsuario}! `;
            userSpan.style.marginRight = '10px';
            userSpan.style.color = '#333';
            userContainer.appendChild(userSpan);
        }
        
        // Crear el enlace de cerrar sesión
        const logoutLink = document.createElement('a');
        logoutLink.textContent = 'Cerrar sesión';
        logoutLink.href = '#';
        logoutLink.style.fontWeight = 'bold';
        logoutLink.style.color = '#d32f2f';
        logoutLink.onclick = function(e) {
            e.preventDefault();
            localStorage.removeItem('usuarioLogueado');
            localStorage.removeItem('nombreUsuario');
            window.location.reload();
        };
        
        userContainer.appendChild(logoutLink);
        loginLink.parentNode.replaceChild(userContainer, loginLink);
    }
});
