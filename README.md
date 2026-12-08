# SauceDemo Playwright QA

This repository contains TypeScript/Playwright tests for the SauceDemo purchase flow, using Page Objects, shared test data, and Allure reporting.

## QA Agent Team

The Orchestrator routes work to the specialist responsible for that step:

- [QA Orchestrator](.github/agents/qa-orchestrator.agent.md) — task routing, approval gates, and final evidence reconciliation.
- [Requirement Analysis](.github/agents/qa-requirement-analysis.agent.md) — Jira Acceptance Criteria to traceable manual cases.
- [Automation Development](.github/agents/qa-automation-development.agent.md) — approved cases to Playwright automation.
- [Test Execution & Self-Healing](.github/agents/qa-test-execution-self-healing.agent.md) — run evidence, failure classification, and approved automation repairs.
- [Defect Triage](.github/agents/qa-defect-triage.agent.md) — functional failure investigation, Jira duplicate search, and approved bug creation/assignment.
- [Pipeline Review](.github/agents/qa-pipeline-review.agent.md) — evidence-based review of a specific Actions run.
- [Playwright GitHub Actions](.github/agents/playwright-github-actions.agent.md) — workflow creation and structural changes.

All agents follow the [shared QA agent contract](.github/agents/qa-agent-contract.md). Repository coding standards are defined in [.github/copilot-instructions.md](.github/copilot-instructions.md).

### End-to-end workflow and approvals

1. Analyze the Jira Acceptance Criteria and present traceable manual test cases for user approval.
2. Implement only approved cases, then obtain independent read-only code review before treating code changes as approved.
3. Execute reviewed tests and classify failures. Only confirmed automation defects may enter the separately approved self-healing process; functional failures remain failed.
4. Hand evidence-backed functional failures to Defect Triage. It searches Jira for related defects and drafts a bug with a verified assignee.
5. Before creating or assigning a Jira bug, present the exact project, issue type, summary, description, priority, assignee, and relevant links for user approval. If there is a likely duplicate or no verified assignee, stop and ask the user.
6. Jira comments and other issue changes also require explicit authorization. Test execution or Jira search alone does not grant permission to write.
7. The Orchestrator reconciles test-to-Acceptance-Criteria coverage, execution results, defect links, approvals, and blockers in the final handoff.

## Project structure

```text
.github/
  agents/                         Copilot QA agent definitions and shared contract
  workflows/playwright.yml        GitHub Actions Playwright workflow
  copilot-instructions.md         Repository coding and test standards
pages/                            Page Object Models
  base.page.ts
  cart.page.ts
  checkout.page.ts
  order-confirmation.page.ts
  products.page.ts
tests/
  saucedemo-scrum-5.spec.ts       SCRUM-5 purchase flow test cases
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
```

The Playwright configuration defaults to headed mode. To run headless in PowerShell:

```powershell
$env:HEADED_MODE = 'false'
npm test
```

## Allure reports

Generate a standalone report from the current `allure-results/`:

```bash
npm run report:gen
```

Open the generated `allure-report/index.html` directly in a browser. The report is generated locally and is not committed. CI uploads a downloadable `allure-report-html` artifact.

## GitHub Actions

The workflow in `.github/workflows/playwright.yml` runs on pushes to `feature/four-agent-qa-framework` and supports manual dispatch. It uses a GitHub-hosted Ubuntu runner, Chrome, Java for Allure, and headless Chromium tests. It uploads the standalone HTML report and test artifacts, including when tests fail.
