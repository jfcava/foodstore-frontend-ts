import { getCategories, PRODUCTS } from "../../../data/data";
import type { ICategory } from "../../../types/ICategory";
import type { IProduct } from "../../../types/IProduct";
import { addToCart } from "../../../utils/cart";

const listaCategorias = document.getElementById("lista-categorias") as HTMLUListElement;
const listaProductos = document.getElementById("contenedor-productos") as HTMLElement;
const inputBuscar = document.getElementById("input-buscar") as HTMLInputElement;
const formBuscador = document.querySelector(".filtro-buscador") as HTMLFormElement;

let categoriaActiva = "Todas";

// Obtiene las categorias activas y agrega la opcion "Todas" para mostrar el catalogo completo.
const cargarCategorias = (): ICategory[] => {
  const categorias = getCategories();

  const categoriaTodas: ICategory = {
    id: 0,
    nombre: "Todas",
    descripcion: "Todos los productos",
    eliminado: false,
    createdAt: "2024-01-15T10:00:00",
  };

  return [categoriaTodas, ...categorias];
};

// Construye la lista de botones de categorias y configura el cambio de filtro.
const dibujarCategorias = (categorias: ICategory[]): void => {
  listaCategorias.innerHTML = "";

  categorias.forEach((cat) => {
    const nuevoElemento = document.createElement("li");
    const nuevoBoton = document.createElement("button");

    nuevoBoton.type = "button";
    nuevoBoton.textContent = cat.nombre;
    nuevoBoton.classList.toggle("btn-activo", cat.nombre === categoriaActiva);

    nuevoBoton.addEventListener("click", (e) => {
      e.preventDefault();

      if (inputBuscar) {
        inputBuscar.value = "";
      }

      categoriaActiva = cat.nombre;
      dibujarCategorias(cargarCategorias());
      cargarProductos();
    });

    nuevoElemento.appendChild(nuevoBoton);
    listaCategorias.appendChild(nuevoElemento);
  });
};

// Filtra los productos por categoria y texto de busqueda, y crea sus tarjetas en el catalogo.
const cargarProductos = () => {
  listaProductos.innerHTML = "";
  const filtro = inputBuscar ? inputBuscar.value.trim().toLowerCase() : "";

  let productosFiltrados: IProduct[] = PRODUCTS.filter((prod) => {
    return prod.categorias.find(
      (cat) => cat.nombre.toLowerCase() === categoriaActiva.toLowerCase(),
    );
  });

  if (categoriaActiva == "Todas") {
    productosFiltrados = PRODUCTS;
  }

  if (filtro !== "") {
    productosFiltrados = productosFiltrados.filter((prod) => {
      return prod.nombre.toLowerCase().includes(filtro);
    });
  }

  if (productosFiltrados.length === 0) {
    listaProductos.innerHTML = "<p>No se encontraron productos.</p>";
    return;
  }

  productosFiltrados.forEach((prod) => {
    const nuevoProducto = document.createElement("article");
    nuevoProducto.classList.add("producto-card");

    nuevoProducto.innerHTML = `
            <img src="${prod.imagen}" alt="${prod.nombre}">
            <h3>${prod.nombre}</h3>
            <p>${prod.descripcion}</p>
            <span>$${prod.precio}</span>
        `;

    
    const botonAgregar = document.createElement("button");
    botonAgregar.textContent = "Agregar";
    botonAgregar.classList.add("btn-agregar");

    if(prod.stock === 0) {
      botonAgregar.disabled = true;
      botonAgregar.textContent = "Sin Stock";
    }

    botonAgregar.addEventListener("click", () => {
      addToCart(prod);
      
      const textoOriginal = botonAgregar.textContent;
      botonAgregar.textContent = "¡Agregado!";
      botonAgregar.style.backgroundColor = "#2e7d32";
      botonAgregar.disabled = true;

      setTimeout(() => {
        botonAgregar.textContent = textoOriginal;
        botonAgregar.style.backgroundColor = "";
        botonAgregar.disabled = false;
      }, 1200);
    });

    nuevoProducto.appendChild(botonAgregar);
    listaProductos.appendChild(nuevoProducto);
  });
};

formBuscador?.addEventListener("submit", (e) => {
  e.preventDefault();

  dibujarCategorias(cargarCategorias());
  cargarProductos();
});


const listaDeCategorias = cargarCategorias();
dibujarCategorias(listaDeCategorias);
cargarProductos();
