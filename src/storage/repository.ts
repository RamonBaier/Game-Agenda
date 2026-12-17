import { db } from "./database.js";
import { Quest, User } from "../models/types.js";

// Repositório genérico: operações básicas (CRUD) para qualquer coleção.
export class Repository<T extends { id: string }> {
  constructor(private collection: string) {}

  all(): T[] {
    return db.read<T[]>(this.collection, []);
  }

  find(id: string): T | undefined {
    return this.all().find((item) => item.id === id);
  }

  add(...items: T[]): void {
    db.write(this.collection, [...this.all(), ...items]);
  }

  update(item: T): void {
    db.write(this.collection, this.all().map((i) => (i.id === item.id ? item : i)));
  }

  remove(id: string): void {
    db.write(this.collection, this.all().filter((i) => i.id !== id));
  }
}

export const userRepo = new Repository<User>("aq_users");
export const questRepo = new Repository<Quest>("aq_quests");

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
