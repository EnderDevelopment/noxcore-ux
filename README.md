# NoxCoreUX — A Simple, Usability-First Control Interface

NoxCoreUX is an open source web-based control interface (dashboard UI) designed around strict usability rules: a simple main menu with clear icons, a consistent page structure, smart defaults that work immediately, safe actions with clear feedback messages, easy navigation with keyboard shortcuts, and no feature overload. It is a lightweight dashboard for managing modules and settings, built with plain HTML, CSS, and vanilla JavaScript — no dependencies, no build step, no framework.

## Install

1. Download or clone the repository.
2. You get three files: `index.html`, `styles.css`, and `app.js`. Keep them in the same folder.
3. No installation, bundler, or package manager is needed. Open `index.html` directly in a modern browser, or serve the folder with any static file server, for example:
   - `python3 -m http.server 8080` then visit `http://localhost:8080`, or
   - `npx serve .`

## Use

1. Open `index.html` in your browser. The Dashboard appears immediately with live stats (active modules, session uptime) and quick actions (Restart core, Reload modules, Export settings).
2. Navigate using the sidebar: Dashboard, Modules, Settings, About. On desktop the sidebar is always visible; on small screens use the menu button. You can also press keys `1`–`4` to switch pages.
3. In Modules, toggle each module with its switch. Required modules are locked and cannot be disabled. Each change is confirmed with a toast message and saved to local storage.
4. In Settings, change the display name, enable Reduce motion or Compact mode, then press Save. Use Reset to defaults to restore the original smart defaults at any time.
5. Use Export settings in the Dashboard to save a snapshot of your current state to local storage.

All data is stored locally in your browser via `localStorage`; nothing is sent to any server.

---

More open source project projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/ec066f5c-1f4f-4c03-ab7d-6748b20aa52b?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=ec066f5c-1f4f-4c03-ab7d-6748b20aa52b
