# Editing your README

Needs [Node.js](https://nodejs.org) 20 or newer. Nothing else to install.

1. Double-click `start.cmd`, or run `npm start` in this folder. The preview opens at http://localhost:4322.
2. Edit a file and save it. The preview redraws itself, and `README.md` is rewritten.
3. Close the window or press Ctrl+C to stop.

| To change | Edit |
|---|---|
| Your name, role, tags, projects, or which look you wear | `me.js` |
| The text between the cards | `README.template.md` |
| Colours: the `C = {...}` line near the top | `looks/cybercore.js` |
| The flower poster and matching words | `profile` and `phrase` in `looks/cybercore.js` |
| The disc | `year` in `looks/cybercore.js` |
| The language flowers | `languages` in `looks/cybercore.js` |
| The project icons | `ICON` in `looks/cybercore.js` |
| The handheld consoles and their colours | `project` and `PLASTIC` in `looks/cybercore.js` |

If you have `looks/popups.js`, it is the earlier cybercore version with `.exe` windows. Delete it if you do not want it.

Do not edit `README.md` or anything in `cards/`. They are overwritten on every save.

## What updates by itself

The preview asks GitHub when it starts and every half hour, through the `gh` command you are signed in to. Once this is on GitHub, `.github/workflows/cards.yml` does the same every hour and saves only when something changed. For right now: Actions tab, "Keep the README up to date", "Run workflow".

| When this happens on GitHub | The README |
|---|---|
| Contributions, repo count or languages change | redraws those cards |
| You make a public repo and give it a description | adds a card for it |
| You edit a repo's description | shows the new text |
| You add a topic such as `status-training` to a repo | shows "training" as its status |
| You archive a listed repo | shows "archived" |
| You delete a repo or make it private | removes its card |

A repo without a status shows the date of its last push. Forks, repos without a description, and names under `hide` in `me.js` get no card.

## Adding another aesthetic

Copy `looks/cybercore.js` to a new name, such as `looks/fairycore.js`. A button for it appears in the preview. A look is four functions, and each returns `{ w, h, body, defs, css }`:

- `profile(me, numbers)`
- `year(numbers)`
- `languages(numbers)`
- `project(project, index)`

To wear it, set `look: 'fairycore'` in `me.js`.

`lib/` holds the shared tools: `dither.js` for pixel shading and the lily, `hand.js` for brush lettering, `font.js` for pixel letters and `kit.js` for small helpers.
