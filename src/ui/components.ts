import { User } from "../models/types.js";
import { logout } from "../services/authService.js";
import { BADGES } from "../services/badges.js";
import { getLevelInfo } from "../services/levelService.js";
import { $, h } from "./dom.js";

export function avatar(user: User, size: "sm" | "lg" = "sm"): HTMLElement {
  if (user.avatar) return h("img", { class: `avatar avatar-${size}`, src: user.avatar, alt: `Foto de ${user.name}` });
  return h("div", { class: `avatar avatar-${size}`, "aria-hidden": "true" }, user.name.charAt(0).toUpperCase());
}

export function renderTopbar(user: User, active: "home" | "quests" | "profile"): void {
  const link = (href: string, key: string, icon: string, label: string) =>
    h("a", { href, class: `nav-link${active === key ? " active" : ""}` }, h("span", {}, icon), h("span", { class: "nav-label" }, label));

  const profileLink = h("a", { href: "profile.html", class: `nav-avatar${active === "profile" ? " active" : ""}`, title: "Meu perfil" }, avatar(user));
  const logoutBtn = h("button", { class: "btn btn-ghost btn-sm", onclick: () => { logout(); window.location.replace("login.html"); } }, "Sair");

  $("topbar").replaceChildren(
    h("div", { class: "topbar-inner" },
      h("nav", { class: "nav" }, link("index.html", "home", "🏠", "Principal"), link("quests.html", "quests", "📜", "Quests")),
      h("div", { class: "nav-right" }, logoutBtn, profileLink),
    ),
  );
}

export function xpBar(user: User): HTMLElement {
  const info = getLevelInfo(user.xp);
  return h("div", { class: "xp" },
    h("div", { class: "xp-text" }, h("span", {}, `Nível ${info.level}`), h("span", {}, `${info.xpInLevel} / ${info.xpNeeded} XP`)),
    h("div", { class: "xp-track", role: "progressbar", "aria-valuenow": info.percent, "aria-valuemin": 0, "aria-valuemax": 100 },
      h("div", { class: "xp-fill", style: `width:${info.percent}%` })),
  );
}

export function badgeList(user: User): HTMLElement {
  return h("div", { class: "badges" },
    ...BADGES.map((b) => {
      const earned = user.badges.includes(b.id);
      return h("div", { class: `badge${earned ? " earned" : ""}`, title: b.description },
        h("span", { class: "badge-icon" }, b.icon),
        h("span", { class: "badge-name" }, b.name),
        h("span", { class: "badge-desc" }, earned ? "Conquistada!" : b.description));
    }),
  );
}
