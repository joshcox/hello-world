import { db } from '@/lib/db';
import { todos } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { z } from 'zod';

export const TodoSchema = z.object({
  id: z.number().optional(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  completed: z.boolean().default(false),
  dueDate: z.date().nullable().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export type Todo = z.infer<typeof TodoSchema>;

export class TodoModel {
  async findAll(): Promise<Todo[]> {
    const result = await db.select().from(todos).orderBy(desc(todos.createdAt));
    return result.map(todo => ({
      ...todo,
      description: todo.description || undefined,
      dueDate: todo.dueDate ? new Date(todo.dueDate) : null,
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt),
    }));
  }

  async findById(id: number): Promise<Todo | null> {
    const result = await db.select().from(todos).where(eq(todos.id, id)).limit(1);
    if (result.length === 0) return null;

    const todo = result[0];
    return {
      ...todo,
      description: todo.description || undefined,
      dueDate: todo.dueDate ? new Date(todo.dueDate) : null,
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt),
    };
  }

  async create(data: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>): Promise<Todo> {
    const now = new Date();
    const result = await db.insert(todos).values({
      title: data.title,
      description: data.description,
      completed: data.completed,
      dueDate: data.dueDate || null,
      createdAt: now,
      updatedAt: now,
    }).returning();

    const todo = result[0];
    return {
      ...todo,
      description: todo.description || undefined,
      dueDate: todo.dueDate ? new Date(todo.dueDate) : null,
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt),
    };
  }

  async update(id: number, data: Partial<Omit<Todo, 'id' | 'createdAt'>>): Promise<Todo | null> {
    const now = new Date();
    const updateData: any = {
      updatedAt: now,
    };

    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.completed !== undefined) updateData.completed = data.completed;
    if (data.dueDate !== undefined) updateData.dueDate = data.dueDate || null;

    const result = await db
      .update(todos)
      .set(updateData)
      .where(eq(todos.id, id))
      .returning();

    if (result.length === 0) return null;

    const todo = result[0];
    return {
      ...todo,
      description: todo.description || undefined,
      dueDate: todo.dueDate ? new Date(todo.dueDate) : null,
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt),
    };
  }

  async delete(id: number): Promise<boolean> {
    const result = await db.delete(todos).where(eq(todos.id, id));
    return true; // Drizzle returns void, so we assume success if no error
  }
}

