# Karen's Notes

My personal site: a one-page link hub in the style of Apple Notes, with light and dark mode.
Plain HTML, CSS and JavaScript, with no dependencies.

**Live:** [www.karenhim.com](https://www.karenhim.com)

## Where to edit

| I want to change | Go to |
|---|---|
| Text, links, notes | `index.html`, below "YOUR CONTENT STARTS HERE" |
| Photos, video covers, favicon | `1-images/` |
| Colors and layout | `2-code/styles.css` |
| Behavior | `2-code/script.js` |

`index.html` must stay at the top level for GitHub Pages.

**Add a note:** copy an `<article>` in `index.html`. Its list entry and URL are created automatically.

```html
<article id="my-note" data-date="2026-12-30">
  <h2>💡 My note</h2>
  <p>The first paragraph becomes the preview in the list.</p>
</article>
```

- `data-pinned` puts a note under "Pinned".
- `<img class="photo">` opens in a lightbox, with its `alt` text as the caption.

## Setup

```bash
git clone <repository-url>
cd <repository-folder>
python -m http.server 5501
```

Open `http://localhost:5501`, or use the Live Server extension in VS Code. Opening `index.html` directly works too, but YouTube videos then open on YouTube.

## Build and run for production

There is no build step: the files are served as they are. In **Settings → Pages**, choose **Deploy from a branch**, `main` and `/ (root)`. Every push to `main` then updates the live site.

## Colors

Set at the top of `2-code/styles.css` as `light-dark(light, dark)`. Text meets WCAG AA contrast in both themes.

| Variable | Used for | Light | Dark |
|---|---|---|---|
| `--note-bg` | Open note background | `#ffffff` | `#1e1e1e` |
| `--list-bg` | Note list background | `#f2f2f7` | `#29292a` |
| `--text` | Main text | `#000000` | `#e8e8ea` |
| `--muted` | Dates, previews, icons | `#636368` | `#a5a5ab` |
| `--line` | Divider between panes | `#c6c6c8` | `#3b3b3d` |
| `--hover` | Hover background | `#e5e5ea` | `#353537` |
| `--selected` | Selected note | `#ffd52e` | `#725500` |
| `--selected-muted` | Preview in the selected note | `#5a4a17` | `#eadcb0` |
| `--link` | Links and focus outline | `#8f6900` | `#ffcf40` |
| `--mark` | Highlighted text (`<mark>`) | `#fff0b8` | `#4b3b0b` |

## Pages and routing

One HTML page. The part after `#` decides which note is open.

| Route | Shows |
|---|---|
| `/` or `/#links` | 🔗 Links |
| `/#about` | 🧑‍💻 About me |
| `/#notes` | The note list (mobile) |
| Any other `#…` | The first note |
