import { getCategorias, getProductos } from "../../../services/api.service";
import type { ICategory } from "../../../types/ICategory";
import type { IProduct } from "../../../types/IProduct";
import { checkAuthUser, logout } from "../../../utils/auth";

const currentUser = checkAuthUser("ADMIN");

const adminName = document.getElementById("admin-name") as HTMLSpanElement;
const btnLogout = document.getElementById("btn-logout") as HTMLButtonElement;
const tablaBody = document.getElementById("tabla-categorias") as HTMLTableSectionElement;
const btnNuevaCategoria = document.getElementById("btn-nueva-categoria") as HTMLButtonElement;

// Elementos del Modal
const modalCategoria = document.getElementById("modal-categoria") as HTMLElement;
const modalTitulo = document.getElementById("modal-cat-titulo") as HTMLHeadingElement;
const btnCerrarModal = document.getElementById("btn-cerrar-modal") as HTMLButtonElement;
const formCategoria = document.getElementById("form-categoria") as HTMLFormElement;
const inputNombre = document.getElementById("cat-nombre") as HTMLInputElement;
const inputDescripcion = document.getElementById("cat-descripcion") as HTMLTextAreaElement;
const inputImagen = document.getElementById("cat-imagen") as HTMLInputElement;
const catError = document.getElementById("cat-error") as HTMLParagraphElement;

if (currentUser) {
  adminName.textContent = `${currentUser.nombre} ${currentUser.apellido}`.trim();
}

btnLogout?.addEventListener("click", () => logout());

// Estado en memoria (FHU-08)
let categorias: ICategory[] = [];
let productos: IProduct[] = [];
let editingId: number | null = null; // null = Alta, number = Edición

const abrirModal = (categoria?: ICategory): void => {
  catError.hidden = true;

  if (categoria) {
    editingId = categoria.id;
    modalTitulo.textContent = "Editar Categoría";
    inputNombre.value = categoria.nombre;
    inputDescripcion.value = categoria.descripcion;
    inputImagen.value = categoria.imagen;
  } else {
    editingId = null;
    modalTitulo.textContent = "Nueva Categoría";
    formCategoria.reset();
  }

  modalCategoria.hidden = false;
};

const cerrarModal = (): void => {
  modalCategoria.hidden = true;
  editingId = null;
};

btnNuevaCategoria.addEventListener("click", () => abrirModal());
btnCerrarModal.addEventListener("click", cerrarModal);

const renderizarTabla = (): void => {
  tablaBody.innerHTML = "";
  const activas = categorias.filter((c) => !c.eliminado);

  if (activas.length === 0) {
    tablaBody.innerHTML = '<tr><td colspan="5">No hay categorías registradas.</td></tr>';
    return;
  }

  activas.forEach((cat) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${cat.id}</td>
      <td><img src="${cat.imagen}" alt="${cat.nombre}" class="table-thumb" /></td>
      <td><strong>${cat.nombre}</strong></td>
      <td>${cat.descripcion}</td>
      <td>
        <button type="button" class="btn-edit">Editar</button>
        <button type="button" class="btn-delete">Eliminar</button>
      </td>
    `;

    tr.querySelector(".btn-edit")?.addEventListener("click", () => abrirModal(cat));

    tr.querySelector(".btn-delete")?.addEventListener("click", () => {
      // Validación de integridad referencial (misma regla que en el backend Java)
      const productosAsociados = productos.filter(
        (p) => p.categoriaId === cat.id && !p.eliminado
      );

      if (productosAsociados.length > 0) {
        alert(
          `No se puede eliminar "${cat.nombre}" porque tiene ${productosAsociados.length} producto(s) activo(s).`
        );
        return;
      }

      if (confirm(`¿Estás seguro de eliminar la categoría "${cat.nombre}"?`)) {
        cat.eliminado = true; // Baja lógica en memoria
        renderizarTabla();
      }
    });

    tablaBody.appendChild(tr);
  });
};

formCategoria.addEventListener("submit", (e: SubmitEvent) => {
  e.preventDefault();
  catError.hidden = true;

  const nombre = inputNombre.value.trim();
  const descripcion = inputDescripcion.value.trim();
  const imagen = inputImagen.value.trim();

  if (!nombre || !descripcion || !imagen) {
    catError.textContent = "Todos los campos son obligatorios.";
    catError.hidden = false;
    return;
  }

  if (editingId !== null) {
    // Edición en memoria
    const catExistente = categorias.find((c) => c.id === editingId);
    if (catExistente) {
      catExistente.nombre = nombre;
      catExistente.descripcion = descripcion;
      catExistente.imagen = imagen;
    }
  } else {
    // Alta en memoria con ID autoincremental
    const nuevoId =
      categorias.length > 0 ? Math.max(...categorias.map((c) => c.id)) + 1 : 1;

    categorias.push({
      id: nuevoId,
      nombre,
      descripcion,
      imagen,
      eliminado: false,
    });
  }

  cerrarModal();
  renderizarTabla();
});

const init = async (): Promise<void> => {
  try {
    const [catsData, prodsData] = await Promise.all([
      getCategorias(),
      getProductos(),
    ]);
    categorias = catsData;
    productos = prodsData;
    renderizarTabla();
  } catch (error) {
    console.error(error);
    tablaBody.innerHTML = '<tr><td colspan="5">Error al cargar categorías.</td></tr>';
  }
};

init();