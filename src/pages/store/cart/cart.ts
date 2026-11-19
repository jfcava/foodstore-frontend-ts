import type { ICartItem } from "../../../types/ICartItem";
import {
  getCartItems,
  subtractItemFromCart,
  sumItemToCart,
  removeItemFromCart,
  calculateTotal,
  clearCart,
} from "../../../utils/cart";

const listaItems = document.getElementById("contenedor-items") as HTMLElement;
const resumenSubtotal = document.getElementById("resumen-subtotal") as HTMLSpanElement;
const resumenTotal = document.getElementById("resumen-total") as HTMLSpanElement;
const btnVaciarCarrito = document.getElementById("btn-vaciar") as HTMLButtonElement;

// Calcula el importe total del carrito y actualiza el subtotal y el total visibles.
const updateTotals = (): void => {
  const total = calculateTotal();

  if (resumenSubtotal) {
    resumenSubtotal.textContent = `$${total.toString()}`;
  }

  if (resumenTotal) {
    resumenTotal.textContent = `$${total.toString()}`;
  }
};

// Obtiene los productos guardados, genera sus tarjetas y conecta sus controles de cantidad.
const dibujarItems = (): void => {
  const items: ICartItem[] = getCartItems();
  listaItems.innerHTML = "";

  if (items.length === 0) {
    listaItems.innerHTML = "<p>El carrito está vacío.</p>";
    updateTotals();
    return;
  }

  items.forEach((item) => {
    const nuevoItem = document.createElement("article");
    nuevoItem.classList.add("cart-card");

    nuevoItem.innerHTML = `
        <div class="item-detalle">
            <img src="${item.producto.imagen}" alt="${item.producto.nombre}" class="item-img">
            <div class="item-info">
                <h3>${item.producto.nombre}</h3>
                <p class="item-cat">${item.producto.categorias[0]?.nombre || ""}</p>
                <p class="item-subtotal">Subtotal: $${item.producto.precio * item.cantidad}</p>
            </div>
        </div>
        <div class="item-acciones">
            <div class="qty-control">
                <button class="qty-btn btn-restar">-</button>
                <span class="qty-valor">${item.cantidad}</span>
                <button class="qty-btn btn-sumar">+</button>
            </div>

            ${item.cantidad >= item.producto.stock ? '<span class="stock-limite-aviso">Max. disponible</span>' : ""}

            <button class="btn-eliminar-item">Eliminar</button>
        </div>
    `;

    const btnRestar = nuevoItem.querySelector(
      ".btn-restar",
    ) as HTMLButtonElement;

    btnRestar?.addEventListener("click", () => {
      subtractItemFromCart(item.producto);
      dibujarItems();
    });

    const btnSumar = nuevoItem.querySelector(".btn-sumar") as HTMLButtonElement;

    btnSumar?.addEventListener("click", () => {
      sumItemToCart(item.producto);
      dibujarItems();
    });

    const btnEliminar = nuevoItem.querySelector(
      ".btn-eliminar-item",
    ) as HTMLButtonElement;

    btnEliminar?.addEventListener("click", () => {
      removeItemFromCart(item.producto);
      dibujarItems();
    });

    listaItems.appendChild(nuevoItem);
  });

  updateTotals();
};

btnVaciarCarrito.addEventListener("click", (): void => {
  clearCart();
  dibujarItems();
});

dibujarItems();
