/* Page templates. Each page is a function that returns HTML.
   Text comes from /data, so most edits happen there and not here. */
const { specimen, themeArt } = require("./specimens.js");

// Makes text safe to place inside HTML.
const e = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = (n) => n.toLocaleString("en-US");
const words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];

module.exports = ({ site, themes, datasets, publications, people, news, join }) => {
  const flag = (text = "Lab to confirm") => (site.demo ? `<span class="flag">${e(text)}</span>` : "");
  const pubBy = Object.fromEntries(publications.map((p) => [p.doi, p]));
  const doi = (d) => "https://doi.org/" + d;
  const size = (d) => (d.size ? `${num(d.size)} ${d.unit}` : d.sizeText || "See the paper");
  const cite = (p) => `${p.authors.join(", ")} (${p.year}). ${p.title}. ${p.venue}. ${doi(p.doi)}`;
  const bib = (p) => {
    const kind = { "Conference paper": "inproceedings", "Book chapter": "incollection", Preprint: "misc" }[p.type] || "article";
    const where = { inproceedings: "booktitle", incollection: "booktitle", misc: "howpublished", article: "journal" }[kind];
    const key = p.authors[0].split(" ").pop().toLowerCase().replace(/[^a-z]/g, "") + p.year + p.title.split(/[^A-Za-z]/)[0].toLowerCase();
    return `@${kind}{${key},\n  title = {${p.title}},\n  author = {${p.authors.join(" and ")}},\n  ${where} = {${p.venue}},\n  year = {${p.year}},\n  doi = {${p.doi}}\n}`;
  };
  const when = (d) => {
    const [y, m, day] = d.split("-");
    const month = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1];
    return `${day ? Number(day) + " " : ""}${month} ${y}`;
  };

  /* ---------- Frame used by every page ---------- */
  const menu = [["research.html", "Research"], ["datasets.html", "Datasets"], ["publications.html", "Publications"], ["people.html", "People"], ["news.html", "News"], ["join.html", "Join"], ["contact.html", "Contact"]];
  const mark = `<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#034ea2"/><path d="M20 9C29 15 29 26 20 31C11 26 11 15 20 9Z" fill="#fff"/><path d="M20 14V34" stroke="#034ea2" stroke-width="2"/><path d="M5 12V5H12M28 5H35V12M35 28V35H28M12 35H5V28" fill="none" stroke="#ffcb05" stroke-width="3"/></svg>`;

  const page = (file, title, description, body, extra = "") => {
    const full = file === "index.html" ? `${site.name}, ${site.university}` : `${title} | ${site.name}, DIU`;
    const base = site.url ? site.url.replace(/\/$/, "") + "/" : "";
    const social = site.social.filter((s) => s.url || site.demo);
    return `<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(full)}</title>
<meta name="description" content="${e(description)}">
${site.demo ? '<meta name="robots" content="noindex">\n' : ""}<meta property="og:title" content="${e(full)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:type" content="website">
${base ? `<meta property="og:image" content="${base}images/share.png">\n<link rel="canonical" href="${base}${file === "index.html" ? "" : file}">\n` : ""}<meta name="theme-color" content="#034ea2">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(mark.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '))}">
<link rel="stylesheet" href="styles.css">
<script src="site.js"></script>
${extra}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${site.demo ? `<div class="demo"><p class="wrap">Demo for review, not an official DIU page. Papers and datasets are real and come from public records. Yellow labels mark what the lab still has to confirm.</p></div>\n` : ""}<header class="top"><div class="wrap">
<a class="brand" href="index.html">${mark}<span><b>${e(site.name)}</b><small>${e(site.university)}</small></span></a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
<nav class="nav" id="nav" aria-label="Main">
${menu.map(([f, l]) => `<a href="${f}"${f === file ? ' aria-current="page"' : ""}>${l}</a>`).join("\n")}
</nav></div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap">
<div class="foot-grid">
<div><h2>${e(site.name)}</h2><p>${e(site.fullName)}<br>${e(site.department)}<br>${e(site.contact.room)}<br>${e(site.contact.campus)}</p></div>
<nav aria-label="Pages"><h2>Pages</h2><ul>${menu.map(([f, l]) => `<li><a href="${f}">${l}</a></li>`).join("")}</ul></nav>
<nav aria-label="University"><h2>University</h2><ul>${site.universityLinks.map((l) => `<li><a href="${e(l.url)}">${e(l.label)}</a></li>`).join("")}</ul></nav>
</div>
<p class="end">${social.length ? social.map((s) => (s.url ? `<a href="${e(s.url)}">${e(s.label)}</a>` : `${e(s.label)} (link needed)`)).join(", ") + "<br>" : ""}© ${new Date().getFullYear()} ${e(site.name)}, ${e(site.university)}</p>
</div></footer>
</body>
</html>
`;
  };
  const head = (h1, p) => `<div class="page-head"><div class="wrap"><h1>${h1}</h1><p>${p}</p></div></div>`;
  const pickList = (ds) => `<ul class="picks">${ds.map((d) => { const p = pubBy[d]; return `<li><a href="${doi(d)}">${e(p.title)}</a><br><span class="soft">${e(p.venue)}, ${p.year}</span></li>`; }).join("")}</ul>`;
  const sheet = (d, tag, cls, attrs = "") => `<${tag} class="sheet${d.kind === "text" ? " text" : ""}${cls}"${attrs}>${specimen(d, / wide( |$)/.test(cls))}`;

  /* ---------- Home ---------- */
  const first = datasets[0];
  const home = page("index.html", "", site.description, `
<section class="hero"><div class="wrap">
<div class="hero-text"><h1>${e(site.headline)}</h1>
<div><p>${e(site.intro)}</p><div class="row"><a class="btn" href="research.html">See the research</a><a class="btn plain" href="join.html">Join the lab</a></div></div></div>
<div class="table">
${datasets.map((d, i) => sheet(d, "a", (d.id === "bangladial" ? " wide" : d.kind === "text" ? ` wide-${d.id}` : "") + (i ? "" : " on"), ` href="datasets.html#${d.id}" data-name="${e(d.name)}" data-size="${e(size(d))}" data-about="${e(d.about)}"`) + `<span>${e(d.label)}</span></a>`).join("\n")}
</div>
<div class="reading"><p><b>${e(first.name)}</b><span data-size>${e(size(first))}</span></p><p data-about>${e(first.about)}</p><a href="datasets.html#${first.id}">Open this dataset</a></div>
</div></section>

<section class="band"><div class="wrap">
<div class="head"><div><h2>What the lab works on</h2><p class="lead">${publications.length} published works carry the lab's name so far, in five areas. ${flag("Count from OpenAlex, lab to confirm")}</p></div></div>
<ul class="themes">${themes.map((t) => { const c = publications.filter((p) => p.theme === t.id).length; return `<li><a href="research.html#${t.id}"><strong>${e(t.name)}</strong><span>${e(t.short)}</span><span class="soft">${c} papers</span></a></li>`; }).join("")}</ul>
</div></section>

<section class="band tint"><div class="wrap split">
<div><h2>How a language dataset gets made</h2><p class="lead">MELD collects Chakma, Garo and Marma, three languages with almost no digital text to learn from. This is how the team built it.</p><a class="more" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12221508/">Read the full paper</a></div>
<ol class="steps">
<li><p>The lab put out a public notice for contributors and formed a team of volunteers, teachers and students.</p></li>
<li><p>The team travelled to the regions where each language is spoken.</p></li>
<li><p>They interviewed people who grew up speaking it.</p></li>
<li><p>Volunteers who speak the language themselves helped write everything down.</p></li>
</ol></div></section>

<section class="band"><div class="wrap">
<div class="head"><h2>Latest from the lab</h2><a href="news.html">All news</a></div>
${news.filter((n) => !n.pending).slice(0, 3).map(story).join("")}
</div></section>

<section class="band tint"><div class="wrap split">
<div><h2>Who the lab writes with</h2><p class="lead">Co-authors on the lab's papers work at these universities. ${flag("Not formal partners unless the lab says so")}</p></div>
<ul class="places">${site.coauthors.map((c) => `<li>${e(c)}</li>`).join("")}</ul></div></section>

<section class="band"><div class="wrap split">
<div><h2>Work with us</h2></div>
<div><p>Final-year students, research assistants, teachers from any department and outside partners can all take part.</p><div class="row" style="margin-top:1.3rem"><a class="btn" href="join.html">See how to join</a><a class="btn plain" href="contact.html">Contact the lab</a></div></div></div></section>`,
    `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "ResearchOrganization", name: site.name, alternateName: site.fullName, url: site.url || undefined, parentOrganization: { "@type": "CollegeOrUniversity", name: site.university, url: "https://daffodilvarsity.edu.bd/" }, address: site.contact.campus })}</script>\n`);

  /* ---------- Research ---------- */
  const research = page("research.html", "Research", "Research themes at MARS Lab: farming, health, language, fluid flow, and systems.", head("Research", "The lab works on five themes. Each one links to the papers behind it.") + `
<div class="wrap">
${themes.map((t) => { const c = publications.filter((p) => p.theme === t.id).length; return `<section class="theme" id="${t.id}">${themeArt[t.id] ? themeArt[t.id]() : "<div></div>"}<div><h2>${e(t.name)}</h2><p>${e(t.text)}</p><h3>Selected work</h3>${pickList(t.picks)}<a class="more" href="publications.html?theme=${t.id}">See all ${c} papers</a></div></section>`; }).join("\n")}
</div>
${site.demo ? `<section class="band"><div class="wrap"><div class="waiting" style="padding:1.6rem">${flag()}<h2 style="margin-top:.7rem">Projects running now</h2><p class="lead">This section lists unfinished work: title, team, supervisor, start date, funding and status. None of it is public, so the lab needs to supply it.</p></div></div></section>` : ""}`);

  /* ---------- Datasets ---------- */
  const count = words[datasets.length] || datasets.length;
  const dataPage = page("datasets.html", "Datasets", `${count} datasets from Bangladesh published by MARS Lab: crop disease photos, fish, blood tests, dialects and minority languages.`, head("Datasets", `${count} published datasets from Bangladesh. Each one has a paper that explains how the data was collected and what it can be used for.`) + `
<div class="wrap">
${datasets.map((d) => { const p = pubBy[d.doi]; return `<article class="data" id="${d.id}">${sheet(d, "div", "")}</div>
<div><h2>${e(d.name)}</h2><p>${e(d.about)}</p><p class="groups">${e(d.groupsLabel || "Groups")}: ${e(d.groups.join(", "))}</p>
<div class="links"><a href="https://pmc.ncbi.nlm.nih.gov/articles/${d.pmc}/">Read the paper free</a><a href="${doi(d.doi)}">Publisher page</a><button class="linkish" type="button" data-copy="${e(cite(p))}">Copy citation</button></div></div>
<dl class="facts"><dt>Size</dt><dd class="big">${e(size(d))}</dd>${d.extra ? `<dt>Also includes</dt><dd>${e(d.extra)}</dd>` : ""}<dt>${d.kind === "text" ? "Source" : "Collected in"}</dt><dd>${e(d.place)}</dd><dt>Published</dt><dd>${p.year}, ${e(p.venue)}</dd></dl></article>`; }).join("\n")}
<p class="band soft">Check each paper for its licence before you reuse the data. ${flag("Lab to add licence and download link for each dataset")}</p>
</div>`, `<script type="application/ld+json">${JSON.stringify(datasets.map((d) => ({ "@context": "https://schema.org", "@type": "Dataset", name: d.name, description: `${d.about} ${size(d)}. ${d.groupsLabel || "Groups"}: ${d.groups.join(", ")}.`, creator: pubBy[d.doi].authors.map((a) => ({ "@type": "Person", name: a })), datePublished: String(pubBy[d.doi].year), citation: doi(d.doi), spatialCoverage: "Bangladesh" })))}</script>\n`);

  /* ---------- Publications ---------- */
  const uniq = (k) => [...new Set(publications.map((p) => p[k]))];
  const opt = (v, l = v) => `<option value="${e(v)}">${e(l)}</option>`;
  const pubs = page("publications.html", "Publications", `${publications.length} papers, datasets and chapters from MARS Lab, with search and filters.`, head("Publications", `Papers, dataset papers and chapters that name the lab as an author's address. ${flag("Lab to check for missing work")}`) + `
<div class="wrap band">
<form class="filters">
<label>Search<input type="search" name="q" placeholder="Title, author or journal"></label>
<label>Theme<select name="theme">${opt("", "All themes")}${themes.map((t) => opt(t.id, t.name)).join("")}</select></label>
<label>Year<select name="year">${opt("", "All years")}${uniq("year").sort((a, b) => b - a).map((y) => opt(y)).join("")}</select></label>
<label>Type<select name="type">${opt("", "All types")}${uniq("type").sort().map((y) => opt(y)).join("")}</select></label>
<label>Sort by<select name="sort">${opt("date", "Newest first")}${opt("cited", "Most cited")}${opt("title", "Title, A to Z")}</select></label>
</form>
<p class="count" role="status">${publications.length} papers</p>
<ul class="pubs">
${publications.map((p, i) => `<li class="pub" data-n="${i}" data-theme="${p.theme}" data-year="${p.year}" data-type="${e(p.type)}" data-cited="${p.cited}" data-title="${e(p.title)}" data-text="${e([p.title, p.authors.join(" "), p.venue, p.year].join(" ").toLowerCase())}"><h3><a href="${doi(p.doi)}">${e(p.title)}</a></h3><p>${e(p.authors.join(", "))}</p><p class="soft">${e(p.venue)}, ${p.year}. ${e(p.type)}.${p.cited ? ` Cited ${p.cited} ${p.cited === 1 ? "time" : "times"}.` : ""}</p><div class="links"><button class="linkish" type="button" data-copy="${e(cite(p))}">Copy citation</button><button class="linkish" type="button" data-copy="${e(bib(p))}">Copy BibTeX</button></div></li>`).join("\n")}
</ul>
<p class="soft">Citation counts come from OpenAlex, ${e(site.citationsAsOf)}. Google Scholar usually shows higher numbers.</p>
</div>`);

  /* ---------- People ---------- */
  const initials = (n) => n.split(" ").filter((w) => !/^(md|dr|prof|mr|ms|shah)\.?$/i.test(w)).map((w) => w[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join("");
  const person = (p) => `<li class="person${p.pending ? " waiting" : ""}">${p.photo ? `<img class="face" src="images/${e(p.photo)}" alt="${e(p.name)}" width="96" height="116" loading="lazy">` : `<div class="face" aria-hidden="true">${p.pending ? "?" : e(initials(p.name))}</div>`}
<div><h3>${e(p.name)}</h3><p>${e(p.role)}</p><p class="soft">${e(p.title)}</p>${p.check || p.pending ? flag(p.check || "Lab to fill in") : ""}</div>
${p.bio || p.links.length ? `<details><summary>About and links</summary>${p.bio ? `<p>${e(p.bio)}</p>` : ""}<p>${p.links.map((l) => `<a href="${e(l.url)}">${e(l.label)}</a>`).join(", ")}</p></details>` : ""}</li>`;
  const groups = [...new Set(people.map((p) => p.group))];
  const team = page("people.html", "People", "Faculty, research assistants, students and alumni of MARS Lab, DIU.", head("People", "Teachers, research assistants, students and alumni of the lab.") + `
<div class="wrap">${groups.map((g) => `<section class="group"><h2>${e(g)}</h2><ul class="people">${people.filter((p) => p.group === g).map(person).join("\n")}</ul></section>`).join("\n")}</div>`);

  /* ---------- News ---------- */
  function story(n) {
    const t = n.url ? `<a href="${e(n.url)}">${e(n.title)}</a>` : e(n.title);
    return `<article class="story${n.pending ? " waiting" : ""}"><div>${n.date ? `<time datetime="${n.date}">${when(n.date)}</time><br>` : ""}${n.pending ? flag("Lab to fill in") : `<span class="soft">${e(n.kind)}</span>`}</div><div><h3>${t}</h3><p>${e(n.text)}</p></div></article>`;
  }
  const newsPage = page("news.html", "News", "New papers, events and awards from MARS Lab.", head("News", "New papers, events and awards.") + `<div class="wrap band" style="padding-top:1rem">${news.map(story).join("\n")}</div>`);

  /* ---------- Join ---------- */
  const joinPage = page("join.html", "Join", "How students, teachers and partners can work with MARS Lab.", head("Join the lab", e(join.intro)) + `
<section class="band"><div class="wrap"><p style="margin-bottom:1.5rem">${flag("Draft wording, lab to confirm who can join and how")}</p>
<ul class="routes">${join.routes.map((r) => `<li><h2>${e(r.who)}</h2><p>${e(r.what)}</p><p class="soft">Bring: ${e(r.bring)}</p></li>`).join("")}</ul></div></section>
<section class="band tint"><div class="wrap split"><div><h2>How it works</h2></div><div><ol class="steps">${join.steps.map((s) => `<li><p>${e(s)}</p></li>`).join("")}</ol>
<div class="row" style="margin-top:2rem"><a class="btn" href="${join.formUrl ? e(join.formUrl) : "contact.html"}">${join.formUrl ? "Open the application form" : "Contact the lab"}</a></div></div></div></section>`);

  /* ---------- Contact ---------- */
  const c = site.contact;
  const row = (k, v) => (v || site.demo ? `<dt>${k}</dt><dd>${v || flag("Lab to fill in")}</dd>` : "");
  const contact = page("contact.html", "Contact", "Where to find MARS Lab at Daffodil Smart City, and how to write to the lab.", head("Contact", "Write to the lab, or visit it on the Daffodil Smart City campus.") + `
<div class="wrap band split">
<div><h2>Find the lab</h2><dl class="facts" style="margin-top:1.4rem">
${row("Room", e(c.room))}${row("Campus", e(c.campus))}${row("Email", c.email ? `<a href="mailto:${e(c.email)}">${e(c.email)}</a>` : "")}${row("Phone", c.phone ? `<a href="tel:${e(c.phone.replace(/\s/g, ""))}">${e(c.phone)}</a>` : "")}${row("Visiting hours", e(c.hours))}</dl>
<a href="${e(c.map)}">Open in Google Maps</a></div>
<div><h2 style="margin-bottom:1.4rem">Write to the lab</h2>
<form class="form" data-to="${e(c.email)}">
<label>Your name<input name="name" autocomplete="name" required></label>
<label>Your email<input name="email" type="email" autocomplete="email" required></label>
<label>What is it about?<select name="topic"><option>Joining the lab</option><option>Final-year project</option><option>Research collaboration</option><option>Using a dataset</option><option>Something else</option></select></label>
<label>Message<textarea name="message" rows="6" required></textarea></label>
<div><button class="btn" type="submit">Open in my email app</button></div>
<p class="note" role="status"></p>
</form></div></div>`);

  const lost = page("404.html", "Page not found", "This page does not exist.", head("Page not found", 'The link may be old or mistyped. Go to the <a href="index.html">home page</a>, or look through the <a href="publications.html">publications</a>.'));

  return { "index.html": home, "research.html": research, "datasets.html": dataPage, "publications.html": pubs, "people.html": team, "news.html": newsPage, "join.html": joinPage, "contact.html": contact, "404.html": lost };
};
