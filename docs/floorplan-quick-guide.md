# Floorplan: quick guide

A Claude Code plugin that **draws a map of your app**. Claude reads your code and gives every part and file a plain-English name. You explore the map in your browser.

## Pick a command

There is one command, `/floorplan:floorplan`. You can also just ask:

| You want to… | Type |
|---|---|
| Make a map | `Make me a floorplan of this app` |
| Update it after changes | `Update the floorplan` |
| Trace one job through the app | `Add a flow showing how a new user signs up` |
| Fix the problems it found | `Fix the important issues from the floorplan's Health check` |
| Get a copy to send to someone | `Export the floorplan` |
| Plan an app you haven't built | `Here's my PRD. Make me a floorplan of what we'd need to build` |

**New here? Start with `Make me a floorplan of this app`.**

## Example 1: make your first map

1. Open your project in Claude Code. If the app is split across several repos, open the folder that holds them all.
2. Type `Make me a floorplan of this app`.
3. Wait a few minutes. Big apps take longer.

The map opens in your browser and starts with a short tour.

## Example 2: ask the map

Type in the bar at the bottom of the map:

```text
What happens when someone places an order?
```

You get a short answer, plus the cards involved.

## Find your way around

| To… | Do this |
|---|---|
| Go inside a card | Double-click it |
| Go back up | Press Backspace |
| Search | Press `/` |
| See risks, such as passwords left in the code | Click **Health** |
| See what Claude just changed | Click **Recent work** |

## Good to know

- **Health is a quick check, not a security audit.** A short list doesn't prove your app is safe.
- **It doesn't change your code.** It adds a `floorplan/` folder, which git ignores. It may offer to add a note to `CLAUDE.local.md`. You can say no.
- **It uses your Claude plan.** The first map costs the most. Updates only re-read what changed.
- **Check before you share an export.** It shows how your app fits together, but not your source code.

To open the map again later, run this in your project folder:

```sh
node floorplan/serve.mjs
```

Add `--stop` to stop it. It also stops by itself two hours after you close the last tab.

## What leaves your computer

The plugin has no tracking. The map and its small server run only on your computer. Some things do go out:

| When | What is sent | To |
|---|---|---|
| Claude makes or updates a map | The code it reads, as in any Claude Code task | Anthropic |
| You ask the map a question | Your question, plus the map details and code needed to answer | Anthropic (OpenAI if you use Codex) |
| You click **Notify me** on the card about a future hosted version | Your email, and "just me" or "with my team" | The plugin's author |
| You agree to publish the map to claude.ai | File paths, names, descriptions and structure, not source code | Your private claude.ai account |
| You submit a false alarm report | The text you see before sending. It can name a file | GitHub, in public |

- **Private code?** Don't map a project if you wouldn't want Anthropic to receive its code.

### Keep it to Claude only

If the map can't find Claude but you have Codex, it sends your questions to OpenAI instead. To prevent that, and to hide the card that asks for your email, add these lines to `~/.zshrc` (Mac):

```sh
export FLOORPLAN_ENGINE=claude
export FLOORPLAN_NO_PROMPTS=1
```

Then:

1. Open a new terminal. If you use VS Code, restart it too.
2. If a map is already running, restart it from your project folder:

```sh
node floorplan/serve.mjs --stop
node floorplan/serve.mjs
```

It should say `asking via Claude Code CLI`.

## Install, update, remove

You need Node.js 18 or later. Run these in a terminal, then start a new Claude Code session.

```sh
# Install
claude plugin marketplace add haydenschmitty/floorplan
claude plugin install floorplan@floorplan

# Update
claude plugin marketplace update floorplan
claude plugin update floorplan@floorplan

# Turn off / remove
claude plugin disable floorplan@floorplan
claude plugin uninstall floorplan@floorplan
```

Removing the plugin leaves the `floorplan/` folders in your projects. Delete them yourself.

More: [Floorplan on GitHub](https://github.com/haydenschmitty/floorplan). Written for version 0.11.0.
