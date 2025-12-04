'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronRight, Copy, Check } from 'lucide-react';

interface DocSectionProps {
  title: string;
  description: string;
  examples: Array<{ title: string; code: string; description?: string }>;
}

function DocSection({ title, description, examples }: DocSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (code: string, index: number) => {
    await navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <Card className="mb-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 hover:bg-accent transition-colors"
      >
        <div className="flex items-center gap-2">
          {isOpen ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
          <h3 className="font-semibold text-sm">{title}</h3>
        </div>
      </button>
      {isOpen && (
        <div className="p-4 pt-0 space-y-4 border-t">
          <p className="text-sm text-muted-foreground">{description}</p>
          {examples.map((example, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-medium text-foreground">{example.title}</h4>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 px-2"
                  onClick={() => handleCopy(example.code, idx)}
                >
                  {copiedIndex === idx ? (
                    <Check className="h-3 w-3 text-green-600" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </Button>
              </div>
              {example.description && (
                <p className="text-xs text-muted-foreground">{example.description}</p>
              )}
              <pre className="bg-muted p-3 rounded text-xs font-mono overflow-x-auto border">
                <code>{example.code}</code>
              </pre>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function MermaidDocsPane() {
  const sections = [
    {
      title: 'Flowcharts',
      description: 'Create flowcharts with nodes, edges, and subgraphs. Perfect for process flows, decision trees, and workflows.',
      examples: [
        {
          title: 'Basic Flowchart',
          code: `graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Action 1]
    B -->|No| D[Action 2]
    C --> E[End]
    D --> E`,
        },
        {
          title: 'Node Shapes',
          code: `graph LR
    A[Rectangle]
    B(Round)
    C([Stadium])
    D[[Subroutine]]
    E[(Database)]
    F((Circle))
    G>Decision]
    H{Diamond}
    I[/Parallelogram/]
    J[\\Parallelogram\\]`,
        },
        {
          title: 'Subgraphs',
          code: `graph TB
    subgraph A[Group A]
        A1 --> A2
    end
    subgraph B[Group B]
        B1 --> B2
    end
    A1 --> B1`,
        },
      ],
    },
    {
      title: 'Sequence Diagrams',
      description: 'Show interactions between objects in time sequence. Great for API flows, user interactions, and system communications.',
      examples: [
        {
          title: 'Basic Sequence',
          code: `sequenceDiagram
    participant A as Alice
    participant B as Bob
    A->>B: Hello Bob!
    B-->>A: Hello Alice!
    A->>B: How are you?
    B-->>A: Great!`,
        },
        {
          title: 'With Activation',
          code: `sequenceDiagram
    participant User
    participant API
    User->>+API: Request data
    API-->>-User: Return data`,
        },
        {
          title: 'Notes and Loops',
          code: `sequenceDiagram
    loop Every minute
        A->>B: Ping
        Note over A,B: Keep alive
    end`,
        },
      ],
    },
    {
      title: 'Class Diagrams',
      description: 'Visualize class structures, relationships, and inheritance. Useful for OOP design and system architecture.',
      examples: [
        {
          title: 'Basic Classes',
          code: `classDiagram
    class Animal {
        +String name
        +int age
        +eat()
        +sleep()
    }
    class Dog {
        +String breed
        +bark()
    }
    class Cat {
        +meow()
    }
    Animal <|-- Dog
    Animal <|-- Cat`,
        },
        {
          title: 'Relationships',
          code: `classDiagram
    ClassA <|-- ClassB : Inheritance
    ClassC *-- ClassD : Composition
    ClassE o-- ClassF : Aggregation
    ClassG <.. ClassH : Dependency`,
        },
      ],
    },
    {
      title: 'State Diagrams',
      description: 'Model state machines and transitions. Perfect for UI states, workflow states, and system states.',
      examples: [
        {
          title: 'Basic State Machine',
          code: `stateDiagram-v2
    [*] --> Idle
    Idle --> Processing: Start
    Processing --> Completed: Success
    Processing --> Error: Failure
    Error --> Idle: Retry
    Completed --> [*]`,
        },
        {
          title: 'With Notes',
          code: `stateDiagram-v2
    [*] --> State1
    State1 --> State2: Transition
    note right of State2
        This is a note
        on the right
    end note`,
        },
      ],
    },
    {
      title: 'Entity Relationship',
      description: 'Model database schemas and relationships between entities. Essential for database design.',
      examples: [
        {
          title: 'Basic ER Diagram',
          code: `erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE-ITEM : contains
    PRODUCT ||--o{ LINE-ITEM : "ordered in"
    CUSTOMER {
        string name
        string email
    }
    ORDER {
        int orderNumber
        date orderDate
    }`,
        },
      ],
    },
    {
      title: 'User Journey',
      description: 'Map user experiences through a process. Great for UX design and customer journey mapping.',
      examples: [
        {
          title: 'User Journey',
          code: `journey
    title User Journey
    section Sign Up
        Visit site: 5: User
        Fill form: 4: User
        Submit: 3: User
    section Purchase
        Browse products: 5: User
        Add to cart: 4: User
        Checkout: 3: User`,
        },
      ],
    },
    {
      title: 'Gantt Charts',
      description: 'Create project timelines and schedules. Useful for project management and planning.',
      examples: [
        {
          title: 'Project Timeline',
          code: `gantt
    title Project Timeline
    dateFormat YYYY-MM-DD
    section Phase 1
    Task 1: 2024-01-01, 10d
    Task 2: 2024-01-11, 5d
    section Phase 2
    Task 3: 2024-01-16, 8d
    Task 4: 2024-01-24, 6d`,
        },
        {
          title: 'With Milestones',
          code: `gantt
    title Project with Milestones
    dateFormat YYYY-MM-DD
    section Development
    Design: 2024-01-01, 5d
    Implementation: 2024-01-06, 10d
    milestone Milestone 1: 2024-01-16, 0d
    Testing: 2024-01-17, 5d`,
        },
      ],
    },
    {
      title: 'Pie Charts',
      description: 'Display proportional data. Simple and effective for showing distributions.',
      examples: [
        {
          title: 'Basic Pie Chart',
          code: `pie title Distribution
    "Chrome" : 45
    "Firefox" : 30
    "Safari" : 15
    "Other" : 10`,
        },
      ],
    },
    {
      title: 'GitGraph',
      description: 'Visualize git branching strategies and commit history. Perfect for documenting git workflows.',
      examples: [
        {
          title: 'Basic Git Graph',
          code: `gitgraph
    commit id: "Initial"
    branch develop
    checkout develop
    commit id: "Feature A"
    checkout main
    merge develop
    commit id: "Release"`,
        },
      ],
    },
    {
      title: 'C4 Diagrams',
      description: 'Model software architecture at different levels. Great for system design documentation.',
      examples: [
        {
          title: 'Context Diagram',
          code: `C4Context
    title System Context Diagram
    Person(user, "User")
    System(webapp, "Web Application")
    System_Ext(email, "Email System")
    Rel(user, webapp, "Uses")
    Rel(webapp, email, "Sends emails")`,
        },
        {
          title: 'Container Diagram',
          code: `C4Container
    title Container Diagram
    Person(user, "User")
    System_Boundary(c1, "System") {
        Container(web, "Web App")
        ContainerDb(db, "Database")
    }
    Rel(user, web, "Uses")
    Rel(web, db, "Reads/Writes")`,
        },
      ],
    },
    {
      title: 'Mindmap',
      description: 'Create hierarchical mind maps. Useful for brainstorming and organizing ideas.',
      examples: [
        {
          title: 'Basic Mindmap',
          code: `mindmap
    root((Root))
        Branch1
            Leaf1
            Leaf2
        Branch2
            Leaf3
            Leaf4`,
        },
      ],
    },
    {
      title: 'Timeline',
      description: 'Display events chronologically. Perfect for history, project milestones, and event sequences.',
      examples: [
        {
          title: 'Event Timeline',
          code: `timeline
    title Timeline
    2024-01-01 : Event 1
    2024-02-01 : Event 2
    2024-03-01 : Event 3
    2024-04-01 : Event 4`,
        },
      ],
    },
    {
      title: 'Sankey Diagram',
      description: 'Show flow and relationships between entities. Great for data flow visualization.',
      examples: [
        {
          title: 'Flow Diagram',
          code: `sankey-beta
    source,target,value
    A,B,5
    A,C,3
    B,D,4
    C,D,2`,
        },
      ],
    },
    {
      title: 'Quadrant Chart',
      description: 'Create 2x2 matrices for categorization. Useful for prioritization and analysis.',
      examples: [
        {
          title: 'Priority Matrix',
          code: `quadrantChart
    title Quadrant Chart
    x-axis Low --> High
    y-axis Low --> High
    quadrant-1 Should Do
    quadrant-2 Must Do
    quadrant-3 Won't Do
    quadrant-4 Could Do
    Project A: [0.3, 0.6]
    Project B: [0.7, 0.8]
    Project C: [0.2, 0.3]`,
        },
      ],
    },
  ];

  return (
    <div className="h-full flex flex-col bg-background border-l">
      <div className="border-b p-4 bg-muted/30">
        <h2 className="font-semibold text-sm">Mermaid Documentation</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Click sections to expand examples
        </p>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-2">
          {sections.map((section, idx) => (
            <DocSection
              key={idx}
              title={section.title}
              description={section.description}
              examples={section.examples}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
