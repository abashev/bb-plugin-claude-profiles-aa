# Claude Profiles [AA] for bb

A fork of Yasser Rabee's [Claude Profiles](https://github.com/YasserRabee/bb-plugins/tree/master/plugins/claude-profiles)
(MIT), continued from 0.4.1. See [How this fork differs](#how-this-fork-differs).

```
bb plugin install git:https://github.com/abashev/bb-plugin-claude-profiles-aa.git@^0.8.0
```

Or install **Claude Profiles [AA]** from bb's plugin store.

## How this fork differs

- **Sidebar icon colors.** Give each account its own color for the Claude
  logo beside thread titles.
- **Provider usage card.** Each account shows in bb's Provider usage card, once
  per machine, with its plan and 5h, weekly and per-model weekly limits.
- **macOS Keychain.** On macOS Claude Code keeps a config folder's login in the
  Keychain; the plugin reads it there, so login checks, plan and usage work.
- **Helper threads.** A hidden helper thread another plugin starts for a thread
  (Auto Title [AA]'s title check, for one) runs on that thread's account.
- **bb's settings components.** Accounts and defaults are bb settings cards,
  and adding or editing an account opens a bb dialog.
- **Its own id.** Plugin id `claude-profiles-aa`. Do not enable it together with
  Claude Profiles; see [Moving from claude-profiles](#moving-from-claude-profiles-or-claude-accounts).

![Claude Profiles [AA] settings: accounts with login check and usage per machine, and default accounts for all projects and per project](docs/settings.png)

## How it works

Use several Claude Code accounts in bb: a default account per project, and a
per-thread override. Each Claude Code command a thread runs gets its
account's `CLAUDE_CONFIG_DIR` (and, for accounts with a `claude setup-token`
token or a Console API key, a wrapper as `BB_CLAUDE_CODE_EXECUTABLE` that
exports `CLAUDE_CODE_OAUTH_TOKEN` or `ANTHROPIC_API_KEY`) through
`bb.providers.experimental_contributeEnv("claude-code", …)`.

## Sidebar icon colors

![Example threads with red, purple, and default Claude icons](docs/sidebar.png)

In Settings → Plugins → Claude Profiles [AA], add or edit an account, pick one
of six colors under **Sidebar icon color** and save. Choose **Default** to restore Claude's own
color. In the sidebar, keep Organize → Rows → Provider icons enabled.

The color follows the account pinned to each thread. Switching accounts
updates the icon. Changing a project default leaves existing pins alone.
Machine login and threads without a pin keep the original color.

This uses a content script to style the logo in bb's bundled thread list.
Custom lists or changes to bb's row markup may leave the logo unchanged.

## Live login check, plan and usage

`check` and the Settings rows ask Anthropic about each account on the
thread's machine, with the credential Claude Code would use there (the
account's token or API key, else the config dir's `.credentials.json`). They
use the calls Claude Code makes itself:

| Credential | Calls | Gives |
| --- | --- | --- |
| `/login` in a config dir | `GET /api/oauth/profile`, `GET /api/oauth/usage` | accepted or revoked, email, plan (Pro, Max 5x…), 5h, weekly and per-model weekly usage |
| `claude setup-token` token | the same | accepted or revoked only: the profile call answers 403 (no `user:profile` scope) and usage answers 429 |
| Console API key | `GET /v1/models` | accepted or revoked; API keys have no 5h/weekly limits |

A 401 is reported as "revoked or expired", apart from a missing config dir or
login. An expired access token in a config dir is not called: Claude Code
refreshes it on its next run. On macOS a config dir's login is in the
Keychain: the host reads the item Claude Code keeps for that
`CLAUDE_CONFIG_DIR` (`Claude Code-credentials-<sha256 of the dir, 8 hex>`)
with `security find-generic-password`. The server keeps the last answer per
machine in memory for 3 minutes (longer if usage answered 429 with
`retry-after`), and re-checks only while a picker is open, the Settings
section is on screen, or the Provider usage card asks.

## Helper threads

A hidden helper thread that another plugin starts for a thread, linked by
`lifecycleOwnerThreadId` (Auto Title AA's title check, for one), runs on its
owner's account (source `owner`). An owner that has not run yet is pinned
first, so a new-thread pick goes to the thread it was made for and never to a
helper. An owner on another provider (Codex, say) has no account, and its
helper gets the defaults.

## Provider usage card

Each account is also a `provider-usage.v1` source, so bb's Provider usage
card (sidebar footer, and Settings → Installed plugins → Provider usage)
shows it once per machine, next to the machine's own Claude Code login, with
its plan and its 5h, weekly and per-model weekly limits. When an account is
the same Anthropic account as the machine's login, the card shows one row.

- Accounts with a config dir only are shown; token and API key accounts are
  hidden by default (they report no usage). Toggle it with "Show in Provider
  usage" in the account form or `bb claude-profiles-aa show-usage <id> on|off`.
- Listing never contacts Anthropic; reading an account checks that machine
  only, at most every 3 minutes unless the card asks for a refresh.
- The card titles a machine's row with the account's email once usage
  loads, and "Claude Code" before that (an expired or missing login); it
  shows source labels only for shared resources.
- The last accepted usage per machine is kept in kv (no email, no secret).
  When the access token has expired or Anthropic throttles the usage call,
  the card shows that last usage with its older time instead of an error.

## Moving from claude-profiles or claude-accounts

This plugin continues Yasser Rabee's `claude-profiles` (called
`claude-accounts` up to 0.2.2) under the id `claude-profiles-aa`. Do not enable
it together with either of them: each one sets the Claude Code account of
every thread, and they would override each other. bb has no manifest field
that declares such a conflict, so disable or remove the old plugin first.

bb keeps a plugin's saved data under its id, so accounts, defaults and thread
picks don't carry over. Re-add each account with `bb claude-profiles-aa add`
(or Settings → Plugins → Claude Profiles [AA] → Add account) and set the defaults
again. Threads pinned under the old plugin are pinned again on their next run.

The old plugin also left files on each machine that ran its threads: the
token or API key file and wrapper for each token account, in
`~/.bb/plugins/<old id>/host-data/profiles/<id>/`. Uninstall the old plugin,
then delete that folder if it is still there.

- `resolve.ts`: profile shapes, token and API key validation, the pinning
  order, and the wrapper script. Pure, shared by every entry.
- `server.ts`: profiles and defaults in kv, tokens in kv (server-only), the
  env resolver, thread pinning in thread plugin metadata, the RPC methods, and
  the `bb claude-profiles-aa` CLI.
- `host.ts` and `contract.ts`: work on the thread's machine: home dir, the
  live login check, token wrapper, and copying a session transcript between
  config dirs.
- `usage.ts`: parsing Anthropic's profile and usage answers, and the
  "82% of 5h · resets 14:00" label. Pure, so the app imports it too.
- `usage-source.ts`: bb's `provider-usage.v1` contract and how a check
  becomes a Provider usage measurement.
- `sidebar-icons.ts`: the color palette and CSS for visible Claude threads.
- `app.tsx`: the Settings section, the thread menu's "Claude account" submenu
  with its consent dialog, the Thread Info row, and the new-thread composer
  picker.
- `skills/claude-profiles-aa/SKILL.md`: commands and rules injected into threads.

```sh
npm install
npm test           # pinning order, consent, secrets never exposed, transcript copy, login checks, Keychain, Provider usage
npm run typecheck
bb plugin build
bb plugin install .
```
