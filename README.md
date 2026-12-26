# Tesana AI game maker clone (Craft Anything project)

A local, runnable clone of Tesana's AI game maker page (`https://tesana.com/create`).

## Run

It is a plain static site with no build step.

```sh
npx serve app
```

Or open `app/index.html` with any static web server. Opening the file straight from disk also works in most browsers because no ES modules or network requests are used.

## Routes

- `#/` — home / Create page (hero prompt, how-to, popular games, genres, features, FAQ).
- `#/play` — Play page with all 8 sample games and genre filters.
- `#/create` — home page at the Create hero.
- The workspace and game-over screens stay inside the current page.

## What works

- Home page sections that follow the real Tesana Create page layout: top bar, hero prompt box, stats strip, how-to steps, popular games, genres, features, Discord community card, counters, FAQ and footer.
- The prompt box on the hero and the mini prompt in the how-to section open a game workspace.
- The workspace has Plan and Build modes, a chat panel, a live preview, Restart and Fullscreen.
- A local game generator makes a playable HTML5 canvas game from the prompt (platformer, shooter, racing, RPG, puzzle, survival, runner).
- Chat follow-ups change the game: faster, slower, more or fewer enemies, new color, jump higher, or a new genre.
- Every game ends on a game-over screen with the score, the best score and a Play again button.
- Best scores are saved in the browser (`localStorage`, key `tesana-best-<genre>`). The workspace bar and the Play page tiles show them.
- The Play page (`#/play`) lists the sample games with filters; each one opens a playable generated demo.

## Files

- `index.html`
- `styles.css`
- `app.js`

## Limits

- This is a local demo clone. Sign-in, image upload, Discord, payments and real AI code generation are not connected.
- Scores are saved only in this browser, not on a server.
- The art is original CSS and SVG art, not Tesana's copyrighted assets.
