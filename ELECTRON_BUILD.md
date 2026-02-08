# Building the Desktop App

This project is configured to build as a desktop application using Electron with **auto-updates** via GitHub Releases.

## Prerequisites

- Node.js 18+ installed on your local machine
- npm or yarn package manager
- A GitHub repository for publishing releases

## Build Steps

1. **Export the project to GitHub** (if not already done)
   - In Lovable, go to Settings → GitHub → Connect Project

2. **Clone the repository locally**
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
   cd YOUR_REPO
   ```

3. **Configure auto-updates**
   - Open `electron-builder.json`
   - Replace `YOUR_GITHUB_USERNAME` and `YOUR_REPO_NAME` with your actual values

4. **Install dependencies**
   ```bash
   npm install
   ```

5. **Build the production app**
   ```bash
   # First, build the web app
   npm run build
   
   # Then, compile Electron TypeScript
   npx tsc -p electron/tsconfig.json
   
   # Finally, package the app
   npx electron-builder --config electron-builder.json
   ```

6. **Find your installer**
   - The `.exe` installer will be in the `release/` folder

## Publishing Updates

To publish an update that users receive automatically:

1. **Bump the version** in `package.json`
2. **Build the app** (step 5 above)
3. **Create a GitHub Release**:
   ```bash
   # Option A: Use electron-builder's publish flag
   npx electron-builder --config electron-builder.json --publish always
   
   # Option B: Manually create a release on GitHub
   # Upload the files from release/ to a new GitHub Release
   ```
4. **Users will be notified** — the app checks for updates on launch and every 30 minutes

### GitHub Token for Publishing

To use `--publish always`, set a GitHub personal access token:
```bash
export GH_TOKEN=your_github_personal_access_token
npx electron-builder --config electron-builder.json --publish always
```

## Development Mode

To run the app in development mode:

```bash
# Terminal 1: Start the Vite dev server
npm run dev

# Terminal 2: Compile Electron and run
npx tsc -p electron/tsconfig.json
npx electron dist-electron/main.js
```

Or use concurrently:
```bash
npx concurrently "npm run dev" "npx wait-on http://localhost:8080 && npx tsc -p electron/tsconfig.json && npx electron dist-electron/main.js"
```

## Output

After building, you'll find:
- `dist/` - The built web app
- `dist-electron/` - Compiled Electron files
- `release/` - Windows installer (.exe), macOS app (.dmg), or Linux app (.AppImage)

## Auto-Update Behavior

- The app checks for updates **5 seconds after launch** and **every 30 minutes**
- Updates are downloaded automatically in the background
- Users are notified when an update is ready to install
- The update installs when the user clicks "Install & Restart" or on next app quit
- Updates are served from **GitHub Releases** on your repository

## Notes

- The app size will be ~100-150MB due to bundled Chromium
- For public distribution, consider code signing the app
- The `publish` config in `electron-builder.json` must match your GitHub repo