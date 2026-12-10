# 📘 Manual de Uso del Panel de Administración — Music Show

Guía práctica para cargar, editar, pausar y organizar productos en el catálogo web de **Music Show Instrumentos Musicales** utilizando el panel administrativo de **Directus CMS**.

---

## 1. Acceso al Panel de Control

1. Abrir el navegador web (Google Chrome, Edge, Firefox o Safari, desde computadora o celular) e ingresar a la dirección del panel:
   * **Entorno local:** `http://localhost:8055/admin`
   * **Producción:** `https://admin.musicshowtucuman.com.ar/admin`
2. Ingresar el **Correo Electrónico** y la **Contraseña** asignados a la cuenta de administrador de la tienda.
3. Hacer clic en **Sign In / Iniciar sesión**.

> **Nota de seguridad:** La cuenta de la tienda tiene permisos configurados exclusivamente para gestionar productos e imágenes del catálogo, evitando modificaciones accidentales en la estructura técnica del sistema.

---

## 2. Cómo Cargar un Producto Nuevo

1. En el menú lateral izquierdo, hacer clic en el ícono de base de datos (**Content / Contenido**) y seleccionar la colección **`Instrumentos`**.
2. Hacer clic en el botón **`+`** (Crear nuevo) ubicado arriba a la derecha.
3. Completar los campos del formulario:

| Campo | Obligatorio | Cómo completarlo |
| :--- | :---: | :--- |
| **`Nombre`** | Sí | Nombre del producto sin repetir la marca (ej. `Guitarra Acústica F310`). |
| **`Marca`** | Sí | Nombre del fabricante (ej. `Yamaha`, `Fender`, `Mapex`). |
| **`Modelo`** | No | Código o variante específica del artículo (ej. `F310 TBS`). |
| **`Categoria`** | Sí | Seleccionar la categoría exacta desde el menú desplegable (ej. `guitarras-acusticas`, `palillos-punta-madera`). |
| **`Precio`** | Sí | Número sin puntos ni signo `$` (ej. `385000`). La web formatea automáticamente los miles y decimales. |
| **`Imagen`** | Sí | **Foto principal de portada.** Es la imagen que aparece en las tarjetas de la página de inicio y del catálogo. |
| **`Galeria`** | No | **Fotos adicionales** (ángulos, detalles, estuche). Se muestran como miniaturas debajo de la foto grande al abrir el producto. |
| **`Descripcion`** | No | Texto comercial breve describiendo el instrumento o accesorio. |
| **`Especificaciones`** | No | Lista de características técnicas separadas por el símbolo `\|` o por renglones (ver ejemplo debajo). |
| **`Destacado`** | No | Activar si se desea que el artículo aparezca en el carrusel de **Destacados** de la página principal. |
| **`Novedad`** | No | Activar para mostrar la etiqueta **NUEVO INGRESO** sobre la tarjeta del producto. |
| **`Activo`** | Sí | Debe permanecer **activado** para que el producto sea visible al público en la web. |

4. Hacer clic en el botón **`Guardar`** (`✓`) arriba a la derecha. El producto impacta de forma inmediata en el sitio web.

---

## 3. Reglas Clave para Imágenes y Especificaciones

### 🖼️ Carga de Imágenes (`Imagen` vs. `Galeria`)
* **Foto principal (`Imagen`):** Siempre cargar al menos una foto en este campo. Si se deja vacío, la tarjeta del catálogo mostrará un ícono genérico en lugar de la foto del instrumento.
* **Galería secundaria (`Galeria`):**
  * Hacer clic en **Upload File** para subir fotos nuevas desde el dispositivo, o en **Add Existing** para reutilizar imágenes ya subidas a la biblioteca.
  * Para eliminar una foto secundaria, hacer clic en el ícono del tacho de basura a la derecha de esa imagen y luego presionar **Guardar**.
* **Recomendación visual:** Utilizar en lo posible fotos cuadradas (`1:1`) o bien centradas y bien iluminadas, en formato `.jpg`, `.png` o `.webp`.

### 📋 Formato de Especificaciones Técnicas
Para que las especificaciones se muestren ordenadas en viñetas dentro de la ficha del producto, separar cada dato con una barra vertical `|` usando el formato `Característica: Valor`:

```text
Tapa: Abeto (Spruce) | Aros y fondo: Meranti | Diapasón: Palisandro | Trastes: 20 | Escala: 634 mm