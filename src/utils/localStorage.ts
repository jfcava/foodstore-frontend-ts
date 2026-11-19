import type { ICartItem } from "../types/ICartItem";
import type { IUser } from "../types/IUser";

const CART_KEY = "cart";
const USER_KEY = "userData";

// --- CARRITO ---
export const getCartFromStorage = (): ICartItem[] => {
  const productos = localStorage.getItem(CART_KEY);
  if (!productos) return [];

  try {
    return JSON.parse(productos) as ICartItem[];
  } catch {
    return [];
  }
};

export const saveCartToStorage = (cart: ICartItem[]): void => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
};

export const removeCartFromStorage = (): void => {
  localStorage.removeItem(CART_KEY);
};

// --- SESIÓN DE USUARIO ---
export const saveUser = (user: IUser): void => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const getCurrentUser = (): IUser | null => {
  const user = localStorage.getItem(USER_KEY);
  if (!user) return null;

  try {
    return JSON.parse(user) as IUser;
  } catch {
    return null;
  }
};

export const removeUser = (): void => {
  localStorage.removeItem(USER_KEY);
};