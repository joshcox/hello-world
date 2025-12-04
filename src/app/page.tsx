import { TodoApp } from '@/components/todos/todo-app';
import { NotesApp } from '@/components/notes/notes-app';

export default function Home() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="container mx-auto py-8 px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Welcome</h1>
          <p className="text-muted-foreground mt-2">
            Quick overview of your todos and notes
          </p>
        </div>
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
