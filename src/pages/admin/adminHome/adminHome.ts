import { logout } from "../../../utils/auth";

const btnLogout = document.getElementById("btn-logout") as HTMLButtonElement;
btnLogout?.addEventListener("click", () => logout());