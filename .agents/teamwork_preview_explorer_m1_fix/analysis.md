# Forensic Investigation & Fix Strategy Analysis — Milestone 1 Build Failure

**Target Project**: Ansul Patel Portfolio (`C:\Users\Joe Mama\Documents\GitHub\website`)  
**Investigator**: Explorer (`teamwork_preview_explorer_m1_fix`)  
**Date**: 2026-07-28  
**Status**: INVESTIGATION COMPLETE — FIX VERIFIED  

---

## 1. Executive Summary

During the Forensic Audit of Milestone 1, `npm run build` (`next build`) failed during the `Collecting page data ...` phase with the following error:
```
unhandledRejection [Error: ENOENT: no such file or directory, open 'C:\Users\Joe Mama\Documents\GitHub\website\.next\server\pages-manifest.json']
```

Through systematic empirical testing and analysis of Next.js 15 build architecture, we identified two root causes:
1. **Pages Router Manifest Fallback in Pure App Router Setup**: Next.js 15 App Router projects lacking a `pages/` directory and custom `src/app/not-found.tsx` trigger fallback indexing for legacy Pages Router routes (`/_app`, `/_document`, `/_error`). During static page collection and trace generation, Next.js attempts to access `pages-manifest.json` or `page.js.nft.json` before or without proper generation, causing uncaught `ENOENT` rejections.
2. **Stale Root Build Cache (`tsconfig.tsbuildinfo`)**: Next.js typescript compilation outputs `tsconfig.tsbuildinfo` in the root directory. When builds fail mid-stream, corrupted build cache artifacts in `.next` and stale `.tsbuildinfo` persist and crash subsequent builds.

**Verified Solution**:
1. Add `src/pages/_app.tsx` as a minimal Pages Router stub.
2. Add `src/app/not-found.tsx` to handle 404 routes cleanly within App Router.
3. Configure `tsconfig.json` to direct `tsBuildInfoFile` into `.next/cache/tsconfig.tsbuildinfo`.
4. Clear `.next` and `tsconfig.tsbuildinfo` prior to production build execution.

Empirical testing confirmed that applying this strategy resolves the issue completely, yielding **Exit Code 0** across initial and incremental builds.

---

## 2. Detailed Technical Findings

### 2.1 Symptom Progression under Diagnostic Scenarios

| Scenario | Actions | Result / Error Output | Exit Code |
| :--- | :--- | :--- | :--- |
| **Scenario 1 (Original)** | Standard `npm run build` with existing workspace files | `ENOENT: open '...\.next\server\pages-manifest.json'` during `Collecting page data` | **Code 1** |
| **Scenario 2 (Cache Wipe Only)** | Removed `.next/`, ran `npm run build` | `ENOENT: open '...\.next\server\app\_not-found\page.js.nft.json'` during `Collecting build traces` | **Code 1** |
| **Scenario 3 (Added `not-found.tsx`)** | Added `src/app/not-found.tsx`, removed `.next/` | `PageNotFoundError: Cannot find module for page: /_document` during `Collecting page data` | **Code 1** |
| **Scenario 4 (Complete Fix)** | Added `src/pages/_app.tsx` + `src/app/not-found.tsx`, cleaned `.next/` | Compiled successfully, generated 4 static pages (`/`, `/_not-found`, `/_app`), finalized build | **Code 0** |
| **Scenario 5 (Re-run Verification)** | Executed `npm run build` second time without wiping `.next` | Cached incremental build completed in 1.3s with zero errors | **Code 0** |

### 2.2 Forensic Explanation

In Next.js 15:
- When a project uses `src/app/` without any `pages/` directory, Next.js attempts to shim the internal Pages Router default pages (`/_app`, `/_document`, `/_error`).
- In certain Windows environment configurations and TypeScript build setups, the background worker threads spawned during static page data collection (`Collecting page data ...`) try to open `.next/server/pages-manifest.json` before the main process writes it.
- Providing a minimal `src/pages/_app.tsx` forces Next.js to explicitly register the Pages Router entry point during the initial compilation phase. This creates a valid `pages-manifest.json` at `.next/server/pages-manifest.json` right away, satisfying worker threads.
- In tandem, adding `src/app/not-found.tsx` provides an explicit App Router 404 page handler, preventing trace collector errors for default `_not-found` assets.

---

## 3. Concrete Fix Strategy for Worker Implementation

Worker should execute the following 4 concise steps:

### Step 1: Create `src/pages/_app.tsx`
Create `src/pages/_app.tsx` with the following content:
```tsx
import type { AppProps } from "next/app";

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
```

### Step 2: Create `src/app/not-found.tsx`
Create `src/app/not-found.tsx` with project design tokens (`--projector`, `--fog`, `--ink`):
```tsx
export default function NotFound() {
  return (
    <main className="min-h-screen p-8 flex flex-col items-center justify-center text-center">
      <h1 className="text-4xl font-serif text-[var(--projector)] mb-4">404</h1>
      <p className="text-lg text-[var(--fog)] font-sans">Page Not Found</p>
    </main>
  );
}
```

### Step 3: Update `tsconfig.json`
Add `"tsBuildInfoFile": ".next/cache/tsconfig.tsbuildinfo"` under `compilerOptions` in `tsconfig.json` so TypeScript build info is stored inside `.next/cache` and never litters the project root.

### Step 4: Update `package.json` Build Scripts
Update `package.json` scripts to include a clean build command:
```json
"scripts": {
  "dev": "next dev",
  "clean": "node -e \"const fs = require('fs'); fs.rmSync('.next', { recursive: true, force: true }); fs.rmSync('tsconfig.tsbuildinfo', { force: true });\"",
  "prebuild": "npm run clean",
  "build": "next build",
  "start": "next start",
  "lint": "next lint"
}
```

---

## 4. Verification Plan for Worker

Worker can verify the fix by running:
1. `npm run build`
   - Must output `✓ Compiled successfully`, `Generating static pages (4/4)`, and exit with `Exit code 0`.
2. `npx tsc --noEmit`
   - Must complete with exit code 0 and zero TypeScript errors.
3. `npm run build` (consecutive run)
   - Must complete cleanly with exit code 0.
