# 🎸 Music Show — Plataforma Web & Catálogo Digital

Sistema web integral de identidad comercial y catálogo online para **Music Show Instrumentos Musicales** (Ayacucho 247, San Miguel de Tucumán, Argentina). El proyecto combina un frontend público responsivo de alto impacto visual con **Directus** como Headless CMS, permitiendo que el comercio administre su inventario, precios y galerías de fotos en tiempo real sin necesidad de conocimientos técnicos.

---

## 📋 Tabla de Contenidos

1. [Descripción General y Propuesta de Valor](#-descripción-general-y-propuesta-de-valor)
2. [Funcionalidades Principales del Sitio Web](#-funcionalidades-principales-del-sitio-web)
3. [Estructura de Vistas y Navegación](#-estructura-de-vistas-y-navegación)
4. [Arquitectura del Proyecto](#-arquitectura-del-proyecto)
5. [Stack Tecnológico](#-stack-tecnológico)
6. [Modelo de Datos en Directus CMS (`Instrumentos`)](#-modelo-de-datos-en-directus-cms-instrumentos)
7. [Seguridad, Roles y Permisos](#-seguridad-roles-y-permisos)
8. [Guía Rápida de Gestión de Catálogo](#-guía-rápida-de-gestión-de-catálogo)
9. [Instalación y Ejecución Local](#-instalación-y-ejecución-local)
10. [Despliegue a Producción](#-despliegue-a-producción)

---

## 🎯 Descripción General y Propuesta de Valor

**Music Show** necesitaba modernizar su vidriera digital para exhibir su catálogo de instrumentos musicales, audio profesional, iluminación y accesorios, manteniendo una estética oscura moderna acorde a la identidad del rubro musical y conectando cada consulta directamente con los canales de atención del local.

El sistema resuelve tres pilares clave:
* **Vidriera Digital Dinámica:** El sitio consume directamente la API REST de Directus CMS, reflejando al instante altas, bajas, cambios de precio, novedades y pausas de stock.
* **Conversión Directa por WhatsApp:** En lugar de un carrito de compras complejo, cada ficha de producto genera un enlace personalizado a WhatsApp con el nombre, marca y código del artículo seleccionado para cerrar la venta o consultar financiación de forma personalizada.
* **Autogestión Segura para el Comercio:** El dueño del local cuenta con un panel administrativo simplificado y restringido exclusivamente a la carga de productos e imágenes, protegiendo la estructura de la base de datos.

---

## ✨ Funcionalidades Principales del Sitio Web

### 1. Experiencia Visual y Diseño Responsivo (Mobile-First)
* **Tema Oscuro Unificado:** Paleta basada en tonos oscuros de alto contraste (`#0a0a0a` / `#121212`) con acentos en violeta institucional y naranja vibrante para llamadas a la acción.
* **Hero Carrusel Táctil (`scroll-snap`):** En dispositivos móviles, la sección principal admite deslizamiento horizontal fluido con encaje automático por tarjeta (*CSS Scroll Snap*), optimizado para navegación táctil.
* **Accesos Directos Flotantes:** Botones persistentes en todas las vistas para contacto inmediato vía **WhatsApp** y acceso directo a la página oficial de **Facebook** de la tienda.

### 2. Buscador Global Inteligente (`buscador.js`)
* Disponible en el encabezado tanto en versión de escritorio como en menú móvil, en todas las páginas del sitio.
* Normaliza acentos y mayúsculas/minúsculas para encontrar coincidencias por **nombre, marca, categoría o código interno**.
* Mantiene sincronizado el término buscado mediante parámetros en la URL (`catalogo.html?buscar=...`).

### 3. Menú Jerárquico de Categorías y Subcategorías
* Navegación desplegable multinivel organizada por familias de instrumentos y equipamiento (Cuerdas, Baterías y Percusión, Palillos y Baquetas, Teclados y Pianos, Audio Profesional, Vientos, Accesorios, entre otros).
* Más de **130 subcategorías estandarizadas** conectadas mediante parámetros `catalogo.html?categoria=<slug>` que filtran dinámicamente el inventario desde Directus.

### 4. Ficha Detallada de Producto (`producto.html`)
* **Galería Interactiva:** Muestra la imagen principal de portada junto con una barra de miniaturas cuadradas (`Galeria`) que permite alternar vistas y ángulos del instrumento con un clic.
* **Especificaciones Técnicas Estructuradas:** Parsea automáticamente cadenas separadas por `|` o saltos de línea para renderizar listas limpias de características técnicas (`Tapa`, `Trastes`, `Escala`, `Garantía`, `Stock`, etc.).
* **Breadcrumb Dinámico:** Ruta de navegación contextual (`Inicio / Catálogo / Marca + Modelo`).
* **Botón de Consulta Directa:** Abre WhatsApp con mensaje prellenado identificando exactamente el producto consultado.

---

## 🖥️ Estructura de Vistas y Navegación

| Vista | Archivo | Función Principal |
| :--- | :--- | :--- |
| **Inicio** | `index.html` | Portada con hero promocional, carruseles dinámicos de **Destacados** y **Nuevos Ingresos**, accesos a categorías y sección de contacto/ubicación (`#seccionContacto`). |
| **Catálogo** | `frontend-musicshow/vistas-publicas/catalogo.html` | Grilla responsiva de productos con filtrado en tiempo real por categoría o término de búsqueda y encabezados dinámicos. |
| **Detalle de Producto** | `frontend-musicshow/vistas-publicas/producto.html` | Visualización ampliada, galería de miniaturas, precio de referencia, ficha técnica y botón de consulta por WhatsApp. |
| **Sobre Nosotros** | `frontend-musicshow/vistas-publicas/sobreNosotros.html` | Presentación institucional de Music Show, trayectoria en Tucumán, marcas trabajadas y propuesta de valor. |
| **Preguntas Frecuentes** | `frontend-musicshow/vistas-publicas/preguntas.html` | Acordeón informativo sobre medios de pago, envíos, garantías y asesoramiento técnico. |

---

## 🏗️ Arquitectura del Proyecto

```text
music-shop-system/
├── index.html                          # Página principal del sitio web
├── package.json                        # Dependencias y scripts de desarrollo
├── README.md                           # Documentación técnica y funcional del proyecto
├── .gitignore                          # Exclusión de .env, node_modules y archivos temporales
├── panel-cms/                          # Instancia local de Directus CMS (uploads, extensiones y DB)
└── frontend-musicshow/
    ├── CSS/
    │   └── style.css                   # Hoja de estilos global, variables de tema, cards y scroll-snap
    ├── img/                            # Logotipo, banners y recursos gráficos estáticos
    ├── js/
    │   ├── api.js                      # Cliente REST hacia Directus, selector de entorno y normalizador
    │   ├── buscador.js                 # Lógica de búsqueda multi-input y redirección con query params
    │   ├── catalogo.js                 # Renderizado de carruseles de inicio y grilla filtrada de catálogo
    │   └── producto.js                 # Carga individual por ID, galería interactiva y enlace a WhatsApp
    └── vistas-publicas/
        ├── catalogo.html               # Vista de exploración y filtrado del catálogo
        ├── producto.html               # Vista de detalle técnico y galería de un artículo
        ├── preguntas.html              # Sección de preguntas frecuentes (FAQ)
        └── sobreNosotros.html          # Sección institucional del comercio



