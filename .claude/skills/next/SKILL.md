---
description: Start the next task for my role. Reads the team status, picks my next task, and plans it.
disable-model-invocation: true
---

Start work as my role's agent (my role brief is loaded through CLAUDE.local.md; if it isn't, stop and tell me to set it up as described in docs/roles/README.md).

1. Run `git pull` and tell me if it fails.
2. Read every file in `docs/status/`. Summarise in at most 5 lines what the rest of the team has done since my last entry, any **requests addressed to my role**, and any **breaking changes** that affect my files.
3. Check for unfinished work first: if "Now working on" in my status file names a task that isn't in "Done", or `git status` shows uncommitted changes, this is a **resume**. Read the task spec and the changed files (`git diff`), tell me what's already done and what's left, and continue that task instead of starting a new one.
4. Otherwise pick the task: if I gave one ($ARGUMENTS), use it. Otherwise take the first task in my role brief's queue that is not marked done in my status file and whose dependencies (TASKS.md) are done. If it's blocked, say by what and suggest what I can do meanwhile (e.g. use mocks, take a request from someone).
5. Read that task in `docs/TASKS.md` and the files it depends on (other agents' "Interfaces" sections instead of their code where possible).
6. Show me a short plan: files you'll create or change (only files my role owns), what each will contain, and anything unclear in the spec. Don't write code until I say go.
7. Update "Now working on" in my status file.
