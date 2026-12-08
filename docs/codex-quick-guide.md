# Codex review: quick guide

A Claude Code plugin from OpenAI. Codex, OpenAI's coding AI, reviews your code from inside Claude Code, so **a second AI checks Claude's work**.

## Pick a command

| You want to… | Type |
|---|---|
| Review your changes | `/codex:review` |
| Review your whole branch | `/codex:review --base main` |
| Question the design | `/codex:adversarial-review <what to focus on>` |
| Have Codex fix something | `/codex:rescue <problem>` |
| Check on a background job | `/codex:status` |
| Read its result | `/codex:result` |
| Stop it | `/codex:cancel` |

The two review commands only report. They change no code.

**New here? Start with `/codex:review`.**

## Example 1: check before you commit

```text
/codex:review
```

Claude asks whether to wait or run it in the background. Wait for a small change. For a big one, choose background, then use `/codex:status` and `/codex:result`.

To fix what Codex found, tell Claude: `Fix the first problem`.

## Example 2: look for one kind of problem

```text
/codex:adversarial-review --wait what could crash in disk_info.py?
```

You get a list, worst first, like this:

```text
Verdict: needs-attention

Findings:
- [medium] Crashes on disks that report no size (disk_info.py:7)
  The total can be 0, so the division fails.
  Recommendation: Return 0 when the total is 0.
```

`approve` means Codex found no serious problems.

## Good to know

- **Your code goes to OpenAI.** Don't use it on code you can't share.
- **It uses your Codex limits**, as well as your Claude ones.
- **`/codex:rescue` can edit your files.** Commit first, so you can undo. Claude may also hand Codex a hard task without being asked.
- **No uncommitted changes?** `/codex:review` compares your branch with `main` instead.
- **Leave the review gate off.** It makes Codex check Claude's replies automatically, which can loop and use up your limits. To turn it off: `/codex:setup --disable-review-gate`
- **Not working?** `/codex:setup` shows what's missing.

## Install, update, remove

You need Node.js 18.18 or later, and a ChatGPT account (Free works) or an OpenAI API key. Run these in a terminal, then start a new Claude Code session.

```sh
# Install
npm install -g @openai/codex
codex login
claude plugin marketplace add openai/codex-plugin-cc
claude plugin install codex@openai-codex

# Update
npm install -g @openai/codex@latest
claude plugin marketplace update openai-codex
claude plugin update codex@openai-codex

# Turn off / remove
claude plugin disable codex@openai-codex
claude plugin uninstall codex@openai-codex
npm uninstall -g @openai/codex
```

More: [Codex plugin on GitHub](https://github.com/openai/codex-plugin-cc). Written for version 1.0.6.
