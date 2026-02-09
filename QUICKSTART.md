# OpenClaw Mission Control Desktop - Quick Start

## Installation Complete! ✅

The OpenClaw Mission Control Desktop application has been successfully set up with:
- ✅ Electron main process (Node.js backend)
- ✅ React frontend with Tailwind CSS
- ✅ SQLite database for local state
- ✅ OpenClaw CLI and API integration
- ✅ All components built and compiled

## Prerequisites

Before running the app, ensure you have:
1. **Node.js 20+** installed
2. **OpenClaw CLI** installed and available in PATH
   - Test by running: `openclaw --version`
   - If not installed, follow OpenClaw installation instructions

## Running the Application

### Development Mode (Recommended for testing)

```bash
# Start the application in development mode
npm run dev
```

This will:
- Start Vite dev server for frontend (http://localhost:5173)
- Compile and run Electron main process
- Open the application window with hot-reload enabled

### Production Build

```bash
# Build everything
npm run build

# Package as Windows executable
npm run package:win
```

The packaged `.exe` will be in the `release/` directory.

## First Run

When you first start the application:

1. **Check Connection Status**
   - Look at the header for the system status indicator
   - Green = OpenClaw gateway running
   - Red = Not connected

2. **Start OpenClaw Gateway**
   - If disconnected, click "Start Gateway" button in the header
   - Or manually run: `openclaw gateway --port 18789`

3. **Create Your First Task**
   - Click "New Task" button in the Kanban board
   - Fill in title, description, priority, tags
   - Assign to an agent (if any available)
   - Task will appear in the "Inbox" column

4. **Manage Tasks**
   - Drag tasks between columns: Inbox → Assigned → In Progress → Review → Done
   - Click a task card to edit details
   - Task transitions will appear in the Activity Feed

## Application Layout

```
┌─────────────────── Header ───────────────────────┐
│  Logo  |  OpenClaw Mission Control  |  Status    │
├──────────┬─────────────────────────┬──────────────┤
│  Agent   │   Kanban Board          │  Activity    │
│  Roster  │   (5 columns)           │  Feed        │
│  (240px) │   - Inbox               │  (320px)     │
│          │   - Assigned            │              │
│          │   - In Progress         │  Live events │
│          │   - Review              │  and logs    │
│          │   - Done                │              │
└──────────┴─────────────────────────┴──────────────┘
```

## Troubleshooting

### OpenClaw Not Found
```bash
# Install OpenClaw first, then verify:
openclaw --version
```

### Port 18789 Already in Use
```bash
# Kill existing process on port 18789:
netstat -ano | findstr :18789
taskkill /PID <PID> /F
```

### Database Issues
The SQLite database is created at:
```
C:\Users\<YourUser>\AppData\Roaming\openclaw-mission-control-desktop\database\mission-control.db
```

To reset, simply delete this file and restart the app.

### Build Errors
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
npm run build
```

## Next Steps

1. **Add Mock Agents** (for testing without OpenClaw):
   - Open `src/main/database/schema.sql`
   - Add mock agent INSERT statements

2. **Customize UI**:
   - Edit `src/renderer/styles/globals.css` for theme changes
   - Modify components in `src/renderer/components/`

3. **Configure OpenClaw Integration**:
   - Update API endpoints in `src/main/integrations/openclaw-api.ts`
   - Adjust CLI commands in `src/main/integrations/openclaw-cli.ts`

## Documentation

- **README.md** - Full project documentation
- **ARCHITECTURE.md** - Technical architecture details

## Support

For issues or questions:
- Check OpenClaw documentation
- Review the ARCHITECTURE.md file
- Examine the application logs in the Electron DevTools console

---

**Enjoy your OpenClaw Mission Control experience!** 🚀
