# Humber PrintConnect - Mobile Prototype

A mid-fidelity, mobile-first iOS web prototype (sized for **iPhone 15 Plus: 430px × 932px**) modeled directly after the original hand-drawn wireframe sketches for Humber College North Campus students.

---

## 📱 Connected Wireframe Screens

### Screen 1 – Home
- **Humber PrintConnect** hero logo/title card
- Dynamic campus status overview (`17 Total`, `Available`, `In Use`, `Out of Order`)
- Stacked menu cards matching the wireframe sketch:
  1. **Find a Printer** → navigates to Screen 2
  2. **Report an Issue** → opens the individual printer reporting modal
  3. **Favorites** → opens saved favorite printers
  4. **Campus Compass** → opens Humber's official Campus Compass app listing in a new tab
- Bottom iOS tab bar (`Home`, `Printers`, `Map`, `Profile`)

### Screen 2 – Find a Printer
- Instant **Search bar** (filters locations and individual printers)
- Status filter pills (`All`, `Available`, `In Use`, `Out of Order`)
- Four campus locations matching the wireframe sketch, each showing printer status counts and total jobs waiting:
  1. **LRC2 (Library)** — 4 printers (`2 Available`, `1 In Use`, `1 Out of Order`, `0 Jobs Waiting`)
  2. **LRC3 (Library)** — 4 printers (`2 Available`, `1 In Use`, `1 Out of Order`, `5 Jobs Waiting`)
  3. **LRC4** — 4 printers (`2 Available`, `1 In Use`, `1 Out of Order`, `3 Jobs Waiting`)
  4. **Game Zone** — 5 printers (`2 Available`, `2 In Use`, `1 Out of Order`, `6 Jobs Waiting`)
- Each location includes a **Get Directions** button and navigates to Screen 3 when tapped.

### Screen 3 – Printer Availability
- Back navigation (`< Find a Printer`) and location title (e.g. `LRC3 (Library)`)
- Individual physical printers per location with clear color-coded status indicators and queue size:
  - Example (**LRC3 (Library)**): **Printer 1 – Available · Queue: 0 jobs**, **Printer 2 – In Use · Queue: 5 jobs**, **Printer 3 – Available · Queue: 0 jobs**
  - Example (**Game Zone**): 5 printers including **Printer 4 – Available · Queue: 0 jobs** and **Printer 5 – In Use · Queue: 4 jobs**
- Favorite star toggle, quick **Report** button, and tap-through to **Individual Printer Details**.

---

## ⚙️ Preserved Prototype Features

- **17 Physical Printers Across 4 Locations** managed via local JSON in `js/data.js` (`LRC2`: 4, `LRC3`: 4, `LRC4`: 4, `Game Zone`: 5).
- **Persistent Favorites (`localStorage`)**: Favorite printer IDs are saved in browser `localStorage` under `humber_printconnect_favorites` so starred printers remain saved after refreshing, closing, and reopening PrintConnect.
- **Dynamic Status Calculations** that update immediately when students report an issue.
- **Individual Printer Details View** (location, model, paper level bar, jobs waiting in queue, capabilities, notes).
- **Campus Compass Integration**:
  - Top-right header link & Home card open the official store listing (Google Play for Android / App Store for iOS) in a new tab.
  - Per-location **Get Directions** buttons and the bottom **Map** tab open a search guide for Campus Compass (no embedded map or fake live navigation claimed).
- **Simulated Data Notice**: Clear prototype disclaimer stating that all data is local filler content and not connected to live Humber College systems.

---

## 📂 Project Structure

```text
PrintConnect/
├── index.html          # Main HTML entry file (iPhone 15 Plus mobile shell & modals)
├── css/
│   └── style.css       # Clean iOS mid-fidelity stylesheet (430px x 932px frame)
├── js/
│   ├── data.js         # Local JSON data for 17 printers, 4 locations, profile & store links
│   └── app.js          # Plain Vanilla JS controlling the connected screens & interactions
└── README.md           # Documentation and guide
```

---

## 🚀 How to Test Locally

No build tools, npm packages, or servers are required:

1. Double-click [index.html](index.html) to open it directly in Chrome, Edge, Safari, or Firefox.
2. On desktop, the app renders cleanly inside an **iPhone 15 Plus (430px × 932px)** preview frame, or open DevTools (`F12` → `Ctrl+Shift+M`) to test in device emulation.
