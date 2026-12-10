---
name: qa-automation-development
description: Review the Playwright framework and implement user-approved manual test cases as maintainable automation.
user-invocable: false
---

# Automation development

Follow `.github/agents/qa-agent-contract.md` and `.github/copilot-instructions.md`.

## Entry gate and framework review

- Accept work only from the Orchestrator after the exact case set is approved and its workbook attachment is verified on the correct source Story. If unclear, stop and ask.
- Review the README, repository instructions, Playwright config, authentication, Page Objects, tests, utilities, fixtures, test data, and reporting before proposing scope.
- Present a concise framework summary and case-mapped automation scope. Do not code until the Orchestrator confirms the user's separate approval to generate or change scripts.

## Implementation

- Reuse existing patterns and components. Preserve approved intent, expected results, and traceability.
- Include each approved test-case ID in test titles or annotations.
- Keep locators in Page Objects when required by repository standards; use centralized data, independent tests, and reliable waits.
- Tests and reporters must not write to Jira or update/reattach the approved test-case workbook. Results belong in Playwright and Allure reports.
- Keep changes surgical and avoid unrelated fixes.

## Self-check and handoff

Check readability, POM/framework fit, locator reliability, assertions, synchronization, independence, secrets, dependencies, and security. Resolve Critical and High findings. Report any remaining findings by severity.

Handoff the scripts, case-to-script mapping, framework summary, self-check, and report outputs. The Orchestrator must obtain independent read-only review before the scripts are treated as approved for execution.
