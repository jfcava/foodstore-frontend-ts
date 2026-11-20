import { COSTO_ENVIO } from "../../../config/constants";
import type { FormaPago } from "../../../types/enums";
import type { ICartItem } from "../../../types/ICartItem";
import type { IOrder, IOrderDetail } from "../../../types/IOrder";
import { checkAuthUser, logout, ROUTES } from "../../../utils/auth";
import {
  calculateTotal,
  clearCart,
  getCartItems,
  removeItemFromCart,
  subtractItemFromCart,
  sumItemToCart,
} from "../../../utils/cart";
import { saveLocalOrder } from "../../../utils/localStorage";
import { navigate } from "../../../utils/navigate";

const currentUser = checkAuthUser();

const listaItems = document.getElementById("contenedor-items") as HTMLElement;
const cartLayout = document.getElementById("cart-layout") as HTMLElement;
const carritoVacio = document.getElementById("carrito-vacio") as HTMLElement;

const resumenSubtotal = document.getElementById("resumen-subtotal") as HTMLSpanElement;
const resumenEnvio = document.getElementById("resumen-envio") as HTMLSpanElement;
const resumenTotal = document.getElementById("resumen-total") as HTMLSpanElement;

const btnVaciarCarrito = document.getElementById("btn-vaciar") as HTMLButtonElement;
const btnProcederPago = document.getElementById("btn-proceder-pago") as HTMLButtonElement;
const btnLogout = document.getElementById("btn-logout") as HTMLButtonElement;

// Elementos del Modal de Checkout
const modalCheckout = document.getElementById("modal-checkout") as HTMLElement;
const btnCerrarModal = document.getElementById("btn-cerrar-modal") as HTMLButtonElement;
const formCheckout = document.getElementById("form-checkout") as HTMLFormElement;
const inputTelefono = document.getElementById("checkout-telefono") as HTMLInputElement;
const inputDireccion = document.getElementById("checkout-direccion") as HTMLInputElement;
const selectPago = document.getElementById("checkout-pago") as HTMLSelectElement;
const inputNotas = document.getElementById("checkout-notas") as HTMLInputElement;
const modalTotal = document.getElementById("modal-total") as HTMLSpanElement;
const checkoutError = document.getElementById("checkout-error") as HTMLParagraphElement;

btnLogout?.addEventListener("click", () => logout());

// Punto 1: Calcula subtotal, envío y total del pedido
const updateTotals = (): number => {
  const subtotal = calculateTotal();
  const envioActual = subtotal > 0 ? COSTO_ENVIO : 0;
  const total = subtotal + envioActual;

  resumenSubtotal.textContent = `$${subtotal}`;
  resumenEnvio.textContent = `$${envioActual}`;
  resumenTotal.textContent = `$${total}`;
  modalTotal.textContent = `$${total}`;

  return total;
};

const dibujarItems = (): void => {
  const items: ICartItem[] = getCartItems();
  listaItems.innerHTML = "";

  if (items.length === 0) {
    cartLayout.hidden = true;
    carritoVacio.hidden = false;
    updateTotals();
    return;
  }

  cartLayout.hidden = false;
  carritoVacio.hidden = true;

  items.forEach((item) => {
    const card = document.createElement("article");
    card.classList.add("cart-card");

    card.innerHTML = `
      <div class="item-detalle">
        <img src="${item.producto.imagen}" alt="${item.producto.nombre}" class="item-img">
        <div class="item-info">
          <h3>${item.producto.nombre}</h3>
          <p class="item-cat">Precio unitario: $${item.producto.precio}</p>
          <p class="item-subtotal">Subtotal: $${item.producto.precio * item.cantidad}</p>
        </div>
      </div>
      <div class="item-acciones">
        <div class="qty-control">
          <button type="button" class="qty-btn btn-restar">-</button>
          <span class="qty-valor">${item.cantidad}</span>
          <button type="button" class="qty-btn btn-sumar">+</button>
        </div>
        ${item.cantidad >= item.producto.stock ? '<span class="stock-limite-aviso">Max. disponible</span>' : ""}
        <button type="button" class="btn-eliminar-item">Eliminar</button>
      </div>
    `;

    card.querySelector(".btn-restar")?.addEventListener("click", () => {
      subtractItemFromCart(item.producto);
      dibujarItems();
    });

    card.querySelector(".btn-sumar")?.addEventListener("click", () => {
      sumItemToCart(item.producto);
      dibujarItems();
    });

    card.querySelector(".btn-eliminar-item")?.addEventListener("click", () => {
      removeItemFromCart(item.producto);
      dibujarItems();
    });

    listaItems.appendChild(card);
  });

  updateTotals();
};

btnVaciarCarrito.addEventListener("click", () => {
  clearCart();
  dibujarItems();
});

btnProcederPago.addEventListener("click", () => {
  if (currentUser?.celular) {
    inputTelefono.value = currentUser.celular;
  }
  checkoutError.hidden = true;
  modalCheckout.hidden = false;
});

btnCerrarModal.addEventListener("click", () => {
  modalCheckout.hidden = true;
});

// Punto 2: Transformar ítems del carrito en detalles y confirmar el pedido
formCheckout.addEventListener("submit", (e: SubmitEvent) => {
  e.preventDefault();
  checkoutError.hidden = true;

  if (!currentUser) return;

  const telefono = inputTelefono.value.trim();
  const formaPago = selectPago.value as FormaPago;

  if (!telefono || !formaPago) {
    checkoutError.textContent = "Completá el teléfono y seleccioná una forma de pago.";
    checkoutError.hidden = false;
    return;
  }

  const items = getCartItems();
  const totalPedido = updateTotals();

  const detalles: IOrderDetail[] = items.map((item) => ({
    idProducto: item.producto.id,
    cantidad: item.cantidad,
    subtotal: item.producto.precio * item.cantidad,
  }));

  const nuevoPedido: IOrder = {
    id: Date.now(),
    fecha: new Date().toISOString(),
    estado: "PENDIENTE",
    total: totalPedido,
    formaPago,
    idUsuario: currentUser.id,
    detalles,
    telefono,
    direccion: inputDireccion.value.trim() || undefined,
    notas: inputNotas.value.trim() || undefined,
  };

  saveLocalOrder(nuevoPedido);
  clearCart();

  alert("¡Pedido confirmado con éxito!");
  navigate(ROUTES.clientOrders);
});

dibujarItems();