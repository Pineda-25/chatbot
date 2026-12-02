# Chatbot de tienda de productos electrónicos

Asistente virtual para una tienda de productos electrónicos. El chatbot utiliza un modelo desplegado en Microsoft Foundry para conversar con los clientes y SQL Server para consultar el catálogo y registrar el interés por las especificaciones técnicas.

El proyecto incluye una interfaz web local y una versión de terminal. Los productos y las políticas de compra incluidos son ejemplos para fines educativos.

## Funcionalidades

- Busca productos por marca, modelo, categoría o descripción, y permite filtrar por precio mínimo y máximo.
- Muestra información resumida del catálogo y ayuda a elegir un producto con lenguaje sencillo.
- Consulta las especificaciones de un producto cuando el cliente las solicita.
- Registra en `consultados` el producto y la fecha de acceso a sus especificaciones.
- Atiende preguntas sobre el proceso de compra con la información definida en `compras.js`.
- Bloquea mensajes que contienen los términos `muerte`, `armas` o `alcohol` antes de enviarlos al modelo.
- Indica amablemente que solo atiende consultas relacionadas con la tienda cuando se le pregunta por temas ajenos.
- Mantiene el contexto durante una conversación en la terminal o en una página web abierta.

Las respuestas de cortesía, la selección de funciones y la restricción de temas dependen del modelo y sus instrucciones. El filtro de términos se ejecuta en el servidor antes de consultar el modelo.

## Requisitos

- Node.js y npm.
- SQL Server accesible desde el equipo local.
- Un recurso de Microsoft Foundry con un modelo desplegado y compatible con Responses API y llamadas a funciones.
- Navegador web para la interfaz.

## Instalación

1. Clona el repositorio y entra a su carpeta:

   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd Chatbot-tienda
   ```

2. Instala las dependencias:

   ```bash
   npm install
   ```

3. Crea el archivo local de configuración:

   ```bash
   cp .env.example .env
   ```

4. Completa los valores en `.env`:

   | Variable | Descripción |
   | --- | --- |
   | `DB_SERVER` | Nombre o dirección del servidor SQL Server, por ejemplo `localhost`. |
   | `DB_PORT` | Puerto de SQL Server, por ejemplo `1434` para el contenedor local. |
   | `DB_DATABASE` | Nombre de la base de datos: `STOREFINAL`. |
   | `DB_USER` | Usuario de SQL Server. |
   | `DB_PASSWORD` | Contraseña del usuario de SQL Server. |
   | `OPENAI_BASE_URL` | URL base del endpoint compatible con OpenAI en Foundry; no incluye `/responses`. |
   | `OPENAI_API_KEY` | Clave del recurso de Foundry. |
   | `OPENAI_MODEL` | Nombre del despliegue del modelo. |

`.env` está excluido de Git. No guardes claves ni contraseñas en `.env.example` o en el código.

## Base de datos

En una instalación nueva, conecta a SQL Server mediante VS Code u otra herramienta compatible y ejecuta los scripts en este orden:

1. `sql/01-crear-base.sql`: crea `STOREFINAL` y sus tablas.
2. `sql/02-datos-prueba.sql`: agrega productos y especificaciones ficticios.
3. `sql/03-ampliar-catalogo.sql`: agrega más productos y características de ejemplo.

El primer script crea la base de datos y no debe ejecutarse de nuevo si ya existe. El segundo está pensado para una tabla `productos` vacía y se detiene si encuentra productos existentes.

| Tabla | Contenido |
| --- | --- |
| `productos` | Categoría, marca, modelo, descripción, garantía, stock, fotografía, método de pago, precio y disponibilidad. |
| `especificaciones` | Características técnicas vinculadas a un producto por `idproducto`. |
| `consultados` | Producto, fecha y hora registrados cuando se consultan sus datos técnicos. |

La garantía se expresa en meses. La fotografía es una ruta o URL opcional y el método de pago almacena un valor por producto: `efectivo` o `visa`. Los importes de prueba no tienen una moneda configurada.

Para consultar los datos en SQL Server:

```sql
USE STOREFINAL;
GO

SELECT * FROM productos;
SELECT * FROM especificaciones;
SELECT * FROM consultados;
```

## Uso de la interfaz web

Inicia el servidor:

```bash
npm start
```

Abre **http://localhost:3000**, escribe una pregunta y pulsa **Enviar**. Por ejemplo:

1. «¿Tienen computadoras Dell?»
2. «Muéstrame los datos técnicos de ese producto».
3. «¿Cómo puedo comprarlo?»

Cada página abierta mantiene su propia conversación mientras el servidor está activo. Al recargar la página comienza una nueva conversación. Para detener el servidor, pulsa `Ctrl + C` en su terminal.

## Uso en la terminal

```bash
node chatbot.js
```

Escribe tus consultas y utiliza `salir` para terminar.

## Comprobaciones por separado

```bash
# Buscar productos por texto
node probar-productos.js Dell

# Consultar las especificaciones del producto 1
node probar-especificaciones.js 1

# Comprobar la conexión con Foundry
node probar-foundry.js
```

La prueba de especificaciones registra una consulta en la tabla `consultados`, igual que el chatbot.

## Estructura del proyecto

| Archivo o carpeta | Función |
| --- | --- |
| `server.js` | Servidor Express y ruta del chat web. |
| `public/` | Interfaz, estilos y lógica del navegador. |
| `chatbot.js` | Conversación interactiva en la terminal. |
| `asistente.js` | Instrucciones, lista negra y funciones que puede solicitar el modelo. |
| `conexion.js` | Configuración de conexión con SQL Server. |
| `productos.js` | Búsqueda de productos y filtros de precio. |
| `especificaciones.js` | Consulta de datos técnicos y registro en `consultados`. |
| `compras.js` | Arreglo de información de ejemplo sobre compras. |
| `sql/` | Scripts de creación y datos de prueba. |
| `probar-*.js` | Pruebas manuales de las conexiones y consultas. |
| `.env.example` | Plantilla de configuración sin credenciales. |

## Alcance actual

El chatbot no procesa pagos, crea pedidos ni completa compras. Las respuestas sobre envíos y políticas dependen de la información disponible en `compras.js`; deben actualizarse cuando se definan las condiciones reales de la tienda.

El registro de `consultados` permite contar accesos a especificaciones, pero no mide ventas ni carritos abandonados. Para esas métricas haría falta integrar el chatbot con un sitio de comercio electrónico y sus eventos de compra.
