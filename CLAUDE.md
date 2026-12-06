# Health Tracker — Release 2.0 Workflow

## Project

Health Tracker is being rebuilt on a React + Node.js + MongoDB Atlas stack:

- **Client:** React (web UI).
- **API:** Node.js server.
- **Database:** MongoDB Atlas. Data is upserted per (date, metric), and the UI reflects changes live.

## Branching and releases

- `release/2.0` is the integration branch for Release 2.0. Never commit directly to it.
- Every feature for Release 2.0 gets its own branch, named `feature/<short-name>`, created from the latest `release/2.0`.
- Open a pull request from the feature branch into `release/2.0`.
- **Do not merge a pull request until the user has reviewed and approved it.** Share the PR link and wait for approval.
- After approval, merge the PR into `release/2.0`, then delete the feature branch on both the remote and locally.

## Development rules

- Use TDD: write failing tests first, then implement until they pass.
- Run the test suite (and lint/typecheck once configured) before opening a PR.
- Keep each PR focused on one feature.

## Secrets

- Never commit credentials, passwords, or connection strings.
- Keep real values in `.env` (git-ignored). Commit only `.env.example` with placeholders.
