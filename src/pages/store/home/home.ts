import { getCategorias, getProductos } from "../../../services/api.service";
import type { ICategory } from "../../../types/ICategory";
import type { IProduct } from "../../../types/IProduct";
import { checkAuthUser, logout } from "../../../utils/auth";
import { addToCart, getCartItems } from "../../../utils/cart";
import { navigate } from "../../../utils/navigate";

// 1. Verificar sesión activa
const currentUser = checkAuthUser();

const listaCategorias = document.getElementById("lista-categorias") as HTMLUListElement;
const listaProductos = document.getElementById("contenedor-productos") as HTMLElement;
const inputBuscar = document.getElementById("input-buscar") as HTMLInputElement;
const selectOrden = document.getElementById("select-orden") as HTMLSelectElement;
const cartBadge = document.getElementById("cart-badge") as HTMLSpanElement;
const userNameSpan = document.getElementById("user-name") as HTMLSpanElement;
const linkAdmin = document.getElementById("link-admin") as HTMLAnchorElement;
const btnLogout = document.getElementById("btn-logout") as HTMLButtonElement;

// Estado en memoria de la pantalla
let todasLasCategorias: ICategory[] = [];
let todosLosProductos: IProduct[] = [];
let categoriaActivaId = 0; // 0 = Todas

// Configurar encabezado de usuario
if (currentUser) {
  userNameSpan.textContent = `${currentUser.nombre} ${currentUser.apellido}`.trim();
  if (currentUser.rol === "ADMIN") {
    linkAdmin.hidden = false;
  }
}

btnLogout?.addEventListener("click", () => logout());

const actualizarBadgeCarrito = (): void => {
  const totalItems = getCartItems().reduce((acc, item) => acc + item.cantidad, 0);
  cartBadge.textContent = totalItems.toString();
};

const dibujarCategorias = (): void => {
  listaCategorias.innerHTML = "";

  const opcionTodas: ICategory = {
    id: 0,
    nombre: "Todas",
    descripcion: "Todos los productos",
    imagen: "",
    eliminado: false,
  };

  const categoriasVisibles = [
    opcionTodas,
    ...todasLasCategorias.filter((c) => !c.eliminado),
  ];

  categoriasVisibles.forEach((cat) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");

    btn.type = "button";
    btn.textContent = cat.nombre;
    btn.classList.toggle("btn-activo", cat.id === categoriaActivaId);

    btn.addEventListener("click", () => {
      categoriaActivaId = cat.id;
      dibujarCategorias();
      renderizarProductos();
    });

    li.appendChild(btn);
    listaCategorias.appendChild(li);
  });
};

const renderizarProductos = (): void => {
  listaProductos.innerHTML = "";
  const textoBusqueda = inputBuscar.value.trim().toLowerCase();
  const criterioOrden = selectOrden.value;

  // FHU-03: Solo productos con disponible = true y eliminado = false
  let filtrados = todosLosProductos.filter(
    (prod) => prod.disponible && !prod.eliminado
  );

  // Filtro por categoría
  if (categoriaActivaId !== 0) {
    filtrados = filtrados.filter((prod) => prod.categoriaId === categoriaActivaId);
  }

  // Búsqueda en tiempo real por nombre
  if (textoBusqueda !== "") {
    filtrados = filtrados.filter((prod) =>
      prod.nombre.toLowerCase().includes(textoBusqueda)
    );
  }

  // Ordenamiento client-side (hacemos copia con [...] para no mutar el array original)
  const ordenados = [...filtrados].sort((a, b) => {
    if (criterioOrden === "az") return a.nombre.localeCompare(b.nombre);
    if (criterioOrden === "za") return b.nombre.localeCompare(a.nombre);
    if (criterioOrden === "precio-asc") return a.precio - b.precio;
    if (criterioOrden === "precio-desc") return b.precio - a.precio;
    return 0;
  });

  if (ordenados.length === 0) {
    listaProductos.innerHTML = "<p>No se encontraron productos disponibles.</p>";
    return;
  }

  ordenados.forEach((prod) => {
    const card = document.createElement("article");
    card.classList.add("producto-card");
    card.style.cursor = "pointer";

    card.innerHTML = `
      <img src="${prod.imagen}" alt="${prod.nombre}">
      <span class="badge-disponible">Disponible</span>
      <h3>${prod.nombre}</h3>
      <p>${prod.descripcion}</p>
      <span class="precio">$${prod.precio}</span>
    `;

    // Click en la tarjeta lleva al detalle del producto (FHU-03)
    card.addEventListener("click", () => {
      navigate(`/src/pages/store/productDetail/productDetail.html?id=${prod.id}`);
    });

    const btnAgregar = document.createElement("button");
    btnAgregar.type = "button";
    btnAgregar.textContent = "Agregar al carrito";
    btnAgregar.classList.add("btn-agregar");

    btnAgregar.addEventListener("click", (e: MouseEvent) => {
      e.stopPropagation(); // Evita que el click dispare la navegación de la tarjeta
      addToCart(prod);
      actualizarBadgeCarrito();

      const textoOriginal = btnAgregar.textContent;
      btnAgregar.textContent = "¡Agregado!";
      btnAgregar.style.backgroundColor = "#2e7d32";
      btnAgregar.disabled = true;

      setTimeout(() => {
        btnAgregar.textContent = textoOriginal;
        btnAgregar.style.backgroundColor = "";
        btnAgregar.disabled = false;
      }, 1000);
    });

    card.appendChild(btnAgregar);
    listaProductos.appendChild(card);
  });
};

// Eventos de búsqueda en tiempo real y ordenamiento
inputBuscar?.addEventListener("input", renderizarProductos);
selectOrden?.addEventListener("change", renderizarProductos);

// Inicialización asíncrona
const init = async (): Promise<void> => {
  try {
    const [categorias, productos] = await Promise.all([
      getCategorias(),
      getProductos(),
    ]);

    todasLasCategorias = categorias;
    todosLosProductos = productos;

    actualizarBadgeCarrito();
    dibujarCategorias();
    renderizarProductos();
  } catch (error) {
    console.error(error);
    listaProductos.innerHTML = "<p>Error al cargar el catálogo de productos.</p>";
  }
};

init();