/**
 * Variant Component Template
 * 
 * Demonstrates the discriminated union pattern for components
 * with multiple display modes or states.
 */

import { useState } from 'react';

// ============================================
// TYPES
// ============================================

/**
 * Domain entity type
 */
interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

/**
 * Values for create/edit operations
 */
interface TodoValues {
  title: string;
  description: string;
}

/**
 * Shared props across all variants
 */
interface BaseProps {
  /** Additional CSS classes */
  className?: string;
  /** Test ID for testing */
  testId?: string;
}

/**
 * View variant - displays todo in read-only mode
 */
interface ViewVariantProps extends BaseProps {
  variant: 'view';
  todo: Todo;
  onEdit: () => void;
  onDelete: () => void;
}

/**
 * Edit variant - form for editing existing todo
 */
interface EditVariantProps extends BaseProps {
  variant: 'edit';
  todo: Todo;
  onSave: (values: TodoValues) => Promise<void>;
  onCancel: () => void;
  isSaving?: boolean;
}

/**
 * Create variant - form for creating new todo
 */
interface CreateVariantProps extends BaseProps {
  variant: 'create';
  onSave: (values: TodoValues) => Promise<void>;
  onCancel: () => void;
  isSaving?: boolean;
}

/**
 * Sidebar variant - compact display for lists
 */
interface SidebarVariantProps extends BaseProps {
  variant: 'sidebar';
  todo: Todo;
  isSelected: boolean;
  onClick: () => void;
}

/**
 * Discriminated union of all variants
 */
export type TodoCardProps =
  | ViewVariantProps
  | EditVariantProps
  | CreateVariantProps
  | SidebarVariantProps;

// ============================================
// VARIANT IMPLEMENTATIONS
// ============================================

/**
 * View variant - read-only display
 */
function ViewVariant({
  todo,
  onEdit,
  onDelete,
  className = '',
  testId,
}: ViewVariantProps) {
  return (
    <div className={`p-4 border rounded ${className}`} data-testid={testId}>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-medium">{todo.title}</h3>
          <p className="text-gray-600 mt-1">{todo.description}</p>
        </div>
        <span
          className={`px-2 py-1 text-xs rounded ${
            todo.completed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
          }`}
        >
          {todo.completed ? 'Complete' : 'Pending'}
        </span>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          onClick={onEdit}
          className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Edit
        </button>
        <button
          onClick={onDelete}
          className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

/**
 * Edit variant - form for existing todo
 */
function EditVariant({
  todo,
  onSave,
  onCancel,
  isSaving = false,
  className = '',
  testId,
}: EditVariantProps) {
  const [title, setTitle] = useState(todo.title);
  const [description, setDescription] = useState(todo.description);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({ title, description });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`p-4 border rounded ${className}`}
      data-testid={testId}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            disabled={isSaving}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            rows={3}
            disabled={isSaving}
          />
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          type="submit"
          disabled={isSaving}
          className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

/**
 * Create variant - form for new todo
 */
function CreateVariant({
  onSave,
  onCancel,
  isSaving = false,
  className = '',
  testId,
}: CreateVariantProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({ title, description });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`p-4 border rounded ${className}`}
      data-testid={testId}
    >
      <h3 className="text-lg font-medium mb-4">Create New Todo</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter todo title"
            className="w-full px-3 py-2 border rounded"
            disabled={isSaving}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter description"
            className="w-full px-3 py-2 border rounded"
            rows={3}
            disabled={isSaving}
          />
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          type="submit"
          disabled={isSaving || !title.trim()}
          className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          {isSaving ? 'Creating...' : 'Create'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

/**
 * Sidebar variant - compact list item
 */
function SidebarVariant({
  todo,
  isSelected,
  onClick,
  className = '',
  testId,
}: SidebarVariantProps) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full text-left p-3 rounded transition-colors
        ${isSelected ? 'bg-blue-100 border-blue-500' : 'hover:bg-gray-100'}
        ${className}
      `}
      data-testid={testId}
    >
      <div className="flex items-center gap-2">
        <span
          className={`w-2 h-2 rounded-full ${
            todo.completed ? 'bg-green-500' : 'bg-yellow-500'
          }`}
        />
        <span className={`truncate ${todo.completed ? 'line-through text-gray-500' : ''}`}>
          {todo.title}
        </span>
      </div>
    </button>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

/**
 * Exhaustiveness check helper
 */
function assertNever(x: never): never {
  throw new Error(`Unexpected variant: ${JSON.stringify(x)}`);
}

/**
 * TodoCard - A variant component with multiple display modes
 * 
 * @example
 * // View mode
 * <TodoCard variant="view" todo={todo} onEdit={handleEdit} onDelete={handleDelete} />
 * 
 * @example
 * // Edit mode
 * <TodoCard variant="edit" todo={todo} onSave={handleSave} onCancel={handleCancel} />
 * 
 * @example
 * // Create mode
 * <TodoCard variant="create" onSave={handleCreate} onCancel={handleCancel} />
 * 
 * @example
 * // Sidebar mode
 * <TodoCard variant="sidebar" todo={todo} isSelected={isSelected} onClick={handleSelect} />
 */
export function TodoCard(props: TodoCardProps) {
  switch (props.variant) {
    case 'view':
      return <ViewVariant {...props} />;
    case 'edit':
      return <EditVariant {...props} />;
    case 'create':
      return <CreateVariant {...props} />;
    case 'sidebar':
      return <SidebarVariant {...props} />;
    default:
      return assertNever(props);
  }
}

// ============================================
// USAGE EXAMPLES
// ============================================

/*
// Example 1: Todo list page with sidebar and detail view
function TodosPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const { todos, selectedTodo, handleSave, handleDelete } = useTodosPage();

  return (
    <div className="flex">
      <aside className="w-64 border-r">
        {todos.map(todo => (
          <TodoCard
            key={todo.id}
            variant="sidebar"
            todo={todo}
            isSelected={todo.id === selectedId}
            onClick={() => setSelectedId(todo.id)}
          />
        ))}
      </aside>
      
      <main className="flex-1 p-4">
        {selectedTodo && mode === 'view' && (
          <TodoCard
            variant="view"
            todo={selectedTodo}
            onEdit={() => setMode('edit')}
            onDelete={handleDelete}
          />
        )}
        
        {selectedTodo && mode === 'edit' && (
          <TodoCard
            variant="edit"
            todo={selectedTodo}
            onSave={async (values) => {
              await handleSave(values);
              setMode('view');
            }}
            onCancel={() => setMode('view')}
          />
        )}
      </main>
    </div>
  );
}

// Example 2: Modal with create/edit variants
function TodoModal({ todo, onClose }: { todo?: Todo; onClose: () => void }) {
  const { handleCreate, handleUpdate } = useTodos();

  if (todo) {
    return (
      <TodoCard
        variant="edit"
        todo={todo}
        onSave={async (values) => {
          await handleUpdate(todo.id, values);
          onClose();
        }}
        onCancel={onClose}
      />
    );
  }

  return (
    <TodoCard
      variant="create"
      onSave={async (values) => {
        await handleCreate(values);
        onClose();
      }}
      onCancel={onClose}
    />
  );
}
*/
