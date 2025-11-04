// Carrito con cantidad y persistencia en localStorage
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
// Helper to persist carrito and cantidadCarrito together
function setCarritoStorage(c) {
    try {
        localStorage.setItem('carrito', JSON.stringify(c));
    } catch (e) {
        localStorage.setItem('carrito', '[]');
    }
    const qty = (c || []).reduce((s, it) => s + (parseInt(it.cantidad) || 0), 0);
    localStorage.setItem('cantidadCarrito', String(qty));
    // Actualizar contador visible en la misma página
    try {
        document.querySelectorAll('.contador-carrito').forEach(el => { el.textContent = String(qty); });
    } catch (e) {
        // ignore
    }
}
const carritoProductos = document.getElementById('carritoProductos');
const btnComprarAhora = document.querySelector('.buy-btn');

// Evento para agregar el producto actual al carrito (detalle de producto)
if (btnComprarAhora) {
    btnComprarAhora.addEventListener('click', function() {
        const titulo = document.querySelector('.detalle-titulo').textContent;
        const precio = document.querySelector('.detalle-precio').textContent;

        let encontrado = carrito.find(item => item.titulo === titulo && item.precio === precio);
        if (encontrado) {
            encontrado.cantidad += 1;
        } else {
            carrito.push({ titulo, precio, cantidad: 1 });
        }
    setCarritoStorage(carrito);
        mostrarCarrito();
        mostrarNotificacion('Producto añadido al carrito');
    });
}

// Evento para agregar productos desde la lista principal
const botonesComprar = document.querySelectorAll('.buy-btn:not(.detalle-btn)');
botonesComprar.forEach((btn) => {
    btn.addEventListener('click', () => {
        const producto = btn.parentElement;
        const titulo = producto.querySelector('.product-title').textContent;
        const precio = producto.querySelector('.product-price').textContent;

        let encontrado = carrito.find(item => item.titulo === titulo && item.precio === precio);
        if (encontrado) {
            encontrado.cantidad += 1;
        } else {
            carrito.push({ titulo, precio, cantidad: 1 });
        }
    setCarritoStorage(carrito);
        mostrarCarrito();
        mostrarNotificacion('Producto añadido al carrito');
    });
});

function mostrarCarrito() {
    if (carritoProductos) {
        if (carrito.length === 0) {
            carritoProductos.innerHTML = '<p>No hay productos en el carrito.</p>';
        } else {
            let total = 0;
            
            // Crear el contenido del carrito
            carritoProductos.innerHTML = `
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Cantidad</th>
                                <th>Precio unitario</th>
                                <th>Subtotal</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${carrito.map((item, idx) => {
                                // Convertir el precio a número (quitando el símbolo $)
                                const precioNumerico = parseFloat(item.precio.replace('$', ''));
                                const subtotal = precioNumerico * item.cantidad;
                                total += subtotal;
                                
                                return `
                                    <tr>
                                        <td>${item.titulo}</td>
                                        <td>
                                            <div class="btn-group">
                                                <button class="btn btn-sm btn-outline-secondary restar-cantidad" data-idx="${idx}">-</button>
                                                <span class="btn btn-sm btn-outline-secondary disabled">${item.cantidad}</span>
                                                <button class="btn btn-sm btn-outline-secondary sumar-cantidad" data-idx="${idx}">+</button>
                                            </div>
                                        </td>
                                        <td>$${precioNumerico.toFixed(2)}</td>
                                        <td>$${subtotal.toFixed(2)}</td>
                                        <td>
                                            <button class="btn btn-danger btn-sm quitar-producto" data-idx="${idx}">
                                                <i class="fas fa-trash"></i> Quitar
                                            </button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colspan="3" class="text-end fw-bold">Total:</td>
                                <td class="fw-bold">$${total.toFixed(2)}</td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>`;
        }

        // Manejar botones de quitar producto
        document.querySelectorAll('.quitar-producto').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-idx'));
                carrito.splice(idx, 1);
                setCarritoStorage(carrito);
                mostrarCarrito();
                mostrarNotificacion('Producto eliminado del carrito');
            });
        });

        // Manejar botones de restar cantidad
        document.querySelectorAll('.restar-cantidad').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-idx'));
                if (carrito[idx].cantidad > 1) {
                    carrito[idx].cantidad -= 1;
                    setCarritoStorage(carrito);
                    mostrarCarrito();
                }
            });
        });

        // Manejar botones de sumar cantidad
        document.querySelectorAll('.sumar-cantidad').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-idx'));
                carrito[idx].cantidad += 1;
                setCarritoStorage(carrito);
                mostrarCarrito();
            });
        });
    }
}

// Notificación simple
function mostrarNotificacion(mensaje) {
    let noti = document.createElement('div');
    noti.textContent = mensaje;
    noti.style.position = 'fixed';
    noti.style.top = '20px';
    noti.style.right = '20px';
    noti.style.background = '#ffe600';
    noti.style.color = '#333';
    noti.style.padding = '12px 24px';
    noti.style.borderRadius = '8px';
    noti.style.boxShadow = '0 2px 8px #ccc';
    noti.style.zIndex = '9999';
    document.body.appendChild(noti);
    setTimeout(() => {
        noti.remove();
    }, 1500);
}

// Mostrar el carrito al cargar la página
mostrarCarrito();

// Escuchar cambios en localStorage desde otras pestañas/ventanas y actualizar
window.addEventListener('storage', (e) => {
    if (e.key === 'carrito') {
        try {
            carrito = JSON.parse(e.newValue) || [];
        } catch (err) {
            carrito = [];
        }
        mostrarCarrito();
    }
    if (e.key === 'cantidadCarrito') {
        // Si tienes indicadores visuales del contador, puedes actualizarlos aquí
        const contador = e.newValue || '0';
        document.querySelectorAll('.contador-carrito').forEach(el => el.textContent = contador);
    }
});

// --- Búsqueda de productos ---
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.querySelector('.search input');
    const products = document.querySelectorAll('.product');

    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const texto = this.value.toLowerCase();
            products.forEach(producto => {
                const titulo = producto.querySelector('.product-title').textContent.toLowerCase();
                if (titulo.includes(texto)) {
                    producto.style.display = '';
                } else {
                    producto.style.display = 'none';
                }
            });
        });
    }

    // Permite ver el producto al hacer clic en el resultado
    products.forEach(producto => {
        producto.addEventListener('click', function(e) {
            const enlace = producto.querySelector('a');
            if (enlace) {
                window.location.href = enlace.getAttribute('href');
            }
        });
    });
});

// --- Búsqueda de productos con sugerencias y efecto visual ---
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.querySelector('.search input');
    const products = document.querySelectorAll('.product');

    // Crear el contenedor de sugerencias
    let sugerencias = document.createElement('div');
    sugerencias.className = 'sugerencias-busqueda';
    sugerencias.style.position = 'absolute';
    sugerencias.style.background = '#fff';
    sugerencias.style.border = '1px solid #ffd180';
    sugerencias.style.borderRadius = '8px';
    sugerencias.style.boxShadow = '0 2px 8px #ffd180';
    sugerencias.style.zIndex = '9999';
    sugerencias.style.width = '80%';
    sugerencias.style.display = 'none';
    sugerencias.style.top = '40px';
    sugerencias.style.left = '10%';
    sugerencias.style.transition = 'box-shadow 0.2s';

    if (searchInput && searchInput.parentElement) {
        searchInput.parentElement.appendChild(sugerencias);
        searchInput.style.position = 'relative';
    }

    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const texto = this.value.toLowerCase();
            let resultados = [];
            products.forEach(producto => {
                const titulo = producto.querySelector('.product-title').textContent.toLowerCase();
                if (titulo.includes(texto) && texto.length > 0) {
                    resultados.push({
                        titulo: producto.querySelector('.product-title').textContent,
                        enlace: producto.querySelector('a') ? producto.querySelector('a').getAttribute('href') : '#'
                    });
                }
            });

            // Mostrar sugerencias con efecto visual
            if (resultados.length > 0) {
                sugerencias.innerHTML = resultados.map(item =>
                    `<div class="sugerencia-item" style="
                        padding:10px 18px;
                        cursor:pointer;
                        transition:background 0.2s, color 0.2s, box-shadow 0.2s;
                        border-bottom:1px solid #ffe0b2;
                        font-size:1.1em;
                    ">${item.titulo}</div>`
                ).join('');
                sugerencias.style.display = 'block';

                // Evento para efecto visual y navegación
                Array.from(sugerencias.children).forEach((itemDiv, idx) => {
                    itemDiv.onmouseover = () => {
                        itemDiv.style.background = '#ffe600';
                        itemDiv.style.color = '#333';
                        itemDiv.style.boxShadow = '0 2px 12px #ffd180';
                    };
                    itemDiv.onmouseout = () => {
                        itemDiv.style.background = '#fff';
                        itemDiv.style.color = '#333';
                        itemDiv.style.boxShadow = 'none';
                    };
                    itemDiv.onclick = () => {
                        window.location.href = resultados[idx].enlace;
                    };
                });
            } else {
                sugerencias.innerHTML = '';
                sugerencias.style.display = 'none';
            }
        });

        // Ocultar sugerencias al perder foco
        searchInput.addEventListener('blur', () => {
            setTimeout(() => {
                sugerencias.style.display = 'none';
            }, 150);
        });

        // Mostrar sugerencias al enfocar si hay texto
        searchInput.addEventListener('focus', () => {
            if (sugerencias.innerHTML !== '') {
                sugerencias.style.display = 'block';
            }
        });
    }

    // Permite ver el producto al hacer clic en el resultado de la lista
    products.forEach(producto => {
        producto.addEventListener('click', function(e) {
            const enlace = producto.querySelector('a');
            if (enlace) {
                window.location.href = enlace.getAttribute('href');
            }
        });
    });
});

document.querySelectorAll('.btn-warning').forEach(btn => {
    btn.addEventListener('click', function() {
        window.location.href = "detalle-compra.html";
    });
});

// Ejemplo para agregar un producto al carrito
function agregarAlCarrito() {
    const producto = {
        nombre: "Paleta de la Rosa", // <--- Esta propiedad es clave
        precio: 5,
        cantidad: 1
    };
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    // Si ya existe, suma la cantidad
    const existente = carrito.find(p => p.nombre === producto.nombre);
    if (existente) {
        existente.cantidad += 1;
    } else {
        carrito.push(producto);
    }
    setCarritoStorage(carrito);
}