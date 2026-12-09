document.addEventListener('DOMContentLoaded', async () => {
    const parametrosURL = new URLSearchParams(window.location.search);
    const idProducto = parametrosURL.get('id');

    if (!idProducto) {
        return;
    }

    try {
        const producto = await obtenerProductoPorIdDirectus(idProducto);

        const elBreadModelo = document.getElementById('bread-modelo');
        const elTitulo = document.getElementById('titulo-producto');
        const elPrecio = document.getElementById('precio-producto');
        const elDesc = document.getElementById('desc-producto');
        const elImg = document.getElementById('img-producto');
        const elSpecs = document.getElementById('specs-producto');

        const nombreCompleto = `${producto.marca} ${producto.nombre}`.trim();

        if (elBreadModelo) elBreadModelo.textContent = nombreCompleto;
        if (elTitulo) elTitulo.textContent = nombreCompleto;

        if (elPrecio) {
            elPrecio.textContent = `$ ${producto.precio.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`;
        }

        if (elDesc) {
            elDesc.textContent = producto.descripcion || 'Sin descripción disponible para este artículo.';
        }

        if (elImg) {
            elImg.src = producto.imagenFinal || '../img/music show.jpeg';
            elImg.alt = nombreCompleto;
        }

        if (elSpecs) {
            const lineasExtras = producto.especificaciones
                ? producto.especificaciones
                    .split('\n')
                    .map(linea => linea.trim())
                    .filter(linea => linea !== '')
                    .map(linea => {
                        const indiceDosPuntos = linea.indexOf(':');
                        if (indiceDosPuntos > 0) {
                            const etiqueta = linea.slice(0, indiceDosPuntos).trim();
                            const valor = linea.slice(indiceDosPuntos + 1).trim();
                            return `<li><strong>${etiqueta}:</strong> ${valor}</li>`;
                        }
                        return `<li>${linea}</li>`;
                    })
                    .join('')
                : '';

            elSpecs.innerHTML = `
                ${lineasExtras}
                ${producto.codigo ? `<li><strong>Código:</strong> ${producto.codigo}</li>` : ''}
                <li><strong>Categoría:</strong> ${producto.categoria ? producto.categoria.toUpperCase() : 'GENERAL'}</li>
                <li><strong>Stock disponible:</strong> ${producto.stock > 0 ? `${producto.stock} unidades` : 'Consultar disponibilidad'}</li>
                <li><strong>Garantía:</strong> 6 meses oficial</li>
            `;
        }

        const btnWsp = document.getElementById('btn-consultar-wsp');
        if (btnWsp) {
            const mensaje = encodeURIComponent(`Hola Music Show! Quiero consultar por el artículo: ${nombreCompleto} (${producto.codigo || 'ID ' + producto.id})`);
            btnWsp.href = `https://wa.me/5493815136085?text=${mensaje}`;
        }

    } catch (error) {
        console.error("Error al cargar detalle del producto desde Directus:", error);
    }
});