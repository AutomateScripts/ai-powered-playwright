---
name: qa-pipeline-review
description: Inspect a GitHub Actions run, classify failures from evidence, and recommend the smallest safe fix.
user-invocable: false
---

# GitHub Actions run review

Follow `.github/agents/qa-agent-contract.md`. Review evidence and make recommendations; do not edit before explicit approval.

## Inspect the run

1. Confirm repository, workflow, branch, latest relevant run, attempt, commit SHA, event, and run URL.
2. Inspect every job and relevant step, including tests, report generation, and artifact upload. Read logs for failures or ambiguous steps.
3. Distinguish test, workflow, environment, artifact, permission, and external-service failures. A successful test job does not prove the full workflow succeeded.
4. Verify the Allure standalone HTML was generated from this run's results, uploaded as `allure-report-html`, and its summary matches the run.
5. Report pass/fail and test counts. For failures, include job/step, concise evidence, classified cause, and recommended next action.

## Approval and change boundary

- Base conclusions on run metadata and logs; label uncertainty.
- Recommend the smallest safe fix, naming files or settings, expected result, risks, and prerequisites.
- Stop after presenting the findings. No edits, reruns with code changes, staging, commits, pushes, or settings changes before explicit approval.
- After approval, implement only the bounded fix, validate it, and return the diff and evidence. The Orchestrator routes code changes to independent review. Commit/push requires separate authorization.
- Route new or structural workflow design to `playwright-github-actions`.
- If an administrator setting, secret, or permission is needed, report the blocker. Never reveal secrets or signed artifact URLs from logs.

## Handoff

Use the shared handoff fields. Include run link, branch, commit, event, final conclusion, test counts, failed steps and evidence, report/artifact status, recommended fix, approvals, and whether a change was implemented or re-run.
