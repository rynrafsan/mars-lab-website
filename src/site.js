/* Small helpers for the live page. The site still works if this file fails to load. */
document.documentElement.className = "js";

document.addEventListener("DOMContentLoaded", () => {
  // Phone menu: open and close.
  const menu = document.querySelector(".menu");
  const nav = document.querySelector(".nav");
  if (menu) {
    const set = (open) => {
      nav.classList.toggle("open", open);
      menu.setAttribute("aria-expanded", open);
      menu.textContent = open ? "Close" : "Menu";
    };
    menu.addEventListener("click", () => set(!nav.classList.contains("open")));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("open")) { set(false); menu.focus(); }
    });
  }

  // Home page: pointing at a specimen shows its facts under the table.
  const reading = document.querySelector(".reading");
  if (reading) {
    const sheets = document.querySelectorAll(".table .sheet");
    const show = (s) => {
      sheets.forEach((x) => x.classList.toggle("on", x === s));
      reading.querySelector("b").textContent = s.dataset.name;
      reading.querySelector("[data-size]").textContent = s.dataset.size;
      reading.querySelector("[data-about]").textContent = s.dataset.about;
      reading.querySelector("a").href = s.getAttribute("href");
    };
    sheets.forEach((s) => {
      s.addEventListener("pointerenter", () => show(s));
      s.addEventListener("focus", () => show(s));
    });
  }

  // Publications page: search, filter and sort.
  const filters = document.querySelector(".filters");
  if (filters) {
    const list = document.querySelector(".pubs");
    const items = [...list.children];
    const count = document.querySelector(".count");
    const f = filters.elements;
    const start = new URLSearchParams(location.search).get("theme");
    if (start && [...f.theme.options].some((o) => o.value === start)) f.theme.value = start;

    const apply = () => {
      const words = f.q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let shown = 0;
      items.forEach((li) => {
        const d = li.dataset;
        const ok = (!f.theme.value || d.theme === f.theme.value) && (!f.year.value || d.year === f.year.value) &&
          (!f.type.value || d.type === f.type.value) && words.every((w) => d.text.includes(w));
        li.hidden = !ok;
        if (ok) shown++;
      });
      const by = f.sort.value;
      items.slice().sort((a, b) =>
        by === "cited" ? b.dataset.cited - a.dataset.cited || a.dataset.n - b.dataset.n
        : by === "title" ? a.dataset.title.localeCompare(b.dataset.title)
        : a.dataset.n - b.dataset.n).forEach((li) => list.append(li));
      count.textContent = shown === 0 ? "No papers match. Clear the search or choose another theme."
        : `Showing ${shown} of ${items.length} ${items.length === 1 ? "paper" : "papers"}`;
    };
    filters.addEventListener("input", apply);
    filters.addEventListener("submit", (e) => e.preventDefault());
    apply();
  }

  // "Copy citation" buttons.
  document.querySelectorAll("[data-copy]").forEach((b) => {
    b.addEventListener("click", async () => {
      const before = b.textContent;
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; }
      catch { window.prompt("Copy this text:", b.dataset.copy); }
      setTimeout(() => (b.textContent = before), 1600);
    });
  });

  // Contact form: opens the visitor's own email app with the message filled in.
  const form = document.querySelector(".form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const note = form.querySelector(".note");
      const to = form.dataset.to;
      if (!to) {
        note.className = "note err";
        note.textContent = "This form needs the lab's email address before it can work. Add it in data/site.json, under contact, email.";
        return;
      }
      const v = form.elements;
      const body = `${v.message.value}\n\n${v.name.value}\n${v.email.value}`;
      location.href = `mailto:${to}?subject=${encodeURIComponent(v.topic.value + ", " + v.name.value)}&body=${encodeURIComponent(body)}`;
      note.className = "note";
      note.textContent = `Your email app should now be open. If it is not, write to ${to}.`;
    });
  }
});
