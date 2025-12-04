import { TodoApp } from '@/components/todos/todo-app';
import { NotesApp } from '@/components/notes/notes-app';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <TodoApp />
          </div>
          <div>
            <NotesApp />
          </div>
        </div>
      </div>
    </div>
  );
}
