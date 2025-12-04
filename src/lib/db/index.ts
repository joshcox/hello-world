import { drizzle } from 'drizzle-orm/bun-sqlite';
import { Database } from 'bun:sqlite';
import * as schema from './schema';

// Initialize SQLite database
const sqlite = new Database('./todo.db');

// Create drizzle instance
export const db = drizzle(sqlite, { schema });

// Export types
export type { InferSelectModel, InferInsertModel } from 'drizzle-orm';
export type Todo = typeof schema.todos.$inferSelect;
export type NewTodo = typeof schema.todos.$inferInsert;
