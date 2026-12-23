# SOP: how BellHomelab Honeypot is built, tested and published

This is the standard operating procedure for the project. Follow it to set the project up on a new machine, change
it safely, and publish it. Anything not written here is in the code or in `README.md`.

| | |
|---|---|
| What it is | A browser-only AI security training app: 30 lessons, 6 threat write-ups, 2 labs, 6 tracks, an exam and a practice certificate |
| Stack | React 19, Vite 7, lucide-react icons, plain CSS. No backend, no database, no accounts |
| Source of truth | GitHub: `hnic29/bellhomelab-honeypot`, branch `main` |
| Live site | https://hnic29.github.io/bellhomelab-honeypot/ (GitHub Pages) |
| Second copy | A repo of the same name on the BellHomelab Gitea server |

## 1. What you need

- Node.js 22 or newer (it includes npm)
- Git
- For publishing: write access to the GitHub repo

## 2. Set it up on a new machine

```bash
git clone https://github.com/hnic29/bellhomelab-honeypot.git
cd bellhomelab-honeypot
npm install
npm run dev
```

The app opens at http://localhost:5183. The port is fixed in `vite.config.js`; if something else is using it, the
dev server stops with an error instead of picking another port.

## 3. Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with live reload |
| `npm test` | Runs the logic tests with Node's built-in test runner |
| `npm run lint` | ESLint over the whole project |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves the built `dist/` folder locally |

## 4. How the project is laid out

```
index.html               page shell, title, font links
public/favicon.svg       tab icon (the logo)
src/main.jsx             starts React
src/App.jsx              sidebar, navigation, hash router, rank card
src/ui.jsx               shared pieces: progress store, Quiz, Terminal, Hex, Bar
src/logic.js             XP, ranks, pass mark, and the "Break the bot" rules
src/logic.test.js        tests for the logic and for the course data
src/data.js              threats, tracks, exam questions, case studies, labs
src/content/modules-a.js lessons for modules 1 to 3
src/content/modules-b.js lessons for modules 4 to 6
src/pages/               one file per screen: Home, Learn, Threats, Labs, Exam, More
src/styles.css           all styling, including the print rules
.github/workflows/deploy.yml   the publish pipeline
```

How the main parts work:

- **Routing.** The address after `#` picks the screen, for example `#/learn/3/2` or `#/exam`. This is why the
  site works on GitHub Pages with no server rules, and why any page can be linked directly.
- **Progress.** XP, finished lessons, quiz results and the exam score are saved in the visitor's own browser
  (`localStorage`, key `bellhomelab-honeypot-v1`). Nothing is sent anywhere.
- **Break the bot.** No real AI model is called. `src/logic.js` sorts a typed attack into one of three kinds by
  keyword and checks it against the three defenses that are switched on. No single defense stops all three.
- **Labs and drills.** The terminal output is scripted in `src/data.js` (`LAB_OUT`). The `hive` commands are
  made up for the course.
- **Certificate.** Shown after passing the exam at 80% or more. The Print button prints only the certificate;
  everything else carries the `noprint` class.

## 5. Changing the content

All course text lives in data files, not in the screens.

**Lessons** are in `src/content/modules-a.js` and `modules-b.js`. Every lesson has the same fields:

```js
{ title, simple, example, diagram: [lines], watch, steps: [..], exercise, takeaways: [..] }
```

**Threats, tracks, exam questions, case studies and labs** are in `src/data.js`.

Rules that the tests enforce, so `npm test` will catch a slip:

- A quiz or exam answer index must point at an option that exists.
- A track may only list module ids that exist.
- Each lab needs one block of scripted output per step.

Writing rules for the course text:

- Write every lesson in your own words. Do not paste from other courses or repos.
- Name frameworks exactly: OWASP Top 10 for LLM Applications (2025), MITRE ATLAS, NIST AI RMF, EU AI Act.
- Do not name real companies in incident examples.
- Check any date or figure against a source before adding it.

## 6. Changing the look

- Colors, fonts and spacing are CSS variables at the top of `src/styles.css`.
- The logo is drawn as SVG in three places: `public/favicon.svg`, the sidebar in `src/App.jsx`, and the
  certificate in `src/pages/Exam.jsx`. Change all three together.
- Check the result at desktop width and at phone width (about 375px). Under 900px the sidebar becomes a top bar.

## 7. Before every push

Run all three and fix anything that fails:

```bash
npm run lint
npm test
npm run build
```

Then open the app and click through whatever you changed. Tests cover the logic and the data, not the screens.

## 8. Publish

Publishing is automatic. Push to `main` and GitHub does the rest:

```bash
git add -A
git commit -m "Say what changed"
git push
```

What happens next, defined in `.github/workflows/deploy.yml`:

1. GitHub checks out the code and installs dependencies with `npm ci`.
2. It runs `npm test`. If a test fails, the run stops and the live site is left as it was.
3. It runs `npm run build` and publishes `dist/` to GitHub Pages.

A run takes about half a minute. Watch it with `gh run watch`, or under the Actions tab of the repo.

Check the result at https://hnic29.github.io/bellhomelab-honeypot/. A hard refresh may be needed to see it.

One-time setup, already done: the repo is public, and Pages is set to "GitHub Actions" as its source
(repo Settings, then Pages).

## 9. Keep the Gitea copy current

The Gitea repo was created from GitHub with Gitea's "New Migration" and holds the same history. To push later
changes to it as well, add it as a second remote once and push to both:

```bash
git remote add gitea https://<your-gitea-host>/<your-user>/bellhomelab-honeypot.git
git push gitea main
```

GitHub stays the source of truth. The live site is built from GitHub only.

## 10. Roll back a bad release

```bash
git revert <commit>     # makes a new commit that undoes the bad one
git push
```

The pipeline republishes the previous state. Do not rewrite history on `main`.

## 11. Renaming the project

The name appears in more places than the screen text. A rename must change all of these together:

- Screen text: `index.html`, `src/App.jsx`, `src/pages/Exam.jsx`, lesson and data files, `README.md`
- `package.json` and `package-lock.json`
- The progress key in `src/ui.jsx` (changing it resets saved progress for everyone)
- The GitHub repo name, which also changes the live site address. The old address stops working.
- The repo's About link and the live demo link in `README.md`

## 12. Known limits

- Progress is per browser. Clearing browser data or changing device resets it.
- The certificate is for practice. Anyone who passes can type any name on it.
- Fonts load from Google Fonts. Offline, the text falls back to a system font.
- The bot game matches keywords. It teaches the idea and is not a real model.
- Commits use GitHub's no-reply email address so no personal email is in the history.

## 13. Troubleshooting

| Problem | Fix |
|---|---|
| `npm run dev` says the port is in use | Stop the other program on port 5183, or change the port in `vite.config.js` |
| Blank page after a deploy | Check that `base: './'` is still set in `vite.config.js` |
| Deploy run failed | Open the run under Actions; it is almost always a failing test. Fix it locally and push again |
| Old version still showing | Hard refresh, or wait a minute for GitHub Pages to update |
| Progress looks wrong while testing | Use "Reset progress" in the sidebar |
