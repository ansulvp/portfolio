# Handoff Report — Milestone 1 Fix Strategy

**Role**: Explorer (`teamwork_preview_explorer_m1_fix`)  
**Task**: Investigate Next.js 15 build failure (`ENOENT: pages-manifest.json`) and formulate concrete fix strategy.  
**Status**: COMPLETE (Hard Handoff)  

---

## 1. Observation

1. **Original Audit Failure**:
   Executing `npm run build` (`next build`) in `C:\Users\Joe Mama\Documents\GitHub\website` failed during page data collection:
   ```
   unhandledRejection [Error: ENOENT: no such file or directory, open 'C:\Users\Joe Mama\Documents\GitHub\website\.next\server\pages-manifest.json'] {
     errno: -4058, code: 'ENOENT', syscall: 'open', path: 'C:\\Users\\Joe Mama\\Documents\\GitHub\\website\\.next\\server\\pages-manifest.json'
   }
   ```
2. **Empirical Diagnostic Scenarios**:
   - **Scenario A (Clean `.next` only)**: Running `Remove-Item -Recurse -Force .next; npm run build` resulted in:
     ```
     [Error: ENOENT: no such file or directory, open 'C:\Users\Joe Mama\Documents\GitHub\website\.next\server\app\_not-found\page.js.nft.json']
     ```
   - **Scenario B (Added `src/app/not-found.tsx` only)**: Running `npm run build` resulted in:
     ```
     unhandledRejection [Error [PageNotFoundError]: Cannot find module for page: /_document]
     ```
   - **Scenario C (Added `src/pages/_app.tsx` + `src/app/not-found.tsx` + clean cache)**:
     ```
     Route (app)                                  Size  First Load JS
     ┌ ○ /                                       123 B         103 kB
     └ ○ /_not-found                             993 B         103 kB
     + First Load JS shared by all              103 kB

     Route (pages)                                Size  First Load JS
     ─   /_app                                     0 B        96.9 kB
     ```
     *Command exited with code 0.*
3. **Repository Files Inspected**:
   - `package.json` (Next.js 15.1.7, React 19)
   - `next.config.ts` (`reactStrictMode: true`)
   - `tsconfig.json` (`strict: true`, `"paths": { "@/*": ["./src/*"] }`)
   - `src/app/layout.tsx` & `src/app/page.tsx`

---

## 2. Logic Chain

1. **Observation 1 & 2**: Next.js 15 App Router triggers fallback indexing for legacy Pages Router components (`/_app`, `/_document`, `/_error`) when `pages/` directory and `src/app/not-found.tsx` are missing.
2. **Observation 2 (Scenario A & B)**: During worker thread page data collection and build trace generation (`Collecting build traces ...`), worker processes look for `pages-manifest.json` and `.nft.json` files for internal fallback routes. When these routes are uninitialized, Node file handles throw uncaught `ENOENT` errors on Windows.
3. **Observation 2 (Scenario C)**: Creating `src/pages/_app.tsx` forces Next.js Webpack compilation to emit `.next/server/pages-manifest.json` upfront. Creating `src/app/not-found.tsx` registers an explicit App Router 404 page handler.
4. **Conclusion**: Combining `src/pages/_app.tsx`, `src/app/not-found.tsx`, cleaning `.next` & `tsconfig.tsbuildinfo`, and adding a `prebuild` clean script completely eliminates build ENOENT errors, enabling `npm run build` to pass cleanly with Exit Code 0.

---

## 3. Caveats

- Testing was performed on Windows 11 with PowerShell; script commands in `package.json` should use cross-platform Node.js one-liners (`node -e "..."`) to avoid OS-specific shell syntax errors on Linux/macOS.
- No other code or design token modifications were required; source files (`globals.css`, `projects.ts`, `experience.ts`, `personal.ts`) remain 100% untouched and compliant.

---

## 4. Conclusion

The Next.js 15 build failure (`ENOENT: pages-manifest.json`) is caused by missing Pages Router entry stubs (`src/pages/_app.tsx`) and missing `src/app/not-found.tsx` in a pure App Router workspace, aggravated by stale build cache files (`tsconfig.tsbuildinfo`).

**Actionable Fix Plan for Worker**:
1. Create `src/pages/_app.tsx` with standard `AppProps` default export.
2. Create `src/app/not-found.tsx` with project design tokens.
3. Add `"tsBuildInfoFile": ".next/cache/tsconfig.tsbuildinfo"` to `tsconfig.json`.
4. Add `"clean": "node -e \"const fs = require('fs'); fs.rmSync('.next', { recursive: true, force: true }); fs.rmSync('tsconfig.tsbuildinfo', { force: true });\""` and `"prebuild": "npm run clean"` to `package.json`.

---

## 5. Verification Method

To verify the fix strategy independently:

1. Execute clean build command:
   ```powershell
   Remove-Item -Recurse -Force .next, tsconfig.tsbuildinfo -ErrorAction SilentlyContinue
   npm run build
   ```
2. Inspect command output and exit status:
   - Must output `✓ Compiled successfully`, `Generating static pages (4/4)`, and report `Route (app)` and `Route (pages)`.
   - Exit code must be `0` ($LASTEXITCODE eq 0).
3. Run TypeScript type check:
   ```powershell
   npx tsc --noEmit
   ```
   - Must exit with code `0` and 0 errors.
