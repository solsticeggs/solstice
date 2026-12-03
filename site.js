"use strict";

const pages = {
  index: ["Home", ""],
  roster: ["Roster", "Meet the players representing Solstice Esports."],
  foundation: ["Foundation", "Meet the people building Solstice Esports behind the scenes."],
  sponsors: ["Sponsors", "Explore Solstice Esports partnerships and partner codes."],
  contact: ["Contact Us", "Get in touch about partnerships, competition, or community."]
};
const page = document.body.dataset.page;
const email = "solsticeesportsofficial@gmail.com";
const socials = [
  ["TikTok", "https://www.tiktok.com/@solsticeggs", "tiktok"],
  ["YouTube", "https://www.youtube.com/@fearsct", "youtube"],
  ["X", "https://x.com/fearsct?s=11", "x"],
  ["Discord", "https://discord.gg/fearsct", "discord"]
];
const paths = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  search: 'M21 21l-4.4-4.4M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  close: 'm5 5 14 14M19 5 5 19',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  person: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  image: 'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M16 8h1',
  copy: 'M8 8h12v12H8zM16 4H4v12',
  tiktok: 'M13 3v12a4 4 0 1 1-4-4M13 3c1 4 4 5 7 5',
  youtube: 'M3 6h18v12H3zM10 9l5 3-5 3z',
  x: 'M4 3h4l12 18h-4zM20 3 4 21',
  discord: 'M8 5 4 7l-2 11 5 2 2-3m7-12 4 2 2 11-5 2-2-3M7 16c3 2 7 2 10 0M9 12v1m6-1v1M8 5c2 1 6 1 8 0'
};
const groups = {
  news: {count: 5, label: "News block", fields: {title: "Title", body: "News text"}},
  roster: {count: 6, label: "Player", fields: {name: "Name", handle: "Player handle", link1: "First profile URL", link2: "Second profile URL"}, image: "Profile photo"},
  foundation: {count: 6, label: "Foundation member", fields: {name: "Name", handle: "Member handle", link1: "Profile URL"}, image: "Profile photo"},
  sponsors: {count: 3, label: "Sponsor", fields: {name: "Name", body: "Description", code: "Sponsor code"}, image: "Banner image"}
};
const stats = ["Winnings", "Championship Qualifications", "Championship Wins", "Player Count"];
const defaults = {
  home: {
    established: "EST. January 1st 2027",
    about: "Solstice Esports is a competitive gaming organization built around preparation, teamwork, and respect for the game. We want to give players a place to improve together and give fans a team they can follow from practice to tournament day.",
    winnings: "", qualifications: "", wins: "", players: ""
  },
  contact: {intro: pages.contact[1]}
};
for (const [key, group] of Object.entries(groups)) {
  defaults[key] = Array.from({length: group.count}, () => ({
    ...Object.fromEntries(Object.keys(group.fields).map(field => [field, ""])),
    ...(group.image ? {image: ""} : {})
  }));
}

function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  node.append(...children.flat().filter(child => child != null));
  return node;
}
function icon(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const path = document.createElementNS(ns, "path");
  for (const [key, value] of Object.entries({
    viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.7",
    "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true"
  })) svg.setAttribute(key, value);
  path.setAttribute("d", paths[name]);
  svg.append(path);
  return svg;
}
function button(label, handler, className = "btn", ...children) {
  const node = element("button", {type: "button", class: className}, ...children);
  if (children.length) node.setAttribute("aria-label", label);
  else node.textContent = label;
  node.addEventListener("click", handler);
  return node;
}
function link(label, href, className = "", ...children) {
  return element("a", {href, class: className}, ...children, label);
}
function external(label, href, className, glyph) {
  const node = link(glyph ? "" : label, href, className, glyph ? icon(glyph) : null);
  if (glyph) node.setAttribute("aria-label", label);
  node.target = "_blank";
  node.rel = "noopener noreferrer";
  return node;
}
function safeURL(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}
function safeImage(value) {
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value) ? value : "";
}
function normalize(raw) {
  const merge = (original, extra) => Object.fromEntries(Object.entries(original).map(
    ([key, value]) => [key, typeof extra?.[key] === "string" ? extra[key] : value]
  ));
  return Object.fromEntries(Object.entries(defaults).map(([key, original]) => [
    key, Array.isArray(original)
      ? original.map((record, index) => merge(record, raw?.[key]?.[index]))
      : merge(original, raw?.[key])
  ]));
}
const storageKey = "solstice:" + new URL(".", location.href).pathname + ":draft";
const published = normalize(window.SOLSTICE_CONTENT);
let content = published;
let unlocked = false;
let showingDraft = false;

function readDraft() {
  try {
    const value = localStorage.getItem(storageKey);
    return value ? normalize(JSON.parse(value)) : null;
  } catch { return null; }
}

const header = document.querySelector("#header");
const main = document.querySelector("#main");
const footer = document.querySelector("#footer");
const navigation = document.querySelector("#navigation");
const search = document.querySelector("#search");
const admin = document.querySelector("#admin");
const status = document.querySelector("#status");
let messageTimer;
function notify(text) {
  status.textContent = text;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { status.textContent = ""; }, 3800);
}
function dialogHeader(dialog, title, id) {
  return element("div", {class: "dialog-top"},
    element("h2", {id}, title),
    button("Close " + title, () => dialog.close(), "btn icon-btn", icon("close"))
  );
}
for (const dialog of [navigation, search, admin]) {
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

function pageLinks(excludeHome = false, style = "") {
  return Object.entries(pages).filter(([key]) => !excludeHome || key !== "index").map(([key, [title]]) => {
    const node = link(title, key + ".html", style);
    if (key === page) node.setAttribute("aria-current", "page");
    return node;
  });
}
function brand() {
  return element("a", {class: "brand", href: "index.html"},
    element("img", {src: "assets/crest.png", alt: ""}),
    element("span", {}, "Solstice", element("span", {}, "Esports"))
  );
}
function mailLink() {
  return link("Email us", "mailto:" + email, "btn", icon("mail"));
}

header.append(element("div", {class: "wrap bar"}, brand(),
  element("div", {class: "actions"},
    button("Search site", openSearch, "btn", icon("search"), element("span", {class: "search-label"}, "Search")),
    button("Open navigation", () => navigation.showModal(), "btn", icon("menu"), "Menu")
  )
));
navigation.append(dialogHeader(navigation, "Menu", "nav-title"),
  element("nav", {"aria-label": "Main navigation"}, pageLinks()));
footer.append(element("div", {class: "wrap"},
  element("div", {class: "footer-grid"},
    element("div", {}, brand(), element("p", {class: "secondary"}, "Competitive gaming organization")),
    element("div", {}, element("h2", {}, "Explore"), element("nav", {class: "footer-links", "aria-label": "Footer navigation"}, pageLinks())),
    element("div", {}, element("h2", {}, "Connect"),
      element("div", {class: "actions"}, socials.map(([name, href, glyph]) => external(name, href, "btn icon-btn", glyph)), mailLink())
    )
  ),
  element("div", {class: "footer-end"},
    element("span", {}, "© 2027 Solstice Esports"),
    button("Admin Mode", openAdmin)
  )
));

function section(id, title, ...children) {
  return element("section", {class: "section wrap", id},
    element("h2", {class: "section-title"}, title), ...children);
}
function home() {
  const intro = element("section", {class: "hero"},
    element("div", {class: "wrap hero-inner"},
      element("div", {class: "hero-copy"},
        element("p", {class: "eyebrow"}, content.home.established),
        element("h1", {}, "Solstice ", element("span", {}, "Esports")),
        element("div", {class: "actions"},
          link("View roster", "roster.html", "btn primary"), link("Meet the foundation", "foundation.html", "btn"))
      ),
      element("div", {class: "orbit", "aria-hidden": "true"}, element("img", {src: "assets/crest.png", alt: ""}))
    )
  );
  const score = element("section", {class: "stats", id: "stats"}, element("div", {class: "wrap"},
    element("h2", {}, "Team Stats"), element("dl", {class: "stat-grid"},
      ["winnings", "qualifications", "wins", "players"].map((key, index) =>
        element("div", {class: "stat"}, element("dt", {}, stats[index]), element("dd", {}, content.home[key] || "—")))
    )
  ));
  const about = element("section", {class: "section wrap split", id: "about"},
    element("div", {}, element("h2", {}, "About Us"), element("p", {}, content.home.about),
      element("div", {class: "actions"}, pageLinks(true, "btn"))),
    element("img", {class: "brand-banner", src: "assets/banner.png", alt: "Solstice Esports wordmark", loading: "lazy"})
  );
  const news = section("news", "Latest News", element("div", {class: "grid news-grid"},
    content.news.map((item, index) => element("article", {class: "card card-body news", id: "news-" + (index + 1)},
      element("h3", {}, item.title || "News title"), element("p", {}, item.body || "No update yet.")
    ))
  ));
  main.append(intro, score, about, news);
}
function profileLink(label, url) {
  const href = safeURL(url);
  return href ? external(label, href, "btn") : element("button", {type: "button", class: "btn", disabled: ""}, label);
}
async function copyCode(code) {
  try {
    await navigator.clipboard.writeText(code);
    notify("Sponsor code copied.");
  } catch {
    notify("Clipboard unavailable. Select the code to copy it.");
  }
}
function cards() {
  const sponsor = page === "sponsors";
  const group = groups[page];
  const grid = element("div", {class: "grid"});
  content[page].forEach((item, index) => {
    const image = safeImage(item.image);
    const name = item.name || group.label + " name";
    const picture = element("div", {class: "photo" + (sponsor ? " sponsor" : "")},
      image ? element("img", {src: image, alt: name + (sponsor ? " banner" : " profile photo"), loading: "lazy"})
        : icon(sponsor ? "image" : "person"));
    const details = sponsor
      ? element("div", {class: "code-zone"},
          element("code", {}, item.code || "Code pending"),
          item.code ? button("Copy", () => copyCode(item.code), "btn", icon("copy"), "Copy")
            : element("button", {class: "btn", type: "button", disabled: ""}, icon("copy"), "Copy"))
      : element("div", {class: "actions"}, profileLink("Profile", item.link1),
          page === "roster" ? profileLink("Second profile", item.link2) : null);
    grid.append(element("article", {class: "card", id: page + "-" + (index + 1)}, picture,
      element("div", {class: "card-body"}, element("h3", {}, name),
        element("p", {}, sponsor ? (item.body || "Sponsor details pending.") : (item.handle || "Handle pending")), details)));
  });
  main.append(element("section", {class: "section wrap", "aria-label": pages[page][0] + " cards"}, grid));
}
function field(label, input) {
  return element("label", {class: "field"}, element("span", {}, label), input);
}
function contact() {
  const form = element("form", {class: "card form-panel", method: "post", action: "https://formspree.io/f/mljbqywk"},
    element("h2", {class: "section-title"}, "Send a message"),
    field("Name", element("input", {name: "name", autocomplete: "name", required: "", maxlength: "120"})),
    field("Email", element("input", {name: "email", type: "email", autocomplete: "email", required: ""})),
    field("Message", element("textarea", {name: "message", required: "", maxlength: "5000"})),
    element("button", {class: "btn primary", type: "submit"}, "Send message")
  );
  main.append(element("section", {class: "section wrap split contact"},
    element("div", {}, element("h2", {}, "Email Solstice"), element("p", {}, email), mailLink()), form));
}
function render() {
  main.replaceChildren();
  if (showingDraft) main.append(element("div", {class: "wrap draft-note"}, "Viewing unpublished edits in this tab."));
  if (page === "index") { home(); return; }
  main.append(element("section", {class: "hero subhero"}, element("div", {class: "wrap"},
    element("p", {class: "eyebrow"}, "Solstice Esports"),
    element("h1", {}, pages[page][0]),
    element("p", {}, page === "contact" ? content.contact.intro : pages[page][1])
  )));
  if (page === "contact") contact();
  else cards();
}

function openSearch() {
  const input = element("input", {type: "search", placeholder: "Search pages, news, people, and sponsors", autocomplete: "off"});
  const results = element("div", {class: "results", "aria-live": "polite"});
  const entries = [
    ...Object.entries(pages).map(([key, [title, description]]) => [title, key + ".html",
      key === "contact" ? [content.contact.intro, email, "email form"] : [description]]),
    ["About Us", "index.html#about", [content.home.about, content.home.established, "Solstice Esports"]],
    ["Team Stats", "index.html#stats", [...stats, content.home.winnings, content.home.qualifications, content.home.wins, content.home.players]],
    ["Latest News", "index.html#news", []]
  ];
  for (const [key, group] of Object.entries(groups)) {
    content[key].forEach((record, index) => {
      if (!Object.keys(group.fields).some(field => record[field])) return;
      const title = record.title || record.name || record.handle || group.label + " " + (index + 1);
      const file = key === "news" ? "index" : key;
      entries.push([title, file + ".html#" + key + "-" + (index + 1),
        [record.body, record.handle, record.code, pages[file][0]]]);
    });
  }
  const update = () => {
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    const matches = entries.filter(([name, , details]) =>
      terms.every(term => [name, ...details].join(" ").toLowerCase().includes(term)));
    results.replaceChildren(...(matches.length ? matches.map(([name, href]) => {
      const result = link(name, href);
      result.addEventListener("click", () => search.close());
      return result;
    }) : [element("p", {class: "secondary"}, "No results found.")]));
  };
  input.addEventListener("input", update);
  search.replaceChildren(dialogHeader(search, "Search", "search-title"), field("Search site", input), results);
  update();
  search.showModal();
  input.focus();
}

function openAdmin() {
  if (unlocked) showEditor();
  else {
    const pin = element("input", {type: "password", inputmode: "numeric", autocomplete: "off", maxlength: "6", required: ""});
    const error = element("p", {role: "alert"});
    const form = element("form", {},
      element("p", {class: "secondary"}, "Enter your PIN to edit a draft in this browser."),
      field("Admin PIN", pin), error, element("button", {class: "btn primary", type: "submit"}, "Unlock editor"));
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (pin.value !== "159027") { error.textContent = "Incorrect PIN."; pin.select(); return; }
      unlocked = true;
      const draft = readDraft();
      if (draft) {
        content = draft;
        showingDraft = true;
        render();
      }
      showEditor();
    });
    admin.replaceChildren(dialogHeader(admin, "Admin Mode", "admin-title"), form);
    admin.showModal();
    pin.focus();
    return;
  }
  admin.showModal();
}

async function resizeImage(file, banner) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Choose a PNG, JPEG, or WebP image.");
  if (file.size > 20 * 1024 * 1024) throw new Error("Choose an image smaller than 20 MB.");
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, (banner ? 960 : 640) / bitmap.width, (banner ? 480 : 600) / bitmap.height);
    const canvas = element("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", .8);
  } finally { bitmap.close(); }
}

function showEditor() {
  const draft = structuredClone(content);
  const form = element("form", {class: "edit-fields"});
  const state = element("p", {role: "status"});
  const save = element("button", {class: "btn primary", type: "submit"}, "Save draft");
  const exportButton = button("Export content.js", () => {
    if (!form.reportValidity()) return;
    const blob = new Blob(["window.SOLSTICE_CONTENT = " + JSON.stringify(draft, null, 2) + ";\n"], {type: "text/javascript"});
    const url = URL.createObjectURL(blob);
    const download = element("a", {href: url, download: "content.js"});
    document.body.append(download);
    download.click();
    download.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    state.textContent = "Exported. Replace content.js in your GitHub Pages repository and commit it to publish.";
  });
  let pendingImages = 0;

  function fields(record, schema, label, imageLabel) {
    const box = element("fieldset", {}, element("legend", {}, label));
    for (const [key, name] of Object.entries(schema)) {
      const multiline = ["body", "about", "intro"].includes(key);
      const isURL = key.startsWith("link");
      const input = multiline ? element("textarea", {maxlength: "4000"})
        : element("input", {type: isURL ? "url" : "text", maxlength: isURL ? "2000" : "160"});
      input.value = record[key];
      const update = () => {
        record[key] = input.value;
        if (isURL) input.setCustomValidity(input.value && !safeURL(input.value) ? "Enter an HTTP or HTTPS URL." : "");
      };
      input.addEventListener("input", update);
      update();
      box.append(field(name, input));
    }
    if (imageLabel) {
      const preview = element("img", {class: "edit-photo", alt: imageLabel + " preview"});
      const upload = element("input", {type: "file", accept: "image/jpeg,image/png,image/webp"});
      const update = () => {
        const src = safeImage(record.image);
        preview.hidden = !src;
        if (src) preview.src = src;
        else preview.removeAttribute("src");
      };
      update();
      upload.addEventListener("change", async () => {
        if (!upload.files.length) return;
        pendingImages++;
        save.disabled = exportButton.disabled = upload.disabled = remove.disabled = true;
        try {
          record.image = await resizeImage(upload.files[0], page === "sponsors");
          update();
          state.textContent = "Image ready. Save the draft or export to keep it.";
        } catch (error) {
          state.textContent = error.message || "The image could not be opened.";
        } finally {
          upload.value = "";
          pendingImages--;
          upload.disabled = remove.disabled = false;
          save.disabled = exportButton.disabled = pendingImages > 0;
        }
      });
      const remove = button("Remove image", () => { record.image = ""; update(); });
      box.append(preview, field(imageLabel, upload), remove);
    }
    form.append(box);
  }
  if (page === "index") {
    fields(draft.home, {established: "Established date", about: "About Us", winnings: stats[0],
      qualifications: stats[1], wins: stats[2], players: stats[3]}, "Home");
  }
  if (page === "contact") fields(draft.contact, {intro: "Contact introduction"}, "Contact Us");
  const groupKey = page === "index" ? "news" : page;
  const group = groups[groupKey];
  if (group) draft[groupKey].forEach((record, index) =>
    fields(record, group.fields, group.label + " " + (index + 1), group.image));

  form.append(element("div", {class: "actions"}, save, exportButton,
    button("Lock editor", () => {
      unlocked = false;
      showingDraft = false;
      content = published;
      admin.close();
      render();
    })), state);
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (pendingImages) return;
    content = normalize(draft);
    showingDraft = true;
    render();
    try {
      localStorage.setItem(storageKey, JSON.stringify(content));
      state.textContent = "Draft saved in this browser. Export content.js to publish.";
    } catch {
      state.textContent = "Browser storage is unavailable or full. Export content.js to keep your edits.";
    }
  });
  admin.replaceChildren(dialogHeader(admin, "Edit " + pages[page][0], "admin-title"),
    element("p", {class: "secondary"}, "Save your draft before moving to another page. Public updates go live when you commit the exported content.js to GitHub."),
    form
  );
}

render();
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
