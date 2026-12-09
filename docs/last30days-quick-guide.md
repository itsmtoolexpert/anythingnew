# last30days: quick guide

A Claude Code plugin that **finds out what people said about a topic in the last 30 days**. It searches places like Reddit, Hacker News and GitHub, then Claude sums it up with links.

## Pick a command

| You want to… | Type |
|---|---|
| Research a topic | `/last30days <topic>` |
| Compare things | `/last30days <A> vs <B>` |
| Compare with rivals it picks | `/last30days <product> --competitors` |
| See what's trending | `/last30days what's trending in <field>?` |
| See what a company is hiring for | `/last30days <company> --hiring-signals` |
| Search your past research | `/last30days search my library for <topic>` |
| Find out why a site is missing | `/last30days which sources are working?` |

**New here? Start with `/last30days <topic>`.**

## The first time

Claude asks how to set up. **Skip for now** is fine: Reddit, Hacker News, Polymarket (betting odds), GitHub and the web need no setup.

**Auto setup** adds YouTube and news by installing a few free tools. It then asks to use your browser logins for X and Reddit. You can say no to both.

Claude may also offer a ScrapeCreators key, for TikTok and Instagram. You can skip that too.

## Example 1: research a topic

```text
/last30days mechanical keyboards on r/MechanicalKeyboards
```

You get a summary, then a count of what it found, like this:

```text
✅ All agents reported back!
├─ 🟠 Reddit: 4 threads │ 9,405 upvotes │ 1,077 comments
```

Then just ask: `Which brands do people complain about?` Claude answers from what it found.

## Example 2: change the search

Add these after the topic:

| Add | What it does |
|---|---|
| `--days=7` | Looks at the last 7 days |
| `--quick` | Faster, finds less |
| `--deep` | Slower, finds more |
| `--register=eli5` | Uses simple words |
| `--html` | Makes a page you can share |

```text
/last30days electric cars --days=7 --quick
```

## Good to know

- **Check the links.** It ranks by likes and votes. Popular doesn't mean true.
- **Reddit came back empty?** Reddit blocks some networks. Name a community, as in Example 1.
- **Think before sharing your Reddit login.** Searching with it may break Reddit's rules and put your account at risk.
- **Your topic goes to the sites it searches.** Don't put secrets in it.
- **Reports are saved** in `Documents/Last30Days`. Removing the plugin doesn't delete them.

## Install, update, remove

You need Python 3.12 or later. Run these in a terminal, then start a new Claude Code session.

```sh
# Install
claude plugin marketplace add mvanhorn/last30days-skill
claude plugin install last30days@last30days-skill

# Update
claude plugin marketplace update last30days-skill
claude plugin update last30days@last30days-skill

# Turn off / remove
claude plugin disable last30days@last30days-skill
claude plugin uninstall last30days@last30days-skill
```

More: [last30days on GitHub](https://github.com/mvanhorn/last30days-skill). Written for version 4.9.0.
