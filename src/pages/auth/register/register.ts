import { redirectIfAuthenticated, ROUTES } from "../../../utils/auth";
import { getUsuarios } from "../../../services/api.service";
import type { IUser } from "../../../types/IUser";
import { saveUser } from "../../../utils/localStorage";
import { navigate } from "../../../utils/navigate";


redirectIfAuthenticated();

const form = document.getElementById("form-register") as HTMLFormElement;
const inputNombre = document.getElementById("nombre") as HTMLInputElement;
const inputMail = document.getElementById("email") as HTMLInputElement;
const inputPassword = document.getElementById("password") as HTMLInputElement;
const errorMsg = document.getElementById("error-msg") as HTMLParagraphElement;


const showError = (message: string): void => {
  errorMsg.textContent = message;
  errorMsg.hidden = false;
};


form.addEventListener("submit", async (e: SubmitEvent) => {
    e.preventDefault();
    errorMsg.hidden = true;

    const nombre = inputNombre.value.trim();
    const mail = inputMail.value.trim();
    const password = inputPassword.value.trim();

    if(!nombre || !mail || !password){
        showError("Por favor, completá todos los campos.")
        return;
    }

    if(!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail))){
        showError("Formato incorrecto de email.")
        return;
    }

    if(password.length < 6){
        showError("La contraseña debe tener al menos 6 caracteres.");
        return;
    }

    try{
        const usuarios = await getUsuarios();
        const userFound = usuarios.find((u) => u.mail.toLowerCase() === mail.toLowerCase());

        if(userFound){
            showError("Usuario ya registrado. Intente loguarse.")
            return;
        }

        const nuevoUsuario: IUser = {
            id: Date.now(),
            nombre: nombre,
            apellido: "",
            mail: mail,
            celular: "",
            rol: "USUARIO"
        };
        
        saveUser(nuevoUsuario);

        navigate(ROUTES.storeHome);
    } catch(error){
        console.error(error);
        showError("No se pudo conectar con el servidor de usuarios.");
    }
})