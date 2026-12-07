# Ponytail: quick guide

Ponytail is a Claude Code plugin that makes Claude write **less code**. Claude reuses what you already have and skips extras you didn't ask for. It still keeps security, error handling and accessibility.

It turns on by itself in every new session. **Just ask for what you want, as usual.**

## Commands

| You want to… | Type |
|---|---|
| Review your latest changes | `/ponytail-review` |
| Check the whole project | `/ponytail-audit` |
| List the shortcuts Claude took | `/ponytail-debt` |
| Change how strict it is | `/ponytail lite`, `/ponytail full` or `/ponytail ultra` |
| Turn it off for this session | `/ponytail off` |
| Turn it back on | `/ponytail` |
| See all commands | `/ponytail-help` |

The review, audit and debt commands only report. They change no code.

## Example 1: build something

> Add a date picker to the form

| | What Claude builds | Lines |
|---|---|---|
| Without Ponytail | A calendar from scratch | 335 |
| With Ponytail | The project's own input box, plus the browser's built-in date picker | 10 |

This is a real result from the author's tests.

## Example 2: pick a level

You ask: *"Make this slow function faster with a cache."*

| Level | What Claude might do |
|---|---|
| `lite` | Builds the cache you asked for, then mentions that Python has one built in. |
| `full` (default) | Adds one line: `@lru_cache`. |
| `ultra` | First asks if you need a cache at all. |

## Example 3: review your changes

```text
/ponytail-review
```

You get a numbered list, worst first:

```text
Must fix
1. Orders land on the wrong day (billing/close_day.py:L40-52)
   Problem:       The server clock is in UTC, so late orders in Berlin
                  are billed a day early.
   Fix:           Use the shop's time zone. One line.
   If we skip it: Accounting fixes the dates by hand.

Verdict: fix 1 first.
```

Then reply `fix 1`.

## Example 4: track shortcuts

When Claude takes a shortcut, it leaves a comment with the limit:

```python
# shortcut: loads the whole file into memory, stream it above 100 MB
```

`/ponytail-debt` collects these comments into one list, so none get forgotten.

## Good to know

- **The level resets in each new session.** To keep one, type `/ponytail default lite`.
- **Say "stop ponytail" on its own.** Inside a longer message it may not turn off.
- **It keeps a local log** of task names, cost and tokens in `~/.config/ponytail/band/`. To stop it, type `/plugin configure ponytail@ponytail` and turn off **Task board**.
- **The cost bar above the prompt** doesn't show in the VS Code chat panel. Elsewhere, `/ponytail band` hides or shows it.
- **Command not found?** Use the long name, such as `/ponytail:ponytail-review`.

## Install, update, remove

You need Node.js. Run these in a terminal, then start a new Claude Code session.

```sh
# Install
claude plugin marketplace add DietrichGebert/ponytail
claude plugin install ponytail@ponytail

# Update
claude plugin marketplace update ponytail
claude plugin update ponytail@ponytail

# Turn off / remove
claude plugin disable ponytail@ponytail
claude plugin uninstall ponytail@ponytail
```

More: [official docs](https://github.com/DietrichGebert/ponytail). Written for version 5.3.3.
