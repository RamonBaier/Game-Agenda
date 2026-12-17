import { DIFFICULTY_LABEL } from "../config/game.js";
import { Difficulty, Quest, QuestStatus } from "../models/types.js";
import { requireUser } from "../services/authService.js";
import { formatDate, todayString } from "../services/dateUtils.js";
import { BADGES } from "../services/badges.js";
import { completeQuest, createQuest, deleteQuest, listQuests, updateQuest } from "../services/questService.js";
import { calculateXp } from "../services/xpService.js";
import { renderTopbar } from "../ui/components.js";
import { $, h, toast } from "../ui/dom.js";

const user = requireUser();
renderTopbar(user, "quests");

let tab: QuestStatus = "pending";
let editingId: string | null = null;
const openIds = new Set<string>(); // quests com detalhes abertos

const listEl = $("quest-list");
const dialog = $<HTMLDialogElement>("quest-dialog");
const form = $<HTMLFormElement>("quest-form");
const formError = $("quest-error");
const repeatBox = $("repeat-field");

// ---------- Lista ----------
function renderItem(quest: Quest): HTMLElement {
  const isOpen = openIds.has(quest.id);
  const overdue = quest.status === "pending" && quest.date < todayString(); // dia já passou

  const actions =
    quest.status === "pending"
      ? h("div", { class: "row-actions" },
          h("button", { class: "icon-btn", title: "Editar", "aria-label": "Editar quest", onclick: (e) => { e.stopPropagation(); openForm(quest); } }, "✏️"),
          h("button", { class: "icon-btn", title: "Deletar", "aria-label": "Deletar quest", onclick: (e) => { e.stopPropagation(); onDelete(quest); } }, "🗑️"))
      : null;

  const row = h("div", { class: "quest-row", role: "button", tabindex: 0, "aria-expanded": isOpen },
    h("span", { class: "quest-time" }, `${formatDate(quest.date)} ${quest.time}`),
    h("span", { class: "quest-title" }, quest.title),
    overdue ? h("span", { class: "tag tag-late" }, "Atrasada") : null,
    quest.seriesId ? h("span", { class: "tag", title: "Quest recorrente" }, "🔁") : null,
    h("span", { class: `tag tag-${quest.difficulty}` }, DIFFICULTY_LABEL[quest.difficulty]),
    actions,
  );
  const toggle = () => { openIds.has(quest.id) ? openIds.delete(quest.id) : openIds.add(quest.id); render(); };
  row.addEventListener("click", toggle);
  row.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });

  const li = h("li", { class: "quest-item" }, row);
  if (isOpen) {
    const xp = quest.status === "completed" ? quest.xpEarned ?? 0 : calculateXp(quest);
    li.append(
      h("div", { class: "quest-details" },
        h("p", {}, quest.description),
        h("p", { class: "xp-reward" }, quest.status === "completed" ? `+${xp} XP ganhos` : `Recompensa: ${xp} XP`),
        quest.status === "pending" ? h("button", { class: "btn", onclick: () => onComplete(quest) }, "Concluído") : null),
    );
  }
  return li;
}

function render(): void {
  const quests = listQuests(user.id, tab);
  document.querySelectorAll<HTMLButtonElement>(".tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  const emptyText = tab === "pending" ? "Nenhuma quest pendente. Crie uma nova!" : "Você ainda não concluiu nenhuma quest.";
  listEl.replaceChildren(...(quests.length ? quests.map(renderItem) : [h("li", { class: "empty" }, emptyText)]));
}

// ---------- Ações ----------
function onComplete(quest: Quest): void {
  const result = completeQuest(user.id, quest.id);
  toast(`+${result.xpGained} XP!`);
  if (result.leveledUp) setTimeout(() => toast(`🎉 Você subiu para o nível ${result.newLevel}!`), 600);
  for (const id of result.newBadges) {
    const badge = BADGES.find((b) => b.id === id);
    if (badge) setTimeout(() => toast(`${badge.icon} Medalha conquistada: ${badge.name}`), 1200);
  }
  render();
}

function onDelete(quest: Quest): void {
  if (!window.confirm(`Deletar a quest "${quest.title}"?`)) return;
  deleteQuest(quest.id);
  render();
}

// ---------- Formulário (criar / editar) ----------
function field<T extends HTMLElement>(name: string): T {
  return form.elements.namedItem(name) as unknown as T;
}

function openForm(quest?: Quest): void {
  editingId = quest?.id ?? null;
  formError.textContent = "";
  $("dialog-title").textContent = quest ? "Editar quest" : "Nova quest";
  repeatBox.hidden = !!quest; // recorrência só na criação
  field<HTMLInputElement>("title").value = quest?.title ?? "";
  field<HTMLInputElement>("date").value = quest?.date ?? todayString();
  field<HTMLInputElement>("time").value = quest?.time ?? "09:00";
  field<HTMLSelectElement>("difficulty").value = quest?.difficulty ?? "easy";
  field<HTMLTextAreaElement>("description").value = quest?.description ?? "";
  field<HTMLInputElement>("repeat").checked = false;
  dialog.showModal();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = {
    title: field<HTMLInputElement>("title").value,
    date: field<HTMLInputElement>("date").value,
    time: field<HTMLInputElement>("time").value,
    difficulty: field<HTMLSelectElement>("difficulty").value as Difficulty,
    description: field<HTMLTextAreaElement>("description").value,
  };
  try {
    if (editingId) updateQuest(editingId, input);
    else createQuest(user.id, input, field<HTMLInputElement>("repeat").checked);
    dialog.close();
    tab = "pending";
    render();
  } catch (err) {
    formError.textContent = err instanceof Error ? err.message : "Erro inesperado.";
  }
});

$("new-quest").addEventListener("click", () => openForm());
$("cancel-quest").addEventListener("click", () => dialog.close());
document.querySelectorAll<HTMLButtonElement>(".tab").forEach((btn) =>
  btn.addEventListener("click", () => { tab = btn.dataset.tab as QuestStatus; render(); }),
);

render();
