// "Banco de dados" do protótipo: guarda JSON no localStorage do navegador.
// Para trocar por um banco real no futuro, só esta camada (e os repositórios) muda.
export class Database {
  constructor(private store: Storage = window.localStorage) {}

  read<T>(key: string, fallback: T): T {
    const raw = this.store.getItem(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  write<T>(key: string, value: T): void {
    this.store.setItem(key, JSON.stringify(value));
  }

  remove(key: string): void {
    this.store.removeItem(key);
  }
}

export const db = new Database();
