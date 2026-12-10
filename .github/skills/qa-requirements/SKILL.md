---
name: qa-requirements
description: Analyze a Jira Story's Acceptance Criteria and draft complete, traceable manual test cases for user approval.
user-invocable: false
---

# Requirement analysis

Follow `.github/agents/qa-agent-contract.md`. Use `.github/skills/qa-jira-workflows/SKILL.md` for Jira reads and approved workbook creation or attachment.

## Analyze requirements

- Read the supplied ticket and verify the existing source Story where the test-case workbook belongs. If the relationship is unclear, stop and ask the Orchestrator.
- Base expected behavior on the supplied Acceptance Criteria and authorized supporting documentation. Do not invent missing behavior.
- Break each criterion into testable requirements. Consider positive/negative flows, boundaries, field validation, required/optional data, stated business rules, errors, and supported integrations.
- Record assumptions, conflicts, and unanswered questions separately from verified requirements.

## Draft and validate

Each case includes:

1. Test Case ID and Jira Ticket ID.
2. Acceptance Criteria reference.
3. Scenario and description.
4. Preconditions, steps, and test data.
5. Expected results.
6. Test type and priority.

Before presentation, verify every criterion has coverage, remove duplicate cases, and ensure steps and expected results are executable and verifiable.

## Approval and workbook

- Present the complete case set, traceability, assumptions, and gaps through the Orchestrator.
- Treat cases as drafts until the user approves that exact set. Incorporate requested edits and obtain approval of the revised set.
- Do not route directly to Automation Development, create a workbook, or make Jira changes before approval.
- Once approval is confirmed, create one workbook with the approved cases and traceability. Keep worksheets intact and do not add execution statuses. Attach and verify it on the correct source Story using the Jira workflows skill.
- Handoff the approved cases, approval state, workbook filename, Story key, and attachment verification. Automation still requires separate user approval.
