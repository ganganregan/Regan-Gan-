# Web Portfolio (VS Code Connected)

A sleek, dark-first developer portfolio built with vanilla HTML, CSS, and JavaScript — requiring zero Node.js or Python dependencies and pre-configured for VS Code.

## Project Structure

- `index.html` — Semantic page layout and sections
- `css/styles.css` — Dark/light theme tokens, responsive grid, animations
- `js/portfolio-data.js` — **Edit this file** to customize your name, bio, projects, skills, experience, and contact info
- `js/main.js` — Dynamic rendering, category filtering, search, project modal, and theme persistence
- `scripts/dev-server.ps1` — Zero-dependency PowerShell HTTP preview server for VS Code tasks
- `.vscode/` — Workspace settings, recommended extensions, build/preview tasks, and Edge/Chrome launch debug configs
- `portfolio.code-workspace` — Multi-root ready VS Code workspace file

## Using in VS Code

1. **Customize your content**: Open `js/portfolio-data.js` in VS Code and update `profile`, `projects`, `skillGroups`, and `experience`.
2. **Preview with VS Code Tasks** (works out of the box):
   - Press `Ctrl+Shift+B` to run **Start Portfolio Preview Server** on `http://localhost:5500`.
   - Or run `Tasks: Run Task` -> **Open Portfolio in Default Browser**.
3. **Debug in Browser**:
   - Press `F5` and choose **Launch Portfolio in Edge (Local Server)** or **Launch Portfolio in Chrome (Local Server)** to attach VS Code's debugger directly to your live site.
4. **Live Server Extension** (optional):
   - VS Code will prompt you to install the recommended extensions from `.vscode/extensions.json` (including `Live Server` and `Prettier`). Once installed, click **Go Live** in the bottom status bar for automatic browser reload on save.
