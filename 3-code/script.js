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

/* Galleries swipe without JavaScript. This adds arrows, dots and announcements. */
function setUpGallery(gallery, onShow = () => {}) {
  const list = gallery.querySelector("ul");
  const slides = [...list.children];
  const captionOf = (index) => slides[index].querySelector("figcaption").textContent;
  const dots = element("div");
  dots.className = "dots";
  dots.setAttribute("aria-hidden", "true");
  dots.append(...slides.map(() => element("span")));
  const status = element("p");
  status.className = "visually-hidden";
  status.setAttribute("role", "status");
  let current = 0;

  function show(index) {
    current = index;
    [...dots.children].forEach((dot, i) => dot.classList.toggle("current", i === index));
    previous.setAttribute("aria-disabled", index === 0);
    next.setAttribute("aria-disabled", index === slides.length - 1);
    onShow(captionOf(index));
  }
  function jump(index) {
    show(index);
    list.scrollTo({ left: index * list.clientWidth, behavior: "instant" });
  }
  function step(by) {
    const target = current + by;
    if (!slides[target]) return;
    show(target);
    list.scrollTo({ left: target * list.clientWidth });
    status.textContent = `Photo ${target + 1} of ${slides.length}: ${captionOf(target)}`;
  }
  function arrow(name, label, by, path) {
    const button = element("button");
    button.type = "button";
    button.className = `arrow ${name}`;
    button.setAttribute("aria-label", label);
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" /></svg>`;
    button.addEventListener("click", () => step(by));
    return button;
  }
  const previous = arrow("previous", "Previous photo", -1, "m15 5-7 7 7 7");
  const next = arrow("next", "Next photo", 1, "m9 5 7 7-7 7");

  let settled;
  list.addEventListener("scroll", () => {
    clearTimeout(settled);
    settled = setTimeout(() => {
      if (list.clientWidth) show(Math.round(list.scrollLeft / list.clientWidth));
    }, 80);
  });

  show(0);
  gallery.prepend(previous, next);
  gallery.append(dots, status);
  return { jump, step, current: () => current };
}

/* Photos open in a lightbox. Photos from a gallery can be swiped there too.
   The alt text is also the caption. */
const popup = element("dialog");
popup.className = "photo-popup";
popup.innerHTML = `
  <form method="dialog">
    <button aria-label="Close photo">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>
  </form>
  <div class="gallery"></div>`;
document.body.append(popup);
let popupGallery; // only set when there is more than one photo
let afterClose = () => {};

function openPhotos(photos, start) {
  const list = element("ul");
  list.setAttribute("role", "list");
  for (const photo of photos) {
    const image = element("img");
    image.sizes = "100vw"; // larger than in the note, so the browser may pick a larger copy
    image.srcset = photo.srcset;
    image.src = photo.src;
    image.width = photo.getAttribute("width");
    image.height = photo.getAttribute("height");
    // A single photo is already described by the name of the dialog.
    image.alt = photos.length > 1 ? photo.alt : "";
    image.style.setProperty("--ratio", image.width / image.height);
    image.style.setProperty("--natural", `${image.width}px`);
    const caption = element("figcaption", photo.alt);
    caption.setAttribute("aria-hidden", "true");
    const figure = element("figure");
    figure.append(image, caption);
    const slide = element("li");
    slide.append(figure);
    list.append(slide);
  }
  const widest = (value) => Math.max(...photos.map(value));
  const width = (photo) => Number(photo.getAttribute("width"));
  const height = (photo) => Number(photo.getAttribute("height"));
  popup.style.setProperty("--ratio", widest((photo) => width(photo) / height(photo)));
  popup.style.setProperty("--natural", `${widest(width)}px`);
  popup.classList.toggle("many", photos.length > 1);

  const gallery = popup.querySelector(".gallery");
  gallery.replaceChildren(list);
  const nameDialog = (caption) => popup.setAttribute("aria-label", caption);
  nameDialog(photos[start].alt);
  popupGallery = photos.length > 1 ? setUpGallery(gallery, nameDialog) : undefined;
  popup.showModal();
  popupGallery?.jump(start);
}

function makeClickable(photo, open) {
  const button = element("button");
  button.type = "button";
  button.className = "photo-button";
  button.setAttribute("aria-haspopup", "dialog");
  photo.replaceWith(button);
  button.append(photo);
  button.addEventListener("click", open);
}

for (const gallery of main.querySelectorAll(".gallery")) {
  const controls = setUpGallery(gallery);
  const photos = [...gallery.querySelectorAll(".photo")];
  photos.forEach((photo, index) =>
    makeClickable(photo, () => {
      openPhotos(photos, index);
      // Afterwards, the note shows the photo that was viewed last.
      afterClose = () => {
        const last = popupGallery.current();
        controls.jump(last);
        photos[last].parentElement.focus({ preventScroll: true });
      };
    }),
  );
}
for (const photo of main.querySelectorAll(".photo")) {
  if (photo.closest(".gallery")) continue;
  makeClickable(photo, () => {
    openPhotos([photo], 0);
    afterClose = () => {};
  });
}

popup.addEventListener("close", () => afterClose());
popup.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") popupGallery?.step(-1);
  if (event.key === "ArrowRight") popupGallery?.step(1);
});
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
