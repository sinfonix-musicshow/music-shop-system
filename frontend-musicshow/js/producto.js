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
        const elGaleria = document.getElementById('galeria-miniaturas');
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

        if (elGaleria && elImg && Array.isArray(producto.galeria) && producto.galeria.length > 1) {
            elGaleria.innerHTML = producto.galeria.map((url, idx) => `
                <img src="${url}"
                     alt="${nombreCompleto} - vista ${idx + 1}"
                     class="miniatura-galeria rounded-2 object-fit-cover flex-shrink-0 ${idx === 0 ? 'border border-2 border-warning' : 'opacity-75'}"
                     style="width: 72px; height: 72px; cursor: pointer;"
                     data-url="${url}">
            `).join('');

            elGaleria.querySelectorAll('.miniatura-galeria').forEach(thumb => {
                thumb.addEventListener('click', () => {
                    elImg.src = thumb.dataset.url;
                    elGaleria.querySelectorAll('.miniatura-galeria').forEach(t => {
                        t.classList.remove('border', 'border-2', 'border-warning');
                        t.classList.add('opacity-75');
                    });
                    thumb.classList.add('border', 'border-2', 'border-warning');
                    thumb.classList.remove('opacity-75');
                });
            });
        }

        if (elSpecs) {
            const lineasExtras = producto.especificaciones
                ? producto.especificaciones
                    .split(/[|\n]+/)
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

            const itemsOpcionales = [
                producto.codigo ? `<li><strong>Código:</strong> ${producto.codigo}</li>` : '',
                producto.garantia ? `<li><strong>Garantía:</strong> ${producto.garantia}</li>` : '',
                producto.stock > 0 ? `<li><strong>Stock disponible:</strong> ${producto.stock} unidades</li>` : ''
            ].filter(Boolean).join('');

            elSpecs.innerHTML = `${lineasExtras}${itemsOpcionales}`;
        }

        const btnWsp = document.getElementById('btn-consultar-wsp');
        if (btnWsp) {
            const mensaje = encodeURIComponent(`Hola Music Show! Quiero consultar por el artículo: ${nombreCompleto} (${producto.codigo || 'ID ' + producto.id})`);
            btnWsp.href = `https://wa.me/5493813027472?text=${mensaje}`;
        }

    } catch (error) {
        console.error("Error al cargar detalle del producto desde Directus:", error);
    }
});