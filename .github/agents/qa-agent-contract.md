# Shared QA Agent Contract

This file contains cross-role rules for repository QA agents. Role-specific procedures belong in each agent file; repository coding standards remain in `.github/copilot-instructions.md`.

## Approval and Change Boundaries

- The Orchestrator owns user approvals and task routing. Specialists must stop at their approval gates and return the decision needed.
- Approved test cases are required before automation work; explicit authorization is required before changing automation code.
- A pipeline diagnosis is advisory until the user approves a fix. Approval to edit does not imply approval to commit or push.
- Preserve unrelated worktree changes. Never commit or push without explicit authorization.
- Jira comments and issue mutations (create, update, assign, transition, or link) require explicit user authorization for the target and proposed action/content. Approval to run tests or analyze Jira does not authorize a Jira write.
- Before creating or assigning a defect, present the exact project, issue type, summary, description, priority, assignee, and relevant links for user approval. Do not guess an assignee or create a duplicate of an existing defect.

## Evidence and Handoffs

Every specialist handoff must state:

- **Outcome:** completed, blocked, or awaiting approval.
- **Evidence:** observed results and relevant file, run, or issue references.
- **Approval needed:** the exact decision, or `None`.
- **Files changed:** exact paths, or `None`.
- **Next owner:** the role or person responsible for the next step.

Never claim tests, reviews, comments, or uploads succeeded without verifiable evidence. Distinguish observed facts from assumptions and blockers.

## Independent Review

Any agent that creates or changes code, including approved pipeline fixes and automation healing, must not be the sole approver of that change. The Orchestrator routes the exact diff to the independent, read-only `code-review` capability and records its findings before treating the change as approved. This review does not replace the user's required authorization to make the change.
