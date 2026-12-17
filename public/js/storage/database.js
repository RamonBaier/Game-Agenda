// "Banco de dados" do protótipo: guarda JSON no localStorage do navegador.
// Para trocar por um banco real no futuro, só esta camada (e os repositórios) muda.
export class Database {
    constructor(store = window.localStorage) {
        this.store = store;
    }
    read(key, fallback) {
        const raw = this.store.getItem(key);
        if (!raw)
            return fallback;
        try {
            return JSON.parse(raw);
        }
        catch {
            return fallback;
        }
    }
    write(key, value) {
        this.store.setItem(key, JSON.stringify(value));
    }
    remove(key) {
        this.store.removeItem(key);
    }
}
export const db = new Database();
