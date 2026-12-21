Give your work account a purple Claude icon and your personal account a red
one. You can see which account a thread uses before you open it.

## Sidebar icon colors

Edit an account in **Settings → Plugins → Claude Profiles [AA]** and choose
one of six colors under **Sidebar icon color**. Switch accounts on a thread
and its icon changes color. Changing the project default leaves existing
threads alone. Choose **Default** to restore Claude's original color.

Keep **Organize → Rows → Provider icons** enabled in the sidebar.

## A fork of Claude Profiles

Claude Profiles [AA] continues Yasser Rabee's [Claude Profiles](https://github.com/YasserRabee/bb-plugins/tree/master/plugins/claude-profiles) 0.4.1. What differs:

- Accounts in bb's Provider usage card, and plan and usage on macOS, where Claude Code keeps logins in the Keychain.
- Hidden helper threads, such as Auto Title [AA]'s title checks, run on their thread's account.
- Settings, account dialogs and pickers built on bb's own settings components.
- Its own id, `claude-profiles-aa`. Don't run it with Claude Profiles: both set every thread's account.

## What you get

- **Settings → Plugins → Claude Profiles [AA]**: add accounts in a dialog as a
  Claude config folder (`~/.claude-work`), a `claude setup-token` token, or an
  Anthropic Console API key. Each one shows, for every machine, whether
  Anthropic accepts its login, and for config-folder logins the plan (Pro, Max)
  and how much of the 5-hour and weekly limits is used. The machine's own login
  is listed too.
- **Defaults**: one for all projects, one per project.
- **New-thread picker**: choose a different account for the thread you are
  about to start, with each account's remaining 5-hour limit beside it, or
  make it the project's default.
- **Thread menu → Claude account**: switch a thread. If it already has a
  conversation, bb asks first, then copies the conversation to the new account
  so it continues where it left off.
- **Thread Info**: shows each thread's account and where it came from.
- `bb claude-profiles-aa` commands for the same things.

## How it works

Each thread is pinned to an account on its first run, and hidden helper
threads that other plugins start for it (such as title checks) use the same
account. bb then starts Claude Code with that account's config folder, or a
small wrapper that supplies its token or API key and clears any other
Anthropic credential, so the machine's own login cannot win. Secrets stay on the bb server and never appear in the
thread timeline. Usage and plan come from the same Anthropic endpoints Claude
Code calls; setup-tokens and API keys don't report them. Accounts also show
up in bb's Provider usage card, once per machine, with their 5h, weekly and
per-model limits. Without any accounts, threads use the machine's own Claude
login as before.

## Requirements

Claude Code on each machine that runs threads. Usage and plan checks read a
config folder's login from its credentials file, or on macOS from the
Keychain item Claude Code keeps for that folder.

Do not enable it together with the original Claude Profiles (or Claude
Accounts) plugin: both set each thread's Claude account. Disable the old one
first; accounts are added again here.
