import type { Rol } from "../types/enums";
import type { IUser } from "../types/IUser";
import { getCurrentUser, removeUser } from "./localStorage";
import { navigate } from "./navigate";

export const ROUTES = {
  login: "/src/pages/auth/login/login.html",
  register: "/src/pages/auth/register/register.html",
  storeHome: "/src/pages/store/home/home.html",
  productDetail: "/src/pages/store/productDetail/productDetail.html",
  storeCart: "/src/pages/store/cart/cart.html",
  clientOrders: "/src/pages/client/orders/orders.html",
  adminHome: "/src/pages/admin/adminHome/adminHome.html",
} as const;

// Verifica si hay sesión activa y si cumple con el rol requerido
export const checkAuthUser = (requiredRole?: Rol): IUser | null => {
  const user = getCurrentUser();

  if (!user) {
    navigate(ROUTES.login);
    return null;
  }

  if (requiredRole && user.rol !== requiredRole) {
    // Si tiene sesión pero entra a una ruta que no corresponde a su rol
    navigate(user.rol === "ADMIN" ? ROUTES.adminHome : ROUTES.storeHome);
    return null;
  }

  return user;
};

// Evita que un usuario ya logueado vuelva a ver Login o Registro
export const redirectIfAuthenticated = (): void => {
  const user = getCurrentUser();
  if (!user) return;

  navigate(user.rol === "ADMIN" ? ROUTES.adminHome : ROUTES.storeHome);
};

export const logout = (): void => {
  removeUser();
  navigate(ROUTES.login);
};