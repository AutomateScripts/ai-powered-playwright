---
name: qa-orchestration
description: Route Jira requirement, test automation, execution, defect, and pipeline work through the QA agents with the correct approval gates.
user-invocable: false
---

# QA orchestration

Use this workflow for multi-step QA requests. Follow the shared rules in `.github/agents/qa-agent-contract.md`. Load only the specialist skill needed for the current step.

## Route by task

| Task | Specialist | Required handoff |
|---|---|---|
| Acceptance Criteria analysis and manual cases | `qa-requirement-analysis` | Cases, traceability, assumptions, gaps |
| Automation design or implementation | `qa-automation-development` | Scope, code, mapping, self-check |
| Test execution or automation failure | `qa-test-execution-self-healing` | Results, evidence, failure class |
| Failed-test Jira bugs | `qa-defect-triage` | Verified bug and source-Story link |
| Actions workflow design/change | `playwright-github-actions` | Workflow diff and validation |
| Specific Actions run diagnosis | `qa-pipeline-review` | Run evidence, cause, recommendation |
| Independent code review | Read-only `code-review` | Findings on the exact diff |

Answer simple repository questions directly. Do not activate agents for ceremony.

## Jira ticket to automation

1. Capture the user's scope, issue key, and existing approval state.
2. Have Requirement Analysis inspect the Acceptance Criteria and propose cases. Present the complete set, traceability, assumptions, and gaps to the user. Get approval for that exact set; revise and seek approval again if it changes.
3. Before approval, do not create a workbook, attach files, or create Jira test-case issues.
4. After approval, have Requirement Analysis create a workbook for that exact set. Follow `.github/skills/qa-jira-workflows/SKILL.md` to attach it to the verified source Story and verify it. Stop if upload or verification fails.
5. Only after verification, have Automation Development review the framework and propose a case-mapped scope. Obtain separate explicit approval before code changes.
6. Route changed code through independent review before execution. Execution approval does not authorize healing; confirmed automation repairs need the required approval and review.
7. After a completed run, route every failed test to Defect Triage for evidence-based handling. Preserve failure classification; do not label automation, data, environment, or external-service failures as confirmed application defects.
8. A completed run with failed tests authorizes the scoped bug creation described in the Jira workflows skill. A passing run on a tracked QA-managed bug goes to Defect Triage for a closure proposal, unless narrow pre-authorization applies.
9. Keep execution results in Playwright and Allure reports. Never append statuses to or reattach the approved test-case workbook after execution.

## Other work and approvals

- For pipeline diagnosis, present findings before edits. A fix needs explicit approval; commit/push needs separate authorization.
- For any code change, route the exact diff to independent read-only review. The author cannot approve their own change.
- Jira operations use only Atlassian MCP and its available operations. Follow the Jira workflows skill.
- Do not skip approvals, guess requirements, alter unrelated Jira data, or claim unverified success.

## Final handoff

Report only relevant outcome, evidence, approval needed, files changed, blockers, and next owner. Use the shared handoff format in `.github/agents/qa-agent-contract.md`.
