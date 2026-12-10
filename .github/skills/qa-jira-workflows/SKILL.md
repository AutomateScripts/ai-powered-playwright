---
name: qa-jira-workflows
description: Safely read or update Jira for QA workflows, including approved test-case workbooks, failed-test bugs, and explicitly approved bug closure.
user-invocable: false
---

# Jira workflows for QA

Use this skill for any Jira interaction by the QA agents. Follow `.github/agents/qa-agent-contract.md`.

## Integration boundary

- Use only Atlassian MCP for Jira reads and writes. Never use browser automation, Playwright MCP, direct HTTP/API calls, or another integration.
- Use only operations available in the current Atlassian MCP tools or discover their exact names and schemas before execution. Do not guess operations or fields.
- If access, authentication, or an operation is unavailable, report the exact blocker. Never route around a denial.
- Read and verify the target record before writing. Verify each write and report partial outcomes honestly.
- Comments, issue edits, assignments, transitions, and deletion require explicit authorization unless the completed-run bug-creation permission or narrow bug-closure pre-authorization below applies.

## Approved test-case workbook

1. Requirement Analysis presents the full test-case set for approval. Before the user approves that exact set, do not create a workbook, upload an attachment, or create test-case issues.
2. After approval, create one workbook containing only the approved cases and traceability.
3. Verify the source is the intended existing User Story. Use `uploadAttachmentToJiraIssue` to attach the workbook only to that Story; do not create another Jira issue.
4. Verify the new attachment on the same Story with `getJiraIssue` and report its filename and evidence. If generation, upload, or verification fails, stop and report the blocker.
5. The workbook is not an execution log. Never append run statuses, reupload it, or remove prior attachments after test execution.

## Failed-test bug creation

- A completed test run containing failed tests authorizes one Jira Bug per failed test without additional creation approval. Do not create a bug for a skipped, blocked, or unexecuted case.
- Use the source Story's verified Jira project. Default to issue type `Bug`, `Medium` priority if available (otherwise Jira's default), Jira's default assignee, and labels `qa-agent-managed` plus the normalized test-case ID. Do not select or infer a developer.
- Use the execution handoff evidence: case ID, source Story, expected/actual results, reproduction, browser/environment, run/attempt, logs or screenshots, and failure classification. Never include secrets or sensitive values.
- Create the bug with the available Atlassian MCP Jira issue operation and link it to the verified source Story. Do not perform a duplicate search. If the source Story is unclear, ask the Orchestrator; never create an unlinked bug.
- Do not misrepresent automation, data, environment, or external-service failures as confirmed application defects. Preserve the observed failure and classification.
- Verify the created issue and Story link before reporting success. Report whether creation and linking each succeeded.

## Bug closure

### Suggestion requiring approval

For a later completed run, prepare a closure proposal only if the exact tracked QA-managed bug and source Story match, the test passes, the relevant assertion still verifies approved Acceptance Criteria, and the test was not skipped or blocked. Provide the bug key/status, case ID, factual passing evidence, report/screenshots, proof-comment text, and the proposed resolved/closed transition. Do not write until the user approves that exact package.

### Narrow pre-authorization

If the user explicitly pre-authorized automatic closure, act only on a bug this workflow created with matching `qa-agent-managed` and test-case labels, verified source Story and case ID, and a passing subsequent run with intact assertions. Before writing, confirm the bug is unresolved and the available transition unambiguously resolves/closes it. Post a factual proof comment with case, run/command, date/time/timezone, browser/mode, result/totals, and accessible evidence; transition the same issue; verify both writes. Stop if any identity, evidence, or transition is unclear. This does not authorize unrelated issue changes.

## Other comments and issue changes

- Obtain explicit authorization for Story execution-summary comments and other Jira writes, unless prior authorization clearly covers the exact action and content.
- A Story execution summary, when authorized, includes total cases, date/time/timezone, automated execution type and browser/mode, each case ID/title/final status, and totals by status. Do not post an incomplete-run summary.
- Deleting an issue always requires explicit user authorization.
