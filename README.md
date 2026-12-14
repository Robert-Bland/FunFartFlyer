# Fun Fart Flyer

A silly, family friendly tap-to-fly game for phones. Tap to fart, fly up, dodge
the toilets and toilet paper, and collect beans.

Play it: https://robert-bland.github.io/FunFartFlyer/

## How to play

Tap (or click, or press space) to fart and fly up. Don't touch the ground or the
top of the screen. The pause button is top right; on a keyboard, P or Escape
also pauses.

Tuning lives in `src/config.ts`. Add `?debug=1` to the address to see hitboxes,
FPS, live numbers and an invincibility switch.

## Run it on your computer

You need Node.js (version in `.nvmrc`, or the current LTS).

```
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173/FunFartFlyer/).

Other commands:

- `npm test` runs the unit tests.
- `npm run build` checks the TypeScript and builds the site into `dist/`.

## Test on your phone before merging

1. Make sure your phone and PC are on the same Wi-Fi.
2. Run `npm run dev:phone`. Windows may ask to allow Node.js through the
   firewall: allow it on private networks.
3. Open the "Network" address it prints on your phone.

This is good for gameplay. Offline play and installing to the home screen only
work on the real (HTTPS) site, so test those after merging.

## How deploy works

Every merge into `main` runs `.github/workflows/deploy.yml`, which runs the tests,
builds the game, and publishes it to GitHub Pages. Nobody pushes to `main`
directly: changes arrive as pull requests that Bobby reviews and merges. Watch a
deploy in the repo's **Actions** tab.

## Install on your phone

Full install steps arrive with the PWA work (slice 7).
