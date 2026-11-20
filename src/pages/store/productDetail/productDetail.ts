import { getProductos } from "../../../services/api.service";
import { checkAuthUser, logout } from "../../../utils/auth";
import { addToCart, getCartItems } from "../../../utils/cart";

checkAuthUser();

const contenedor = document.getElementById("detalle-contenedor") as HTMLElement;
const cartBadge = document.getElementById("cart-badge") as HTMLSpanElement;
const btnLogout = document.getElementById("btn-logout") as HTMLButtonElement;

btnLogout?.addEventListener("click", () => logout());

const actualizarBadgeCarrito = (): void => {
  const total = getCartItems().reduce((acc, item) => acc + item.cantidad, 0);
  cartBadge.textContent = total.toString();
};

const init = async (): Promise<void> => {
  actualizarBadgeCarrito();

  const params = new URLSearchParams(window.location.search);
  const idProducto = Number(params.get("id"));

  if (!idProducto) {
    contenedor.innerHTML = "<p>Producto no especificado.</p>";
    return;
  }

  try {
    const productos = await getProductos();
    const producto = productos.find((p) => p.id === idProducto && !p.eliminado);

    if(!producto){
        contenedor.innerHTML = "<p>Producto no encontrado.</p>";
        return;
    }


    const puedeComprar = producto.disponible && producto.stock > 0;


    contenedor.innerHTML = `
      <div class="detail-grid">
        <img src="${producto.imagen}" alt="${producto.nombre}" class="detail-img" />

        <div class="detail-info">
          <span class="badge-disponible">
            ${puedeComprar ? "Disponible" : "Sin stock"}
          </span>
          <h2>${producto.nombre}</h2>
          <p>${producto.descripcion}</p>
          <span class="detail-precio">$${producto.precio}</span>
          <p class="detail-stock">Stock disponible: <strong>${producto.stock}</strong> unidades</p>

          <div class="detail-actions">
            <input
              type="number"
              id="input-cantidad"
              class="input-cantidad"
              min="1"
              max="${producto.stock}"
              value="1"
              ${!puedeComprar ? "disabled" : ""}
            />
            <button
              type="button"
              id="btn-agregar-detalle"
              class="btn-agregar"
              ${!puedeComprar ? "disabled" : ""}
            >
              ${puedeComprar ? "Agregar al carrito" : "No disponible"}
            </button>
          </div>

          <p id="msg-confirmacion" class="msg-confirmacion" hidden></p>
        </div>
      </div>
    `;
   
    const inputCantidad = document.getElementById("input-cantidad") as HTMLInputElement;
    const btnAgregar = document.getElementById("btn-agregar-detalle") as HTMLButtonElement;
    const msgConfirmacion = document.getElementById("msg-confirmacion") as HTMLParagraphElement;

    btnAgregar.addEventListener("click", () => {
      const cantidad = Number(inputCantidad.value);

      if (isNaN(cantidad) || cantidad < 1 || cantidad > producto.stock) {
        alert(`Ingresá una cantidad válida entre 1 y ${producto.stock}.`);
        return;
      }

      const agregado = addToCart(producto, cantidad);

      if (agregado) {
        actualizarBadgeCarrito();
        msgConfirmacion.textContent = `✓ Se agregaron ${cantidad} unidad(es) de "${producto.nombre}" al carrito.`;
        msgConfirmacion.hidden = false;
      }
    });
  } catch (error) {
    console.error(error);
    contenedor.innerHTML = "<p>Error al cargar el detalle del producto.</p>";
  }
};

init();