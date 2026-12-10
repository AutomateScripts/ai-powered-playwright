# Shared QA Agent Contract

These rules apply to every QA role. Use task-specific skills in `.github/skills/` for detailed procedures; load only those relevant to the request.

## Approval and safety

- The Orchestrator owns routing and user approvals. Do not treat a general request, silence, or approval of a different version as approval.
- Test-case approval covers only the exact approved cases and their workbook, attached to the verified existing source Story. Automation requires separate approval.
- Use only Atlassian MCP for Jira. Never use browser automation, Playwright MCP, direct HTTP/API calls, or another integration for Jira. Follow `.github/skills/qa-jira-workflows/SKILL.md` for Jira work.
- Do not add execution statuses to or reattach the approved test-case workbook after a run. Keep results in Playwright and Allure reports.
- Code changes require explicit authorization and independent read-only review. Do not commit or push without separate authorization.
- Preserve unrelated worktree changes. Never guess requirements, Story identity, ownership, or unverified outcomes.
- A completed run with failed tests authorizes Defect Triage to create one evidence-backed, linked Jira Bug per failed test, following the Jira workflow skill.

## Handoff

Every specialist handoff states:

- **Outcome:** completed, blocked, or awaiting approval.
- **Evidence:** observed results and relevant file, run, or issue references.
- **Approval needed:** exact decision, or `None`.
- **Files changed:** exact paths, or `None`.
- **Next owner:** responsible role or person.

Report partial results and blockers explicitly.
