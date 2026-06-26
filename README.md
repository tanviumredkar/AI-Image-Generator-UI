# Imagiq — AI Image Generator (UI) ✨

## 📁 Project Information

| Field | Details |
|-------|---------|
| **Intern ID** | CITS2341 |
| **Full Name** | Tanvi Bapurao Umredkar |
| **Number of Weeks** | 4 Weeks |
| **Project Name** | AI Image Generator UI |
| **Project Scope** | A compact, client-side UI for generating AI images using Pollinations (image.pollinations.ai). Enter a text prompt, pick a style and size, and the app fetches a generated image and displays it in a canvas panel. |

---

## 💡 Project Overview

A compact, client-side UI for generating AI images using Pollinations (image.pollinations.ai). Enter a text prompt, pick a style and size, and the app fetches a generated image and displays it in a canvas panel.

## ▶️ Demo

- Open `index.html` in your browser and try a prompt such as "golden retriever playing in a field".

## ✨ Features

- 📝 Prompt-based image generation using Pollinations API (no server required).
- 🎨 Style presets (photo, anime, watercolor, oil paint, sketch, pixel, 3D render).
- 📐 Size presets (square, landscape, portrait).
- 🕘 Session history with quick previews.
- ⬇️ Download generated image and regenerate option.
- ⌨️ Keyboard shortcut: Ctrl/Cmd + Enter to generate.

## ⚙️ How it works

1. The UI builds a prompt string from the textarea plus the selected style.
2. It forms a Pollinations URL: `https://image.pollinations.ai/prompt/{encodedPrompt}?width={w}&height={h}&seed={seed}&nologo=true`.
3. An `Image` object is preloaded; on success the image is shown and added to the session history.

Note: images are requested directly from Pollinations (CORS depends on the remote service). No API key is required for this flow.

## 🧭 Usage

1. Open the project folder in your file manager and open `index.html` in a modern browser (Chrome/Firefox/Edge).
2. Type a descriptive prompt in the textbox.
3. (Optional) Choose a style and size from the sidebar.
4. Click the generate button or press `Ctrl/Cmd + Enter`.
5. Click the generated preview to view in the canvas; use Download to save the image.

## 🛠 Notes & Troubleshooting

- If images fail to load, try regenerating (the UI will retry) or rephrase the prompt.
- If your browser blocks mixed content or cross-origin requests, run a local static server (e.g., `npx http-server` or `python -m http.server`) and open `http://localhost:8080`.

## 🧰 Technology Used

- **HTML5** — Markup and semantic structure (`index.html`).
- **CSS3** — Styling, responsive layout using Flexbox and CSS Grid (`style.css`).
- **JavaScript (ES6)** — Client-side logic for prompt handling, image loading, and UI interactions (`script.js`).
- **Pollinations** — Remote image generation service used via direct image URLs (`image.pollinations.ai`).

## 🧩 Project Structure

```
AI Image Generator UI/
├─ index.html         # Application shell and UI
├─ style.css          # Styling and responsive layout
├─ script.js          # Client-side logic and interactions
└─ README.md          # Project documentation
```

## ▶️ How to Run (local)

1. Quick (no server): open `index.html` directly in a modern browser (Chrome/Firefox/Edge).

2. Recommended: run a local static server to avoid possible CORS or mixed-content issues.

Node (http-server):

```bash
npx http-server -c-1 .
```

Python 3 built-in server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser and use the UI.

## 🛠 Development

- No build tools required — edit the `.html`, `.css`, and `.js` files directly. Reload the browser to see changes.


