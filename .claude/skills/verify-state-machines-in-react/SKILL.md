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
- **Docs or unit tests only**: nothing from here.
