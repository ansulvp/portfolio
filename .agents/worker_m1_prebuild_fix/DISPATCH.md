## 2026-07-28T04:40:21Z
<USER_REQUEST>
You are worker_m1_prebuild_fix.
Working directory: C:\Users\Joe Mama\Documents\GitHub\website\.agents\worker_m1_prebuild_fix
Project root: C:\Users\Joe Mama\Documents\GitHub\website
Original request: C:\Users\Joe Mama\Documents\GitHub\website\.agents\ORIGINAL_REQUEST.md
Project plan: C:\Users\Joe Mama\Documents\GitHub\website\.agents\orchestrator\PROJECT.md

Task:
1. In `package.json`, remove the `"prebuild": "npm run clean"` script entry. Keeping `"clean"` script is fine, but `prebuild` causing automatic wiping of `.next` right before/during `next build` trace collection causes transient ENOENT errors on Windows when multiple tasks check the build.
2. Run `npm run build` and `npx tsc --noEmit` to verify a clean build.
3. Write your handoff.md in C:\Users\Joe Mama\Documents\GitHub\website\.agents\worker_m1_prebuild_fix.

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.
</USER_REQUEST>
