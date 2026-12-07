# Agent Reach: 1-minute guide

Agent Reach lets Claude search and read sites like YouTube, Reddit, GitHub and LinkedIn. It only reads. It never posts, likes or sends messages.

## Ask Claude

| You want | Type |
|---|---|
| A video summary | `Use agent-reach to summarize <YouTube link>, English subtitles` |
| Opinions | `Use agent-reach to see what Reddit says about mechanical keyboards` |
| Jobs | `Use agent-reach to find Python developer jobs on LinkedIn` |
| A project | `Use agent-reach to find static site generators on GitHub` |

Say "agent-reach", or Claude may use its normal web search instead.

## Or use the terminal

```sh
agent-reach read https://example.com
agent-reach github read psf/requests
agent-reach reddit search "mechanical keyboard" --limit 3
agent-reach linkedin jobs "python developer" --limit 3
agent-reach youtube subtitle "<YouTube link>" --lang en
```

Results are in JSON, a format made for programs. For easy reading, ask Claude.

## Which sites need a login?

| Login | Sites |
|---|---|
| No | Web pages, GitHub, YouTube, public Reddit posts, public LinkedIn jobs |
| Yes, for most things | X (Twitter), Instagram, Facebook |

To add X, run these and log in when the browser opens. A spare account is safer.

```sh
agent-reach add twitter
agent-reach login twitter
```

## If something fails

- **See what works:** `agent-reach doctor --text`
- **YouTube subtitles:** always add `--lang en`. Otherwise it asks for Chinese first, which can trigger a limit.
- **`RATE_LIMITED`:** wait. YouTube can pause for an hour.

## Install, update, remove

You need [uv](https://docs.astral.sh/uv/). Don't install from PyPI: the `agent-reach` there is a different project.

```sh
# Install
uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip
AGENT_REACH_LANG=en agent-reach setup

# Update
AGENT_REACH_LANG=en agent-reach update

# Remove
agent-reach uninstall
uv tool uninstall agent-reach
```

`AGENT_REACH_LANG=en` keeps Claude's instructions in English.

More: [Agent Reach on GitHub](https://github.com/Panniantong/Agent-Reach). Written for version 1.6.1.
