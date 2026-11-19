import { getUsuarios } from "../../../services/api.service";
import type { IUser } from "../../../types/IUser";
import { redirectIfAuthenticated, ROUTES } from "../../../utils/auth";
import { saveUser } from "../../../utils/localStorage";
import { navigate } from "../../../utils/navigate";

redirectIfAuthenticated();

const form = document.getElementById("form-login") as HTMLFormElement;
const inputEmail = document.getElementById("email") as HTMLInputElement;
const inputPassword = document.getElementById("password") as HTMLInputElement;
const errorMsg = document.getElementById("error-msg") as HTMLParagraphElement;

const showError = (message: string): void => {
  errorMsg.textContent = message;
  errorMsg.hidden = false;
};

form.addEventListener("submit", async (e: SubmitEvent) => {
  e.preventDefault();
  errorMsg.hidden = true;

  const mail = inputEmail.value.trim();
  const password = inputPassword.value.trim();

  if (!mail || !password) {
    showError("Por favor, completá todos los campos.");
    return;
  }

  try {
    const usuarios = await getUsuarios();
    const userFound = usuarios.find(
      (u) => u.mail.toLowerCase() === mail.toLowerCase() && u.password === password
    );

    if (!userFound) {
      showError("Credenciales incorrectas. Verificá tu email y contraseña.");
      return;
    }

    // NO guardamos en localStorage 
    const userSinPassword: IUser = {
      id: userFound.id,
      nombre: userFound.nombre,
      apellido: userFound.apellido,
      mail: userFound.mail,
      celular: userFound.celular,
      rol: userFound.rol
    };
    
    
    saveUser(userSinPassword);

    if (userSinPassword.rol === "ADMIN") {
      navigate(ROUTES.adminHome);
    } else {
      navigate(ROUTES.storeHome);
    }
  } catch (error) {
    console.error(error);
    showError("No se pudo conectar con el servidor de usuarios.");
  }
});