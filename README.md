# Food Store — Frontend SPA (TypeScript + Vite)

Aplicación web de comercio electrónico gastronómico desarrollada con **TypeScript** y **Vite** bajo una arquitectura modular multipágina, con flujo completo para clientes y panel de administración.

> **Backend Complementario (Java 21 + JPA/Hibernate):** [jfcava/foodstore-backend-java](https://github.com/jfcava/foodstore-backend-java)

---

## Funcionalidades Principales

* **Tienda y Catálogo (`src/pages/store/`):** Navegación de productos, filtrado por categorías, búsqueda dinámica, vista de detalle (`productDetail`) y carrito persistente en `localStorage` con cálculo de subtotales y envío.
* **Autenticación y Rutas Protegidas (`src/pages/auth/`, `src/utils/auth.ts`):** Registro, inicio de sesión y control de acceso por rol (`cliente` / `admin`).
* **Historial de Pedidos (`src/pages/client/orders/`):** Consulta de órdenes realizadas por el usuario autenticado.
* **Panel de Administración (`src/pages/admin/`):** Gestión integral de categorías, productos y seguimiento de estados de pedidos.

---

## Estructura del Proyecto

```text
├── public/
│   ├── data/                   # Datasets JSON iniciales (categorias, productos, usuarios, pedidos)
│   └── images/                 # Recursos gráficos del catálogo
└── src/
    ├── config/constants.ts     # Constantes globales de negocio
    ├── pages/
    │   ├── admin/              # Vistas y controladores del panel administrador
    │   ├── auth/               # Login y registro
    │   ├── client/             # Mis pedidos
    │   └── store/              # Home, detalle de producto y carrito
    ├── services/api.service.ts # Capa tipada de acceso a datos (fetchData<T>)
    ├── types/                  # Interfaces (IProduct, ICategory, IOrder, IUser) y enums
    └── utils/                  # Gestión de sesión, carrito, localStorage y navegación
```

---

## Ejecución Local

1. **Clonar el repositorio e instalar dependencias:**
   ```bash
   git clone [https://github.com/jfcava/foodstore-frontend-ts.git](https://github.com/jfcava/foodstore-frontend-ts.git)
   cd foodstore-frontend-ts
   pnpm install   # o npm install
   ```
2. **Levantar servidor de desarrollo:**
   ```bash
   pnpm dev       # o npm run dev
   ```
3. **Abrir en el navegador:** `http://localhost:5173`

---

## Autor

**Juan Franco Cavallieri** — [LinkedIn](https://www.linkedin.com/in/juan-franco-cavallieri/) · [GitHub](https://github.com/jfcava)
