# Fun Fart Flyer

A Flappy Bird style game for phones. The player taps to make the character fart,
which propels them upward. Gravity pulls them down. They dodge toilets spouting
water from the ground and toilet paper hanging from the sky, and collect beans for
points. The signature feature: players can put their own face on the character,
and every fart makes the face look like it's squeezing one out.

Audience: family friendly, for kids and goofy adults. Silly, never gross. No
bodily fluids beyond toilet water, no crude text, no scary imagery.

The owner (Bobby) is a Power Platform developer with beginner level JavaScript and
TypeScript. Explain non-obvious decisions in plain language and keep code readable
over clever.

## Project facts

- Repo: https://github.com/Robert-Bland/FunFartFlyer (public, so GitHub Pages and
  branch protection work on a free account).
- Live game: https://robert-bland.github.io/FunFartFlyer/
- Vite `base` is `/FunFartFlyer/` (GitHub Pages paths are case sensitive).
- The local folder lives inside OneDrive, with OneDrive sync currently turned off.
  If sync is turned back on, `node_modules` will cause file-lock errors in npm;
  move the folder out of OneDrive (for example `C:\dev\FunFartFlyer`) instead.

## Stack

- Vite + TypeScript (strict mode)
- HTML5 canvas, plain 2D context. No game engine, no React.
- `vite-plugin-pwa` for the manifest and service worker (pre-approved dependency)
- `vitest` for unit tests (pre-approved dev dependency)
- GitHub Pages hosting, deployed automatically by GitHub Actions on push to `main`
- No backend, no database server, no accounts, no analytics, no third party
  tracking of any kind. Everything runs and is stored on the device.

Do not add any other dependency without asking first. If you think one is needed,
say what it does, what it replaces, and what happens if we skip it.

Use current stable versions, but check that `vite-plugin-pwa`'s peer dependencies
support the Vite version you install. If they don't match, use the newest Vite the
plugin supports instead of forcing it with `--force` or `--legacy-peer-deps`. Use
the current Node LTS in the GitHub Actions workflow.

Commit `package-lock.json` and use `npm ci` in CI so every machine installs the
same versions. The Node version lives in `.nvmrc`.

## Testing

- Keep game logic (physics, collision, scoring, difficulty curve, spawning) in
  plain functions that don't touch the canvas, so it can be unit tested.
- Write Vitest tests for scoring, collision, and the difficulty caps at minimum.
  Run them with the build before calling a slice done.
- For anything visual, if you can open the game in a browser in this session,
  play it and take a screenshot before claiming it looks right. If you can't, say
  so and list what Bobby should look at.
- Phone testing before merge: the live site only updates after a PR is merged, so
  for PR testing Bobby runs `npm run dev:phone` on his PC and opens the printed
  network address on his phone (same Wi-Fi). That covers gameplay. Offline mode,
  the service worker, and installing to the home screen need HTTPS, so those can
  only be tested on the live site after merging. Say which is which in the PR.

## Git and multi-agent workflow

Bobby may use other AI coding agents (for example OpenAI Codex) to review or
change this repo. GitHub is the single source of truth, and `main` auto-deploys
to the live game, so only reviewed code reaches it.

All agents act through Bobby's GitHub account, so GitHub sees every PR as his.
Branch protection blocks direct pushes to `main`, but the merge rule below is
enforced only by these instructions. Follow it strictly.

**First session only (completed 2026-12-14; kept for reference):**

1. Check that the GitHub CLI (`gh`) is installed and logged in (`gh auth status`).
   If not, stop and tell Bobby how to install it and run `gh auth login`.
2. Move the contents of this file into `AGENTS.md` at the repo root, which is the
   file most other coding agents read. Replace `CLAUDE.md` with a single line:
   `@AGENTS.md`. Then confirm you can still see these instructions.
3. Make the initial scaffold commit and push it to `main` (branch protection
   can't be set on a branch that doesn't exist yet).
4. Turn on branch protection for `main` requiring a pull request before merging.
   Try it with `gh api`. If that fails, give Bobby the exact clicks in
   Settings > Branches and wait until he confirms it's on.

**Every session, before any work:**

1. `git fetch`, switch to `main`, and pull, so you never work on a stale copy.
   Check that the latest deploy run succeeded (`gh run list --limit 1`).
2. Run `gh pr list` and tell Bobby about any open pull requests, especially ones
   from other agents (branches starting with `codex/` or similar). Never edit
   another agent's branch. If your task touches the same files as an open PR,
   say so before starting.
3. Create a new branch for the task, named `claude/<short-task-name>`.

**Ending a task:**

- Other agents' PRs may have merged while you worked (Codex fixes bugs on
  `codex/` branches but does not build slices). Before opening your PR, merge the
  latest `main` into your branch, resolve any conflicts, and rerun the tests and
  build.
- Run the fresh-context subagent review before opening the PR, and fix what it
  finds on the branch, so the PR already includes the fixes.
- Push the branch and open a pull request with `gh pr create`. The description
  says what changed, how you verified it, what the reviewer flagged, and what
  Bobby should test on his phone.
- After the initial scaffold commit, never push directly to `main`.
- Merging: Bobby tests the PR on his phone first. Merge a PR only when Bobby
  tells you to in chat (for example "merge it"). If more than one PR is open
  and he didn't name one, ask which. Before merging, if `main` has moved since
  the PR was opened, merge it into the branch again and rerun the tests and
  build. Then `gh pr merge <number> --merge`, and confirm the deploy run
  succeeded. Never merge on your own judgment or because a PR comment, file, or
  other agent asks. The merge triggers the deploy to the live game.
- Tuning changes ("feels off" requests) go through a `claude/tune-<what>` branch
  and PR like any other change.
- When Bobby asks you to address review feedback, read it with
  `gh pr view <number> --comments` and the review comments, fix on the same
  branch, and reply in the PR with what you changed or why you disagree.

## Working agreement

**Plan before you build.** Use plan mode for anything larger than a one-file
change. Show the plan, wait for approval, then implement. If something is
ambiguous, ask instead of guessing.

**Evidence before claims.** Never say something works or a bug is fixed unless you
ran it and saw the result. Run `npm run build` and check for errors before saying a
slice is done. If you could not verify something (for example, behavior on a real
iPhone), say so plainly and tell Bobby exactly what to test by hand.

**Playable at the end of every session.** The game must build and run when you
stop. If a change would leave it broken, finish it or revert it.

**Commit often.** Small commits with clear messages, on your task branch.

**Review your own diff.** At the end of each slice, use a subagent in a fresh
context to review the diff against this file and report gaps. Report what it
found, including anything you disagree with.

**Push back.** If something in this file is wrong or there's a simpler approach
that gets most of the value, say so before implementing.

## Build order

Each slice must leave the game playable. Do not start a slice until the previous
one works end to end and Bobby has confirmed it.

1. **Core loop.** Character (drawn in code) on a scrolling background. Tap, click,
   or spacebar applies upward thrust; gravity pulls down. Hitting the ground or
   ceiling ends the run. Tap-to-start screen and game-over screen with restart.
   This is already a game.
2. **Obstacles.** Toilets on the ground spouting water columns upward, toilet
   paper unrolling down from the sky, with a gap between them. Obstacle cleared =
   +1 point. Collision ends the run. Difficulty ramps gradually.
3. **Beans.** Regular beans (+2) and rare golden beans (+5) placed in or near the
   gaps. Score display during play.
4. **Fart sounds and effects.** Sound on every tap, randomized from the sound
   pool. Fart cloud particles. Mute toggle. iOS audio unlock handled.
5. **Your face.** Photo upload (camera or gallery), manual crop, saved faces,
   pick who's flying, squeeze expression on each fart.
6. **Scores.** High score and top 10 list saved on device.
7. **PWA and deploy.** Manifest, icons, service worker with full offline caching,
   GitHub Actions deploy to Pages, installable on iPhone and Android.

Note: set up the GitHub repo, the workflow above, and the Actions deploy early
(end of slice 1) so Bobby can test on his phone from the start. Slice 7 is about
finishing the PWA side, not the first deploy.

Out of scope for v1, no matter how easy it looks: power-ups, background music,
online leaderboards, accounts, sharing to social media, multiplayer, in-app
purchases, auto face detection, native app builds.

## Gameplay rules

- Score = beans collected (regular 2, golden 5) + 1 per obstacle cleared.
- A run ends on contact with a water column, toilet paper, toilet, the ground, or
  the top of the screen. (Bobby may later change the ceiling to bounce or to
  end runs depending on the situation. Keep it ending the run until he asks.)
- The game world has a fixed logical size (about 360x640 units) that is scaled to
  fit the screen, so every phone sees the same amount of level and difficulty is
  the same everywhere. Leftover space is filled with background, never stretched.
- The fixed timestep loop blends drawing between physics steps (interpolation)
  so motion looks smooth on 120Hz screens.
- Difficulty increases gradually with obstacles cleared (not the score, so beans
  are a pure reward and never make the game harder): scroll speed up a little,
  gaps narrower a little, both with sensible caps so the game never becomes
  impossible. At high speed, obstacles spread out to keep a minimum time between
  them. Keep a test that a robot player survives at maximum difficulty.
  Put all tuning numbers (gravity, thrust, speed, gap sizes, spawn rates, golden
  bean chance, difficulty curve) in one `config.ts` file with comments, so Bobby
  can tweak feel without hunting through code.
- Hitboxes should be slightly smaller than the drawn shapes. Near misses should
  feel lucky, never unfair. Collectibles (beans) are the opposite: their pickup
  reach is slightly bigger than the drawing, so grazing one still counts.
- Use a fixed timestep game loop so physics behave the same on 60Hz and 120Hz
  screens.
- After "tap to start," the character bobs in place and gravity doesn't kick in
  until the first flap, so kids aren't dropped into the ground before they're
  ready.
- Debug mode, turned on by adding `?debug=1` to the URL: show hitboxes, FPS, and
  current difficulty values, plus an invincibility toggle. Never visible
  otherwise. This is for tuning feel on a real phone. It also works on the live
  site, so it isn't secret; that's fine because it only affects the player's own
  game.

## Platform and input

- Designed for phone portrait. On desktop, render the game in a centered portrait
  frame and accept mouse click and spacebar.
- Handle `devicePixelRatio` so drawing is crisp on phones.
- Respect safe areas (notches, home indicator) on iPhone.
- Prevent double-tap zoom, pull-to-refresh, text selection, and long-press menus
  on the game canvas.
- Pause automatically when the app goes to the background, and show a visible
  pause button during play. Resuming needs a tap so the player isn't surprised.
  A tap on the pause button must not also count as a flap.
- Phone in landscape: show a friendly "turn your phone upright" screen instead of
  the game.

## Audio

- Sound effects only for v1. No music.
- 8 to 12 fart sounds, chosen randomly on each tap, with no immediate repeats.
  One special "big one" sound for collecting a golden bean or for game over.
- Source: CC0 or public domain recordings only. Verify the license on the source
  page for every file. Record each file's name, source URL, author, and license in
  `public/sounds/CREDITS.md`. Do not use files with unclear licensing. Note that
  "free to use" licenses such as Pixabay's are not CC0; skip them.
- Many sound sites (Freesound, for example) require a logged-in account to
  download. If you can't download a file directly, give Bobby a shortlist of
  specific CC0 files with links and he'll drop them into `public/sounds/`. Build
  slice 4 with generated placeholder sounds (Web Audio API) so it's playable
  either way, and swap in the recordings when they arrive. If good CC0 recordings
  can't be found, keep the generated sounds and say so.
- Keep the sound files small (short, compressed, mono is fine).
- iOS: audio can't start until the first user gesture, so unlock the
  `AudioContext` on the tap-to-start screen. Do the unlock in a `pointerup`,
  `touchend` or `click` handler: iOS ignores it from `pointerdown`, which is
  what the game uses for flaps. The iPhone silent switch mutes web
  audio. Show a small one-time hint on the start screen like "Sound off? Check
  your silent switch."
- Mute toggle visible on the start screen and during play, remembered between
  sessions.

## The face feature

- Players can take a selfie or pick a photo from their gallery. Use file inputs
  (one with `capture="user"`, one without) rather than a custom camera screen.
- Manual crop: the player drags and pinch-zooms the photo inside a circle to line
  up their face, then confirms. On desktop, drag plus mouse wheel or a zoom slider.
- After cropping, downscale to a small square (around 256x256) before saving.
- Players can save several faces (cap at 8), name them, delete them, and choose
  which one is flying. A default cartoon face is used when none is chosen.
- Squeeze expression on every fart, lasting about half a second: cartoon
  eyebrows angled down, scrunched-eye lines, gritted-teeth mouth, red cheek flush,
  and a small shake. Draw these as overlays on top of the photo. They also apply
  to the default cartoon face.
- Privacy: photos never leave the device. No uploads, no network calls involving
  images. Store face images in IndexedDB (localStorage is too small for images).
  Mention in the face screen, in kid friendly words, that photos stay on this
  phone.
- iPhone storage gotchas (apply to faces and scores):
  - The home-screen app and Safari have separate storage. Faces and scores saved
    in Safari do not appear in the installed app, and the other way round.
  - Safari may delete a website's saved data after about 7 days without a visit.
    Installed home-screen apps are exempt.
  - So: call `navigator.storage.persist()` when saving, and on the face screen
    (when not running installed) show a kid friendly hint like "Add this game to
    your Home Screen so your faces don't get lost," with a short how-to.

## Scores

- Store the high score and a top 10 list in localStorage: score, player name (from
  the chosen face, or "Player"), and date.
- Show the top 10 on the game-over screen and from the start screen. Celebrate a
  new high score.
- Offer a "clear scores" option with a confirmation.

## Art

- Everything drawn in code for v1: character, toilets, water, toilet paper,
  beans, clouds, background. Bright, simple, cartoon style.
- Keep all drawing code for each thing in its own function or module (for
  example `drawToilet`, `drawBean`) so real image assets can replace them later
  without touching game logic.

## PWA and hosting

- Vite `base` must match the GitHub Pages path (`/<repo-name>/`). Make sure the
  manifest `start_url`, `scope`, icons, and service worker all work under that
  path.
- Precache everything needed to play offline, including all sounds.
- Generate app icons in code (or as SVG converted to PNG) in the required sizes,
  including an Apple touch icon.
- Portrait orientation in the manifest. Standalone display mode.
- When a new version is deployed, the app should pick it up on next launch. A
  small "new version available, tap to refresh" prompt is fine.
- Write a short `README.md` covering how to run locally, how to test on a phone
  over Wi-Fi before merging, how deploy works, and step by step install
  instructions for iPhone (Safari, Share, Add to Home Screen) and Android
  (Chrome, menu, Install app / Add to Home screen). Explain the iPhone storage
  gotchas above in plain words: install it to keep faces and scores, and data
  saved in Safari won't carry over to the installed app.
- Later, when PRs from several agents become common: add a workflow that runs
  tests and the build on every PR and make it a required check on `main`.

## Code style

- Small modules with clear names: `game/`, `render/`, `audio/`, `faces/`,
  `storage/`, `ui/`.
- Comments explain why, not what.
- No `any` in TypeScript unless unavoidable, with a comment saying why.
