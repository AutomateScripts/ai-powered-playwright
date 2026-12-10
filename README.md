# ai-powered-playwright

## SauceDemo Playwright QA

This repository contains TypeScript/Playwright tests for the SauceDemo purchase flow, using Page Objects, shared test data, and Allure reporting.

## QA Agent Team

The Orchestrator routes work to the specialist responsible for that step:

- [QA Orchestrator](.github/agents/qa-orchestrator.agent.md) — task routing, approval gates, and final evidence reconciliation.
- [Requirement Analysis](.github/agents/qa-requirement-analysis.agent.md) — Jira Acceptance Criteria to traceable manual cases.
- [Automation Development](.github/agents/qa-automation-development.agent.md) — approved cases to Playwright automation.
- [Test Execution & Self-Healing](.github/agents/qa-test-execution-self-healing.agent.md) — run evidence, failure classification, and approved automation repairs.
- [Defect Triage](.github/agents/qa-defect-triage.agent.md) — functional failure investigation and one evidence-backed, linked Jira bug per failed test.
- [Pipeline Review](.github/agents/qa-pipeline-review.agent.md) — evidence-based review of a specific Actions run.
- [Playwright GitHub Actions](.github/agents/playwright-github-actions.agent.md) — workflow creation and structural changes.

All agents follow the [shared QA agent contract](.github/agents/qa-agent-contract.md). Repository coding standards are defined in [.github/copilot-instructions.md](.github/copilot-instructions.md).
Detailed task procedures live in `.github/skills/` and are loaded only when relevant, keeping agent definitions focused on their role and approval gates.

### End-to-end workflow and approvals

1. Analyze the Jira Acceptance Criteria and present traceable manual test cases for user approval.
2. Implement only approved cases, then obtain independent read-only code review before treating code changes as approved.
3. Execute reviewed tests and classify failures. Only confirmed automation defects may enter the separately approved self-healing process; functional failures remain failed.
4. Hand each confirmed functional test failure to Defect Triage. A completed run authorizes one evidence-backed Jira Bug per failed test, linked to its verified source Story, without separate creation approval.
5. Do not assign a developer by default. Any assignment, comment, or unrelated issue change still requires explicit authorization; do not guess an assignee or source Story.
6. A bug created by this workflow is marked `qa-agent-managed` and with its test-case label. If the user has explicitly requested auto-closure, Defect Triage may close only that uniquely matched bug after a subsequent completed run proves the same test case passes with its Acceptance Criteria assertion intact. It posts the run details as a proof comment, transitions the bug to a verified resolved/closed status, and verifies both writes.
7. Other Jira comments and issue changes require explicit authorization. Test execution or Jira search alone does not grant permission to write.
8. The Orchestrator reconciles test-to-Acceptance-Criteria coverage, execution results, defect links, approvals, and blockers in the final handoff.

### Atlassian Jira MCP

The workspace MCP configuration is in `.vscode/mcp.json` and declares the Atlassian remote MCP server. VS Code must load and authenticate that server before Jira tools are available to Copilot. The config contains no Jira credentials; complete any Atlassian OAuth prompt in VS Code, and never put tokens in this repository or chat.

## Project structure

```text
.github/
  agents/                         Copilot QA agent definitions and shared contract
  skills/                         On-demand QA procedures for the agents
  workflows/playwright.yml        GitHub Actions Playwright workflow
  copilot-instructions.md         Repository coding and test standards
pages/                            Page Object Models
  base.page.ts
  cart.page.ts
  checkout.page.ts
  order-confirmation.page.ts
  products.page.ts
tests/
  saucedemo-scrum-10.spec.ts      SCRUM-10 purchase flow test cases
data/
  test-data.json                  Checkout data
global-setup.ts                   Authenticates and saves runtime storage state
playwright.config.ts              Browser, test, and reporter configuration
package.json                      Test and reporting scripts
```

Authentication state and generated outputs such as `auth.json`, `allure-results/`, `allure-report/`, `playwright-report/`, and `test-results/` are local/CI artifacts and are excluded from Git.

## Run tests

```bash
npm test
npm run test:scrum5
npm run test:scrum10
```

The test commands clear previous `allure-results/` before running, so reports generated afterward contain results from that run only.

### Approved test-case workbook

Create and attach the workbook to the verified source Story only after the user approves the exact test-case set. Test execution results belong in Playwright and Allure reports; do not append execution statuses to the workbook or reattach it after a test run.

The Playwright configuration defaults to headed mode. To run headless in PowerShell:

```powershell
$env:HEADED_MODE = 'false'
npm test
```

## Allure reports

Generate and open a report from the current `allure-results/`:

```bash
npm run report:gen
npm run report:open
```

`report:gen` creates a self-contained `allure-report/index.html`, which can be opened directly. Alternatively, `report:open` serves it locally and opens it in your default browser. Keep the VS Code terminal running while using the server; press `Ctrl+C` there when finished. If the browser does not come to the foreground, open the `http://127.0.0.1:<port>` URL printed in the terminal.

The report is generated locally and is not committed. CI uploads a downloadable `allure-report-html` artifact.

## GitHub Actions

The workflow in `.github/workflows/playwright.yml` runs the full Playwright suite on pull requests targeting `main` and supports manual dispatch. It runs again when a PR is updated, cancelling any older in-progress run for that PR so the latest commit determines the check result.

The active `main` branch ruleset requires the `test` status check. A failed, cancelled, or missing required check blocks merging.

The workflow uses a GitHub-hosted Ubuntu runner, Chrome, Java for Allure, and headless Chromium tests. It uploads the standalone HTML report and test artifacts, including when tests fail.
