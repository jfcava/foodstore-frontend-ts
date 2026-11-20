import {
  getCategorias,
  getPedidos,
  getProductos,
  getUsuarios,
} from "../../../services/api.service";
import { checkAuthUser, logout } from "../../../utils/auth";
import { getLocalOrders } from "../../../utils/localStorage";

// Protege la ruta exclusivamente para el rol ADMIN (FHU-07)
const currentUser = checkAuthUser("ADMIN");

const adminName = document.getElementById("admin-name") as HTMLSpanElement;
const btnLogout = document.getElementById("btn-logout") as HTMLButtonElement;

const statCategorias = document.getElementById("stat-categorias") as HTMLSpanElement;
const statProductos = document.getElementById("stat-productos") as HTMLSpanElement;
const statPedidos = document.getElementById("stat-pedidos") as HTMLSpanElement;
const statDisponibles = document.getElementById("stat-disponibles") as HTMLSpanElement;
const resumenDetallado = document.getElementById("resumen-detallado") as HTMLElement;

if (currentUser) {
  adminName.textContent = `${currentUser.nombre} ${currentUser.apellido}`.trim();
}

btnLogout?.addEventListener("click", () => logout());

const init = async (): Promise<void> => {
  try {
    // Carga paralela de los 4 recursos JSON (FHU-07)
    const [categorias, productos, usuarios, pedidosJson] = await Promise.all([
      getCategorias(),
      getProductos(),
      getUsuarios(),
      getPedidos(),
    ]);

    const todosLosPedidos = [...pedidosJson, ...getLocalOrders()];

    const categoriasActivas = categorias.filter((c) => !c.eliminado);
    const productosActivos = productos.filter((p) => !p.eliminado);
    const productosDisponibles = productosActivos.filter((p) => p.disponible && p.stock > 0);
    const productosNoDisponibles = productosActivos.filter((p) => !p.disponible || p.stock === 0);

    // Actualizar las 4 tarjetas principales
    statCategorias.textContent = categoriasActivas.length.toString();
    statProductos.textContent = productosActivos.length.toString();
    statPedidos.textContent = todosLosPedidos.length.toString();
    statDisponibles.textContent = productosDisponibles.length.toString();

    // Conteos por estado de pedido
    const pendientes = todosLosPedidos.filter((p) => p.estado === "PENDIENTE").length;
    const confirmados = todosLosPedidos.filter((p) => p.estado === "CONFIRMADO").length;
    const terminados = todosLosPedidos.filter((p) => p.estado === "TERMINADO").length;
    const cancelados = todosLosPedidos.filter((p) => p.estado === "CANCELADO").length;

    resumenDetallado.innerHTML = `
      <div class="summary-item">
        <strong>Catálogo</strong><br />
        Categorías activas: ${categoriasActivas.length}<br />
        Usuarios registrados: ${usuarios.length}
      </div>
      <div class="summary-item">
        <strong>Estado de Productos</strong><br />
        Disponibles: ${productosDisponibles.length}<br />
        Sin stock / No disponibles: ${productosNoDisponibles.length}
      </div>
      <div class="summary-item">
        <strong>Pedidos por Estado</strong><br />
        Pendientes: ${pendientes} | Confirmados: ${confirmados}<br />
        Terminados: ${terminados} | Cancelados: ${cancelados}
      </div>
    `;
  } catch (error) {
    console.error(error);
    resumenDetallado.innerHTML = "<p>Error al calcular las estadísticas del sistema.</p>";
  }
};

init();