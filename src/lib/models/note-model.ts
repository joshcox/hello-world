import { db } from '@/lib/db';
import { notes } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { z } from 'zod';

export const NoteSchema = z.object({
  id: z.number().optional(),
  title: z.string().min(1, 'Title is required'),
  content: z.string().optional(),
  tags: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export type Note = z.infer<typeof NoteSchema>;

export class NoteModel {
  async findAll(): Promise<Note[]> {
    const result = await db.select().from(notes).orderBy(desc(notes.createdAt));
    return result.map(note => ({
      ...note,
      content: note.content || undefined,
      tags: note.tags || undefined,
      createdAt: new Date(note.createdAt),
      updatedAt: new Date(note.updatedAt),
    }));
  }

  async findById(id: number): Promise<Note | null> {
    const result = await db.select().from(notes).where(eq(notes.id, id)).limit(1);
    if (result.length === 0) return null;

    const note = result[0];
    return {
      ...note,
      content: note.content || undefined,
      tags: note.tags || undefined,
      createdAt: new Date(note.createdAt),
      updatedAt: new Date(note.updatedAt),
    };
  }

  async create(data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Promise<Note> {
    const now = new Date();
    const result = await db.insert(notes).values({
      title: data.title,
      content: data.content,
      tags: data.tags,
      createdAt: now,
      updatedAt: now,
    }).returning();

    const note = result[0];
    return {
      ...note,
      content: note.content || undefined,
      tags: note.tags || undefined,
      createdAt: new Date(note.createdAt),
      updatedAt: new Date(note.updatedAt),
    };
  }

  async update(id: number, data: Partial<Omit<Note, 'id' | 'createdAt'>>): Promise<Note | null> {
    const now = new Date();
    const updateData: any = {
      updatedAt: now,
    };

    if (data.title !== undefined) updateData.title = data.title;
    if (data.content !== undefined) updateData.content = data.content;
    if (data.tags !== undefined) updateData.tags = data.tags;

    const result = await db
      .update(notes)
      .set(updateData)
      .where(eq(notes.id, id))
      .returning();

    if (result.length === 0) return null;

    const note = result[0];
    return {
      ...note,
      content: note.content || undefined,
      tags: note.tags || undefined,
      createdAt: new Date(note.createdAt),
      updatedAt: new Date(note.updatedAt),
    };
  }

  async delete(id: number): Promise<boolean> {
    const result = await db.delete(notes).where(eq(notes.id, id));
    return true; // Drizzle returns void, so we assume success if no error
  }
}
