document.addEventListener('DOMContentLoaded', () => {
    // =========================================
    // 1. CONFIGURACIÓN DE API Y SEGURIDAD
    // =========================================
    const API_BASE_URL = 'http://localhost:5000/api';
    const API_KEY = 'MusicShow_ClaveInterna_2026';

    let productosBD = [];
    let carritoVenta = [];
    let productoSeleccionado = null;
    let ultimaFacturaEmitida = null;

    let padronClientes = JSON.parse(localStorage.getItem('musicshow_clientes') || '{}');

    // Inputs de Venta y Carga
    const inputBuscar = document.getElementById('inputBuscarProd');
    const listaSugerencias = document.getElementById('sugerenciasProd');
    const inputPrecio = document.getElementById('inputPrecioProd');
    const inputCant = document.getElementById('inputCant');
    const btnAgregar = document.getElementById('btnAgregarProd');

    // Tablas y Totales
    const cuerpoTabla = document.getElementById('cuerpoTablaVenta');
    const totalCobrarFinal = document.getElementById('totalCobrarFinal');
    const btnEmitir = document.getElementById('btnEmitirFactura');

    // Datos del Cliente (soporta tanto inputs editables como spans)
    const inputDni = document.getElementById('inputDni');
    const inputNombreCliente = document.getElementById('inputNombreCliente');
    const spanNombreCliente = document.getElementById('nombreCliente');
    const selectIvaCliente = document.getElementById('selectIvaCliente');
    const spanIvaCliente = document.getElementById('ivaCliente');
    const selectFactura = document.getElementById('selectFactura');

    // Botones de Acción del Ticket
    const btnImprimirTicket = document.getElementById('btnImprimirTicket');
    const btnDescargarPdfVenta = document.getElementById('btnDescargarPdfVenta');
    const btnNuevaVenta = document.getElementById('btnNuevaVenta');

    function obtenerNombreCliente() {
        if (inputNombreCliente) return inputNombreCliente.value.trim();
        if (spanNombreCliente) return spanNombreCliente.textContent.trim();
        return 'CONSUMIDOR FINAL';
    }

    function establecerNombreCliente(valor) {
        if (inputNombreCliente) inputNombreCliente.value = valor;
        if (spanNombreCliente) spanNombreCliente.textContent = valor;
    }

    function obtenerIvaCliente() {
        if (selectIvaCliente) return selectIvaCliente.value;
        if (spanIvaCliente) return spanIvaCliente.textContent.trim();
        return 'Consumidor Final';
    }

    function establecerIvaCliente(valor) {
        if (selectIvaCliente) selectIvaCliente.value = valor;
        if (spanIvaCliente) spanIvaCliente.textContent = valor;
    }

    // =========================================
    // 2. CARGAR PRODUCTOS Y CLIENTES PREVIOS
    // =========================================
    async function cargarProductos() {
        try {
            const res = await fetch(`${API_BASE_URL}/instrumentos`);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            productosBD = await res.json();
        } catch (err) {
            console.error("Error al cargar productos para la venta:", err);
        }
    }

    async function cargarClientesDesdeVentas() {
        try {
            const res = await fetch(`${API_BASE_URL}/ventas`);
            if (!res.ok) return;
            const ventas = await res.json();
            ventas.forEach(v => {
                if (v.numeroDocumentoCliente && v.numeroDocumentoCliente !== '0' && v.nombreCliente !== 'CONSUMIDOR FINAL') {
                    padronClientes[v.numeroDocumentoCliente] = v.nombreCliente;
                }
            });
            localStorage.setItem('musicshow_clientes', JSON.stringify(padronClientes));
        } catch (err) {
            console.warn("No se pudo sincronizar historial de clientes:", err);
        }
    }

    // =========================================
    // 3. DETECCIÓN AUTOMÁTICA DE DNI / CUIT
    // =========================================
    if (inputDni) {
        inputDni.addEventListener('input', (e) => {
            const numeroDocumento = e.target.value.replace(/\D/g, '');
            e.target.value = numeroDocumento;

            if (numeroDocumento.length === 0) {
                establecerNombreCliente('CONSUMIDOR FINAL');
                establecerIvaCliente('Consumidor Final');
                if (selectFactura) selectFactura.value = 'C';
                return;
            }

            if (padronClientes[numeroDocumento]) {
                establecerNombreCliente(padronClientes[numeroDocumento]);
            } else if (inputNombreCliente && obtenerNombreCliente() === 'CONSUMIDOR FINAL') {
                establecerNombreCliente('');
            } else if (!inputNombreCliente) {
                establecerNombreCliente(numeroDocumento.length === 11 ? 'CLIENTE RESPONSABLE INSCRIPTO' : 'CLIENTE CONSUMIDOR FINAL');
            }

            if (numeroDocumento.length === 11) {
                establecerIvaCliente('Responsable Inscripto');
                if (selectFactura) selectFactura.value = 'A';
            } else {
                establecerIvaCliente('Consumidor Final');
                if (selectFactura) selectFactura.value = 'C';
            }
        });
    }

    // =========================================
    // 4. BUSCADOR PREDICTIVO (INCLUYE STOCK 0)
    // =========================================
    if (inputBuscar) {
        inputBuscar.addEventListener('input', (e) => {
            const termino = e.target.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            listaSugerencias.innerHTML = '';
            productoSeleccionado = null;

            if (termino.length < 2) {
                listaSugerencias.classList.add('d-none');
                return;
            }

            const filtrados = productosBD.filter(prod => {
                const nombreCompleto = `${prod.marca || ''} ${prod.nombre || ''}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                return nombreCompleto.includes(termino);
            });

            if (filtrados.length > 0) {
                listaSugerencias.classList.remove('d-none');
                filtrados.forEach(prod => {
                    const li = document.createElement('li');
                    li.className = 'list-group-item list-group-item-action bg-dark text-light border-secondary d-flex justify-content-between align-items-center';
                    li.style.cursor = 'pointer';

                    const badgeStock = prod.stock > 0
                        ? `<span class="badge bg-secondary">Stock: ${prod.stock}</span>`
                        : `<span class="badge bg-danger">Sin stock (0)</span>`;

                    li.innerHTML = `
                        <span>${prod.marca || ''} ${prod.nombre} - $${prod.precio.toLocaleString('es-AR')}</span>
                        ${badgeStock}
                    `;

                    li.addEventListener('click', () => seleccionarProducto(prod));
                    listaSugerencias.appendChild(li);
                });
            } else {
                listaSugerencias.classList.add('d-none');
            }
        });
    }

    document.addEventListener('click', (e) => {
        if (inputBuscar && listaSugerencias && !inputBuscar.contains(e.target) && !listaSugerencias.contains(e.target)) {
            listaSugerencias.classList.add('d-none');
        }
    });

    function seleccionarProducto(prod) {
        productoSeleccionado = prod;
        inputBuscar.value = `${prod.marca || ''} ${prod.nombre}`.trim();
        inputPrecio.value = prod.precio;
        listaSugerencias.classList.add('d-none');
        inputCant.focus();
    }

    // =========================================
    // 5. AGREGAR AL CARRITO (INVENTARIO O MANUAL)
    // =========================================
    if (btnAgregar) {
        btnAgregar.addEventListener('click', () => {
            const cantidad = parseInt(inputCant.value);
            const precioIngresado = parseFloat(inputPrecio.value);
            const descripcionEscrita = inputBuscar.value.trim();

            if (isNaN(cantidad) || cantidad <= 0) {
                alert("Ingresá una cantidad válida.");
                return;
            }

            if (productoSeleccionado) {
                const precioFinal = (!isNaN(precioIngresado) && precioIngresado > 0)
                    ? precioIngresado
                    : productoSeleccionado.precio;

                const itemExistente = carritoVenta.find(item => item.instrumentoId === productoSeleccionado.id);

                if (itemExistente) {
                    itemExistente.cantidad += cantidad;
                    itemExistente.precioUnitario = precioFinal;
                } else {
                    carritoVenta.push({
                        instrumentoId: productoSeleccionado.id,
                        descripcion: `${productoSeleccionado.marca || ''} ${productoSeleccionado.nombre}`.trim(),
                        precioUnitario: precioFinal,
                        cantidad: cantidad,
                        esManual: false
                    });
                }
            } else {
                if (!descripcionEscrita) {
                    alert("Escribí el nombre del producto o seleccioná uno de la lista.");
                    inputBuscar.focus();
                    return;
                }
                if (isNaN(precioIngresado) || precioIngresado <= 0) {
                    alert("Ingresá un precio unitario válido para este producto.");
                    inputPrecio.focus();
                    return;
                }

                carritoVenta.push({
                    instrumentoId: null,
                    descripcion: descripcionEscrita,
                    precioUnitario: precioIngresado,
                    cantidad: cantidad,
                    esManual: true
                });
            }

            productoSeleccionado = null;
            inputBuscar.value = '';
            inputPrecio.value = '';
            inputCant.value = 1;
            inputBuscar.focus();

            actualizarInterfazVenta();
        });
    }

    // =========================================
    // 6. RENDERIZAR TABLA DE ITEMS
    // =========================================
    function actualizarInterfazVenta() {
        cuerpoTabla.innerHTML = '';
        let total = 0;

        if (carritoVenta.length === 0) {
            cuerpoTabla.innerHTML = `<tr><td colspan="4" class="text-center text-secondary py-3">No hay productos agregados.</td></tr>`;
            totalCobrarFinal.textContent = '$ 0,00';
            return;
        }

        carritoVenta.forEach((item, index) => {
            const subtotal = item.precioUnitario * item.cantidad;
            total += subtotal;

            const etiquetaManual = item.esManual ? `<span class="badge bg-secondary ms-2" style="font-size: 0.7rem;">Manual</span>` : '';

            cuerpoTabla.innerHTML += `
                <tr>
                    <td>${item.cantidad}</td>
                    <td class="fw-semibold text-light">${item.descripcion}${etiquetaManual}</td>
                    <td>$ ${subtotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                    <td class="text-center">
                        <button type="button" class="btn btn-link p-0" title="Quitar" onclick="quitarDelCarrito(${index})">
                            <i class="bi bi-x-lg text-danger fs-5"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        totalCobrarFinal.textContent = `$ ${total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`;
    }

    window.quitarDelCarrito = function (index) {
        carritoVenta.splice(index, 1);
        actualizarInterfazVenta();
    };

    // =========================================
    // 7. EMITIR FACTURA REAL CONTRA POST /api/ventas
    // =========================================
    if (btnEmitir) {
        btnEmitir.addEventListener('click', async () => {
            if (carritoVenta.length === 0) {
                alert("Agregá al menos un producto para emitir la factura.");
                return;
            }

            const docLimpio = inputDni ? inputDni.value.trim() : '';
            const nombreFinal = obtenerNombreCliente().toUpperCase() || "CONSUMIDOR FINAL";

            let tipoDoc = 99;
            if (docLimpio.length === 11) tipoDoc = 80;
            else if (docLimpio.length >= 7) tipoDoc = 96;

            const payload = {
                tipoDocumentoCliente: tipoDoc,
                numeroDocumentoCliente: docLimpio || "0",
                nombreCliente: nombreFinal,
                items: carritoVenta.map(item => ({
                    instrumentoId: item.instrumentoId,
                    descripcionManual: item.esManual ? item.descripcion : null,
                    precioUnitarioManual: item.precioUnitario,
                    cantidad: item.cantidad
                }))
            };

            btnEmitir.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Autorizando en ARCA...`;
            btnEmitir.disabled = true;

            try {
                const response = await fetch(`${API_BASE_URL}/ventas`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Api-Key': API_KEY
                    },
                    body: JSON.stringify(payload)
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.mensaje || `Error ${response.status} al registrar la venta.`);
                }

                if (docLimpio && nombreFinal !== "CONSUMIDOR FINAL") {
                    padronClientes[docLimpio] = nombreFinal;
                    localStorage.setItem('musicshow_clientes', JSON.stringify(padronClientes));
                }

                ultimaFacturaEmitida = data;
                mostrarComprobanteGenerado(data);
                await cargarProductos();

                btnEmitir.innerHTML = `<i class="bi bi-check-circle me-2"></i> Factura Emitida`;
                btnEmitir.style.backgroundColor = '#198754';
            } catch (error) {
                alert(`No se pudo emitir la factura: ${error.message}`);
                btnEmitir.innerHTML = `<i class="bi bi-cloud-arrow-up me-2"></i> Autorizar en ARCA y Emitir`;
                btnEmitir.disabled = false;
            }
        });
    }

    function mostrarComprobanteGenerado(venta) {
        document.getElementById('estadoEsperaTicket').classList.add('d-none');
        const ticketDiv = document.getElementById('ticketGenerado');
        ticketDiv.classList.remove('d-none');

        const tipoFac = selectFactura ? selectFactura.value : 'C';
        const nroFormateado = `${String(venta.puntoVenta).padStart(4, '0')}-${String(venta.numeroComprobante || venta.id).padStart(8, '0')}`;
        const tituloComprobante = ticketDiv.querySelector('.ticket-header p.fw-bold');
        if (tituloComprobante) {
            tituloComprobante.textContent = `FACTURA ${tipoFac} - N° ${nroFormateado}`;
        }

        const fechaObj = new Date(venta.fecha);
        document.getElementById('ticketFecha').textContent = `FECHA: ${fechaObj.toLocaleDateString('es-AR')}`;
        document.getElementById('ticketHora').textContent = `HORA: ${fechaObj.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`;
        document.getElementById('ticketNombreCli').textContent = venta.nombreCliente;
        document.getElementById('ticketDniCli').textContent = venta.numeroDocumentoCliente === "0" ? "00000000" : venta.numeroDocumentoCliente;
        document.getElementById('ticketIvaCli').textContent = obtenerIvaCliente();

        const contenedorItems = document.getElementById('ticketItemsContainer');
        contenedorItems.innerHTML = '';
        venta.detalles.forEach(det => {
            contenedorItems.innerHTML += `
                <div class="d-flex justify-content-between mb-1 small text-light">
                    <span>${det.cantidad}x ${det.nombreProducto}</span>
                    <span>$ ${det.subtotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
                </div>
            `;
        });

        document.getElementById('ticketTotalContainer').textContent = `$ ${venta.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`;

        const caeStrong = ticketDiv.querySelector('.ticket-qr strong');
        if (caeStrong) {
            caeStrong.textContent = venta.cae || 'PENDIENTE DE CAE';
        }
    }

    // =========================================
    // 8. REINICIAR PARA NUEVA VENTA
    // =========================================
    if (btnNuevaVenta) {
        btnNuevaVenta.addEventListener('click', () => {
            carritoVenta = [];
            ultimaFacturaEmitida = null;
            actualizarInterfazVenta();

            if (inputDni) inputDni.value = '';
            establecerNombreCliente('CONSUMIDOR FINAL');
            establecerIvaCliente('Consumidor Final');
            if (selectFactura) selectFactura.value = 'C';

            document.getElementById('estadoEsperaTicket').classList.remove('d-none');
            document.getElementById('ticketGenerado').classList.add('d-none');

            btnEmitir.innerHTML = `<i class="bi bi-cloud-arrow-up me-2"></i> Autorizar en ARCA y Emitir`;
            btnEmitir.style.backgroundColor = 'var(--color-naranja)';
            btnEmitir.disabled = false;
        });
    }

// =========================================
    // 9. IMPRIMIR Y DESCARGAR COMPROBANTE EN PDF (VERSION BLANCA)
    // =========================================
    if (btnImprimirTicket) {
        btnImprimirTicket.addEventListener('click', () => window.print());
    }

    if (btnDescargarPdfVenta) {
        btnDescargarPdfVenta.addEventListener('click', async () => {
            if (!ultimaFacturaEmitida) return;

            const tipoFac = selectFactura ? selectFactura.value : 'C';
            const nroFactura = `${String(ultimaFacturaEmitida.puntoVenta).padStart(4, '0')}-${String(ultimaFacturaEmitida.numeroComprobante || ultimaFacturaEmitida.id).padStart(8, '0')}`;
            const cliente = ultimaFacturaEmitida.nombreCliente.trim().replace(/\s+/g, '_');
            const nombreArchivo = `Factura_${tipoFac}_${nroFactura}_${cliente}.pdf`;

            const fechaObj = new Date(ultimaFacturaEmitida.fecha);
            const fechaStr = fechaObj.toLocaleDateString('es-AR');
            const horaStr = fechaObj.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
            const dniStr = ultimaFacturaEmitida.numeroDocumentoCliente === "0" ? "00000000" : ultimaFacturaEmitida.numeroDocumentoCliente;
            const ivaStr = obtenerIvaCliente();
            const vtoCaeStr = ultimaFacturaEmitida.vencimientoCae
                ? new Date(ultimaFacturaEmitida.vencimientoCae).toLocaleDateString('es-AR')
                : '-';

            const filasItemsHtml = ultimaFacturaEmitida.detalles.map(det => `
                <tr>
                    <td style="padding: 6px 0; color: #111111; font-size: 13px;">${det.cantidad}x ${det.nombreProducto}</td>
                    <td style="padding: 6px 0; color: #111111; font-size: 13px; text-align: right; white-space: nowrap;">$ ${det.subtotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                </tr>
            `).join('');

            // Plantilla aislada en blanco limpio para impresión / PDF
            const contenedorPdf = document.createElement('div');
            contenedorPdf.style.width = '400px';
            contenedorPdf.style.backgroundColor = '#ffffff';
            contenedorPdf.style.padding = '12px';
            contenedorPdf.innerHTML = `
                <div style="width: 100%; box-sizing: border-box; background-color: #ffffff; color: #111111; font-family: 'Segoe UI', Arial, sans-serif; padding: 22px; border: 1px dashed #999999; border-radius: 10px;">
                    <div style="text-align: center; border-bottom: 1px dashed #999999; padding-bottom: 14px; margin-bottom: 14px;">
                        <h2 style="margin: 0 0 4px 0; color: #000000; font-size: 20px; letter-spacing: 1px;">MUSIC SHOW</h2>
                        <p style="margin: 0; color: #555555; font-size: 12px;">Ayacucho 247, Tucumán</p>
                        <p style="margin: 2px 0 0 0; color: #555555; font-size: 12px;">CUIT: 30-71548920-4</p>
                        <p style="margin: 2px 0 0 0; color: #555555; font-size: 11px;">Ing. Brutos: 924-123456-7 | Inicio Act.: 01/03/2020</p>
                        <p style="margin: 12px 0 0 0; color: #000000; font-weight: bold; font-size: 14px;">FACTURA ${tipoFac} - N° ${nroFactura}</p>
                    </div>

                    <div style="font-size: 12px; color: #222222; margin-bottom: 14px; line-height: 1.6;">
                        <div style="display: flex; justify-content: space-between;">
                            <span>FECHA: ${fechaStr}</span>
                            <span>HORA: ${horaStr}</span>
                        </div>
                        <div style="margin-top: 8px; text-transform: uppercase;">
                            <div><strong>CLIENTE:</strong> ${ultimaFacturaEmitida.nombreCliente}</div>
                            <div><strong>DNI/CUIT:</strong> ${dniStr}</div>
                            <div><strong>CONDICIÓN:</strong> ${ivaStr}</div>
                        </div>
                    </div>

                    <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                        <thead>
                            <tr style="border-bottom: 1px solid #333333; color: #000000; font-size: 12px;">
                                <th style="text-align: left; padding-bottom: 6px;">DESCRIPCIÓN</th>
                                <th style="text-align: right; padding-bottom: 6px;">IMPORTE</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filasItemsHtml}
                        </tbody>
                    </table>

                    <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #333333; margin-top: 16px; padding-top: 12px; color: #000000; font-weight: bold; font-size: 16px;">
                        <span>TOTAL</span>
                        <span>$ ${ultimaFacturaEmitida.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
                    </div>

                    <div style="text-align: center; border-top: 1px dashed #999999; margin-top: 18px; padding-top: 14px;">
                        <div style="font-size: 11px; color: #555555;">Código de Autorización ARCA (CAE):</div>
                        <div style="font-size: 14px; font-weight: bold; color: #000000; letter-spacing: 1px; margin-top: 2px;">${ultimaFacturaEmitida.cae || 'PENDIENTE DE CAE'}</div>
                        <div style="font-size: 11px; color: #555555; margin-top: 4px;">Vto. CAE: ${vtoCaeStr}</div>
                    </div>
                </div>
            `;

            const opcionesPdf = {
                margin:      0,
                filename:    nombreArchivo,
                image:       { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, backgroundColor: '#ffffff', scrollY: 0, width: 400 },
                jsPDF:       { unit: 'px', format: [400, 560], orientation: 'portrait' }
            };

            try {
                await html2pdf().set(opcionesPdf).from(contenedorPdf).save();
            } catch (err) {
                console.error("Error al generar PDF:", err);
                alert("No se pudo generar el PDF.");
            }
        });
    }

    cargarProductos();
    cargarClientesDesdeVentas();
    actualizarInterfazVenta();
});