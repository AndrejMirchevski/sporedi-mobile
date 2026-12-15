# How to prompt the AI on this project

## 0. Setup (once)

Follow `docs/roles/README.md`: create your personal `CLAUDE.local.md` with the one line for your role.
After that, every time you run `claude` in the repo, your agent knows:
- the whole project (`CLAUDE.md`),
- its own role, files and task queue (`docs/roles/<role>.md`),
- what the rest of the team has done (`docs/status/*.md`, read by `/next`).

## 1. The daily loop

```
/next        reads the team status, picks your next task, shows a plan (no code yet)
go           builds it
             → you test it on your phone
/done        type-check, DoD check, updates your status file, commits and pushes
             → open a PR, tell the Lead
```

Variants: `/next T14` (a specific task), `/next take the request from Deposits` (handle a request first).

Read the plan `/next` gives you. If it touches files your role doesn't own, or adds a library, say no.

## 2. The five rules

1. **One task at a time.** Finish, test, `/done`, then `/next`.
2. **Only your files.** Need something from another area? It goes in your status file under "Requests", not in their code.
3. **Real data beats descriptions.** If the API is unclear, point the AI at `docs/api-samples/*.json`.
4. **The spec wins.** If the AI wants to do it differently from TASKS.md, ask the Lead first.
5. **You review every diff.** You present this to the jury. If you can't explain a file, don't commit it.

## 3. When things go wrong

| Situation | Prompt |
|---|---|
| Red error screen on the phone | Paste the full error + "This happens when I <action>. Find the cause before changing any code." |
| It looks wrong | Attach a screenshot: "On a small phone this card cuts off the bank name. Fix only DepositCard." |
| AI changed files it shouldn't | `git checkout -- <file>`, then: "Edit ONLY files my role owns." |
| My task is blocked by another area | "Write a request to <role> in my status file, then continue with mocks." |
| API returns something unexpected (API agent) | Save the response to `docs/api-samples/`, then: "Update the mapper for this sample. Show the diff." |
| Works but messy | "Refactor <file> to follow CLAUDE.md §3 and §7. Don't change behaviour." |
| The spec isn't clear enough | Ask the Lead. The Lead updates TASKS.md, then `/next` again. Don't let the AI invent the design. |
| Stuck > 20 min | Stop prompting. Tell the Lead. Cut the feature (end of TASKS.md says what to cut first). |
| Need to explain it to the jury | "Explain <file> in 5 bullet points, as I'd explain it to a jury." |

## 4. Lead only

- "Read all status files and give me a 10-line team overview: done, in progress, blocked, open requests."
- Before merging a PR: "Review this branch against CLAUDE.md and the task spec. List problems, don't fix them."
