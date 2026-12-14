# Prompts for working with AI agents

Copy, fill in the [brackets], and paste. These match the workflow in `AGENTS.md`.

## Session opener (every later session)

Follow the "every session" steps in AGENTS.md: pull main, confirm the last deploy
succeeded, list open PRs, and tell me where we are in the build order. Then plan
slice [N] on a new branch and wait for my approval.

## Session closer

Before we stop: run the tests and the build, and confirm the game is playable.
Use a subagent in a fresh context to review this slice's diff against AGENTS.md
and fix what it finds. Then merge the latest main into the branch, commit, push,
and open a pull request. Give me (1) what changed, (2) what the reviewer flagged
and what you did about it, (3) exactly what I should test by hand on my phone.

After I've tested it, I'll say "merge it" and you merge the PR. The merge
triggers the deploy.

## Addressing review comments on a PR

Read the review comments on PR #[number]. For each one, fix it on the same branch
or tell me why you disagree. Reply in the PR with what you did, then give me a
short summary.

## When something feels off

Gameplay feel: [describe, e.g. "falls too fast, gaps feel too tight at score 20"].
Adjust only the values in config.ts on a `claude/tune-...` branch, tell me what
you changed and why, and open a PR.

## When something is broken

This is broken: [what you did, what you expected, what happened, which device].
Don't fix anything yet. Reproduce it (if possible, with a test that fails because
of the bug) or explain what you think is causing it, then propose a fix and wait
for my approval.

## When it claims something works and you doubt it

How did you verify that? Show me the command you ran and its output. If you
didn't run it, say so.

## Getting the fart sounds (slice 4)

Find 10 to 12 CC0 fart sound recordings plus one "big one." For each, give me the
direct page link, author, and confirm the license on the page says CC0. If you
can download them yourself, do it and fill in CREDITS.md. If not, give me the
list and I'll download them into public/sounds/.

## Phone test checklist (after each deploy, or over Wi-Fi with `npm run dev:phone`)

- Does tapping feel responsive? Is the jump too floaty or too heavy?
- Any accidental zooming, scrolling, text selection or long-press menus?
- iPhone: is anything hidden by the notch or the home bar?
- Switch to another app mid-run and back: is it paused?
- Turn the phone sideways: does it ask you to turn it back, then stay paused?
- From slice 4: does sound play after tap to start? (Silent switch off on iPhone.)
- After slice 7: install to home screen, turn on airplane mode, and play.
- Tuning tip: add `?debug=1` to the end of the URL to see hitboxes and turn on
  invincibility, so you can test late-game difficulty without being good at it.
