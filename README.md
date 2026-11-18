# Food Store

## Descripción general

Food Store es una aplicación web de comercio electrónico desarrollada como proyecto de práctica con Vite y TypeScript. La plataforma permite a los usuarios navegar por un catálogo de productos, filtrar por categoría, buscar artículos específicos y gestionar un carrito de compras de forma dinámica.

El proyecto fue implementado utilizando HTML, CSS y JavaScript/TypeScript con una estructura modular para separar la lógica de datos, la visualización y la persistencia del carrito.

## Objetivo del proyecto

El objetivo principal de esta aplicación es demostrar el manejo de:

- renderizado de productos desde datos estáticos,
- filtrado por categorías,
- búsqueda por nombre,
- manipulación del carrito de compras,
- cálculo del subtotal y total acumulado,
- persistencia de la información en localStorage.

## Funcionalidades

- Visualización del catálogo de productos.
- Filtro por categorías.
- Búsqueda de productos por texto.
- Agregado de productos al carrito.
- Incremento y decremento de cantidades.
- Eliminación de productos individuales.
- Vaciamiento completo del carrito.
- Cálculo automático del total.
- Persistencia del carrito en el navegador.

## Tecnologías empleadas

- Vite
- TypeScript
- HTML5
- CSS3
- JavaScript / DOM
- localStorage

## Requisitos previos

Para ejecutar este proyecto correctamente, es necesario contar con:

- Node.js instalado
- npm o pnpm instalado

## Instalación

1. Clonar el repositorio en el equipo local.
2. Ubicarse en la raíz del proyecto.
3. Ejecutar la siguiente instrucción:

```bash
npm install
```

O bien, si se utiliza pnpm:

```bash
pnpm install
```

## Ejecución en entorno de desarrollo

Para iniciar la aplicación en modo desarrollo, ejecutar:

```bash
npm run dev
```

O con pnpm:

```bash
pnpm dev
```

Luego, abrir la URL que indique Vite en la terminal, normalmente:

```bash
http://localhost:5173
```

## Compilación para producción

Para generar la versión lista para despliegue, ejecutar:

```bash
npm run build
```

O con pnpm:

```bash
pnpm build
```

La salida de la compilación se genera en la carpeta `dist`.

## Estructura del proyecto

- [index.html](index.html): punto de entrada principal que redirige a la vista de inicio.
- [src/pages/client/home/home.html](src/pages/client/home/home.html): vista del catálogo de productos.
- [src/pages/client/cart/cart.html](src/pages/client/cart/cart.html): vista del carrito de compras.
- [src/data/data.ts](src/data/data.ts): archivo que contiene los datos de productos y categorías.
- [src/utils/cart.ts](src/utils/cart.ts): lógica del carrito de compras.
- [src/utils/localStorage.ts](src/utils/localStorage.ts): manejo del almacenamiento persistente en localStorage.
- [package.json](package.json): configuración del proyecto y scripts disponibles.

## Consideraciones

Este proyecto corresponde a una demostración académica y utiliza localStorage como mecanismo de almacenamiento del carrito en el navegador. Su finalidad es educativa y práctica, y no reemplaza una solución de e-commerce con backend y persistencia real en servidor.
