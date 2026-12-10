// frontend-musicshow/js/buscador.js

document.addEventListener('DOMContentLoaded', () => {
    const inputsBuscador = document.querySelectorAll('.input-buscador');
    const btnsBuscar = document.querySelectorAll('.btn-buscar-texto');

    // Si venimos de una búsqueda (?buscar=...), mostramos el término en los inputs
    const paramsActuales = new URLSearchParams(window.location.search);
    const terminoActual = paramsActuales.get('buscar');
    if (terminoActual) {
        inputsBuscador.forEach(inp => { inp.value = terminoActual; });
    }

    function ejecutarBusqueda(terminoRaw) {
        const termino = (terminoRaw || '').trim();
        if (termino === "") return;

        const esIndex = window.location.pathname.endsWith('index.html') ||
                        window.location.pathname === '/' ||
                        !window.location.pathname.includes('/vistas-publicas/');

        const rutaCatalogo = esIndex
            ? 'frontend-musicshow/vistas-publicas/catalogo.html'
            : 'catalogo.html';

        window.location.assign(`${rutaCatalogo}?buscar=${encodeURIComponent(termino)}`);
    }

    inputsBuscador.forEach(input => {
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                ejecutarBusqueda(input.value);
            }
        });
    });

    btnsBuscar.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const contenedor = btn.closest('.buscador-minimalista') || btn.parentElement;
            const inputCercano = contenedor ? contenedor.querySelector('.input-buscador') : null;
            const valor = inputCercano
                ? inputCercano.value
                : Array.from(inputsBuscador).map(i => i.value.trim()).find(Boolean) || '';
            ejecutarBusqueda(valor);
        });
    });
});