# Materia · Catálogo digital

**Materia** es una evolución del primer proyecto de Edwar: un catálogo experimental de ingredientes, con una interfaz adaptable y una lista de cotización.
 
> Las ocho referencias, descripciones e ilustraciones son de demostración. No hay precios, compras, pagos, entrega de solicitudes ni conexión a proveedores. No es el sitio oficial de COBURGOS.

## Funcionalidades

- Catálogo de ocho ingredientes en dos familias; incluye los cinco productos de la versión inicial.
- Búsqueda instantánea por nombre, familia, código, descripción o aplicación, sin distinguir acentos ni mayúsculas.
- Filtros de familia, orden alfabético y enlaces con filtros persistentes mediante parámetros de URL (`q`, `familia`, `orden`).
- Fichas de producto con ilustraciones SVG originales, descripciones y usos ilustrativos.
- Lista de cotización: añadir, editar cantidades (1–999), quitar y vaciar con confirmación.
- Persistencia en el almacenamiento local del navegador, con alternativa en memoria si está bloqueado.
- Exportación CSV UTF-8 con BOM y separador de punto y coma (apto para Excel en configuración regional hispana).
- Resumen copiable al portapapeles, con alternativa manual.
- Diseño adaptable, diálogos accesibles con teclado y compatibilidad con preferencias de movimiento reducido.

## Cómo ejecutar

No requiere base de datos, dependencias para producción, claves API ni servicios externos.
Usa un navegador actualizado que soporte diálogos HTML nativos.

### Opción 1 · Abrir directamente

Abre `index.html` en tu navegador. Para garantizar la persistencia y las funciones del portapapeles se recomienda un servidor local.

### Opción 2 · PHP (Windows, Linux o macOS)

Desde la carpeta del repositorio, con PHP instalado:

```powershell
php -S localhost:8000
```

Abre `http://localhost:8000/index.php`. La entrada PHP sirve la misma aplicación que `index.html`; la lógica interactiva se ejecuta en el navegador. La antigua URL de búsqueda `index.php?q=coco` se conserva.

### Opción 3 · Servidor estático

Con Python 3 instalado:

```powershell
python -m http.server 8000
```

Abre `http://localhost:8000`.

También puede desplegarse como sitio estático (incluido GitHub Pages, si se habilita para el repositorio).

## Estructura

```text
Edwar/
├── index.html                 # Interfaz
├── index.php                  # Entrada compatible con PHP
├── assets/
│   ├── style.css              # Diseño responsive
│   ├── products.js            # Datos de demostración
│   ├── catalog-core.js        # Búsqueda, filtros y lógica CSV
│   ├── app.js                 # Interacciones y lista
│   └── images/               # Ilustraciones SVG integradas
└── tests/
    ├── catalog.test.cjs       # Pruebas unitarias (Node.js)
    └── browser-smoke.py       # Pruebas opcionales en Chromium
```

## Pruebas

Con Node.js 20 o superior:

```powershell
node --test tests/catalog.test.cjs
node --check assets/app.js
```

Para comprobar la interfaz en un navegador real, inicia el servidor local en el puerto 8000, instala Playwright en un entorno virtual y ejecuta:

```powershell
python -m pip install playwright
python -m playwright install chromium
python tests/browser-smoke.py
```

Estas pruebas comprueban los flujos de búsqueda, fichas, modificación de cantidades, persistencia, exportación, copiar y limpiar, además del ancho de pantalla. No necesitan cuentas ni credenciales.

## Personalización

Edita `assets/products.js` para cambiar referencias o crear otras. Cada producto necesita un identificador único, nombre, familia existente, código e ilustración local.
Los estilos y colores se centralizan en `assets/style.css`.

Este proyecto no tiene un backend de administración ni almacena información personal. Si se añade un backend futuro, deberá validar los datos y controlar el acceso.

## Autor

Edwar · Proyecto de práctica y aprendizaje.
