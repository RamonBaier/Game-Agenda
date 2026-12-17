type Child = Node | string | null | false | undefined;
type Attrs = Record<string, string | number | boolean | EventListener | undefined>;

// Cria elementos HTML de forma segura (textos nunca são interpretados como HTML).
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === false) continue;
    if (typeof value === "function") el.addEventListener(key.slice(2).toLowerCase(), value);
    else el.setAttribute(key, value === true ? "" : String(value));
  }
  for (const child of children) {
    if (child !== null && child !== false && child !== undefined) el.append(child);
  }
  return el;
}

export function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Elemento #${id} não encontrado`);
  return el as T;
}

export function toast(message: string): void {
  const box = h("div", { class: "toast" }, message);
  document.body.append(box);
  setTimeout(() => box.remove(), 3500);
}
