const root = document.documentElement;
const nav = document.getElementById("notes");
const main = document.querySelector("main");
const notes = [...main.querySelectorAll("article")];
const siteTitle = document.title;

/* Note list, built from the articles in index.html */
const formatDate = (iso) =>
  new Date(`${iso}T00:00`).toLocaleDateString("en-US", { dateStyle: "medium" });

function element(tag, text = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

function addGroup(name, group) {
  if (!group.length) return;
  const list = element("ul");
  for (const note of group) {
    const date = formatDate(note.dataset.date);
    const time = element("time", date);
    time.dateTime = note.dataset.date;
    note.prepend(time);

    const link = element("a");
    link.href = `#${note.id}`;
    const preview = note.querySelector("p")?.textContent.trim() ?? "";
    link.append(
      element("strong", note.querySelector("h2").textContent),
      element("small", `${date}\u2003${preview}`),
    );
    const item = element("li");
    item.append(link);
    list.append(item);
  }
  nav.append(element("h2", name), list);
}

addGroup("Pinned", notes.filter((note) => "pinned" in note.dataset));
addGroup("Notes", notes.filter((note) => !("pinned" in note.dataset)));

/* The URL decides what is open: #about opens a note, #notes the mobile list. */
const isMobile = matchMedia("(max-width: 700px)");
let openNote;

function route({ moveFocus = false } = {}) {
  const id = location.hash.slice(1);
  const showList = id === "notes";
  // Going back to the list keeps the last note open.
  openNote =
    notes.find((note) => note.id === id) || (showList && openNote) || notes[0];

  for (const note of notes) note.classList.toggle("open", note === openNote);
  document.body.classList.toggle("show-list", showList);

  let currentLink;
  for (const link of nav.querySelectorAll("a")) {
    if (link.hash === `#${openNote.id}`) {
      link.setAttribute("aria-current", "page");
      currentLink = link;
    } else {
      link.removeAttribute("aria-current");
    }
  }

  const heading = openNote.querySelector("h2");
  document.title = `${heading.textContent} · ${siteTitle}`;
  main.scrollTop = 0;

  // On mobile the clicked link disappears, so focus has to follow the view.
  if (moveFocus && isMobile.matches) {
    heading.tabIndex = -1;
    (showList ? currentLink : heading).focus();
  }
}

addEventListener("hashchange", () => route({ moveFocus: true }));
route();

/* Links to other sites open in a new tab; links between notes do not. */
for (const link of main.querySelectorAll('a[href^="http"]')) {
  link.target = "_blank";
  link.rel = "noopener";
}

/* Play YouTube videos on the page. Nothing loads from YouTube before the click.
   YouTube blocks players on file:// pages, so there the link just opens YouTube. */
for (const cover of document.querySelectorAll("a[data-youtube]")) {
  cover.addEventListener("click", (event) => {
    if (location.protocol === "file:" || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const player = element("iframe");
    player.className = "embed";
    player.title = cover.querySelector("img").alt;
    player.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    player.referrerPolicy = "strict-origin-when-cross-origin";
    player.src = `https://www.youtube-nocookie.com/embed/${cover.dataset.youtube}?autoplay=1`;
    cover.replaceWith(player);
    player.focus();
  });
}

/* Photos open larger in a pop-up. The alt text is also the caption. */
const popup = element("dialog");
popup.className = "photo-popup";
popup.setAttribute("aria-labelledby", "photo-caption");
popup.innerHTML = `
  <form method="dialog">
    <button aria-label="Close photo">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>
  </form>
  <figure>
    <img alt="" />
    <figcaption id="photo-caption"></figcaption>
  </figure>`;
document.body.append(popup);

for (const photo of document.querySelectorAll(".photo")) {
  const button = element("button");
  button.type = "button";
  button.className = "photo-button";
  button.setAttribute("aria-haspopup", "dialog");
  photo.replaceWith(button);
  button.append(photo);
  button.addEventListener("click", () => {
    popup.querySelector("img").src = photo.src;
    popup.querySelector("figcaption").textContent = photo.alt;
    popup.showModal();
  });
}

// A click outside the photo closes it, and so does the Back button.
popup.addEventListener("click", (event) => {
  if (event.target === popup) popup.close();
});
addEventListener("hashchange", () => popup.close());

/* Theme: follows the system until the visitor chooses. */
const toggle = document.querySelector(".theme-toggle");
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const isDark = () =>
  root.dataset.theme ? root.dataset.theme === "dark" : systemDark.matches;

function labelToggle() {
  const label = `Switch to ${isDark() ? "light" : "dark"} mode`;
  toggle.setAttribute("aria-label", label);
  toggle.title = label;
}

toggle.addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch {}
  labelToggle();
});
systemDark.addEventListener("change", labelToggle);
labelToggle();
