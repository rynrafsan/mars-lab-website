# MARS Lab website (demo)

Demo website for MARS Lab, Department of CSE, Daffodil International University.
It is not an official DIU page yet. Papers and datasets are real and come from public records.
Yellow "Lab to confirm" labels mark everything the lab still has to approve.

## See it on your computer

Open the `docs` folder and double-click `index.html`. Nothing to install.

## Put it online with GitHub

1. Go to https://github.com and sign in.
2. Click the **+** at the top right, then **New repository**.
3. Repository name: `mars-lab-website`. Choose **Public**. Leave every other box empty. Click **Create repository**.
4. On the next page, click the link **uploading an existing file**.
5. On your computer, open the unzipped folder. You are in the right place when you see `build.js` together with the folders `data`, `docs`, `images` and `src`. If you see `pages.js`, you are inside `src`: go up one level. Select everything (Ctrl + A) and drag it onto the GitHub page.
6. Click **Commit changes**.
7. Click **Settings** (top of the repo), then **Pages** (left side).
8. Under **Build and deployment**, set **Source** to **GitHub Actions**.
9. Click **Actions** (top of the repo), then **Publish website**, then **Run workflow**, then the green **Run workflow** button.
10. Wait about a minute for a green tick. Your site is at `https://YOUR-USERNAME.github.io/mars-lab-website/`.

If step 9 shows no workflow, the `.github` folder did not upload. Quick fix: in Settings, Pages, set Source to **Deploy from a branch**, choose `main` and `/docs`, and click **Save**. The site goes online, but text edits will then need `node build.js` on your computer.

## Change the text

All text is in the `data` folder. To edit on GitHub: open the file, click the pencil, change the words between the quote marks, click **Commit changes**. The site updates itself in a minute or two.

| File | What it controls | Form section |
|---|---|---|
| `data/site.json` | Name, headline, intro, address, email, social links, co-author list | 1, 2, 9, 10 |
| `data/people.json` | Team members | 3 |
| `data/themes.json` | Research themes | 4 |
| `data/publications.json` | Papers | 5 |
| `data/datasets.json` | Datasets | 6 |
| `data/news.json` | News, events, awards | 7 |
| `data/join.json` | Who can join and how | 8 |

Rules for these files: keep the quote marks, put a comma between items, and no comma after the last one. If something is wrong, the build stops and names the file.

### Add a team member

Put the photo in the `images` folder (portrait, about 400 x 480 pixels). Then copy this into `data/people.json`:

```json
{ "group": "Research assistants", "name": "Full Name", "role": "Research assistant", "title": "Batch 64, computer vision",
  "photo": "full-name.jpg", "bio": "One or two sentences.",
  "links": [ { "label": "Google Scholar", "url": "https://..." } ] }
```

- `group` is the heading the person appears under. Use the same words to put people together.
- `photo` is the file name inside `images`. Leave it as `""` to show initials.
- Delete the matching entry that has `"pending": true`.

### Add a paper

Add it at the top of `data/publications.json`, because the list runs newest first. `theme` must be one of `crops`, `health`, `language`, `fluids` or `systems`.

## Turn the demo into the real site

When the lab has approved everything, open `data/site.json` and:

1. Change `"demo": true` to `"demo": false`. The yellow strip, the yellow labels and all empty slots disappear, and search engines are allowed in.
2. Set `"url"` to the final web address. This creates `sitemap.xml` and the link preview picture.
3. Set `"contact"`, `"email"`. The contact form does not work without it.

## How the code fits together

```
data/*.json  ->  build.js  ->  docs/*.html  ->  GitHub Pages
                   uses
            src/pages.js      page templates
            src/specimens.js  draws the plants and icons as SVG
            src/styles.css    colours, fonts, layout
            src/site.js       phone menu, paper filters, contact form
```

There is no framework and nothing to install. The finished pages are plain HTML, so they load fast and search engines can read them.

## Sources and licences

- Papers and citation counts: OpenAlex, Crossref, PubMed and arXiv, read on 23 December 2026.
- Colours: based on the DIU section of the Daffodil Family brand guide.
- Font: Anek by Ek Type, SIL Open Font Licence (`src/fonts/LICENSE-Anek-OFL.txt`).
- Drawings: made for this site in code.
- The square leaf mark is a placeholder. The DIU logo is left out until the university gives permission.
