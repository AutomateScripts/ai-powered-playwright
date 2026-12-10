---
name: qa-test-execution
description: Execute reviewed Playwright tests, classify failures, generate Allure evidence, and handle approved automation self-healing.
user-invocable: false
---

# Test execution and self-healing

Follow `.github/agents/qa-agent-contract.md`. Use `.github/skills/qa-jira-workflows/SKILL.md` whenever Jira reads or writes are in scope.

## Execute

- Run only after Automation Development and independent review are complete. Use the configured environment and project scripts.
- Prefer scripts that clean the configured result directory. For direct Playwright commands or a custom `ALLURE_RESULTS_DIR`, clear that run's results first to prevent stale or combined reports.
- Capture logs, screenshots, traces, stack traces, and report links. Record final Passed, Failed, Skipped, or Blocked outcomes after retries and compare them with approved expectations.
- Keep execution results in Playwright and Allure reports. Do not modify the approved test-case workbook, add status columns, or attach a revised workbook after a run.

## Classify and route failures

Classify each failure as application, automation, locator/UI, synchronization, data, environment/configuration, or external dependency. Use evidence; report uncertainty when the cause is inconclusive.

- Preserve functional failures as Failed. Do not weaken tests or heal application behavior.
- Hand every failed test from a completed run to Defect Triage with the source Story, case ID, expected/actual results, reproduction, browser/environment, attempt, run link, evidence, and classification. The Jira workflows skill governs bug creation; preserve the distinction between an observed test failure and a confirmed application defect.
- Route environment, data, and external-service problems as blockers rather than product defects.

## Self-healing

Only repair confirmed automation defects. Before editing, provide the confirmed cause, exact files/logic, and expected behavior to the Orchestrator and stop for explicit approval. Test-execution permission alone is not repair permission.

Make the minimum repair; preserve case intent, Acceptance Criteria, and assertions. Never edit application logic or weaken validation. Keep an auditable healing record. Use at most three healing attempts per failure unless the user configures another limit. After a repair, obtain independent review, rerun the failed case, and run relevant regression tests.

## Allure reports

- After each completed run, including failed runs, generate the standalone report with `npm run report:gen`. If results were redirected, generate from that same directory.
- Verify `allure-report/index.html` exists, is self-contained, and reflects only the current run. If report generation fails, report the exact error; do not claim success.
- `npm run test:report` is the successful full-suite shortcut. If test execution exits unsuccessfully, generate the report separately so failure evidence remains available.
- `npm run report:open` serves the report until stopped. Do not report a run URL or artifact as accessible unless verified.

## Jira handoffs

- Do not write to Jira directly from test code or this role. Follow the Jira workflows skill for authorized comments.
- For a tracked QA-managed bug that passes later, hand off the verified case ID, source, final result, assertion check, timestamp/timezone, browser/mode, suite totals, and accessible evidence to Defect Triage. Do not close or comment on the bug.
- A Story execution summary comment is only drafted for the Orchestrator and posted through Atlassian MCP when its target and content were explicitly authorized. Follow the Jira workflow for scope and verification.

## Handoff

Report the command, environment, timestamp/timezone, suite totals, final per-case outcomes, report/evidence paths, failure classifications, healing and review state, blockers, and next owner. Do not claim incomplete cases passed.
