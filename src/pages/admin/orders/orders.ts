import { getPedidos, getProductos, getUsuarios } from "../../../services/api.service";
import type { EstadoPedido } from "../../../types/enums";
import type { IOrder } from "../../../types/IOrder";
import type { IProduct } from "../../../types/IProduct";
import type { IUser } from "../../../types/IUser";
import { checkAuthUser, logout } from "../../../utils/auth";
import { getLocalOrders } from "../../../utils/localStorage";

const currentUser = checkAuthUser("ADMIN");

const adminName = document.getElementById("admin-name") as HTMLSpanElement;
const btnLogout = document.getElementById("btn-logout") as HTMLButtonElement;
const filtroEstado = document.getElementById("filtro-estado") as HTMLSelectElement;
const listaPedidos = document.getElementById("lista-pedidos-admin") as HTMLElement;

// Elementos del Modal
const modalPedido = document.getElementById("modal-admin-pedido") as HTMLElement;
const btnCerrarModal = document.getElementById("btn-cerrar-modal") as HTMLButtonElement;
const modalTitulo = document.getElementById("modal-pedido-titulo") as HTMLHeadingElement;
const modalInfo = document.getElementById("modal-pedido-info") as HTMLElement;
const selectNuevoEstado = document.getElementById("select-nuevo-estado") as HTMLSelectElement;
const btnGuardarEstado = document.getElementById("btn-guardar-estado") as HTMLButtonElement;

if (currentUser) {
  adminName.textContent = `${currentUser.nombre} ${currentUser.apellido}`.trim();
}

btnLogout?.addEventListener("click", () => logout());
btnCerrarModal?.addEventListener("click", () => {
  modalPedido.hidden = true;
  pedidoSeleccionado = null;
});

// Estado en memoria (FHU-10)
let todosLosPedidos: IOrder[] = [];
let usuarios: IUser[] = [];
let productos: IProduct[] = [];
let pedidoSeleccionado: IOrder | null = null;

const obtenerNombreCliente = (idUsuario: number): string => {
  const user = usuarios.find((u) => u.id === idUsuario);
  return user ? `${user.nombre} ${user.apellido}`.trim() : `Cliente #${idUsuario}`;
};

const obtenerNombreProducto = (idProducto: number): string => {
  const prod = productos.find((p) => p.id === idProducto);
  return prod ? prod.nombre : `Producto #${idProducto}`;
};

const formatearFecha = (fechaIso: string): string => {
  return new Date(fechaIso).toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

const abrirModalPedido = (pedido: IOrder): void => {
  pedidoSeleccionado = pedido;
  modalTitulo.textContent = `Detalle del Pedido #${pedido.id}`;

  const subtotalProductos = pedido.detalles.reduce((acc, d) => acc + d.subtotal, 0);
  const costoEnvio = Math.max(0, pedido.total - subtotalProductos);

  const detallesHtml = pedido.detalles
    .map(
      (det) => `
      <li class="modal-detalle-item">
        <span>${det.cantidad}x ${obtenerNombreProducto(det.idProducto)}</span>
        <strong>$${det.subtotal}</strong>
      </li>
    `
    )
    .join("");

  modalInfo.innerHTML = `
    <p><strong>Cliente:</strong> ${obtenerNombreCliente(pedido.idUsuario)}</p>
    <p><strong>Fecha:</strong> ${formatearFecha(pedido.fecha)}</p>
    <p><strong>Método de pago:</strong> ${pedido.formaPago}</p>
    ${pedido.telefono ? `<p><strong>Teléfono:</strong> ${pedido.telefono}</p>` : ""}
    ${pedido.direccion ? `<p><strong>Dirección:</strong> ${pedido.direccion}</p>` : ""}
    ${pedido.notas ? `<p><strong>Notas:</strong> ${pedido.notas}</p>` : ""}

    <h4>Productos</h4>
    <ul class="modal-detalles-lista">${detallesHtml}</ul>

    <div class="resumen-fila"><span>Subtotal:</span><span>$${subtotalProductos}</span></div>
    <div class="resumen-fila"><span>Envío:</span><span>$${costoEnvio}</span></div>
    <div class="resumen-fila total-fila"><span>Total:</span><span>$${pedido.total}</span></div>
  `;

  selectNuevoEstado.value = pedido.estado;
  modalPedido.hidden = false;
};

const renderizarPedidos = (): void => {
  listaPedidos.innerHTML = "";
  const estadoSeleccionado = filtroEstado.value;

  // Filtrar por estado y ordenar del más reciente al más antiguo (FHU-10)
  const filtrados = todosLosPedidos
    .filter((p) => estadoSeleccionado === "TODOS" || p.estado === estadoSeleccionado)
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

  if (filtrados.length === 0) {
    listaPedidos.innerHTML = '<div class="empty-state"><p>No hay pedidos con el filtro seleccionado.</p></div>';
    return;
  }

  filtrados.forEach((pedido) => {
    const card = document.createElement("article");
    card.classList.add("order-card");

    const cantidadItems = pedido.detalles.reduce((acc, d) => acc + d.cantidad, 0);

    card.innerHTML = `
      <div class="order-card-header">
        <div>
          <strong>Pedido #${pedido.id}</strong>
          <p style="font-size: 0.9rem; color: #555; margin-top: 2px;">
            Cliente: ${obtenerNombreCliente(pedido.idUsuario)}
          </p>
        </div>
        <span class="badge-estado estado-${pedido.estado}">${pedido.estado}</span>
      </div>
      <small>${formatearFecha(pedido.fecha)}</small>
      <div class="order-card-footer">
        <span>${cantidadItems} producto(s) · ${pedido.formaPago}</span>
        <span class="order-total">$${pedido.total}</span>
      </div>
    `;

    card.addEventListener("click", () => abrirModalPedido(pedido));
    listaPedidos.appendChild(card);
  });
};

filtroEstado.addEventListener("change", renderizarPedidos);

btnGuardarEstado.addEventListener("click", () => {
  if (!pedidoSeleccionado) return;

  // Actualiza el estado en memoria (FHU-10)
  pedidoSeleccionado.estado = selectNuevoEstado.value as EstadoPedido;
  modalPedido.hidden = true;
  pedidoSeleccionado = null;
  renderizarPedidos();
});

const init = async (): Promise<void> => {
  try {
    const [pedidosJson, usersData, prodsData] = await Promise.all([
      getPedidos(),
      getUsuarios(),
      getProductos(),
    ]);

    todosLosPedidos = [...pedidosJson, ...getLocalOrders()];
    usuarios = usersData;
    productos = prodsData;

    renderizarPedidos();
  } catch (error) {
    console.error(error);
    listaPedidos.innerHTML = "<p>Error al cargar los pedidos.</p>";
  }
};

init();