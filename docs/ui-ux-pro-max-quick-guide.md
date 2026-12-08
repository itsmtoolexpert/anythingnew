# UI UX Pro Max: quick guide

A Claude Code plugin that gives Claude a design library: styles, color palettes, font pairs and usability rules. **Claude looks up a design that suits your product** instead of guessing.

## Pick a command

| You want to… | Type |
|---|---|
| Design or build a screen | `/ui-ux-pro-max <what to build>` |
| Check a screen for problems | `/ui-ux-pro-max Review <screen>` |
| Style with Tailwind or shadcn/ui | `/ui-ux-pro-max:ui-styling <component>` |
| Set up reusable colors and sizes | `/ui-ux-pro-max:design-system <what for>` |
| Make a slide deck | `/ui-ux-pro-max:slides create <topic>` |
| Make a banner | `/ui-ux-pro-max:banner-design <platform>` |
| Work on your brand's look and voice | `/ui-ux-pro-max:brand <task>` |
| Make a logo or icons | `/ui-ux-pro-max:design <task>` |

You can also just ask. Claude uses the plugin by itself for design work.

**New here? Start with `/ui-ux-pro-max`.**

## Example 1: a new page

```text
/ui-ux-pro-max Build a home page for a bakery. Show me the design first.
```

Claude searches the library and finds something like this:

```text
Style:   Vibrant & Block-based
Colors:  Warm brown #92400E on cream #FEF3C7
Fonts:   Playfair Display SC / Karla
```

Reply `Go`, or say what to change: `Calmer style, keep the colors`.

## Example 2: check a screen

```text
/ui-ux-pro-max Review the signup form. Don't change anything yet.
```

Claude checks things like text contrast, keyboard use, button size and error messages. Then say which problems to fix.

## Example 3: keep every page matching

```text
/ui-ux-pro-max Save this design system in my project
```

Claude saves it as `design-system/<project>/MASTER.md`. For the next page, say `Follow MASTER.md`.

## Good to know

- **Check the first suggestion.** The library matches keywords, so it can miss: "coffee shop" gets florist colors. Describe the mood you want, or ask for another option.
- **Use the long names in the table.** Plain `/design` and `/slides` can run a different skill.
- **Design lookups stay on your computer.** AI-made logos, icons and mockups don't: they need an API key, such as Google Gemini, and send your request to that service.
- **Already have an AI-looking screen?** [unslop](unslop-short-guide.md) is made for that.

## Install, update, remove

You need Python 3. The brand and design-system tools also need Node.js. Run these in a terminal, then start a new Claude Code session.

```sh
# Install
claude plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
claude plugin install ui-ux-pro-max@ui-ux-pro-max-skill

# Update
claude plugin marketplace update ui-ux-pro-max-skill
claude plugin update ui-ux-pro-max@ui-ux-pro-max-skill

# Turn off / remove
claude plugin disable ui-ux-pro-max@ui-ux-pro-max-skill
claude plugin uninstall ui-ux-pro-max@ui-ux-pro-max-skill
```

More: [UI UX Pro Max on GitHub](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). Written for version 2.15.0.
