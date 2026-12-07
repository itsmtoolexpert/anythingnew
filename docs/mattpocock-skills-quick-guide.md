# Matt Pocock's skills: quick guide

A Claude Code plugin with 27 skills for planning, building and checking code. The main idea: **Claude asks you questions before it writes code**, so you get what you meant.

## Set up each project once

```text
/setup-matt-pocock-skills
```

Claude asks where to keep your tasks. Choose **GitHub** or **Local markdown** (files in your project), then accept the defaults.

## Pick a command

| You want to… | Type |
|---|---|
| Plan a code change | `/grill-with-docs <idea>` |
| Plan anything else | `/grill-me <idea>` |
| Build the plan | `/implement` |
| Fix a hard bug | `/diagnosing-bugs <problem>` |
| Try an idea with throwaway code | `/prototype <question>` |
| Review your branch | `/mattpocock-skills:code-review main` |
| Get a clearer explanation | `/wait-what` |
| Find the right skill | `/ask-matt <situation>` |

**New here? Start with `/grill-with-docs`.**

## Example 1: a small change

```text
/grill-with-docs Warn me when the disk is almost full
```

Claude asks questions in rounds, each with a suggested answer:

```text
❓ Q1 - Limit: Should the warning start at 90% full?
➡️ Yes. It leaves time to free up space.

❓ Q2 - Where: Should it print in the terminal?
➡️ Yes. The script already prints there.
```

Reply `yes to all`, or `1: yes, 2: no, email me`. When the plan is right, type:

```text
/implement
```

Claude writes the code, tests it, reviews it and commits it.

## Example 2: a big feature

Plan with `/grill-with-docs` first. Then, in the same chat:

| Step | You type | What happens |
|---|---|---|
| 1 | `/to-spec` | Claude writes up the plan. |
| 2 | `/to-tickets` | Claude splits it into small tasks. You approve the list. |
| 3 | `/clear` | Claude starts fresh. |
| 4 | `/implement #12` | Claude builds task 12. |

Repeat steps 3 and 4 for each task.

## Example 3: a hard bug

```text
/diagnosing-bugs The report sometimes shows 0% disk use
```

Claude must reproduce the bug before it guesses the cause. Then it fixes it and adds a test.

## Good to know

- **`/implement` commits to your current branch.** Create a new branch first.
- **Public GitHub project? Your plans are public too.** `/to-spec` and `/to-tickets` post them as GitHub issues. Choose Local markdown to keep them off GitHub Issues.
- **Use the long name for code review.** Plain `/code-review` is Claude Code's own command.
- **Command not found?** Use the long name, such as `/mattpocock-skills:grill-me`.

## Install, update, remove

Run these in a terminal, then start a new Claude Code session.

```sh
# Install
claude plugin install mattpocock-skills@claude-plugins-official

# Update (normally automatic)
claude plugin update mattpocock-skills@claude-plugins-official

# Turn off / remove
claude plugin disable mattpocock-skills@claude-plugins-official
claude plugin uninstall mattpocock-skills@claude-plugins-official
```

More: [Matt Pocock's skills on GitHub](https://github.com/mattpocock/skills). Written for version 1.3.1.
