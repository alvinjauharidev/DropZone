<div align="center">

# Dropzone

### Visual Clipboard for Chrome

Drag, paste, and manage your images — all locally, zero cloud dependency.

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-a3e635?style=for-the-badge&logo=googlechrome&logoColor=white)](https://github.com/malvinjauhari/DropZone)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285f4?style=for-the-badge)](https://developer.chrome.com/docs/extensions/mv3/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)
[![Version](https://img.shields.io/badge/Version-1.1.0-a3e635?style=for-the-badge)](https://github.com/malvinjauhari/DropZone)
[![Bahasa Indonesia](https://img.shields.io/badge/Bahasa_Indonesia-READMEID-blue?style=for-the-badge&logo=googletranslate)](READMEID.md)

</div>

---

## What is Dropzone?

Dropzone is a lightweight Chrome extension that transforms your browser into a **visual clipboard**. Drop images, paste from clipboard, or pick files — all stored locally in your browser using IndexedDB. No server, no cloud, no sign-up.

---

## Features

| Feature | Description |
|---|---|
| **Drag & Drop** | Drop images directly onto the popup or dashboard |
| **Clipboard Paste** | Paste images with `Ctrl+V` anywhere in the UI |
| **File Picker** | Select one or multiple image files |
| **Gallery Dashboard** | Full-screen responsive gallery with card grid layout |
| **Lightbox Preview** | Full-screen image preview with metadata (dimensions, size, date) |
| **Multi-Select** | Bulk select images for batch download or delete |
| **Copy to Clipboard** | Copy any image back to clipboard as PNG |
| **Auto Download** | Optionally auto-download images to a local folder |
| **Floating Window** | Open as a separate resizable Chrome window |
| **Real-Time Sync** | Popup and dashboard stay in sync via BroadcastChannel |
| **Toast Notifications** | Instant feedback on every action |
| **25 MB Max** | Support for high-resolution images |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Platform | Chrome Extension (Manifest V3) |
| Language | Vanilla JavaScript (ES6+) |
| Storage | IndexedDB (unlimited) |
| Styling | Custom CSS with design system |
| Icons | Font Awesome 6.5 |

**Zero dependencies.** No npm, no bundler, no frameworks — just pure browser APIs.

---

## Installation

1. Open **Chrome** and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right)
3. Click **Load unpacked**
4. Select the **Pastein** project folder
5. Click the extension icon in your toolbar to start

> Requires Chrome 88+ with Manifest V3 support.

---

## Usage

### Popup Mode
Click the extension icon to open the dropzone popup. Drag, paste, or pick images. The 6 most recent images appear as thumbnails.

### Dashboard Mode
Click **Open Dashboard** to launch the full gallery in a new tab with:
- Responsive card grid
- Lightbox preview
- Multi-select for bulk actions
- Settings panel

### Floating Window
Use the **floating window** button to open Dropzone as a separate, resizable window that stays on top.

---

## Permissions

| Permission | Purpose |
|---|---|
| `unlimitedStorage` | Store unlimited images in IndexedDB |
| `clipboardWrite` | Copy images back to clipboard |
| `downloads` | Download images to local filesystem |

---

## Project Structure

```
DropZone/
├── manifest.json       # Chrome Extension manifest
├── popup.html          # Extension popup UI
├── popup.js            # Popup logic & event handlers
├── dashboard.html      # Full gallery page
├── dashboard.js        # Gallery logic, lightbox, multi-select
├── db.js               # IndexedDB layer, sync, utilities
├── style.css           # Design system & all UI styles
└── icons/              # Extension icons (16-512px)
```

---

## Development

No build step required. Edit files directly and reload the extension from `chrome://extensions/`.

### Local Development

```bash
# Clone the repo
git clone https://github.com/malvinjauhari/DropZone.git

# Load in Chrome
# 1. Go to chrome://extensions/
# 2. Enable Developer mode
# 3. Click "Load unpacked"
# 4. Select the cloned folder
```

### Codebase Overview

- **`db.js`** — IndexedDB wrapper with CRUD operations, BroadcastChannel sync, settings management, and utility formatters
- **`popup.js`** — Popup event handling for drag/drop, paste, file input, settings, and recent images display
- **`dashboard.js`** — Gallery rendering, lightbox modal, multi-select mode, bulk operations, and settings modal
- **`style.css`** — Complete design system with dark theme, glassmorphism, responsive grid, and animations

---

## Design System

| Token | Value | Usage |
|---|---|---|
| Background | `#0f172a` | Base dark surface |
| Accent | `#a3e635` | Primary actions & highlights |
| Danger | `#ef4444` | Delete & destructive actions |
| Surface | `#1e293b` | Cards & elevated elements |
| Border | `#334155` | Dividers & outlines |

---

## Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with care in Indonesia**

[![GitHub](https://img.shields.io/badge/GitHub-malvinjauhari-181717?style=for-the-badge&logo=github)](https://github.com/malvinjauhari)

</div>
