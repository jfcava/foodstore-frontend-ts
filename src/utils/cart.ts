import type { ICartItem } from "../types/ICartItem";
import type { IProduct } from "../types/IProduct";
import { getCartFromStorage, removeCartFromStorage, saveCartToStorage } from "./localStorage";

// Obtiene todos los productos del carrito desde el almacenamiento local
export const getCartItems = (): ICartItem[] => {
    return getCartFromStorage();
}

// Agrega un producto al carrito o aumenta su cantidad si ya existe.
export const addToCart = (prod: IProduct, cantidad: number = 1): boolean => {
  const cart = getCartFromStorage();
  const itemExistente = cart.find((item) => item.producto.id === prod.id);
  const cantidadActual = itemExistente ? itemExistente.cantidad : 0;

  if (cantidadActual + cantidad > prod.stock) {
    alert(`Stock insuficiente. Ya tenés ${cantidadActual} en el carrito y el máximo disponible es ${prod.stock}.`);
    return false;
  }

  if (itemExistente) {
    itemExistente.cantidad += cantidad;
  } else {
    cart.push({
      producto: prod,
      cantidad,
    });
  }

  saveCartToStorage(cart);
  return true;
};

// Disminuye una unidad del producto y lo elimina si la cantidad llega a cero
export const subtractItemFromCart = (prod: IProduct): void => {
    let cart = getCartFromStorage();

    const itemToRemove = cart.find((item) => item.producto.id === prod.id);

    if(itemToRemove) {
        itemToRemove.cantidad -= 1;

        if(itemToRemove.cantidad <= 0){
            cart = cart.filter((item) => item.producto.id !== prod.id);
        }
    };

    saveCartToStorage(cart);
};

// Aumenta una unidad del producto verificando que no supere el stock disponible
export const sumItemToCart = (prod:IProduct):void => {
    const cart = getCartFromStorage();

    const itemToSum = cart.find((item) => item.producto.id === prod.id);

    if(itemToSum){
        if(itemToSum.cantidad >= itemToSum.producto.stock){
            alert("Llegaste al máximo del stock disponible de este producto.");
            return;
        }

        itemToSum.cantidad += 1;
        saveCartToStorage(cart);
    };
};

// Elimina por completo del carrito el producto recibido.
export const removeItemFromCart = (prod:IProduct):void => {
    let cart = getCartFromStorage();
    
    cart = cart.filter((item) => item.producto.id !== prod.id);

    saveCartToStorage(cart);
};

// Vacía todo el carrito eliminando sus datos del almacenamiento local.
export const clearCart = ():void => {
    removeCartFromStorage();
};

// Suma el precio de cada producto multiplicado por la cantidad seleccionada.
export const calculateTotal = ():number => {
    const cart = getCartFromStorage();
    
    if(!cart || cart.length === 0) {
        return 0;
    };
    
    let total = 0;
    cart.forEach(item => {
        total += item.producto.precio * item.cantidad;
    });
    return total;
};



