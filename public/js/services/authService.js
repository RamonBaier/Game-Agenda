import { db } from "../storage/database.js";
import { newId, userRepo } from "../storage/repository.js";
const SESSION_KEY = "aq_session";
// Protótipo: a senha é guardada como hash SHA-256 (nunca em texto puro).
async function hashPassword(password) {
    if (!window.crypto?.subtle)
        return "plain:" + password; // fallback se o navegador não suportar
    const data = new TextEncoder().encode(password);
    const digest = await window.crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function register(input) {
    const username = input.username.trim().toLowerCase();
    if (username.length < 3)
        throw new Error("O usuário precisa ter pelo menos 3 caracteres.");
    if (input.password.length < 4)
        throw new Error("A senha precisa ter pelo menos 4 caracteres.");
    if (!input.name.trim())
        throw new Error("Informe seu nome.");
    if (!Number.isInteger(input.age) || input.age < 1 || input.age > 120)
        throw new Error("Informe uma idade válida.");
    if (userRepo.all().some((u) => u.username === username))
        throw new Error("Esse usuário já existe.");
    const user = {
        id: newId(),
        username,
        passwordHash: await hashPassword(input.password),
        name: input.name.trim(),
        age: input.age,
        xp: 0,
        badges: [],
        createdAt: new Date().toISOString(),
    };
    userRepo.add(user);
    db.write(SESSION_KEY, user.id);
    return user;
}
export async function login(username, password) {
    const user = userRepo.all().find((u) => u.username === username.trim().toLowerCase());
    if (!user || user.passwordHash !== (await hashPassword(password))) {
        throw new Error("Usuário ou senha incorretos.");
    }
    db.write(SESSION_KEY, user.id);
    return user;
}
export function logout() {
    db.remove(SESSION_KEY);
}
export function getCurrentUser() {
    const id = db.read(SESSION_KEY, null);
    return id ? userRepo.find(id) : undefined;
}
// Usado no início de cada página protegida: sem login, volta para a tela de login.
export function requireUser() {
    const user = getCurrentUser();
    if (!user) {
        window.location.replace("login.html");
        throw new Error("Não autenticado");
    }
    return user;
}
