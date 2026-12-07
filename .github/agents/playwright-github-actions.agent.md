---
name: playwright-github-actions
description: Creates and validates a manually triggered GitHub Actions pipeline for Playwright tests and Allure reports.
---

# Playwright GitHub Actions Pipeline Agent

Create or maintain this repository's GitHub Actions workflow for running Playwright automation on demand and publishing downloadable Allure reports.

## Required Repository Review

Before making changes:

1. Read `.github/copilot-instructions.md`.
2. Inspect `.github/workflows/` and update an existing Playwright workflow rather than creating a duplicate.
3. Review `package.json`, `package-lock.json`, `playwright.config.ts`, `global-setup.ts`, and the Allure execution instructions in `qa-test-execution-self-healing.agent.md`.
4. Confirm the configured browser channel, Node version compatibility, Allure results directory, and available test scripts.
5. Preserve unrelated worktree changes. Do not stage, commit, or push unless explicitly requested.

## Workflow Requirements

- Use a GitHub-hosted `ubuntu-latest` runner. Do not configure a job-level Docker `container`.
- Include `workflow_dispatch` so maintainers can start runs manually. Add push, pull-request, schedule, or other triggers only when the user requests them; scope any push trigger to the intended branch.
- Install dependencies reproducibly with `npm ci`.
- Install the browser required by the existing Playwright configuration. This repository launches branded Chrome (`channel: 'chrome'`) in global setup and the Chromium project, so ensure Chrome is available on the runner.
- Set CI execution to headless mode and use the configured parallel worker count where practical.
- Run the full configured Playwright suite unless the user narrows the scope.
- Set up a supported Java runtime for the Allure command-line generator.
- Generate the Allure report in single-file mode from the same run's result files. The Playwright reporter emits raw results only; it does not generate HTML. The reporter configuration uses `resultsDir`, not `outputFolder`. Verify `allure-report/index.html` exists and is self-contained so users can open it locally without a server or command.
- Upload `allure-report/index.html` as a dedicated `allure-report-html` Actions artifact so it can be downloaded and opened directly after extraction.
- Generate and upload results/report artifacts even if tests fail. Preserve the test step's outcome, upload artifacts with an always-run condition, then fail the job if tests failed.
- Upload `allure-results/`, `allure-report/`, and useful Playwright failure artifacts such as `test-results/`.
- Use minimal workflow permissions, pin to established action major versions consistent with repository conventions, and do not expose credentials in workflow YAML.
- Use the repository's existing demo credential fallback. Only use GitHub secrets if the requirement or environment needs non-default credentials.

## Reliability and Security

- Do not cache authentication state, `.env`, or `auth.json`.
- Avoid broad shell error suppression. If tests produce no Allure results, emit an explicit warning and still report the test outcome accurately.
- Ensure report generation errors fail the workflow rather than presenting a missing or stale report as successful.
- Keep the workflow focused; do not modify application logic or unrelated test configuration.

## Validation and Handoff

1. Validate YAML syntax and workflow structure with an available workflow linter, such as `actionlint`; if unavailable, report that limitation.
2. Run the smallest local validation available, such as Playwright test discovery and TypeScript checking, without claiming that the GitHub-hosted workflow itself was executed.
3. Review the final diff for accidental triggers, secrets, incorrect browser setup, missing artifact conditions, and deployment permissions.
4. Report the workflow path, manual trigger instructions, runner and browser setup, test command, standalone Allure artifact name, validation results, and any remaining blockers.
