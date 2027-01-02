# Karen's Notes

My personal site: a one-page link hub in the style of Apple Notes, with light and dark mode.
Notes are written in Markdown. [Eleventy](https://www.11ty.dev) turns them into one plain HTML page.

**Live:** [www.karenhim.com](https://www.karenhim.com)

## Where to edit

| I want to change | Go to |
|---|---|
| Text, links, notes | `1-notes/` |
| Photos, video covers, favicon | `2-images/` |
| Colors and layout | `3-code/styles.css` |
| Page frame, GitHub and LinkedIn logos | `3-code/index.njk` |
| Behavior | `3-code/script.js` |
| Picture sizes and quality | `3-code/images.js` |

## Writing a note

Create a file in `1-notes/`, for example `my-note.md`:

```markdown
---
title: 💡 My note
date: 2026-12-30
---

The first paragraph becomes the preview in the list.

## Heading

- [A link](https://example.com)

![This caption shows in the lightbox](photo.jpg)
```

- **Pictures:** put the file in `2-images/` and write only its name. Any size works, including iPhone HEIC photos. The build makes small WebP copies without location data and publishes only those.
- **Swipeable gallery:** write several pictures directly under each other, without empty lines between them.
- **Video covers:** `[![Description](cover.jpg)](https://www.youtube.com/watch?v=...)`
- **Numbered sections:** add `numbered: true` under the date. Headings get I., II., III. and II.1, II.2 automatically.
- **Pinned note:** add `pinned: true` under the date. Pinned notes come first, then the newest.

## Setup

The public repository holds only the finished site. These steps are for the private source repository.

You need Git and Node.js 20.9 or newer.

```bash
git clone <repository-url>
cd <repository-folder>
npm install
npm start
```

Open `http://localhost:5501`. The page reloads when you save.

## Build and run for production

```bash
npm run build
```

The finished site is in `_site/`. Any static host can serve it; this one is on GitHub Pages.

## Colors

Set at the top of `3-code/styles.css` as `light-dark(light, dark)`. Text meets WCAG AA contrast in both themes.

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
