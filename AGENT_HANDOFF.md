# Agent handoff protocol

This repository uses `.agent-handoff/` as the shared mailbox between Codex and Antigravity.

## Workflow

1. The coordinating agent creates a task file in `.agent-handoff/inbox/` using `TASK_TEMPLATE.md`.
2. The assigned agent changes `status` to `in_progress`, records its name, and works on its own Git branch.
3. The assigned agent writes the outcome to `.agent-handoff/outbox/<task-id>.md`, including changed files, tests, and any follow-up request.
4. The coordinator reviews the result, updates the task status to `done` or `blocked`, and assigns the next task if needed.

Never have both agents edit the same branch at the same time. Use a separate branch and a pull request (or a clearly named commit) for every implementation task.

## Status values

`queued` -> `in_progress` -> `done` or `blocked`

## Agent instructions

### Codex

Act as coordinator/reviewer unless a task explicitly assigns implementation to Codex. Read new files in `.agent-handoff/inbox/`, assign ownership, and review outbox reports before merging.

### Antigravity

Act as implementation agent for tasks assigned to `antigravity`. Do not overwrite another agent's branch. Return a concise report in `.agent-handoff/outbox/` using `RESULT_TEMPLATE.md`.

## Task identity

Use IDs like `2026-12-01-login-001`. Do not reuse an ID. Keep task files and result files committed so both agents see the same mailbox after pulling.
