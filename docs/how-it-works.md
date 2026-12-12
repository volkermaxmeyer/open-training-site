# How the site works

The technical side of [Court Cards](../README.md): how content gets from private notes to the static site, how releases are numbered, and the guard that keeps private data out of this public repository.

```text
private notes ──publish script──▶ src/content/sessions/*.json ──git push──▶ Vercel build ──▶ static site
                 (validate, extract,            (leak guard runs on commit and push)
                  allowlist fields)
```

- **Astro, static output, no adapter.** Tailwind for styling. No external fonts or third-party scripts; a YouTube player
  (youtube-nocookie.com) loads only after a tap on a video.
- **Content is JSON, not copied notes.** `scripts/publish.ts` reads the sessions marked for publishing and builds
  each one from named fields only, so private notes and links never reach the repo. The site validates the JSON
  against `src/lib/session-schema.ts`.
- **Feedback** is a thumb at the end of a session. Each thumb opens its own small page, so a tap is counted as a page view. An optional comment goes to a Tally form; the link carries session and thumb as hidden fields. Comments stay in Tally.
- **Visitor statistics** come from Vercel Web Analytics: no cookies, no personal profiles. **Loading times** come from Vercel Speed Insights (since 2026-11-09), also cookieless; both are named on the privacy page.
- **Every deploy is checkable.** The site serves `version.txt` with the commit it was built from;
  `scripts/check-deploy.ts` polls it until the pushed commit is live.

## Publishing

```sh
npm run publish:site -- --dry-run   # show what would change
npm run publish:site                # validate, write JSON, guard, tests, commit, push
npx tsx scripts/check-deploy.ts     # wait until Vercel serves the new commit
```

The script aborts before writing anything if a source note is unreadable or a slug does not match its filename.
Removing a session that is already live needs `--allow-unpublish`. It commits only `src/content`, the bumped `src/version.json` and its `CHANGELOG.md` line.

## Version

The imprint shows the site version from `src/version.json`. It started at 1.000 and goes up by 0.001 with every push
to main, and every version gets one line in `CHANGELOG.md`. The publish script does both itself and names the sessions
it changed; a code change runs `npm run version:bump -- "what changed"` before its commit. To jump to another number,
write it into the file by hand and add its changelog line. The pre-push guard blocks a push to main whose version is
not higher than the live one or has no changelog line.

## Leak guard

`scripts/guard.ts` runs before every commit the publish script makes and, as a git pre-push hook, on every push. On
a push it scans every file of every commit being pushed, so something committed and deleted again is still caught.
It fails on:

- personal paths and private email addresses, including URL- and HTML-encoded forms
- notes markup that should never reach the site
- content files the publish script did not produce, or whose hash does not match its manifest
- session files that do not match the schema
- a push to main without a higher version or without its changelog line

After cloning, enable the hook once:

```sh
git config core.hooksPath .githooks
```

The hook lives in each clone, and `git push --no-verify` skips it. Both are accepted risks.

Before a release with code changes, run `npx tsx scripts/guard.ts` by hand. The markup check also hits code (a nested
array that opened with two square brackets in an `.astro` file stopped 1.045), and fixing it in a later commit is not enough, since the push
scans every commit: rewrite it before the first commit, or squash the unpushed commits.

## Development

Node 24 (`.nvmrc`).

```sh
npm install
npm run dev     # local server
npm test        # vitest
npm run build
```

Local settings go in `.env.local` (gitignored), see `.env.example`.
