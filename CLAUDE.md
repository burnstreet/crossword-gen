# Allgemein

nutze immer caveman skill
nutze ponytail, wenn du code schreibst

# Development

Do TDD and BDD for all business requirements.
use BDD playwright for e2e tests
Spec first for changes to the app

# Commits

before every commit run, as subagent(s)

- claudy-code-detector
- security-review

and when the commit changes code also

- code-review
- simplify

# PRs

no squash merges

## Agent skills

### Issue tracker

Local markdown: issues live as files under `.scratch/<feature>/` in this repo. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
