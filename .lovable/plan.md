
# Desktop App with Electron

## Overview
Transform the Golden Goat Albania web application into a desktop executable (.exe) using Electron. The app will run as a native Windows application while still connecting to the Lovable Cloud backend.

## What You'll Get
- A standalone Windows application (.exe installer)
- Native desktop window with menu bar
- Works offline for cached content
- Same functionality as the web app

## Implementation Steps

### Step 1: Add Electron Dependencies
Add the following packages to your project:
- `electron` - The core framework
- `electron-builder` - For creating installers
- `concurrently` - For running multiple processes
- `wait-on` - For waiting on the dev server

### Step 2: Create Electron Main Process
Create the main Electron entry point that:
- Opens a browser window with your app
- Sets up proper window dimensions (1200x800)
- Handles the app lifecycle (ready, close, activate)
- Loads either the dev server or production build

### Step 3: Create Preload Script
Create a secure preload script that:
- Exposes safe APIs to the renderer
- Handles communication between main and renderer processes

### Step 4: Configure Electron Builder
Set up the build configuration for:
- Windows target (.exe installer using NSIS)
- App metadata (name, icon, version)
- File associations and shortcuts

### Step 5: Update Package Scripts
Add new npm scripts:
- `electron:dev` - Run in development mode
- `electron:build` - Build the production app
- `electron:pack` - Create unpacked build for testing

---

## Technical Details

### File Structure
```text
project/
├── electron/
│   ├── main.ts          # Main process entry
│   ├── preload.ts       # Preload script
│   └── tsconfig.json    # TypeScript config for Electron
├── electron-builder.json # Build configuration
└── package.json         # Updated with Electron scripts
```

### Build Requirements (Local Machine)
To build the .exe, you'll need to:
1. Export the project to GitHub
2. Clone it to your local machine
3. Run `npm install`
4. Run `npm run electron:build`

The build will create:
- `dist-electron/` - Compiled Electron files
- `release/` - Windows installer (.exe)

### Window Configuration
- Default size: 1200x800 pixels
- Minimum size: 800x600 pixels
- Title: "Golden Goat Albania"
- Uses your existing PWA icon

---

## Limitations & Considerations

1. **Build Location**: The .exe can only be built on your local machine, not in Lovable
2. **Signing**: For distribution, you may want to code-sign the app (requires a certificate)
3. **Updates**: Auto-updates can be added later using `electron-updater`
4. **File Size**: The app will be ~100-150MB due to bundled Chromium
