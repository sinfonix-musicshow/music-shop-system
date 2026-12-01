document.addEventListener('DOMContentLoaded', () => {
    const apiUrl = 'http://localhost:5000/api/instrumentos';
    const apiKey = 'MusicShow_ClaveInterna_2026';
    let inventarioDatos = [];

    const cuerpoTabla = document.getElementById('cuerpo-tabla-inventario');
    const inputBuscador = document.getElementById('buscador-inventario');

    const modalProducto = new bootstrap.Modal(document.getElementById('modalProducto'));
    const btnNuevoProducto = document.getElementById('btn-nuevo-producto');
    const btnGuardar = document.getElementById('btn-guardar-producto');
    const modalTitulo = document.getElementById('modalProductoTitulo');

    const inputId = document.getElementById('productoId');
    const inputNombre = document.getElementById('productoNombre');
    const inputCategoria = document.getElementById('productoCategoria');
    const inputPrecio = document.getElementById('productoPrecio');
    const inputStock = document.getElementById('productoStock');

    function cargarInventario() {
        fetch(apiUrl)
            .then(res => res.json())
            .then(data => {
                inventarioDatos = data;
                renderizarTabla(inventarioDatos);
            })
            .catch(error => {
                console.error("Error cargando inventario:", error);
                cuerpoTabla.innerHTML = `<tr><td colspan="5" class="text-center text-danger py-4">Error al conectar con el servidor.</td></tr>`;
            });
    }

    function renderizarTabla(productos) {
        cuerpoTabla.innerHTML = '';

        if (productos.length === 0) {
            cuerpoTabla.innerHTML = `<tr><td colspan="5" class="text-center text-secondary py-4">No se encontraron productos.</td></tr>`;
            return;
        }

        productos.forEach(prod => {
            const nombreCompleto = prod.marca ? `${prod.marca} ${prod.nombre}` : prod.nombre;
            const stockActual = prod.stock !== undefined ? prod.stock : 0;
            const codigoDisplay = prod.codigo || String(prod.id).padStart(8, '0');

            const filaHTML = `
                <tr>
                    <td><span class="text-secondary font-monospace">${codigoDisplay}</span></td>
                    <td class="fw-semibold text-light">${nombreCompleto}</td>
                    <td>$ ${prod.precio.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                    <td class="text-center">
                        <div class="control-stock">
                            <button type="button" class="btn-stock" onclick="ajustarStock(${prod.id}, -1)"><i class="bi bi-dash"></i></button>
                            <input type="number" class="input-stock" value="${stockActual}" readonly>
                            <button type="button" class="btn-stock" onclick="ajustarStock(${prod.id}, 1)"><i class="bi bi-plus"></i></button>
                        </div>
                    </td>
                    <td class="text-center">
                        <button type="button" class="btn-accion me-2" title="Editar" onclick="abrirModalEditar(${prod.id})"><i class="bi bi-pencil"></i></button>
                        <button type="button" class="btn-accion delete" title="Eliminar" onclick="eliminarProducto(${prod.id})"><i class="bi bi-trash"></i></button>
                    </td>
                </tr>
            `;
            cuerpoTabla.innerHTML += filaHTML;
        });
    }

    inputBuscador.addEventListener('input', (e) => {
        const termino = e.target.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

        const filtrados = inventarioDatos.filter(prod => {
            const nombreCompleto = `${prod.marca || ''} ${prod.nombre || ''}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            const codigoStr = (prod.codigo || String(prod.id).padStart(8, '0')).toLowerCase();
            return nombreCompleto.includes(termino) || codigoStr.includes(termino);
        });

        renderizarTabla(filtrados);
    });

    window.eliminarProducto = function (id) {
        if (confirm("¿Estás seguro de que deseas eliminar este producto permanentemente?")) {
            fetch(`${apiUrl}/${id}`, {
                method: 'DELETE',
                headers: { 'X-Api-Key': apiKey }
            })
            .then(res => {
                if (res.ok) cargarInventario();
                else alert("Error al eliminar el producto.");
            })
            .catch(err => console.error(err));
        }
    };

    btnNuevoProducto.addEventListener('click', () => {
        document.getElementById('formProducto').reset();
        inputId.value = '';
        modalTitulo.textContent = 'Nuevo Producto';
        modalProducto.show();
    });

    window.abrirModalEditar = function (id) {
        const prod = inventarioDatos.find(p => p.id === id);
        if (!prod) return;

        inputId.value = prod.id;
        inputNombre.value = prod.marca ? `${prod.marca} ${prod.nombre}` : prod.nombre;
        inputCategoria.value = prod.categoria || '';
        inputPrecio.value = prod.precio;
        inputStock.value = prod.stock || 0;

        modalTitulo.textContent = 'Modificar Producto';
        modalProducto.show();
    };

    btnGuardar.addEventListener('click', () => {
        const idActual = inputId.value;
        const metodo = idActual ? 'PUT' : 'POST';
        const urlDestino = idActual ? `${apiUrl}/${idActual}` : apiUrl;

        const partesNombre = inputNombre.value.trim().split(' ');
        const marca = partesNombre.length > 1 ? partesNombre[0] : 'Genérica';
        const nombreReal = partesNombre.length > 1 ? partesNombre.slice(1).join(' ') : partesNombre[0];

        const prodExistente = idActual ? inventarioDatos.find(p => p.id === parseInt(idActual)) : null;

        const payload = {
            codigo: prodExistente ? prodExistente.codigo : String(Date.now()).slice(-8),
            nombre: nombreReal,
            marca: marca,
            categoria: inputCategoria.value.trim() || 'General',
            precio: parseFloat(inputPrecio.value),
            stock: parseInt(inputStock.value) || 0,
            emojiIcon: prodExistente ? prodExistente.emojiIcon : '🎸'
        };

        fetch(urlDestino, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json',
                'X-Api-Key': apiKey
            },
            body: JSON.stringify(payload)
        })
        .then(res => {
            if (res.ok) {
                modalProducto.hide();
                cargarInventario();
            } else {
                alert("Error al guardar los datos.");
            }
        })
        .catch(err => console.error(err));
    });

    window.ajustarStock = function (id, delta) {
        const prod = inventarioDatos.find(p => p.id === id);
        if (!prod) return;
        if ((prod.stock || 0) + delta < 0) return;

        // Usa el endpoint PATCH /api/instrumentos/{id}/stock si existe, o PUT completo
        fetch(`${apiUrl}/${id}/stock`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'X-Api-Key': apiKey
            },
            body: JSON.stringify({ delta: delta })
        })
        .then(res => {
            if (res.ok) {
                cargarInventario();
            } else {
                // Fallback a PUT si el controlador usa PUT para actualizar stock
                const payload = {
                    nombre: prod.nombre,
                    marca: prod.marca,
                    categoria: prod.categoria,
                    precio: prod.precio,
                    stock: (prod.stock || 0) + delta,
                    emojiIcon: prod.emojiIcon
                };
                return fetch(`${apiUrl}/${id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Api-Key': apiKey
                    },
                    body: JSON.stringify(payload)
                }).then(r => { if (r.ok) cargarInventario(); });
            }
        })
        .catch(err => console.error(err));
    };

    cargarInventario();
});