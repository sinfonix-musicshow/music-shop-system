// ==========================================
// CONFIGURACIÓN CENTRAL DE DIRECTUS CMS
// ==========================================
const ES_LOCAL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

// Cuando subas Directus a tu VPS, cambiás la segunda URL por tu dominio real
const DIRECTUS_URL = ES_LOCAL 
    ? 'http://localhost:8055' 
    : 'https://admin.musicshowtucuman.com.ar';

const COLECCION_PRODUCTOS = `${DIRECTUS_URL}/items/Instrumentos`;

/**
 * Resuelve la imagen del producto:
 * 1. Si tiene archivo subido en Directus (campo Imagen), arma la URL de /assets/
 * 2. Si no, usa UrlImagen (link externo)
 * 3. Si no tiene ninguno, devuelve null (para mostrar el EmojiIcon o imagen por defecto)
 */
function obtenerUrlImagenDirectus(item) {
    if (item.Imagen) {
        // Por si Directus devuelve el UUID directo o un objeto { id: "..." }
        const fileId = typeof item.Imagen === 'object' ? item.Imagen.id : item.Imagen;
        return `${DIRECTUS_URL}/assets/${fileId}`;
    }
    if (item.UrlImagen && item.UrlImagen.trim() !== '') {
        return item.UrlImagen.trim();
    }
    return null;
}

/**
 * Normaliza un registro de Directus (PascalCase) a un objeto limpio para el frontend
 */
function normalizarProducto(item) {
    return {
        id: item.Id ?? item.id,
        codigo: item.Codigo || '',
        nombre: item.Nombre || '',
        marca: item.Marca || '',
        categoria: item.Categoria || '',
        stock: Number(item.Stock ?? 0),
        precio: Number(item.Precio ?? 0),
        emojiIcon: item.EmojiIcon || '🎸',
        activo: item.Activo !== false && item.Activo !== 0,
        destacado: Boolean(item.Destacado),
        novedad: Boolean(item.Novedad),
        descripcion: item.Descripcion || '',
        especificaciones: item.Especificaciones || '',
        imagenFinal: obtenerUrlImagenDirectus(item)
    };
}

/**
 * Trae todos los productos activos desde Directus
 */
async function obtenerProductosDirectus() {
    const respuesta = await fetch(`${COLECCION_PRODUCTOS}?limit=-1&sort=-Id`);
    if (!respuesta.ok) {
        throw new Error(`Error HTTP Directus: ${respuesta.status}`);
    }
    const json = await respuesta.json();
    const listaCruda = json.data || [];
    return listaCruda.map(normalizarProducto).filter(p => p.activo);
}

/**
 * Trae un único producto por su ID desde Directus
 */
async function obtenerProductoPorIdDirectus(id) {
    const respuesta = await fetch(`${COLECCION_PRODUCTOS}/${id}`);
    if (!respuesta.ok) {
        throw new Error(`Producto no encontrado (HTTP ${respuesta.status})`);
    }
    const json = await respuesta.json();
    return normalizarProducto(json.data);
}