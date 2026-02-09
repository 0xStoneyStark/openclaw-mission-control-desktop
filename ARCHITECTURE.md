# Architecture Documentation

## Overview

OpenClaw Mission Control Desktop is a multi-process Electron application that provides a desktop interface for managing AI agents. The architecture follows modern best practices with strict process isolation, type-safe IPC communication, and a hybrid integration strategy with the OpenClaw framework.

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    OpenClaw Mission Control                      │
│                        Desktop Application                       │
└─────────────────────────────────────────────────────────────────┘
                                │
                ┌───────────────┴───────────────┐
                │                               │
    ┌───────────▼─────────────┐    ┌───────────▼──────────────┐
    │   Main Process          │    │   Renderer Process       │
    │   (Node.js/Electron)    │    │   (React/TypeScript)     │
    │                         │    │                          │
    │  ┌──────────────────┐   │    │  ┌───────────────────┐  │
    │  │ Database Manager │   │    │  │  React App        │  │
    │  │  (SQLite)        │   │    │  │  - Components     │  │
    │  └──────────────────┘   │    │  │  - Hooks          │  │
    │                         │    │  │  - Zustand Stores │  │
    │  ┌──────────────────┐   │    │  └───────────────────┘  │
    │  │ IPC Handlers     │◄──┼────┤  IPC Client (preload)   │
    │  │  - agents.ts     │   │    │                          │
    │  │  - tasks.ts      │   │    │  ┌───────────────────┐  │
    │  │  - logs.ts       │   │    │  │  UI Layer         │  │
    │  └──────────────────┘   │    │  │  - AgentRoster    │  │
    │                         │    │  │  - KanbanBoard    │  │
    │  ┌──────────────────┐   │    │  │  - LiveFeed       │  │
    │  │ OpenClaw         │   │    │  └───────────────────┘  │
    │  │ Integration      │   │    │                          │
    │  │  - CLI Client    │   │    │  ┌───────────────────┐  │
    │  │  - HTTP Client   │   │    │  │  Styling          │  │
    │  └──────────────────┘   │    │  │  Tailwind CSS     │  │
    └─────────┬───────────────┘    └──────────────────────────┘
              │
    ┌─────────▼──────────────┐
    │   OpenClaw Framework   │
    │                        │
    │  ┌─────────────────┐   │
    │  │ Gateway Service │   │
    │  │ (Port 18789)    │   │
    │  └─────────────────┘   │
    │                        │
    │  ┌─────────────────┐   │
    │  │ AI Agents       │   │
    │  │ (OpenClaw)      │   │
    │  └─────────────────┘   │
    └────────────────────────┘
```

## Technology Stack

### Main Process (Backend)

| Technology | Version | Purpose |
|------------|---------|---------|
| **Electron** | 28.2.1 | Desktop app framework, main process orchestration |
| **TypeScript** | 5.3.3 | Type-safe development, compile-time checks |
| **better-sqlite3** | 9.4.0 | Synchronous SQLite database (WAL mode) |
| **Axios** | 1.6.7 | HTTP client for OpenClaw API communication |
| **Node.js child_process** | Built-in | CLI process spawning for OpenClaw gateway |

**Key Files**:
- `src/main/index.ts` - Application entry point, window management
- `src/main/database/index.ts` - Database initialization and connection management
- `src/main/integrations/openclaw-cli.ts` - CLI wrapper for gateway lifecycle
- `src/main/integrations/openclaw-api.ts` - HTTP client for OpenClaw REST API
- `src/main/ipc/` - IPC handlers for agents, tasks, and logs

### Renderer Process (Frontend)

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.2.0 | Component-based UI framework |
| **Vite** | 5.1.1 | Fast dev server with HMR, optimized builds |
| **Zustand** | 4.5.0 | Minimal state management (no boilerplate) |
| **Tailwind CSS** | 3.4.1 | Utility-first styling, custom design tokens |
| **Radix UI** | Various | Accessible component primitives |
| **@dnd-kit** | 6.1.0 | Drag-and-drop for Kanban board |
| **UUID** | 9.0.1 | Unique ID generation for tasks/agents |

**Key Files**:
- `src/renderer/App.tsx` - Root React component
- `src/renderer/components/` - UI components (AgentRoster, KanbanBoard, etc.)
- `src/renderer/hooks/` - Custom React hooks for IPC communication
- `src/renderer/store/` - Zustand state stores

### Build & Tooling

| Technology | Version | Purpose |
|------------|---------|---------|
| **electron-builder** | 24.9.1 | Multi-platform packaging and distribution |
| **concurrently** | 8.2.2 | Parallel dev server execution |
| **PostCSS** | 8.4.35 | CSS processing for Tailwind |
| **Autoprefixer** | 10.4.17 | CSS vendor prefixing |

## Project Structure

```
openclaw-mission-control-desktop/
│
├── src/
│   ├── main/                          # Electron Main Process
│   │   ├── database/
│   │   │   ├── index.ts              # Database initialization, connection mgmt
│   │   │   └── schema.sql            # SQL schema (agents, tasks, activity_log)
│   │   │
│   │   ├── integrations/
│   │   │   ├── openclaw-cli.ts       # CLI wrapper (gateway lifecycle)
│   │   │   └── openclaw-api.ts       # HTTP client (REST API)
│   │   │
│   │   ├── ipc/
│   │   │   ├── agents.ts             # Agent CRUD, gateway control
│   │   │   ├── tasks.ts              # Task CRUD, Kanban operations
│   │   │   └── logs.ts               # Activity feed, event streaming
│   │   │
│   │   ├── index.ts                  # Main entry point, window creation
│   │   └── preload.ts                # Context bridge, IPC exposure
│   │
│   ├── renderer/                      # React UI
│   │   ├── components/
│   │   │   ├── AgentRoster/          # Agent list, status cards
│   │   │   ├── KanbanBoard/          # Task board, drag-drop columns
│   │   │   ├── Layout/               # App shell, navigation
│   │   │   ├── LiveFeed/             # Activity stream
│   │   │   └── TaskModal/            # Task create/edit dialog
│   │   │
│   │   ├── hooks/                    # Custom React hooks
│   │   ├── store/                    # Zustand stores
│   │   ├── styles/
│   │   │   └── globals.css           # Tailwind imports, global styles
│   │   ├── types/                    # Renderer-specific types
│   │   ├── App.tsx                   # Root component
│   │   ├── index.tsx                 # React render entry
│   │   └── index.html                # HTML template
│   │
│   └── shared/
│       └── types.ts                   # Shared types (Agent, Task, IPC channels)
│
├── database/                          # Database files (created at runtime)
│   └── mission-control.db            # SQLite database
│
├── build/                             # Build resources
│   └── icon.ico                      # Application icon
│
├── dist/                              # Compiled output
│   ├── main/                         # Compiled main process
│   └── renderer/                     # Built renderer (static files)
│
├── release/                           # Packaged installers
│   └── *.exe                         # Windows installer
│
├── electron-builder.yml              # Packaging configuration
├── vite.config.ts                    # Vite bundler config
├── tailwind.config.js                # Tailwind design tokens
├── tsconfig.json                     # Base TypeScript config
├── tsconfig.main.json                # Main process TS config
├── tsconfig.renderer.json            # Renderer process TS config
└── package.json                      # Project metadata, scripts
```

## Database Schema

### Tables

#### `agents`
Stores AI agent metadata and status.

```sql
CREATE TABLE agents (
  id TEXT PRIMARY KEY,              -- UUID
  name TEXT NOT NULL,               -- Display name
  status TEXT CHECK(status IN       -- Current state
    ('idle', 'working', 'paused', 'error')
  ) DEFAULT 'idle',
  last_activity DATETIME,           -- Last activity timestamp
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### `tasks`
Task/mission records with Kanban workflow support.

```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,              -- UUID
  title TEXT NOT NULL,              -- Task title
  description TEXT,                 -- Optional details
  status TEXT CHECK(status IN       -- Kanban column
    ('inbox', 'assigned', 'in_progress', 'review', 'done')
  ) DEFAULT 'inbox',
  priority TEXT CHECK(priority IN   -- Priority level
    ('low', 'medium', 'high', 'urgent')
  ) DEFAULT 'medium',
  assigned_agent_id TEXT,           -- FK to agents.id
  tags TEXT,                        -- JSON array of tags
  position INTEGER,                 -- Sort order within status
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_agent_id) REFERENCES agents(id)
);
```

#### `activity_log`
System-wide activity feed for real-time monitoring.

```sql
CREATE TABLE activity_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,               -- Event type (agent_action, task_transition, etc.)
  agent_id TEXT,                    -- Optional FK to agents.id
  task_id TEXT,                     -- Optional FK to tasks.id
  message TEXT NOT NULL,            -- Human-readable description
  metadata TEXT,                    -- JSON for additional context
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (agent_id) REFERENCES agents(id),
  FOREIGN KEY (task_id) REFERENCES tasks(id)
);
```

### Indexes

```sql
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_activity_timestamp ON activity_log(timestamp DESC);
CREATE INDEX idx_tasks_assigned_agent ON tasks(assigned_agent_id);
```

### Database Location

- **Development**: `%APPDATA%/Electron/database/mission-control.db`
- **Production**: `%APPDATA%/openclaw-mission-control-desktop/database/mission-control.db`
- **WAL Mode**: Write-Ahead Logging enabled for better concurrency

## IPC Communication Flow

### Architecture Pattern

**Context Isolation + Preload Script**:
- Renderer runs in sandboxed environment (no direct Node.js access)
- Preload script acts as secure bridge
- Type-safe IPC with shared TypeScript types

### IPC Channels

Defined in `src/shared/types.ts`:

```typescript
export const IPC_CHANNELS = {
  // Agents
  AGENTS_LIST: 'agents:list',
  AGENTS_START: 'agents:start',
  AGENTS_PAUSE: 'agents:pause',
  AGENTS_RESUME: 'agents:resume',
  AGENTS_LOGS: 'agents:logs',

  // Tasks
  TASKS_CREATE: 'tasks:create',
  TASKS_UPDATE: 'tasks:update',
  TASKS_MOVE: 'tasks:move',
  TASKS_DELETE: 'tasks:delete',
  TASKS_LIST: 'tasks:list',

  // Feed
  FEED_GET: 'feed:get',
  FEED_SUBSCRIBE: 'feed:subscribe',
  FEED_NEW_EVENT: 'feed:new-event',

  // System
  SYSTEM_STATUS: 'system:status',
} as const;
```

### Request-Response Flow

```
┌─────────────┐                    ┌─────────────┐                    ┌──────────┐
│  Renderer   │                    │   Preload   │                    │   Main   │
│  (React)    │                    │   Script    │                    │  Process │
└──────┬──────┘                    └──────┬──────┘                    └────┬─────┘
       │                                  │                                 │
       │ 1. Invoke IPC                    │                                 │
       │ window.api.agents.list()         │                                 │
       ├──────────────────────────────────►                                 │
       │                                  │                                 │
       │                                  │ 2. Forward to main              │
       │                                  │ ipcRenderer.invoke()            │
       │                                  ├─────────────────────────────────►
       │                                  │                                 │
       │                                  │                                 │ 3. Handle request
       │                                  │                                 │ setupAgentHandlers()
       │                                  │                                 │ - Query database
       │                                  │                                 │ - Transform data
       │                                  │                                 │
       │                                  │ 4. Return response              │
       │                                  │ ApiResponse<Agent[]>            │
       │                                  ◄─────────────────────────────────┤
       │                                  │                                 │
       │ 5. Resolve promise               │                                 │
       │ agents: Agent[]                  │                                 │
       ◄──────────────────────────────────┤                                 │
       │                                  │                                 │
```

### Event Streaming (Main → Renderer)

For real-time updates like activity feed:

```
┌─────────────┐                    ┌──────────┐
│   Main      │                    │ Renderer │
│   Process   │                    │          │
└──────┬──────┘                    └────┬─────┘
       │                                │
       │ 1. New activity event          │
       │ (task created, agent paused)   │
       │                                │
       │ 2. Send to renderer            │
       │ mainWindow.webContents.send()  │
       ├────────────────────────────────►
       │                                │
       │                                │ 3. Renderer receives
       │                                │ ipcRenderer.on()
       │                                │ - Update Zustand store
       │                                │ - Re-render UI
       │                                │
```

### Type Safety

All IPC communication uses shared types:

```typescript
// Request
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

// Usage in main process
ipcMain.handle(IPC_CHANNELS.AGENTS_LIST,
  async (): Promise<ApiResponse<Agent[]>> => {
    // Implementation
  }
);

// Usage in renderer
const response = await window.api.agents.list();
if (response.success) {
  setAgents(response.data);
}
```

## OpenClaw Integration Strategy

### Hybrid Approach

The application uses both CLI and HTTP API for maximum flexibility:

**CLI Client** (`openclaw-cli.ts`):
- **Purpose**: Gateway lifecycle management
- **Operations**: Start gateway, stop gateway, version check
- **Implementation**: Node.js `child_process` spawn
- **Port**: 18789 (default)

**HTTP Client** (`openclaw-api.ts`):
- **Purpose**: Real-time data queries
- **Operations**: Get agents, fetch logs, system status
- **Implementation**: Axios REST client
- **Base URL**: `http://127.0.0.1:18789`

### Integration Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    Mission Control App                        │
│                                                               │
│  ┌────────────────┐              ┌─────────────────────┐    │
│  │ OpenClawCLI    │              │  OpenClawAPI        │    │
│  │                │              │                     │    │
│  │ checkInstalled()│              │ checkHealth()      │    │
│  │ startGateway() │              │ getAgents()        │    │
│  │ stopGateway()  │              │ getTasks()         │    │
│  │                │              │ getAgentLogs()     │    │
│  └───────┬────────┘              └──────────┬──────────┘    │
│          │                                  │                │
└──────────┼──────────────────────────────────┼────────────────┘
           │                                  │
           │ Spawn Process                    │ HTTP Requests
           │ (openclaw gateway)               │ (REST API)
           │                                  │
    ┌──────▼──────────────────────────────────▼──────┐
    │         OpenClaw Gateway Service               │
    │         (Port 18789)                           │
    │                                                │
    │  ┌──────────────────────────────────────────┐ │
    │  │  REST API Endpoints                      │ │
    │  │  - GET /health                           │ │
    │  │  - GET /api/agents                       │ │
    │  │  - GET /api/tasks                        │ │
    │  │  - GET /api/agents/:id/logs              │ │
    │  └──────────────────────────────────────────┘ │
    │                                                │
    │  ┌──────────────────────────────────────────┐ │
    │  │  OpenClaw Agent Runtime                  │ │
    │  │  - Agent orchestration                   │ │
    │  │  - Task execution                        │ │
    │  │  - Log streaming                         │ │
    │  └──────────────────────────────────────────┘ │
    └────────────────────────────────────────────────┘
```

### Lifecycle Management

**Gateway Startup**:
1. User clicks "Start OpenClaw" button
2. `AGENTS_START` IPC handler invoked
3. Check if CLI installed: `openclawCLI.checkInstalled()`
4. Spawn gateway process: `spawn('openclaw', ['gateway', '--port', '18789'])`
5. Wait 2 seconds for initialization
6. HTTP client attempts health check: `openclawAPI.checkHealth()`
7. Update UI connection status

**Gateway Shutdown**:
1. App close event triggered
2. `before-quit` Electron lifecycle hook
3. Kill gateway process: `gatewayProcess.kill()`
4. Wait for graceful exit
5. Close SQLite database
6. Quit application

### Error Handling

```typescript
// CLI not installed
if (!await openclawCLI.checkInstalled()) {
  return {
    success: false,
    error: 'OpenClaw CLI not found. Please install OpenClaw first.'
  };
}

// HTTP connection failure
try {
  const response = await openclawAPI.checkHealth();
  return { success: true, data: { connected: response } };
} catch (error) {
  return {
    success: false,
    error: 'Cannot connect to OpenClaw gateway'
  };
}
```

## Design System Reference

### Color Palette

```javascript
// tailwind.config.js
colors: {
  'bg-primary': '#0a0a0a',      // True black background
  'bg-secondary': '#171717',    // Elevated surfaces
  'bg-tertiary': '#262626',     // Cards, modals

  'accent-cyan': '#06b6d4',     // Info, links
  'accent-green': '#10b981',    // Success, idle agents
  'accent-purple': '#a855f7',   // Working agents
  'accent-red': '#ef4444',      // Errors, urgent tasks
  'accent-yellow': '#f59e0b',   // Warnings, high priority

  'text-primary': '#fafafa',    // Main text
  'text-secondary': '#a3a3a3',  // Secondary text
  'text-muted': '#525252',      // Disabled, placeholders
}
```

### Typography

```javascript
fontFamily: {
  sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
  mono: ['Fira Code', 'Consolas', 'Monaco', 'monospace'],
}
```

### Component Patterns

**Card Layout**:
```css
.card {
  @apply bg-bg-secondary border border-neutral-800 rounded-lg p-4;
}
```

**Status Badge**:
```css
.badge-idle {
  @apply bg-accent-green/10 text-accent-green;
}
.badge-working {
  @apply bg-accent-purple/10 text-accent-purple;
}
.badge-error {
  @apply bg-accent-red/10 text-accent-red;
}
```

**Priority Colors**:
- **Low**: `text-secondary` (#a3a3a3)
- **Medium**: `accent-cyan` (#06b6d4)
- **High**: `accent-yellow` (#f59e0b)
- **Urgent**: `accent-red` (#ef4444)

## State Management

### Zustand Stores

**Agent Store**:
```typescript
interface AgentStore {
  agents: Agent[];
  isLoading: boolean;
  fetchAgents: () => Promise<void>;
  pauseAgent: (id: string) => Promise<void>;
  resumeAgent: (id: string) => Promise<void>;
}
```

**Task Store**:
```typescript
interface TaskStore {
  tasks: Task[];
  createTask: (task: Partial<Task>) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  moveTask: (id: string, status: TaskStatus, position: number) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
}
```

**Activity Store**:
```typescript
interface ActivityStore {
  activities: ActivityLogEntry[];
  subscribe: () => void;
  addActivity: (entry: ActivityLogEntry) => void;
}
```

### State Flow

```
User Action (UI)
    ↓
Component Handler
    ↓
Zustand Action
    ↓
IPC Call (Main Process)
    ↓
Database / OpenClaw API
    ↓
Response
    ↓
Update Zustand Store
    ↓
Re-render Components
```

## Security Considerations

### Context Isolation

- **Enabled**: `contextIsolation: true` in BrowserWindow
- **Node Integration**: Disabled (`nodeIntegration: false`)
- **Preload Script**: Only exposes whitelisted IPC APIs

### Preload Exposure

```typescript
// src/main/preload.ts
contextBridge.exposeInMainWorld('api', {
  agents: {
    list: () => ipcRenderer.invoke(IPC_CHANNELS.AGENTS_LIST),
    start: () => ipcRenderer.invoke(IPC_CHANNELS.AGENTS_START),
    // ...
  },
  tasks: {
    create: (data) => ipcRenderer.invoke(IPC_CHANNELS.TASKS_CREATE, data),
    // ...
  },
});
```

### Input Validation

- **Database**: Prepared statements (SQL injection prevention)
- **IPC**: TypeScript type checking, runtime validation
- **OpenClaw**: Sanitized CLI arguments, timeout limits

### File System Access

- **Database**: Restricted to `app.getPath('userData')`
- **No Arbitrary Reads**: Renderer cannot access file system
- **Logs**: Stored in application data directory only

## Performance Optimizations

### Database

- **WAL Mode**: Better concurrent read/write performance
- **Indexes**: Query optimization on frequently accessed columns
- **Synchronous API**: No callback overhead with better-sqlite3

### Rendering

- **Vite HMR**: Fast hot module replacement in development
- **Code Splitting**: Lazy loading for large components
- **Memoization**: React.memo for expensive renders
- **Virtual Scrolling**: For long activity feed lists

### IPC

- **Batch Operations**: Group related database queries
- **Debouncing**: Limit rapid IPC calls (e.g., drag operations)
- **Optimistic UI**: Update UI before IPC response

## Build & Distribution

### Development Build

```bash
npm run dev
```

- **Main**: TypeScript compiled with `tsc`
- **Renderer**: Vite dev server with HMR
- **Watch Mode**: Auto-recompilation on file changes

### Production Build

```bash
npm run build
```

- **Main**: Compiled to `dist/main/`
- **Renderer**: Optimized bundle in `dist/renderer/`
- **Minification**: Terser for JavaScript
- **Tree Shaking**: Unused code removal

### Packaging

```bash
npm run package:win
```

**electron-builder Configuration** (`electron-builder.yml`):
- **App ID**: `com.openclaw.missioncontrol`
- **Product Name**: OpenClaw Mission Control
- **Installer**: NSIS (Windows)
  - Custom install location
  - Desktop shortcut
  - Start menu shortcut
- **Output**: `release/OpenClaw Mission Control Setup X.X.X.exe`

### Platform Support

**Current**: Windows x64
**Planned**: macOS (dmg), Linux (AppImage, deb)

## Testing Strategy

### Unit Tests
- **Main Process**: Jest for database, IPC handlers
- **Renderer**: React Testing Library for components

### Integration Tests
- **IPC**: Test main ↔ renderer communication
- **OpenClaw**: Mock CLI and API responses

### E2E Tests
- **Playwright**: Full application workflows
- **Scenarios**: Agent management, task CRUD, drag-drop

## Deployment Checklist

- [ ] Update version in `package.json`
- [ ] Run `npm run build` and verify output
- [ ] Test packaged app (`npm run package:win`)
- [ ] Check OpenClaw CLI integration
- [ ] Verify database migrations
- [ ] Test installer on clean Windows machine
- [ ] Sign executable (code signing certificate)
- [ ] Upload to release artifacts
- [ ] Update documentation

## Future Enhancements

### Architecture Improvements
- **Multi-window Support**: Separate windows for agents/tasks
- **Worker Threads**: Background processing for heavy operations
- **WebSockets**: Real-time event streaming from OpenClaw
- **Plugin System**: Extensible architecture for custom modules

### Performance
- **IndexedDB**: Client-side caching for faster loads
- **Pagination**: Lazy load tasks/activities
- **Service Worker**: Offline support

### Features
- **Theming**: Dark/light mode toggle
- **Keyboard Shortcuts**: Power-user navigation
- **Export/Import**: Backup and restore data
- **Multi-language**: i18n support

---

**Last Updated**: February 2026
**Architecture Version**: 1.0.0
