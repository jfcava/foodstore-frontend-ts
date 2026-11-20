import { getCategorias, getProductos } from "../../../services/api.service";
import type { ICategory } from "../../../types/ICategory";
import type { IProduct } from "../../../types/IProduct";
import { checkAuthUser, logout } from "../../../utils/auth";

const currentUser = checkAuthUser("ADMIN");

const adminName = document.getElementById("admin-name") as HTMLSpanElement;
const btnLogout = document.getElementById("btn-logout") as HTMLButtonElement;
const tablaBody = document.getElementById("tabla-productos") as HTMLTableSectionElement;
const btnNuevoProducto = document.getElementById("btn-nuevo-producto") as HTMLButtonElement;

// Elementos del Modal
const modalProducto = document.getElementById("modal-producto") as HTMLElement;
const modalTitulo = document.getElementById("modal-prod-titulo") as HTMLHeadingElement;
const btnCerrarModal = document.getElementById("btn-cerrar-modal") as HTMLButtonElement;
const formProducto = document.getElementById("form-producto") as HTMLFormElement;

const inputNombre = document.getElementById("prod-nombre") as HTMLInputElement;
const inputDescripcion = document.getElementById("prod-descripcion") as HTMLTextAreaElement;
const selectCategoria = document.getElementById("prod-categoria") as HTMLSelectElement;
const inputPrecio = document.getElementById("prod-precio") as HTMLInputElement;
const inputStock = document.getElementById("prod-stock") as HTMLInputElement;
const inputImagen = document.getElementById("prod-imagen") as HTMLInputElement;
const checkDisponible = document.getElementById("prod-disponible") as HTMLInputElement;
const prodError = document.getElementById("prod-error") as HTMLParagraphElement;

if (currentUser) {
  adminName.textContent = `${currentUser.nombre} ${currentUser.apellido}`.trim();
}

btnLogout?.addEventListener("click", () => logout());

// Estado en memoria (FHU-09)
let productos: IProduct[] = [];
let categorias: ICategory[] = [];
let editingId: number | null = null;

// Resuelve el nombre de la categoría a partir de categoriaId
const obtenerNombreCategoria = (categoriaId: number): string => {
  const cat = categorias.find((c) => c.id === categoriaId);
  return cat ? cat.nombre : "Sin categoría";
};

// Carga las categorías activas dentro del <select> del modal
const cargarSelectCategorias = (): void => {
  const activas = categorias.filter((c) => !c.eliminado);
  selectCategoria.innerHTML = '<option value="">Seleccione una categoría...</option>';

  activas.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat.id.toString();
    option.textContent = cat.nombre;
    selectCategoria.appendChild(option);
  });
};

const abrirModal = (producto?: IProduct): void => {
  prodError.hidden = true;
  cargarSelectCategorias();

  if (producto) {
    editingId = producto.id;
    modalTitulo.textContent = "Editar Producto";
    inputNombre.value = producto.nombre;
    inputDescripcion.value = producto.descripcion;
    selectCategoria.value = producto.categoriaId.toString();
    inputPrecio.value = producto.precio.toString();
    inputStock.value = producto.stock.toString();
    inputImagen.value = producto.imagen;
    checkDisponible.checked = producto.disponible;
  } else {
    editingId = null;
    modalTitulo.textContent = "Nuevo Producto";
    formProducto.reset();
    checkDisponible.checked = true;
  }

  modalProducto.hidden = false;
};

const cerrarModal = (): void => {
  modalProducto.hidden = true;
  editingId = null;
};

btnNuevoProducto.addEventListener("click", () => abrirModal());
btnCerrarModal.addEventListener("click", cerrarModal);

const renderizarTabla = (): void => {
  tablaBody.innerHTML = "";
  const activos = productos.filter((p) => !p.eliminado);

  if (activos.length === 0) {
    tablaBody.innerHTML = '<tr><td colspan="9">No hay productos registrados.</td></tr>';
    return;
  }

  activos.forEach((prod) => {
    const tr = document.createElement("tr");
    const estaDisponible = prod.disponible && prod.stock > 0;

    tr.innerHTML = `
      <td>${prod.id}</td>
      <td><img src="${prod.imagen}" alt="${prod.nombre}" class="table-thumb" /></td>
      <td><strong>${prod.nombre}</strong></td>
      <td>${prod.descripcion}</td>
      <td>${obtenerNombreCategoria(prod.categoriaId)}</td>
      <td>$${prod.precio}</td>
      <td>${prod.stock}</td>
      <td>
        <span class="badge-estado ${estaDisponible ? "estado-TERMINADO" : "estado-CANCELADO"}">
          ${estaDisponible ? "Disponible" : "No disponible"}
        </span>
      </td>
      <td>
        <button type="button" class="btn-edit">Editar</button>
        <button type="button" class="btn-delete">Eliminar</button>
      </td>
    `;

    tr.querySelector(".btn-edit")?.addEventListener("click", () => abrirModal(prod));

    tr.querySelector(".btn-delete")?.addEventListener("click", () => {
      if (confirm(`¿Estás seguro de eliminar el producto "${prod.nombre}"?`)) {
        prod.eliminado = true; // Baja lógica en memoria
        renderizarTabla();
      }
    });

    tablaBody.appendChild(tr);
  });
};

formProducto.addEventListener("submit", (e: SubmitEvent) => {
  e.preventDefault();
  prodError.hidden = true;

  const nombre = inputNombre.value.trim();
  const descripcion = inputDescripcion.value.trim();
  const categoriaId = Number(selectCategoria.value);
  const precio = Number(inputPrecio.value);
  const stock = Number(inputStock.value);
  const imagen = inputImagen.value.trim();
  const disponible = checkDisponible.checked;

  // Validaciones requeridas por FHU-09
  if (!nombre || !descripcion || !imagen) {
    prodError.textContent = "Completá nombre, descripción e imagen.";
    prodError.hidden = false;
    return;
  }

  const categoriaExiste = categorias.some((c) => c.id === categoriaId && !c.eliminado);
  if (!categoriaId || !categoriaExiste) {
    prodError.textContent = "Seleccioná una categoría válida.";
    prodError.hidden = false;
    return;
  }

  if (isNaN(precio) || precio <= 0) {
    prodError.textContent = "El precio debe ser mayor a 0.";
    prodError.hidden = false;
    return;
  }

  if (isNaN(stock) || stock < 0) {
    prodError.textContent = "El stock debe ser mayor o igual a 0.";
    prodError.hidden = false;
    return;
  }

  if (editingId !== null) {
    const prodExistente = productos.find((p) => p.id === editingId);
    if (prodExistente) {
      prodExistente.nombre = nombre;
      prodExistente.descripcion = descripcion;
      prodExistente.categoriaId = categoriaId;
      prodExistente.precio = precio;
      prodExistente.stock = stock;
      prodExistente.imagen = imagen;
      prodExistente.disponible = disponible;
    }
  } else {
    const nuevoId =
      productos.length > 0 ? Math.max(...productos.map((p) => p.id)) + 1 : 1;

    productos.push({
      id: nuevoId,
      nombre,
      descripcion,
      categoriaId,
      precio,
      stock,
      imagen,
      disponible,
      eliminado: false,
    });
  }

  cerrarModal();
  renderizarTabla();
});

const init = async (): Promise<void> => {
  try {
    const [prodsData, catsData] = await Promise.all([
      getProductos(),
      getCategorias(),
    ]);
    productos = prodsData;
    categorias = catsData;
    renderizarTabla();
  } catch (error) {
    console.error(error);
    tablaBody.innerHTML = '<tr><td colspan="9">Error al cargar productos.</td></tr>';
  }
};

init();