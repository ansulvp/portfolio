# Technical Analysis — Forensic Audit Failure & Fix Strategy

## Executive Summary
During the Milestone 1 Iteration 2 forensic audit, `npm run build` failed with exit code 1 (`ENOENT: no such file or directory, open '.next\server\pages-manifest.json'`). The investigation confirmed that a vestigial file `src/pages/_app.tsx` created a conflict between Next.js Pages Router and Next.js 15 App Router (`src/app/`). 

Empirical testing confirmed that removing `src/pages/` completely resolves the conflict, allowing `npx tsc --noEmit` and `npm run build` to complete with Exit Code 0 and successfully generate 4/4 static pages.

---

## 1. Root Cause Analysis

### Cause Analysis
- **Architecture**: The project is designed on Next.js 15 App Router, located in `src/app/` (`layout.tsx`, `page.tsx`, `not-found.tsx`, `globals.css`).
- **Conflict**: The `src/pages/` directory contained a single vestigial file, `src/pages/_app.tsx`, left behind from initial project setup or boilerplate scaffolding.
- **Next.js Build Behavior**: When `next build` executes, Next.js detects the `src/pages/` directory and attempts to run Pages Router trace collection and manifest generation. Because no standard page routes exist in `src/pages/` and the application relies on App Router, Next.js looks for `pages-manifest.json` which is not generated, resulting in an `ENOENT` fatal build error.

---

## 2. Empirical Verification & Findings

### Test 1: Baseline Build (With `src/pages/_app.tsx`)
- **Command**: `npm run build`
- **Result**: **FAIL (Exit Code 1)**
- **Output Snippet**:
  ```text
  > ansul-patel-portfolio@0.1.0 build
  > next build

     ▲ Next.js 15.5.22
     Creating an optimized production build ...
   ✓ Compiled successfully in 6.7s
     Linting and checking validity of types ...
     Collecting page data ...

   > Build error occurred
  [Error: ENOENT: no such file or directory, open 'C:\Users\Joe Mama\Documents\GitHub\website\.next\server\pages-manifest.json']
  ```

### Test 2: Clean Build (After Removing `src/pages/`)
- **Command**: `powershell -Command "Remove-Item -Recurse -Force 'src/pages'; npx tsc --noEmit; npm run build"`
- **Result**: **PASS (Exit Code 0)**
- **Output Snippet**:
  ```text
     ▲ Next.js 15.5.22
     Creating an optimized production build ...
   ✓ Compiled successfully in 6.4s
     Linting and checking validity of types ...
     Collecting page data ...
   ✓ Generating static pages (4/4)
     Finalizing page optimization ...
     Collecting build traces ...

  Route (app)                              Size     First Load JS
  ┌ Custom error page (404)                0 B               0 B
  └ /                                      183 kB         287 kB
  + First Load JS shared by all            104 kB

   ✓ Built in 16.4s
  ```

---

## 3. Impact & Safety Assessment

- **Scope of Deletion**: `src/pages/_app.tsx` and the `src/pages/` directory.
- **Dependencies**: No components, hooks, utilities, or data files in `src/` import or depend on `src/pages/_app.tsx`.
- **Side Effects**: None. Next.js 15 App Router strictly uses `src/app/layout.tsx` for global layouts and providers. Removing `src/pages/` restores Next.js to pure App Router mode.

---

## 4. Fix Plan for Worker

1. **Delete Vestigial Directory**:
   - Execute removal of `src/pages/` directory and its contents (`src/pages/_app.tsx`).
2. **Type Check Verification**:
   - Run `npx tsc --noEmit` and confirm exit code 0.
3. **Production Build Verification**:
   - Run `npm run build` and confirm exit code 0 and 4/4 static pages generated.
4. **Clean State Check**:
   - Verify `git status` or filesystem to ensure no extra files remain under `src/pages/`.
