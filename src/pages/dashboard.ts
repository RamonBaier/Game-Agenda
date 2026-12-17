import { requireUser } from "../services/authService.js";
import { DIFFICULTY_LABEL } from "../config/game.js";
import { listTodayQuests } from "../services/questService.js";
import { avatar, badgeList, renderTopbar, xpBar } from "../ui/components.js";
import { $, h } from "../ui/dom.js";

const user = requireUser();
renderTopbar(user, "home");

$("profile-card").replaceChildren(
  h("div", { class: "profile-head" },
    avatar(user, "lg"),
    h("div", {}, h("h1", {}, user.name), h("p", { class: "muted" }, `${user.age} anos`))),
  xpBar(user),
  h("h2", {}, "Medalhas"),
  badgeList(user),
);

const MAX_VISIBLE = 3;
const today = listTodayQuests(user.id);
const list = $("today-list");

if (today.length === 0) {
  list.append(h("li", { class: "empty" }, "Nenhuma quest para hoje. Que tal criar uma?"));
}

for (const quest of today.slice(0, MAX_VISIBLE)) {
  list.append(
    h("li", { class: "quest-row static" },
      h("span", { class: "quest-time" }, quest.time),
      h("span", { class: "quest-title" }, quest.title),
      h("span", { class: `tag tag-${quest.difficulty}` }, DIFFICULTY_LABEL[quest.difficulty])),
  );
}

if (today.length > MAX_VISIBLE) {
  list.append(h("li", {}, h("a", { href: "quests.html", class: "quest-row more", title: "Ver todas as quests" }, "• • •")));
}
