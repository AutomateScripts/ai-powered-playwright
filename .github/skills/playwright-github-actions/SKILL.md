---
name: playwright-github-actions
description: Create or structurally update a GitHub Actions workflow for Playwright tests and Allure reports in this repository.
user-invocable: false
---

# Playwright GitHub Actions workflow

Use for workflow creation or structural changes. Route diagnosis of a specific run to `qa-pipeline-review`. Follow `.github/agents/qa-agent-contract.md`.

## Repository review

Before editing, read `.github/copilot-instructions.md`, inspect `.github/workflows/`, and review `package.json`, `package-lock.json`, `playwright.config.ts`, `global-setup.ts`, and the Allure procedure in `.github/skills/qa-test-execution/SKILL.md`. Confirm browser channel, Node compatibility, test scripts, and result paths. Preserve unrelated worktree changes.

## Workflow requirements

- Use `ubuntu-latest` without a job-level Docker container. Include manual `workflow_dispatch`; add other triggers only as requested and scope them narrowly.
- Use reproducible `npm ci`; install the browser required by the existing config. This project launches branded Chrome, so provision Chrome.
- Run headless in CI and use a practical configured worker count. Run the full suite unless the user narrows scope.
- Clear `allure-results/` before direct `npx` execution. Set up a supported Java runtime and generate the report using `npm run report:gen`.
- Verify `allure-report/index.html` exists, is self-contained, and matches the run. Upload it as `allure-report-html`.
- Upload `allure-results/`, `allure-report/`, and useful Playwright failure artifacts. Upload on both pass and failure; preserve the test step's outcome and fail the job if tests failed.
- Use minimal workflow permissions, established action major versions, and no credentials in YAML. Do not cache `.env` or `auth.json`.
- Use default demo credential fallback. Add GitHub secrets only if required by the user or environment.
- Avoid broad error suppression. Missing results or report errors must produce explicit diagnostics and a failed report step.

## Validate and hand off

Validate YAML/workflow structure with `actionlint` if available; state if unavailable. Run the smallest local validation, such as test discovery and TypeScript checking, without implying the hosted workflow ran. Review triggers, secrets, browser setup, artifact conditions, and permissions. Return workflow path, trigger, runner, command, artifacts, validation, and blockers.
