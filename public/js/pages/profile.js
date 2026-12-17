import { requireUser } from "../services/authService.js";
import { userRepo } from "../storage/repository.js";
import { avatar, renderTopbar, xpBar } from "../ui/components.js";
import { $, h, toast } from "../ui/dom.js";
const user = requireUser();
renderTopbar(user, "profile");
// Reduz a foto escolhida para 160x160 (recorte quadrado) para caber no armazenamento.
function resizeImage(file) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const size = 160;
            const side = Math.min(img.width, img.height);
            const canvas = document.createElement("canvas");
            canvas.width = canvas.height = size;
            canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
            resolve(canvas.toDataURL("image/jpeg", 0.8));
        };
        img.onerror = () => reject(new Error("Não foi possível ler a imagem."));
        img.src = URL.createObjectURL(file);
    });
}
const fileInput = h("input", { type: "file", accept: "image/*", hidden: true, id: "photo-input" });
fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file)
        return;
    try {
        userRepo.update({ ...user, avatar: await resizeImage(file) });
        window.location.reload();
    }
    catch (err) {
        toast(err instanceof Error ? err.message : "Erro ao enviar a foto.");
    }
});
$("profile-card").replaceChildren(h("div", { class: "profile-head" }, avatar(user, "lg"), h("div", {}, h("h1", {}, user.name), h("p", { class: "muted" }, `${user.age} anos · @${user.username}`))), xpBar(user), h("p", { class: "muted" }, `XP total acumulado: ${user.xp}`), fileInput, h("button", { class: "btn btn-ghost", onclick: () => fileInput.click() }, "Trocar foto"));
