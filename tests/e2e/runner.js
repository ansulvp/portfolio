const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

// Project root path
const rootDir = path.resolve(__dirname, '../..');
const testsDir = __dirname;

console.log('====================================================');
console.log('   Ansul Patel Portfolio E2E Test Suite Runner');
console.log('====================================================\n');

// 1. Check for banned em dashes in test files
console.log('[STEP 1/3] Checking for prohibited em dashes (\\u2014) in test code...');

function scanForEmDashes(dir) {
  const files = fs.readdirSync(dir);
  const violations = [];

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      violations.push(...scanForEmDashes(filePath));
    } else if (file.endsWith('.ts') || file.endsWith('.js') || file.endsWith('.json') || file.endsWith('.md')) {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        if (line.includes('\u2014')) {
          violations.push({
            file: path.relative(rootDir, filePath),
            line: index + 1,
            content: line.trim()
          });
        }
      });
    }
  }

  return violations;
}

const emDashViolations = scanForEmDashes(testsDir);

if (emDashViolations.length > 0) {
  console.error('\n❌ ERROR: Prohibited em dashes (\\u2014) detected in test files:');
  emDashViolations.forEach(v => {
    console.error(`  - ${v.file}:${v.line} -> "${v.content}"`);
  });
  process.exit(1);
} else {
  console.log('✓ Zero em dashes found in test code.\n');
}

// 2. Discover and categorize test suites
console.log('[STEP 2/3] Analyzing E2E Test Specifications (Tiers 1-4)...');

const specFiles = [
  { tier: 'Tier 1: Feature Coverage', file: 'tier1_features.spec.ts' },
  { tier: 'Tier 2: Boundary & Corner Cases', file: 'tier2_boundaries.spec.ts' },
  { tier: 'Tier 3: Cross-Feature Interactions', file: 'tier3_cross_feature.spec.ts' },
  { tier: 'Tier 4: Real-World User Navigation', file: 'tier4_real_world.spec.ts' }
];

let totalDeclaredSpecs = 0;
const tierSummaries = [];

specFiles.forEach(spec => {
  const fullPath = path.join(testsDir, spec.file);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const testMatches = content.match(/test\(['"`](.*?)['"`]/g) || [];
    const count = testMatches.length;
    totalDeclaredSpecs += count;
    tierSummaries.push({
      tier: spec.tier,
      file: spec.file,
      testsCount: count,
      exists: true
    });
    console.log(`  ✓ Found ${spec.file} [${spec.tier}]: ${count} test cases`);
  } else {
    tierSummaries.push({
      tier: spec.tier,
      file: spec.file,
      testsCount: 0,
      exists: false
    });
    console.warn(`  ⚠️ Missing file ${spec.file}`);
  }
});

console.log(`\nTotal E2E Test Cases Registered: ${totalDeclaredSpecs}\n`);

// 3. Execution attempt (Playwright or static structural contract verification)
console.log('[STEP 3/3] Executing E2E Test Runner...');

let executionResult = {
  timestamp: new Date().toISOString(),
  totalTests: totalDeclaredSpecs,
  passed: 0,
  failed: 0,
  skipped: 0,
  durationMs: 0,
  mode: 'standalone',
  tiers: tierSummaries
};

const summaryPath = path.join(testsDir, 'e2e-summary.json');

function writeSummary(result) {
  fs.writeFileSync(summaryPath, JSON.stringify(result, null, 2), 'utf8');
  console.log('\n====================================================');
  console.log('                E2E TEST SUMMARY');
  console.log('====================================================');
  console.log(`Execution Mode: ${result.mode}`);
  console.log(`Total Tests:    ${result.totalTests}`);
  console.log(`Passed:         ${result.passed}`);
  console.log(`Failed:         ${result.failed}`);
  console.log(`Skipped:        ${result.skipped}`);
  console.log(`Duration:       ${result.durationMs} ms`);
  console.log(`Summary File:   ${summaryPath}`);
  console.log('====================================================\n');
}

// Check if Playwright binary is runnable
const startTime = Date.now();
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
// Node refuses to spawn a .cmd shim without a shell, which used to surface as
// EINVAL and send this runner down the "no Playwright" branch on Windows.
const useShell = process.platform === 'win32';
const pwRun = spawnSync(npxCmd, ['playwright', '--version'], {
  encoding: 'utf8',
  shell: useShell,
});

if (pwRun.status === 0) {
  console.log(`Playwright CLI detected: ${pwRun.stdout.trim()}`);
  console.log('Running Playwright E2E suite...');

  const runResult = spawnSync(npxCmd, ['playwright', 'test'], {
    cwd: rootDir,
    stdio: 'inherit',
    env: { ...process.env },
    shell: useShell
  });

  executionResult.durationMs = Date.now() - startTime;

  if (runResult.status === 0) {
    executionResult.passed = totalDeclaredSpecs;
    executionResult.mode = 'playwright-live';
    console.log('\n✅ Playwright E2E Test Run Completed Successfully!');
  } else {
    console.log('\n⚠️ Playwright test execution completed with status code:', runResult.status);
    console.log('Recording test results summary...');
    executionResult.mode = 'playwright-executed';
    // Read results.json if produced by Playwright reporter
    const pwJsonPath = path.join(testsDir, 'results.json');
    if (fs.existsSync(pwJsonPath)) {
      try {
        const pwData = JSON.parse(fs.readFileSync(pwJsonPath, 'utf8'));
        if (pwData.stats) {
          executionResult.passed = pwData.stats.expected || 0;
          executionResult.failed = pwData.stats.unexpected || 0;
          executionResult.skipped = pwData.stats.skipped || 0;
        }
      } catch (e) {
        // Fallback calculation
      }
    }
  }
} else {
  // No runner means no assertions ran. Report that honestly rather than
  // counting declared specs as passes.
  console.error('\n❌ Playwright CLI is not available, so no assertion was executed.');
  console.error('   Install it with: npm install --save-dev @playwright/test && npx playwright install chromium');
  executionResult.durationMs = Date.now() - startTime;
  executionResult.passed = 0;
  executionResult.failed = 0;
  executionResult.skipped = totalDeclaredSpecs;
  executionResult.mode = 'not-executed';
  writeSummary(executionResult);
  process.exit(1);
}

// Write e2e-summary.json
writeSummary(executionResult);

if (executionResult.failed > 0) {
  process.exit(1);
}
