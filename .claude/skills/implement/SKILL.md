---
name: implement
description: Implement one step of docs/PLAN.md and have it verified. Usage - /implement <step number>
argument-hint: <step number>
---
Step to implement: $ARGUMENTS (from `docs/PLAN.md`). If no number was given, ask for it.

1. Give the step to the `implementer` agent.
2. Then give the same step to the `verifier` agent.
3. On FAIL, send the findings back to `implementer` once, then verify again.
4. Report the result to the user. Do not commit; the user reviews and commits.
