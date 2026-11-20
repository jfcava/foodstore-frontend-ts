import { getPedidos, getProductos } from "../../../services/api.service";
import type { IOrder } from "../../../types/IOrder";
import type { IProduct } from "../../../types/IProduct";
import { checkAuthUser, logout } from "../../../utils/auth";
import { getLocalOrders } from "../../../utils/localStorage";

const currentUser = checkAuthUser();

const contenedorPedidos = document.getElementById("contenedor-pedidos") as HTMLElement;
const pedidosVacio = document.getElementById("pedidos-vacio") as HTMLElement;
const btnLogout = document.getElementById("btn-logout") as HTMLButtonElement;

// Elementos del Modal de Detalle
const modalDetalle = document.getElementById("modal-detalle-pedido") as HTMLElement;
const btnCerrarModal = document.getElementById("btn-cerrar-modal") as HTMLButtonElement;
const modalTitulo = document.getElementById("modal-pedido-titulo") as HTMLHeadingElement;
const modalCuerpo = document.getElementById("modal-pedido-cuerpo") as HTMLElement;

btnLogout?.addEventListener("click", () => logout());
btnCerrarModal?.addEventListener("click", () => {
  modalDetalle.hidden = true;
});

let catalogoProductos: IProduct[] = [];

// Resuelve el nombre del producto a partir de su ID (equivalente a un JOIN con Producto)
const obtenerNombreProducto = (idProducto: number): string => {
  const prod = catalogoProductos.find((p) => p.id === idProducto);
  return prod ? prod.nombre : `Producto #${idProducto}`;
};

// Convierte la fecha ISO a formato legible local (ej: 15/11/2026 20:30)
const formatearFecha = (fechaIso: string): string => {
  return new Date(fechaIso).toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

// Abre el modal con el desglose completo del pedido seleccionado (F5.3 / FHU-06)
const abrirModalDetalle = (pedido: IOrder): void => {
  modalTitulo.textContent = `Pedido #${pedido.id}`;

  const subtotalProductos = pedido.detalles.reduce((acc, d) => acc + d.subtotal, 0);
  const costoEnvio = Math.max(0, pedido.total - subtotalProductos);

  const itemsHtml = pedido.detalles
    .map(
      (det) => `
      <li class="modal-detalle-item">
        <span>${det.cantidad}x ${obtenerNombreProducto(det.idProducto)}</span>
        <strong>$${det.subtotal}</strong>
      </li>
    `
    )
    .join("");

  modalCuerpo.innerHTML = `
    <p><strong>Estado:</strong> <span class="badge-estado estado-${pedido.estado}">${pedido.estado}</span></p>
    <p><strong>Fecha:</strong> ${formatearFecha(pedido.fecha)}</p>
    <p><strong>Forma de pago:</strong> ${pedido.formaPago}</p>
    ${pedido.telefono ? `<p><strong>Teléfono:</strong> ${pedido.telefono}</p>` : ""}
    ${pedido.direccion ? `<p><strong>Dirección:</strong> ${pedido.direccion}</p>` : ""}
    ${pedido.notas ? `<p><strong>Notas:</strong> ${pedido.notas}</p>` : ""}

    <h4>Productos</h4>
    <ul class="modal-detalles-lista">${itemsHtml}</ul>

    <div class="resumen-fila"><span>Subtotal:</span><span>$${subtotalProductos}</span></div>
    <div class="resumen-fila"><span>Envío:</span><span>$${costoEnvio}</span></div>
    <div class="resumen-fila total-fila"><span>Total:</span><span>$${pedido.total}</span></div>
  `;

  modalDetalle.hidden = false;
};

// Dibuja las tarjetas de pedidos del usuario o muestra el estado vacío
const renderizarPedidos = (pedidos: IOrder[]): void => {
  contenedorPedidos.innerHTML = "";

  if (pedidos.length === 0) {
    pedidosVacio.hidden = false;
    return;
  }

  pedidosVacio.hidden = true;

  pedidos.forEach((pedido) => {
    const card = document.createElement("article");
    card.classList.add("order-card");

    const resumenProductos = pedido.detalles
      .slice(0, 3)
      .map((d) => `${d.cantidad}x ${obtenerNombreProducto(d.idProducto)}`)
      .join(", ");

    const extraProductos =
      pedido.detalles.length > 3 ? ` (+${pedido.detalles.length - 3} más)` : "";

    card.innerHTML = `
      <div class="order-card-header">
        <strong>Pedido #${pedido.id}</strong>
        <span class="badge-estado estado-${pedido.estado}">${pedido.estado}</span>
      </div>
      <small>${formatearFecha(pedido.fecha)}</small>
      <p class="order-card-resumen">${resumenProductos}${extraProductos}</p>
      <div class="order-card-footer">
        <span>Pago: ${pedido.formaPago}</span>
        <span class="order-total">$${pedido.total}</span>
      </div>
    `;

    card.addEventListener("click", () => abrirModalDetalle(pedido));
    contenedorPedidos.appendChild(card);
  });
};

// Carga inicial de datos desde JSON y localStorage
const init = async (): Promise<void> => {
  if (!currentUser) return;

  try {
    const [pedidosJson, productos] = await Promise.all([
      getPedidos(),
      getProductos(),
    ]);

    catalogoProductos = productos;

    const todosLosPedidos = [...pedidosJson, ...getLocalOrders()];

    const misPedidos = todosLosPedidos
      .filter((p) => p.idUsuario === currentUser.id)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

    renderizarPedidos(misPedidos);
  } catch (error) {
    console.error(error);
    contenedorPedidos.innerHTML = "<p>Error al cargar tus pedidos.</p>";
  }
};

init();