import type { ICartItem } from "../types/ICartItem";

// Recupera el carrito guardado, lo convierte desde JSON y devuelve un arreglo vacio si no existe o es invalido.
export const getCartFromStorage = (): ICartItem[] => {
  const productos = localStorage.getItem("cart");
  if(!productos) return [];

  try {
    return JSON.parse(productos) as ICartItem[];
  } catch {
    return [];
  };
};

// Elimina el carrito almacenado en el navegador.
export const removeCartFromStorage = ():void => {
  localStorage.removeItem("cart");
}

// Convierte el carrito a JSON y lo guarda en localStorage con la clave "cart".
export const saveCartToStorage = (cart: ICartItem[]): void => {
  localStorage.setItem("cart", JSON.stringify(cart));
};


