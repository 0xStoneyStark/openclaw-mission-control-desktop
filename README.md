# OpenClaw Mission Control Desktop

> AI Agent Management Interface - Desktop application for orchestrating and monitoring OpenClaw agents

## Overview

OpenClaw Mission Control Desktop is a professional desktop application for managing AI agents powered by the OpenClaw framework. Built with Electron, React, and TypeScript, it provides a modern, real-time interface for agent orchestration, task management, and system monitoring.

## Features

### Agent Management
- **Agent Roster**: View and monitor all active agents in your system
- **Real-time Status**: Track agent states (idle, working, paused, error)
- **Control Panel**: Start, pause, and resume agents with a single click
- **Activity Tracking**: Monitor last activity timestamps for each agent

### Mission Control (Kanban Board)
- **Visual Task Management**: Drag-and-drop Kanban board with 5 stages
  - Inbox: New tasks awaiting assignment
  - Assigned: Tasks allocated to agents
  - In Progress: Active work items
  - Review: Tasks pending review
  - Done: Completed work
- **Task Properties**: Title, description, priority, tags, and agent assignment
- **Priority Levels**: Low, Medium, High, Urgent with color coding
- **Smart Positioning**: Automatic task ordering and position management

### Live Feed
- **Activity Stream**: Real-time feed of all system events
- **Event Types**: Agent actions, task transitions, errors, and decisions
- **Rich Metadata**: Detailed context for each activity
- **Timestamp Tracking**: Precise activity logging with SQLite backend

### System Integration
- **Hybrid Architecture**: Combines OpenClaw CLI and HTTP API
- **Gateway Management**: Auto-start OpenClaw gateway service
- **Health Monitoring**: Connection status and system diagnostics
- **Local Database**: SQLite for reliable offline-first operation

## Prerequisites

- **Node.js**: Version 20 or higher
- **OpenClaw CLI**: Must be installed and accessible in PATH
  - Install OpenClaw: Follow instructions at [OpenClaw documentation](https://github.com/openclaw)
  - Verify installation: `openclaw --version`
- **Windows**: Currently optimized for Windows (cross-platform support planned)

## Installation

### Clone and Install

```bash
# Clone the repository
git clone https://github.com/your-org/openclaw-mission-control-desktop.git
cd openclaw-mission-control-desktop

# Install dependencies
npm install
```

### Verify OpenClaw Installation

```bash
# Check if OpenClaw CLI is installed
openclaw --version

# Test OpenClaw gateway
openclaw gateway --help
```

## Development

### Running in Development Mode

```bash
# Start development server (Vite + Electron)
npm run dev
```

This command starts:
- Vite dev server on `http://localhost:5173` (hot reload enabled)
- Electron window with DevTools open
- File watchers for automatic recompilation

### Project Structure

```
openclaw-mission-control-desktop/
├── src/
│   ├── main/                 # Electron main process
│   │   ├── database/         # SQLite setup and schema
│   │   ├── integrations/     # OpenClaw CLI & API clients
│   │   ├── ipc/              # IPC handlers (agents, tasks, logs)
│   │   ├── index.ts          # Main entry point
│   │   └── preload.ts        # Context bridge
│   ├── renderer/             # React UI
│   │   ├── components/       # React components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── store/            # Zustand state management
│   │   ├── styles/           # Global CSS
│   │   └── App.tsx           # Root component
│   └── shared/               # Shared TypeScript types
├── database/                 # Database migrations
├── build/                    # Build resources (icons, etc.)
├── dist/                     # Compiled output
└── release/                  # Packaged installers
```

## Building

### Build for Production

```bash
# Build main and renderer processes
npm run build
```

Output: `dist/main` and `dist/renderer`

### Package Application

```bash
# Package for Windows (NSIS installer)
npm run package:win
```

Output: `release/OpenClaw Mission Control Setup X.X.X.exe`

### Platform-Specific Builds

```bash
# Generic packaging (uses electron-builder defaults)
npm run package
```

Packaging configuration is in `electron-builder.yml`:
- **App ID**: `com.openclaw.missioncontrol`
- **Product Name**: OpenClaw Mission Control
- **Windows**: NSIS installer with desktop shortcut
- **Icon**: `build/icon.ico`

## Usage

### Starting the Application

1. **Launch**: Double-click the installed application or run `npm run dev` in development
2. **System Check**: The app automatically checks OpenClaw connectivity
3. **Start Gateway**: Click "Start OpenClaw" if gateway is not running
4. **Monitor Agents**: View agent roster in the top section
5. **Manage Tasks**: Use the Kanban board to create and organize tasks
6. **Watch Live Feed**: Monitor real-time activity in the bottom panel

### Creating Tasks

1. Click "New Task" or press `+` in any Kanban column
2. Fill in task details:
   - **Title**: Brief description (required)
   - **Description**: Detailed context (optional)
   - **Priority**: Low / Medium / High / Urgent
   - **Tags**: Comma-separated labels
   - **Agent**: Assign to specific agent (optional)
3. Click "Create Task"

### Managing Agents

- **Start Gateway**: Launches OpenClaw gateway on port 18789
- **Pause Agent**: Temporarily halt agent activity
- **Resume Agent**: Restart paused agent
- **View Logs**: Click agent to see detailed activity logs

### Drag & Drop Tasks

- Drag tasks between columns to change status
- Reorder tasks within columns by priority
- Auto-save with optimistic UI updates

## Architecture

OpenClaw Mission Control uses a multi-process architecture:

### Main Process (Electron)
- **Database**: SQLite with better-sqlite3
- **IPC Handlers**: Agent, task, and log management
- **OpenClaw Integration**: CLI spawning and HTTP client
- **Window Management**: Create and manage app windows

### Renderer Process (React)
- **UI Components**: Radix UI primitives + custom components
- **State Management**: Zustand stores
- **Styling**: Tailwind CSS with custom design tokens
- **IPC Client**: Type-safe communication with main process

### OpenClaw Integration
- **CLI**: Spawn `openclaw gateway` subprocess
- **HTTP API**: Axios client for REST endpoints
- **Hybrid Approach**: CLI for lifecycle, API for data

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed technical documentation.

## Tech Stack

### Core
- **Electron** 28.2.1 - Desktop application framework
- **React** 18.2.0 - UI library
- **TypeScript** 5.3.3 - Type safety
- **Vite** 5.1.1 - Build tool with HMR

### State & Data
- **Zustand** 4.5.0 - Lightweight state management
- **better-sqlite3** 9.4.0 - Synchronous SQLite3 bindings
- **Axios** 1.6.7 - HTTP client

### UI Components
- **Radix UI** - Accessible component primitives
  - Dialog, Dropdown Menu, Select
- **@dnd-kit** 6.1.0 - Drag-and-drop functionality
- **Tailwind CSS** 3.4.1 - Utility-first styling

### Build Tools
- **electron-builder** 24.9.1 - Application packaging
- **concurrently** 8.2.2 - Run dev servers in parallel
- **PostCSS** 8.4.35 - CSS processing

## Design System

### Colors
- **Background**: True black theme (#0a0a0a, #171717, #262626)
- **Accents**: Cyan (#06b6d4), Green (#10b981), Purple (#a855f7)
- **Text**: White (#fafafa), Gray (#a3a3a3), Muted (#525252)

### Typography
- **Sans**: Inter, -apple-system, BlinkMacSystemFont, Segoe UI
- **Mono**: Fira Code, Consolas, Monaco

### Spacing & Layout
- **Grid**: Auto-layout with Flexbox/Grid
- **Transitions**: 150ms fast animations
- **Borders**: Subtle dividers with neutral-800

## Troubleshooting

### OpenClaw Not Running

**Error**: "OpenClaw CLI not found"

**Solution**:
1. Install OpenClaw CLI: `npm install -g openclaw`
2. Verify PATH: `openclaw --version`
3. Restart terminal and application

### Port Conflicts

**Error**: "Gateway failed to start - port 18789 in use"

**Solution**:
1. Check running processes: `netstat -ano | findstr :18789`
2. Kill process or use different port
3. Modify `openclaw-cli.ts` to use custom port

### Database Locked

**Error**: "Database is locked"

**Solution**:
1. Close all instances of the app
2. Delete `mission-control.db-wal` and `mission-control.db-shm`
3. Restart application

### Build Failures

**Error**: "Cannot find module 'electron'"

**Solution**:
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Windows Defender SmartScreen

**Warning**: "Windows protected your PC"

**Solution**:
1. Click "More info"
2. Click "Run anyway"
3. Note: This appears for unsigned apps. Code signing certificate can be added for production.

## Development Tips

### Hot Reload
- Renderer: Changes auto-reload with Vite HMR
- Main Process: Requires app restart (`npm run dev` again)

### DevTools
- Press `Ctrl+Shift+I` (Windows) or `Cmd+Option+I` (macOS)
- Main process debugging: Use `--inspect` flag

### Database Inspection
```bash
# Open database with SQLite CLI
sqlite3 %APPDATA%/openclaw-mission-control-desktop/database/mission-control.db

# View schema
.schema

# Query agents
SELECT * FROM agents;
```

### IPC Debugging
- Check `shared/types.ts` for channel names
- Use `console.log` in IPC handlers (main process console)
- Monitor IPC in renderer DevTools console

## License

MIT License - see [LICENSE](./LICENSE) file for details

## Credits

Built with by the OpenClaw Team

**Contributors**:
- Core Team: Agent orchestration and system design
- Community: Feature requests and bug reports

## Roadmap

- [ ] Cross-platform support (macOS, Linux)
- [ ] Multi-agent collaboration workflows
- [ ] Plugin system for custom integrations
- [ ] Performance metrics dashboard
- [ ] Export task data (JSON, CSV)
- [ ] Dark/Light theme toggle
- [ ] Agent configuration UI
- [ ] Task templates and automation

## Support

- **Issues**: [GitHub Issues](https://github.com/your-org/openclaw-mission-control-desktop/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-org/openclaw-mission-control-desktop/discussions)
- **Documentation**: [Wiki](https://github.com/your-org/openclaw-mission-control-desktop/wiki)

---

**Version**: 1.0.0
**Last Updated**: February 2026
