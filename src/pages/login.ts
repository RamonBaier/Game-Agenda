import { getCurrentUser, login, register } from "../services/authService.js";
import { $ } from "../ui/dom.js";

if (getCurrentUser()) window.location.replace("index.html");

let mode: "login" | "register" = "login";

const form = $<HTMLFormElement>("auth-form");
const errorBox = $("auth-error");
const submitBtn = $<HTMLButtonElement>("auth-submit");
const switchBtn = $<HTMLButtonElement>("auth-switch");
const registerFields = $("register-fields");

function setMode(next: "login" | "register"): void {
  mode = next;
  const isRegister = mode === "register";
  registerFields.hidden = !isRegister;
  $("auth-title").textContent = isRegister ? "Criar conta" : "Entrar";
  submitBtn.textContent = isRegister ? "Criar conta" : "Entrar";
  switchBtn.textContent = isRegister ? "Já tenho conta" : "Criar uma conta";
  errorBox.textContent = "";
}

switchBtn.addEventListener("click", () => setMode(mode === "login" ? "register" : "login"));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.textContent = "";
  const username = $<HTMLInputElement>("username").value;
  const password = $<HTMLInputElement>("password").value;
  try {
    if (mode === "login") {
      await login(username, password);
    } else {
      await register({
        username,
        password,
        name: $<HTMLInputElement>("name").value,
        age: Number($<HTMLInputElement>("age").value),
      });
    }
    window.location.replace("index.html");
  } catch (err) {
    errorBox.textContent = err instanceof Error ? err.message : "Erro inesperado.";
  }
});
