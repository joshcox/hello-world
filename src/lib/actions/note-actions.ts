'use server';

import { revalidatePath } from 'next/cache';
import { NoteModel } from '../models/note-model';

const noteModel = new NoteModel();

export async function getNotes() {
  try {
    const notes = await noteModel.findAll();
    return { success: true, data: notes };
  } catch (error) {
    console.error('Error fetching notes:', error);
    return { success: false, error: 'Failed to fetch notes' };
  }
}

export async function getNote(id: number) {
  try {
    const note = await noteModel.findById(id);
    if (!note) {
      return { success: false, error: 'Note not found' };
    }
    return { success: true, data: note };
  } catch (error) {
    console.error('Error fetching note:', error);
    return { success: false, error: 'Failed to fetch note' };
  }
}

export async function createNote(formData: FormData) {
  try {
    const title = formData.get('title') as string;
    const content = formData.get('content') as string;
    const tags = formData.get('tags') as string;

    if (!title?.trim()) {
      return { success: false, error: 'Title is required' };
    }

    const note = await noteModel.create({
      title: title.trim(),
      content: content?.trim() || undefined,
      tags: tags?.trim() || undefined,
    });

    revalidatePath('/');
    revalidatePath('/notes');
    if (note.id) {
      revalidatePath(`/notes/${note.id}`);
      revalidatePath(`/notes/${note.id}/edit`);
      revalidatePath(`/notes/${note.id}/edit/zen`);
    }
    return { success: true, data: note };
  } catch (error) {
    console.error('Error creating note:', error);
    return { success: false, error: 'Failed to create note' };
  }
}

export async function updateNote(id: number, formData: FormData) {
  try {
    const title = formData.get('title') as string;
    const content = formData.get('content') as string;
    const tags = formData.get('tags') as string;

    if (!title?.trim()) {
      return { success: false, error: 'Title is required' };
    }

    const note = await noteModel.update(id, {
      title: title.trim(),
      content: content?.trim() || undefined,
      tags: tags?.trim() || undefined,
    });

    if (!note) {
      return { success: false, error: 'Note not found' };
    }

    revalidatePath('/');
    revalidatePath('/notes');
    revalidatePath(`/notes/${id}`);
    revalidatePath(`/notes/${id}/edit`);
    revalidatePath(`/notes/${id}/edit/zen`);
    return { success: true, data: note };
  } catch (error) {
    console.error('Error updating note:', error);
    return { success: false, error: 'Failed to update note' };
  }
}

export async function deleteNote(id: number) {
  try {
    const success = await noteModel.delete(id);

    if (!success) {
      return { success: false, error: 'Note not found' };
    }

    revalidatePath('/');
    revalidatePath('/notes');
    return { success: true };
  } catch (error) {
    console.error('Error deleting note:', error);
    return { success: false, error: 'Failed to delete note' };
  }
}
