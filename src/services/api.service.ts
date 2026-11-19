import type { ICategory } from "../types/ICategory";
import type { IOrder } from "../types/IOrder";
import type { IProduct } from "../types/IProduct";
import type { IUser } from "../types/IUser";


// Reemplazar estas URLs por los endpoints cuando conectemos con Java.
const ENDPOINTS = {
  categorias: "/data/categorias.json",
  productos: "/data/productos.json",
  usuarios: "/data/usuarios.json",
  pedidos: "/data/pedidos.json",
} as const;


async function fetchData<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Error al obtener datos de ${url} (HTTP ${response.status})`);
  }

  return (await response.json()) as T;
}

export const getCategorias = (): Promise<ICategory[]> => {
  return fetchData<ICategory[]>(ENDPOINTS.categorias);
};

export const getProductos = (): Promise<IProduct[]> => {
  return fetchData<IProduct[]>(ENDPOINTS.productos);
};

export const getUsuarios = (): Promise<IUser[]> => {
    return fetchData<IUser[]>(ENDPOINTS.usuarios);
};

export const getPedidos = (): Promise<IOrder[]> => {
    return fetchData<IOrder[]>(ENDPOINTS.pedidos);
};
