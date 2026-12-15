# Set up your agent (2 minutes, once per laptop)

Every person's Claude reads the shared `CLAUDE.md` (the whole picture) **plus** their own role brief.
The role brief is loaded through a personal file, `CLAUDE.local.md`, that is **not committed** (it's in `.gitignore`).

1. Clone the repo, open a terminal in it, run `npm install`.
2. Run the setup command for **your** role (once per laptop):

   | You are | Command |
   |---|---|
   | Lead (Andrej) | `node scripts/set-role.js lead` |
   | API & data | `node scripts/set-role.js api` |
   | Deposits | `node scripts/set-role.js deposits` |
   | Loans | `node scripts/set-role.js loans` |

   It writes your personal `CLAUDE.local.md` (one import line for your role brief) and makes sure git ignores it.
3. Check: start `claude` and ask `Which role are you, and what's your first task?`
   It must answer with your role. Wrong role → run the command again. `/memory` in Claude shows which files it loaded.

Switching roles (e.g. covering for someone): run the command with the other role and restart `claude`.

The Design person doesn't need this: their brief is `docs/roles/design.md`, and their status file is `docs/status/design.md`.

## Your daily loop

```
/next              → reads the team's status, picks your next task, shows a plan
go                 → builds it
(test it on your phone)
/done              → checks, updates your status file, commits and pushes
(open a PR, tell the Lead)
```

`/next T14` starts a specific task instead of the next one in your queue.

## How the agents stay in sync
Agents can't talk to each other directly. They talk through `docs/status/<role>.md`:
- **Interfaces**: what your area exports, so others can use it without reading your code.
- **Requests to others**: `- [ ] @API: need `minAmount` in Deposit, blocks T12`. The other agent sees it on their next `/next`.
- **Breaking changes**: anything others must update.

Each person edits only their own status file, so there are no merge conflicts on them.
