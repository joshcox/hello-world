# Variant Components

Build discriminated union components that provide a narrow entry point with deep internal variation. One component, many modes, full type safety.

**Parent skill**: component-patterns

## Quick Start

### 1. Define Variant Types

Create a discriminated union with `variant` as the discriminator:

```typescript
// types.ts
interface ViewVariantProps {
  variant: 'view';
  todo: Todo;
  onEdit: () => void;
  onDelete: () => void;
}

interface EditVariantProps {
  variant: 'edit';
  todo: Todo;
  onSave: (values: TodoValues) => Promise<void>;
  onCancel: () => void;
  isSaving?: boolean;
}

interface CreateVariantProps {
  variant: 'create';
  onSave: (values: TodoValues) => Promise<void>;
  onCancel: () => void;
  isSaving?: boolean;
}

// Discriminated union
export type TodoCardProps = ViewVariantProps | EditVariantProps | CreateVariantProps;
```

### 2. Create Internal Variant Components

Each variant has its own focused implementation:

```typescript
// variants/view-variant.tsx
function ViewVariant({ todo, onEdit, onDelete }: ViewVariantProps) {
  return (
    <div className="p-4 border rounded">
      <h3>{todo.title}</h3>
      <p>{todo.description}</p>
      <div className="flex gap-2 mt-4">
        <button onClick={onEdit}>Edit</button>
        <button onClick={onDelete}>Delete</button>
      </div>
    </div>
  );
}

// variants/edit-variant.tsx
function EditVariant({ todo, onSave, onCancel, isSaving }: EditVariantProps) {
  const [title, setTitle] = useState(todo.title);
  
  return (
    <form onSubmit={() => onSave({ title })} className="p-4 border rounded">
      <input value={title} onChange={e => setTitle(e.target.value)} />
      <div className="flex gap-2 mt-4">
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

// variants/create-variant.tsx
function CreateVariant({ onSave, onCancel, isSaving }: CreateVariantProps) {
  const [title, setTitle] = useState('');
  
  return (
    <form onSubmit={() => onSave({ title })} className="p-4 border rounded">
      <input 
        value={title} 
        onChange={e => setTitle(e.target.value)}
        placeholder="New todo title"
      />
      <div className="flex gap-2 mt-4">
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Creating...' : 'Create'}
        </button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
```

### 3. Create Main Component with Switch

The main component dispatches to variants:

```typescript
// todo-card.tsx
export function TodoCard(props: TodoCardProps) {
  switch (props.variant) {
    case 'view':
      return <ViewVariant {...props} />;
    case 'edit':
      return <EditVariant {...props} />;
    case 'create':
      return <CreateVariant {...props} />;
  }
}
```

### 4. Use with Type Safety

TypeScript narrows props based on variant:

```typescript
// ✅ Type-safe: onEdit required for 'view' variant
<TodoCard 
  variant="view" 
  todo={todo} 
  onEdit={handleEdit} 
  onDelete={handleDelete} 
/>

// ✅ Type-safe: onSave required for 'edit' variant
<TodoCard 
  variant="edit" 
  todo={todo} 
  onSave={handleSave} 
  onCancel={handleCancel} 
/>

// ❌ Type error: onEdit not valid for 'edit' variant
<TodoCard 
  variant="edit" 
  todo={todo} 
  onEdit={handleEdit}  // Error!
/>
```

---

## Type Safety with Discriminated Unions

### How It Works

TypeScript uses the `variant` prop as a discriminator to narrow the type:

```typescript
function TodoCard(props: TodoCardProps) {
  // props is ViewVariantProps | EditVariantProps | CreateVariantProps
  
  switch (props.variant) {
    case 'view':
      // props is narrowed to ViewVariantProps
      props.onEdit(); // ✅ Available
      props.onSave(); // ❌ Error: doesn't exist on ViewVariantProps
      break;
      
    case 'edit':
      // props is narrowed to EditVariantProps
      props.onSave(); // ✅ Available
      props.onEdit(); // ❌ Error: doesn't exist on EditVariantProps
      break;
  }
}
```

### Exhaustiveness Checking

TypeScript ensures all variants are handled:

```typescript
function TodoCard(props: TodoCardProps) {
  switch (props.variant) {
    case 'view':
      return <ViewVariant {...props} />;
    case 'edit':
      return <EditVariant {...props} />;
    // ❌ Error: 'create' not handled
  }
}
```

Add exhaustiveness check helper:

```typescript
function assertNever(x: never): never {
  throw new Error(`Unexpected variant: ${x}`);
}

function TodoCard(props: TodoCardProps) {
  switch (props.variant) {
    case 'view':
      return <ViewVariant {...props} />;
    case 'edit':
      return <EditVariant {...props} />;
    case 'create':
      return <CreateVariant {...props} />;
    default:
      return assertNever(props); // Compile error if variant missing
  }
}
```

---

## Shared Props Pattern

When variants share common props, extract them:

```typescript
// Shared across all variants
interface BaseProps {
  className?: string;
  testId?: string;
}

interface ViewVariantProps extends BaseProps {
  variant: 'view';
  todo: Todo;
  onEdit: () => void;
}

interface EditVariantProps extends BaseProps {
  variant: 'edit';
  todo: Todo;
  onSave: (values: TodoValues) => Promise<void>;
}

export type TodoCardProps = ViewVariantProps | EditVariantProps;
```

---

## File Organization

### Single File (Simple Components)

```
components/
  todo-card.tsx  # Types, variants, and main component
```

### Multi-File (Complex Components)

```
components/
  todo-card/
    index.ts           # Re-exports
    types.ts           # Type definitions
    todo-card.tsx      # Main component
    variants/
      view-variant.tsx
      edit-variant.tsx
      create-variant.tsx
```

---

## Common Variant Patterns

### Display Modes

```typescript
type DisplayMode = 'compact' | 'expanded' | 'detailed';

interface CompactProps { variant: 'compact'; item: Item; }
interface ExpandedProps { variant: 'expanded'; item: Item; onCollapse: () => void; }
interface DetailedProps { variant: 'detailed'; item: Item; relatedItems: Item[]; }

type ItemCardProps = CompactProps | ExpandedProps | DetailedProps;
```

### Selection States

```typescript
interface DefaultProps { 
  variant: 'default'; 
  item: Item; 
  onSelect: () => void; 
}

interface SelectedProps { 
  variant: 'selected'; 
  item: Item; 
  onDeselect: () => void;
  onEdit: () => void;
}

type ListItemProps = DefaultProps | SelectedProps;
```

### CRUD Operations

```typescript
interface ViewProps { variant: 'view'; entity: Entity; onEdit: () => void; }
interface EditProps { variant: 'edit'; entity: Entity; onSave: (v: Values) => Promise<void>; }
interface CreateProps { variant: 'create'; onSave: (v: Values) => Promise<void>; }

type EntityFormProps = ViewProps | EditProps | CreateProps;
```

---

## Benefits

| Benefit | Description |
|---------|-------------|
| **Single Import** | One component name, one import statement |
| **Type Safety** | TypeScript enforces correct props per variant |
| **Reduced Proliferation** | Fewer exported components to manage |
| **Clear API** | `variant` prop makes usage intent explicit |
| **Colocated Logic** | Related variants live together |

---

## When to Use

### Use Variant Components When:
- Component has 2+ distinct modes (view/edit, default/selected)
- Modes share the same entity but different interactions
- You want to reduce component exports
- Variant is determined by parent, not internal state

### Use Separate Components When:
- Components share little code or styling
- Each "variant" is truly independent
- Variants will evolve independently
- Team prefers explicit component names

---

## Anti-Patterns

### Don't Use Boolean Props for Variants

```typescript
// ❌ Confusing: what if both are true?
<TodoCard todo={todo} isEditing={true} isCreating={false} />

// ✅ Clear: exactly one variant
<TodoCard variant="edit" todo={todo} onSave={handleSave} />
```

### Don't Mix Variant and Internal State

```typescript
// ❌ Variant controlled internally
function TodoCard({ todo }) {
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  // ...
}

// ✅ Variant controlled by parent
function TodoCard(props: TodoCardProps) {
  switch (props.variant) {
    // Parent decides the variant
  }
}
```

---

## Related Topics

- [pure-components.md](./pure-components.md) - Building stateless presentational components
- [containers.md](./containers.md) - Connecting data to variant components
