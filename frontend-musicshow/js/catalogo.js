// ==========================================
// 1. TEMAS Y MODO OSCURO/CLARO
// ==========================================
function alternarTema() {
    const htmlElement = document.documentElement;
    const temaActual = htmlElement.getAttribute("data-bs-theme");
    const nuevoTema = temaActual === "dark" ? "light" : "dark";
    
    aplicarTema(nuevoTema);
    localStorage.setItem("musicShowTema", nuevoTema);
}

function aplicarTema(tema) {
    const htmlElement = document.documentElement;
    const iconoTema = document.getElementById("iconoTema");
    
    htmlElement.setAttribute("data-bs-theme", tema);
    if (!iconoTema) return;
    
    if (tema === "dark") {
        iconoTema.className = "bi bi-sun-fill";
        iconoTema.style.color = "#ffc107"; 
    } else {
        iconoTema.className = "bi bi-moon-stars-fill";
        iconoTema.style.color = "#ffffff"; 
    }
}

// ==========================================
// 2. ANIMACIÓN AL HACER SCROLL (RECURRENTE)
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    const temaGuardado = localStorage.getItem("musicShowTema");
    if (temaGuardado) aplicarTema(temaGuardado);

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            } else {
                entry.target.classList.remove('visible');
            }
        });
    }, { threshold: 0.10 });

    document.querySelectorAll('.animacion-scroll').forEach(el => observer.observe(el));
});

// ==========================================
// 3. NAVEGACIÓN DEL CARRUSEL DE PRODUCTOS
// ==========================================
function moverCarrusel(direccion) {
    const carrusel = document.getElementById('carruselDestacados');
    if (!carrusel) return;
    carrusel.scrollBy({ left: 334 * direccion, behavior: 'smooth' });
}

function moverCarruselUniversal(idCarrusel, direccion) {
    const carrusel = document.getElementById(idCarrusel);
    if (!carrusel) return; 
    carrusel.scrollBy({ left: 334 * direccion, behavior: 'smooth' });
}

// ==========================================
// 4. RENDERIZADO DE CARRUSELES EN INDEX.HTML
// ==========================================
function crearTarjetaCarruselIndex(producto, etiquetaExtra = null) {
    const precioBase = producto.precio;
    const precioLista = precioBase * 1.15;
    const envioGratis = precioBase > 500000;
    const tituloCompleto = `${producto.marca} ${producto.nombre}`.trim();

    const imagenHtml = producto.imagenFinal
        ? `<img src="${producto.imagenFinal}" class="img-fluid w-100 object-fit-cover img-cuadrada" alt="${tituloCompleto}">`
        : `<div class="w-100 img-cuadrada d-flex align-items-center justify-content-center bg-dark text-white" style="font-size: 4.5rem;">${producto.emojiIcon}</div>`;

    return `
        <a href="frontend-musicshow/vistas-publicas/producto.html?id=${producto.id}" class="card card-producto flex-shrink-0 border-0 bg-transparent text-decoration-none text-body">
            <div class="position-relative mb-3 overflow-hidden rounded-2">
                ${imagenHtml}
                <div class="position-absolute bottom-0 start-0 d-flex flex-column gap-1 p-0 mb-3 ms-2">
                    ${etiquetaExtra ? `<span class="etiqueta-envio fw-bold text-white px-2 py-1 small">${etiquetaExtra}</span>` : ''}
                    ${envioGratis ? `<span class="etiqueta-envio fw-bold text-white px-2 py-1 small">ENVÍO GRATIS</span>` : ''}
                </div>
            </div>
            <div class="card-body p-0 text-start">
                <h5 class="fw-bold fs-6 text-uppercase mb-2 titulo-producto">${tituloCompleto}</h5>
                <p class="text-muted text-decoration-line-through small mb-1">$ ${precioLista.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</p>
                <p class="fw-extrabold mb-1">Transferencia/cash: $ ${precioBase.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</p>
                <p class="text-muted small mb-0">Lista: $ ${precioLista.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</p>
            </div>
        </a>
    `;
}

async function inicializarCarruselesIndex() {
    const carruselDestacados = document.getElementById('carruselDestacados');
    const carruselNovedades = document.getElementById('carruselNovedades');
    if (!carruselDestacados && !carruselNovedades) return;

    try {
        const productos = await obtenerProductosDirectus();
        if (productos.length === 0) return;

        const destacados = productos.filter(p => p.destacado);
        const idsDestacados = new Set(destacados.map(p => p.id));

        if (carruselDestacados) {
            carruselDestacados.innerHTML = destacados.length > 0
                ? destacados.map(p => crearTarjetaCarruselIndex(p)).join('')
                : '<div class="text-white-50 py-3">No hay productos destacados seleccionados.</div>';
        }

        if (carruselNovedades) {
            // Muestra los marcados como Novedad que no estén ya en Destacados;
            // si ninguno tiene tilde, muestra los últimos ingresos que no sean destacados
            const marcadosNovedad = productos.filter(p => p.novedad && !idsDestacados.has(p.id));
            const listaNovedades = marcadosNovedad.length > 0
                ? marcadosNovedad
                : productos.filter(p => !idsDestacados.has(p.id)).slice(0, 8);

            carruselNovedades.innerHTML = listaNovedades.length > 0
                ? listaNovedades.map(p => crearTarjetaCarruselIndex(p, 'NUEVO INGRESO')).join('')
                : '<div class="text-white-50 py-3">No hay novedades para mostrar.</div>';
        }
    } catch (error) {
        console.error("Error cargando carruseles desde Directus:", error);
    }
}
// ==========================================
// 5. CARGA Y FILTRADO DE PRODUCTOS (CATÁLOGO)
// ==========================================
document.addEventListener("DOMContentLoaded", async () => {
    // Si estamos en index.html, cargamos los carruseles dinámicos
    inicializarCarruselesIndex();

    const contenedorProductos = document.getElementById('contenedor-productos');
    if (!contenedorProductos) return;

    const parametrosURL = new URLSearchParams(window.location.search);
    const categoria = parametrosURL.get('categoria') || 'todos'; 
    const terminoBusqueda = parametrosURL.get('buscar');

    const tituloElemento = document.getElementById('titulo-categoria');
    if (tituloElemento) {
        if (terminoBusqueda) {
            tituloElemento.textContent = `Resultados para: "${terminoBusqueda}"`;
        } else if (categoria !== 'todos') {
            tituloElemento.textContent = categoria.replace(/-/g, ' ').toUpperCase();
        } else {
            tituloElemento.textContent = "TODOS LOS PRODUCTOS";
        }
    }

    const limpiarTexto = (texto) => (texto || '')
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

    try {
        const productos = await obtenerProductosDirectus();
        contenedorProductos.innerHTML = "";

        let productosAMostrar = productos;

        // Filtro por categoría (soporta coincidencias parciales como "guitarras" o "guitarras-acusticas")
        if (categoria !== 'todos' && !terminoBusqueda) {
            const catBuscada = limpiarTexto(categoria).replace(/-/g, ' ');
            productosAMostrar = productosAMostrar.filter(p => {
                const catProd = limpiarTexto(p.categoria).replace(/-/g, ' ');
                return catProd === catBuscada || catBuscada.includes(catProd) || catProd.includes(catBuscada);
            });
        }

        // Filtro por buscador
        if (terminoBusqueda) {
            const textoBuscado = limpiarTexto(terminoBusqueda);
            productosAMostrar = productosAMostrar.filter(p => {
                return limpiarTexto(p.nombre).includes(textoBuscado) ||
                       limpiarTexto(p.marca).includes(textoBuscado) ||
                       limpiarTexto(p.categoria).includes(textoBuscado) ||
                       limpiarTexto(p.codigo).includes(textoBuscado);
            });
        }

        if (productosAMostrar.length === 0) {
            contenedorProductos.innerHTML = `
                <div class="col-12">
                    <p class="text-secondary text-center py-5 fs-5">
                        No encontramos productos que coincidan con tu búsqueda.
                    </p>
                </div>`;
            return;
        }

        productosAMostrar.forEach(producto => {
            const precioBase = producto.precio;
            const precioLista = precioBase * 1.15; 
            const descuento = 15; 
            const envioGratis = precioBase > 500000; 
            const tituloCompleto = `${producto.marca} ${producto.nombre}`.trim();
            
            const tarjetaHTML = `
                <div class="col-sm-6 col-md-4 col-lg-3 mb-4">
                    <a href="producto.html?id=${producto.id}" class="text-decoration-none d-block">
                        <div class="card h-100 card-producto-moderna">
                            
                            <div class="img-container">
                                ${producto.imagenFinal 
                                    ? `<img src="${producto.imagenFinal}" alt="${tituloCompleto}" class="w-100 h-100" style="object-fit: cover;">` 
                                    : `<div class="emoji-placeholder w-100 h-100 d-flex align-items-center justify-content-center text-white" style="font-size: 5rem;">${producto.emojiIcon}</div>`
                                }
                                
                                <div class="badges-container">
                                    <span class="badge-descuento">-${descuento}% OFF</span>
                                    ${envioGratis ? `<span class="badge-envio">ENVÍO GRATIS</span>` : ''}
                                </div>
                            </div>
                            
                            <div class="card-body p-0">
                                <h5 class="producto-titulo fw-bold text-uppercase">${tituloCompleto}</h5>
                                
                                <div class="precios-container text-start">
                                    <div class="precio-tachado">$ ${precioLista.toLocaleString('es-AR', {minimumFractionDigits: 2})}</div>
                                    <div class="precio-cash">Transferencia/cash: <strong>$ ${precioBase.toLocaleString('es-AR', {minimumFractionDigits: 2})}</strong></div>
                                    <div class="precio-lista">Lista: $ ${precioLista.toLocaleString('es-AR', {minimumFractionDigits: 2})}</div>
                                </div>
                            </div>
                            
                        </div>
                    </a>
                </div>
            `;
            contenedorProductos.innerHTML += tarjetaHTML;
        });

    } catch (error) {
        console.error("Error de conexión con Directus:", error);
        contenedorProductos.innerHTML = `
            <div class="col-12 text-center text-danger py-5">
                <p>No se pudo cargar el catálogo. Verificá que Directus esté encendido y con permisos públicos activos.</p>
            </div>
        `;
    }
});