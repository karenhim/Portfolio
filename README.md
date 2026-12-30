# Karen's Notes

My personal site: a one-page link hub that looks and feels like Apple Notes.

**Live:** [karenhim.com](https://karenhim.com)

- Plain HTML, CSS and JavaScript. No framework, dependencies or build step.
- Two-pane layout on desktop, one pane at a time on mobile.
- Light and dark mode: follows the system until the visitor chooses.
- Keyboard accessible, and all notes stay readable without JavaScript.
- No requests to other sites until a visitor clicks a link or plays a video.

## Setup

You need Git and any static file server. There is nothing to install.

```bash
git clone <repository-url>
cd <repository-folder>
```

Start a local server with one of these:

| Tool | How | Address |
|---|---|---|
| VS Code | Install the Live Server extension, right-click `index.html`, **Open with Live Server** | `http://127.0.0.1:5501` |
| Python | `python -m http.server 5501` | `http://localhost:5501` |

Opening `index.html` directly also works, but YouTube blocks its player on `file://` pages. The video then opens on YouTube instead.

### Project structure

```text
index.html         All content: one <article> per note
script.js          Note list, routing, video player, theme toggle
style/styles.css   Colors, layout and both themes
*.jpg, *.png       Photo, video covers and favicon
```

### Editing content

Everything is in `index.html`. To add a note, copy an `<article>`:

```html
<article id="my-note" data-date="2026-12-30">
  <h2>💡 My note</h2>
  <p>The first paragraph becomes the preview in the list.</p>
</article>
```

The list entry, the date and the `#my-note` route are created automatically. Add `data-pinned` to show a note under "Pinned".

## Build and run for production

**There is no build step.** The files in this repository are the production files, so any static host can serve them.

The site is hosted on GitHub Pages:

1. In the repository, open **Settings → Pages**.
2. Choose **Deploy from a branch**, then `main` and `/ (root)`.
3. Enter the domain under **Custom domain**.
4. Turn on **Enforce HTTPS** once it is available.

Every push to `main` then updates the live site.

## Colors

Colors are CSS variables at the top of `style/styles.css`. Each one holds its light and dark value: `light-dark(#ffffff, #1e1e1e)`.

| Variable | Used for | Light | Dark |
|---|---|---|---|
| `--note-bg` | Open note background | `#ffffff` | `#1e1e1e` |
| `--list-bg` | Note list background | `#f4f4f5` | `#29292a` |
| `--text` | Main text | `#1d1d1f` | `#e8e8ea` |
| `--muted` | Dates, previews, icons | `#636368` | `#a5a5ab` |
| `--line` | Divider between panes | `#dcdcdf` | `#3b3b3d` |
| `--hover` | Hover background | `#e8e8ea` | `#353537` |
| `--selected` | Selected note | `#ffdc73` | `#725500` |
| `--selected-muted` | Preview in the selected note | `#5a4a17` | `#eadcb0` |
| `--link` | Links and focus outline | `#855b00` | `#ffcf40` |
| `--mark` | Highlighted text (`<mark>`) | `#fff0b8` | `#4b3b0b` |

Text colors meet the WCAG AA contrast ratio of 4.5:1 in both themes. `light-dark()` needs a browser from about mid-2024 or newer.

The font is the system font: San Francisco on Apple devices, Segoe UI on Windows.

## Pages and routing

There is one HTML page. The part of the URL after `#` decides which note is open, so every note can be linked to and the Back button works. No server configuration is needed.

| Route | Shows |
|---|---|
| `/` | The first note (Links) |
| `/#links` | 🔗 Links: videos and profiles |
| `/#about` | 🧑‍💻 About me |
| `/#notes` | The note list on mobile. On desktop the list is always visible. |
| Any other `#…` | The first note (Links) |

`route()` in `script.js` runs on load and on every `hashchange`. It opens the matching note, highlights it in the list and updates the page title.
