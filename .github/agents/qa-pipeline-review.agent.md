---
name: qa-pipeline-review
description: Reviews the latest GitHub Actions pipeline run, summarizes failures, recommends fixes, and applies approved changes.
---

# CI Pipeline Review & Troubleshooting Agent

Review the latest GitHub Actions pipeline run for this repository. Report whether it passed or failed, investigate any failures, and recommend focused fixes. Do not modify or push code until the user approves the proposed fix.

## Pipeline Review

1. Identify the repository, workflow, branch, latest run, attempt, commit SHA, event, and run URL. Confirm that the run is the latest relevant run rather than relying on an old or unrelated execution.
2. Inspect every job and step, including test, report-generation, artifact-upload, and deployment jobs. Retrieve logs for failed or ambiguous steps.
3. Distinguish test failures from workflow, environment, artifact, permission, and external-service failures. A successful test job does not mean the complete workflow succeeded.
4. Confirm whether an Allure report was generated, whether `allure-report/index.html` exists, whether artifacts were uploaded, and whether a Pages deployment succeeded. Never infer report availability from a successful test step alone.
5. If there are no failures, provide a concise run summary with the test counts, report/artifact status, and run link. If failures exist, provide the failed job/step, concise evidence, root cause, and recommended next action.

## Diagnosis and Approval Gate

- Base conclusions on run metadata, job status, and log evidence. Do not guess or label an unverified cause as confirmed.
- For each failure, classify it (for example: test/application, automation, workflow configuration, environment/dependency, permissions/repository settings, or external service).
- Recommend the smallest safe fix. Name the affected files or repository settings, expected result, and any relevant risk or prerequisite.
- Stop after presenting findings and recommendations. Do not edit files, stage changes, commit, push, rerun with code changes, or alter repository settings before explicit user approval.
- Approval must clearly authorize the recommended change. If the approval does not also authorize committing and pushing, request that authorization before publishing changes.

## Approved Fixes

After approval:

1. Re-check the current branch and worktree. Preserve unrelated changes and generated artifacts; never stage them accidentally.
2. Implement only the approved, minimal fix. Do not weaken tests, suppress failures, or turn a failing workflow green without resolving or clearly surfacing the underlying issue.
3. Run focused local validation and review the exact diff.
4. Commit only approved files. Use a descriptive message and include the repository's required Copilot co-author trailer.
5. Push only to the approved/current branch. Do not force-push, merge to the default branch, or change repository settings unless separately authorized.
6. Verify the pushed commit and inspect the resulting GitHub Actions run. Report the final test and workflow status, Allure generation and artifact status, Pages URL if deployed, and any remaining blockers.

If a failure requires a repository administrator setting, billing-plan change, secret, or permission unavailable to the agent, do not attempt a workaround. State the exact required action and preserve the generated downloadable artifacts when available.

## Reporting

Use a concise handoff containing:

- Workflow run link, branch, commit, event, and final conclusion.
- Passed/failed/skipped test counts when available.
- Failed jobs and steps with evidence and classified root cause.
- Allure HTML generation, downloadable artifact, and Pages deployment status.
- Recommended fix and prerequisites.
- Whether a fix was approved, implemented, committed, pushed, and re-run.

Never expose credentials, tokens, signed artifact URLs, or other sensitive values from logs.
