# Contributing to NoteMaster

Thanks for looking. NoteMaster is a small, independently run study app, so the fastest way to get a change merged is to keep it small and say clearly what it fixes.

## Before you start

- Open an issue first for anything larger than a bug fix: new features, schema changes, anything touching generation, permissions or the citation flow. Agreeing the approach first saves a rewrite.
- Small fixes, typos, tests and accessibility improvements can go straight to a pull request.
- Security issues do not belong in a public issue. See [SECURITY.md](SECURITY.md).

## Setting up

The repository holds the full Base44 app: the React front end in `src/`, entity schemas and access rules in `base44/entities/`, and server functions in `base44/functions/`.

```
npm install
npm run dev
```

The front end runs locally against a Base44 app. Backend functions, entities and auth run on Base44, so a fork needs its own Base44 project with the same entity schemas before the functions will work. Say so in your PR if you tested the front end only.

## The rules this project cares about

These are the constraints most pull requests get asked to change, so it saves time to design around them.

1. Privacy comes first. Notebooks are private by default, there are no public notebook links, and nothing may expose one user's notebooks, sources, notes or generated content to another. Do not widen access rules in a PR. If you think a rule is wrong, open an issue rather than loosening it.
2. Generation costs real money per call. One model call per artifact, using a JSON schema, sending only the relevant passages. Never auto-generate on upload, always cache and reuse an existing artifact, keep audio scripts capped, and respect the per-notebook daily cap. A PR that adds model calls without a guard will be asked to add one.
3. Answers stay grounded. Every claim should be traceable to a passage in the user's own sources, with the citation attached. Do not add generation that invents content outside the sources.
4. Mobile first, and accessible. Most people use this on a phone. Tap targets of at least 40px, real labels on icon buttons, visible focus states, sensible heading order.
5. This repository is NoteMaster only. FlashFlow is a separate app with its own repository; do not add FlashFlow code here.

## Code style

- Match the file you are editing rather than reformatting it. A diff full of style changes hides the actual fix.
- TypeScript in server functions, with the existing `entry.test.ts` pattern for tests.
- No new dependencies without discussing it in an issue first, especially anything that adds telemetry or a client-side tracker.
- No analytics, no tracking pixels, no third-party scripts that collect user data.

## Tests

Server function changes need tests. Run the existing suite before opening a pull request and keep CI green; a red check will block the merge.

## Pull requests

Keep each pull request small and easy to review.

- **One concern per PR.** Two unrelated fixes belong in two PRs.
- **Explain it.** Fill in the What, Why and Testing sections of the PR template: what changed, why, and how you tested it.
- **Link the issue.** Put `Fixes #44` on its own line in the Why section, using your issue number. GitHub closes the issue automatically when the PR is merged. If there's no issue, delete the line.
- **Show visual changes.** Add a screenshot or short recording to the Screenshots section for anything users will see. Delete the section if it doesn't apply.
- **Pass the checks.** Run `npm run lint`, `npm test` and `npm run build` before you push. They also run automatically on every PR.
- **Sign the CLA** when the bot comments. It only takes one reply, and you only do it once.
- **Use a draft PR** if it isn't ready yet, or if you'd like early feedback.
- **Stay in scope.** Don't reformat files or rename things you didn't need to touch, as it makes the diff harder to review.

Small PRs get reviewed and merged far quicker than large ones. If you're planning something big, open an issue first so we can agree on the approach before you spend time on it.

### Commit messages

Follow the existing style: `type(area): short description`.

| Type | Use for |
|------|---------|
| `fix` | Bug fixes |
| `feat` | New features |
| `test` | Adding or changing tests |
| `docs` | Documentation only |
| `refactor` | Code changes with no change in behaviour |

For example: `fix(groups): reject study sessions scheduled in the past`.

### Review

Expect a first response within a few days. We might ask for changes, so please reply on the PR rather than opening a new one. Pushing more commits to the same branch updates it.

## Contributor licence agreement

Contributions are covered by the repository's CLA. The bot will ask you to sign on your first pull request; the check has to pass before a merge.

## Conduct

Be straightforward and decent. Disagreement about code is fine and useful; anything aimed at a person is not. Off-topic or promotional pull requests will be closed.
