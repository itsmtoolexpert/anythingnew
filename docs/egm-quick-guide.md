# Elephant-Goldfish (EGM): quick guide

EGM is a Claude Code plugin that gets your plans and code checked by fresh eyes.

- **Elephant**: your chat. It remembers everything, so it misses its own blind spots.
- **Goldfish**: new agents that never saw your chat. They spot what you forgot to say.
- **You**: decide what to fix.

## Pick a command

| You want to… | Type |
|---|---|
| Make a small change or fix a bug | `/egm:egm-lite <task>` |
| Check code you already changed | `/egm:egm-lite review` |
| Explore a big idea | `/egm:egm-brainstorm <idea>` |
| Turn the idea into a design document | `/egm:egm-draft` |
| Review a design document | `/egm:egm-review <file>` |
| Fix what a review found | `/egm:egm-resolve <file>` |
| Find where documents and code disagree | `/egm:egm-drift-report <folder>` |
| Write READMEs for existing code | `/egm:egm-bootstrap <folder>` |
| Review any document with reviewers you choose | `/egm:egm-review-loop <file>` |

**New here? Start with `/egm:egm-lite`.**

## Example 1: a small change

Type these one at a time:

| Step | You type | What happens |
|---|---|---|
| 1 | `/egm:egm-lite Warn when disk use is over 90% in disk_info.py` | Claude questions the idea. No code yet. |
| 2 | `checklist` | Claude writes the plan to `egm_lite_checklist.md`. |
| 3 | `goldfish` | A fresh agent checks the plan. Skip this if the change is simple. |
| 4 | `exec` | Claude writes the code and runs the tests. |
| 5 | `goldfish` | A fresh agent checks the code. |

Then read the result:

- `[✅ LGTM]`: no problems found.
- `[🛠️ 2 FIX | 🛡️ 1 CONTEST]`: two problems to fix, and one that Claude thinks is a false alarm. Type `exec` to fix them, then `goldfish` to check again.

## Example 2: a big feature

```text
/egm:egm-brainstorm Email me when any disk is almost full
```

Answer the questions. You get `concepts_brief.md`.

```text
/egm:egm-draft
```

Approve each section. You get `design_draft.md`.

```text
/egm:egm-review design_draft.md
```

Fresh agents review it in stages. Read each report and choose what to fix. Then build it:

```text
Implement design_draft.md
```

## Example 3: are my documents still true?

```text
/egm:egm-drift-report docs/
```

You get a dated file such as `2026-12-07_DRIFT_REPORT.md`. For each mismatch, fix the document or the code.

## Good to know

- **You must type the commands.** Claude cannot start them for you.
- **A full review uses a lot of tokens.** It starts 7 to 10 agents or more. Use `egm-lite` for small work.
- **Review cut off by a usage limit?** Stages are numbered 5 to 9. To run stage 8: `/egm:egm-review design_draft.md 8`
- **Files land in your current folder.** To move them, add this line to `CLAUDE.md`: `EGM artifact directory: scratch/egm`
- **Still run your tests.** A review does not replace them.

## Install, update, remove

Run these in a terminal, then start a new Claude Code session.

```sh
# Install
claude plugin marketplace add google/elephant-goldfish-model
claude plugin install egm@egm

# Update
claude plugin update egm@egm

# Turn off / remove
claude plugin disable egm@egm
claude plugin uninstall egm@egm
```

"Default agents/ folder is ignored" is a normal notice, not an error.

More: [official docs](https://github.com/google/elephant-goldfish-model/blob/main/docs/getting_started.md)
