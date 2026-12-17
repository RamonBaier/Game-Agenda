import { db } from "./database.js";
// Repositório genérico: operações básicas (CRUD) para qualquer coleção.
export class Repository {
    constructor(collection) {
        this.collection = collection;
    }
    all() {
        return db.read(this.collection, []);
    }
    find(id) {
        return this.all().find((item) => item.id === id);
    }
    add(...items) {
        db.write(this.collection, [...this.all(), ...items]);
    }
    update(item) {
        db.write(this.collection, this.all().map((i) => (i.id === item.id ? item : i)));
    }
    remove(id) {
        db.write(this.collection, this.all().filter((i) => i.id !== id));
    }
}
export const userRepo = new Repository("aq_users");
export const questRepo = new Repository("aq_quests");
export function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
