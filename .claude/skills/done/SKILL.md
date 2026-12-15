---
description: Finish my current task. Runs the checks, updates my status file, and prepares the commit.
disable-model-invocation: true
---

Finish the task I'm working on as my role's agent.

1. Run `npx tsc --noEmit` and fix errors in my own files. Run the tests if the task has any.
2. Check the Definition of Done in CLAUDE.md §8. List anything not met (e.g. "not tested on a phone yet" is something only I can do: ask me).
3. Run `git status` and confirm I only changed files my role owns. If anything else changed, show it and ask before keeping it.
4. Update my status file in `docs/status/`:
   - move the task from "Now working on" to "Done" with today's date and one line of notes,
   - add or update everything I now export under "Interfaces" (name + signature + one-line purpose),
   - add requests to other roles if I need something,
   - add a "Breaking changes" entry if I changed anything others already use, and tell me.
5. Propose a branch name and commit message (`feat(area): what (T14)`), then commit and push when I confirm. Remind me to open a PR for the Lead.
$ARGUMENTS
