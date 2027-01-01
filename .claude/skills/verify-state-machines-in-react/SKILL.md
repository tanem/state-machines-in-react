---
name: verify-state-machines-in-react
description: Checks the built demo in a real browser and takes a screenshot of each menu state. Use before opening a PR that touches src/, index.html, public/, dependencies or the build, and to see the demo running.
---

# Verify state-machines-in-react

`npm test` runs the app in jsdom, which has no layout or browser animation, so it cannot tell whether the menu moves or what the page looks like. `npm run verify` builds the app, opens the build in Chromium, and follows the menu through `closed`, `opening`, `open` and `closing`. It also fails on a console error, a page error or a failed request.

## Run it

```
npm run verify
```

If Chromium is missing, run `npx playwright install --only-shell chromium` first.

If it passes, look at all four images in `verify-results/screenshots/`. A pass means the assertions held, not that the page looks right. For a failure, the output names a trace to open.

The assertions are in `test/verify.spec.ts`. It pauses the slide part way to check `opening` and `closing`, so it does not show the slide at its real speed.

## Look at the demo

```
npm run dev
```

This stays in the foreground, so run it in the background and open the URL it prints with whatever browser tool you have. Click the button and press Escape, as a reader of the article would. To see the production build instead, use `npm run build`, then `npm run preview`. Stop the server when you are done.

## Evidence for the PR

- **`src/`, `index.html`, `public/`, a runtime dependency or the build**: the result of `npm run verify`, and what you saw in the screenshots.
- **The animation or its timing**: also what you saw when you watched it in `npm run dev`.
- **A bug fix**: also a check that fails without the fix, and the failure it gave. Put it in `src/App.test.tsx`, or in `test/verify.spec.ts` if it needs a real browser.
- **Docs or unit tests only**: no run, just the line below saying that nothing visible changed.

Then show what changed on screen:

- **A visible change**: before and after screenshots of only the views that changed, side by side.
- **Movement, such as the menu animation**: a short video, only when a still image cannot show it.
- **Nothing visible changed**: no images, just one line saying so.

An attached file is public when the repository is, so show only this demo. Never commit one. Save them outside the repository, in `<media>` below.

Commit your work, run `git switch --detach "$(git merge-base origin/master HEAD)"`, and serve the demo with `npm run dev` as above and save `before.png`. Then `git switch -`, serve it again and save `after.png`. If `package-lock.json` differs, run `npm ci` after each switch.

Show only what changed, or it will be too small to see in the table: use a small window, or give `screenshot` a selector to crop to one element. A video needs a window at least 500 wide. Leave out the `video` lines if you do not need one:

```
npx --no-install playwright cli open <url>
npx --no-install playwright cli resize 600 300
npx --no-install playwright cli video-start <media>/after.webm --size 600x300
npx --no-install playwright cli click button && sleep 1
npx --no-install playwright cli screenshot --filename=<media>/after.png
npx --no-install playwright cli press Escape && sleep 1
npx --no-install playwright cli video-stop
npx --no-install playwright cli close
```

Put this in the description, `<media>/body.md`. Keep the blank line above the video, which makes it a player:

```markdown
| Before | After |
| --- | --- |
| ![Dark menu](./before.png) | ![Green menu](./after.png) |

![Recording](./after.webm)
```

Attach the files with `gh` 2.103 or later, which replaces those paths, then check them on the PR page. `gh pr edit <number>` takes the same flags. If you cannot attach them, say so in the PR and ask a person to add them.

```
gh pr create --title "<title>" --body-file <media>/body.md --attach <media>/before.png --attach <media>/after.png --attach <media>/after.webm
```
