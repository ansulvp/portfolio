const fs = require('fs');
const path = require('path');

const rootDir = 'C:\\Users\\Joe Mama\\Documents\\GitHub\\website';

console.log('=== MILSTONE 1 AUTOMATED VERIFICATION ===\n');

// 1. Em dash check
function getAllFiles(dir, exext = []) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      if (file !== 'node_modules' && file !== '.next' && file !== '.git') {
        results = results.concat(getAllFiles(fullPath, exext));
      }
    } else {
      results.push(fullPath);
    }
  });
  return results;
}

const allSrcFiles = getAllFiles(path.join(rootDir, 'src'));
const packageJsonPath = path.join(rootDir, 'package.json');
const filesToCheckEmDash = [...allSrcFiles, packageJsonPath];

let emDashCount = 0;
filesToCheckEmDash.forEach(filePath => {
  const content = fs.readFileSync(filePath, 'utf8');
  if (content.includes('—')) {
    console.error(`[FAIL] Em dash found in: ${filePath}`);
    emDashCount++;
  }
});
if (emDashCount === 0) {
  console.log('[PASS] Zero em dashes (—) found in all codebase files.');
}

// 2. TypeScript any check
let anyCount = 0;
allSrcFiles.filter(f => f.endsWith('.ts') || f.endsWith('.tsx')).forEach(filePath => {
  const content = fs.readFileSync(filePath, 'utf8');
  // Match : any, as any, <any>, etc. ignoring comments if possible
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    if (/:\s*any\b|\bas\s+any\b|<any\b/.test(line)) {
      console.error(`[FAIL] TypeScript 'any' type found in ${filePath}:${idx + 1}: ${line.trim()}`);
      anyCount++;
    }
  });
});
if (anyCount === 0) {
  console.log("[PASS] Zero TypeScript 'any' types found.");
}

// 3. Palette check & Gradient check
const globalsCssPath = path.join(rootDir, 'src', 'app', 'globals.css');
const globalsCss = fs.readFileSync(globalsCssPath, 'utf8');

const requiredColors = {
  '--ink': '#141210',
  '--screen': '#F5EFE4',
  '--projector': '#E0A83E',
  '--velvet': '#7A2E2E',
  '--fog': '#8A857C'
};

let colorErrors = 0;
Object.entries(requiredColors).forEach(([token, hex]) => {
  const regex = new RegExp(`${token}:\\s*${hex}`, 'i');
  if (!regex.test(globalsCss)) {
    console.error(`[FAIL] Color token ${token}: ${hex} missing or incorrect in globals.css`);
    colorErrors++;
  }
});
if (colorErrors === 0) {
  console.log('[PASS] All 5 required palette CSS variables correctly defined.');
}

let gradientErrors = 0;
allSrcFiles.forEach(filePath => {
  const content = fs.readFileSync(filePath, 'utf8');
  if (/\bgradient\b/i.test(content)) {
    console.error(`[FAIL] Gradient keyword found in: ${filePath}`);
    gradientErrors++;
  }
});
if (gradientErrors === 0) {
  console.log('[PASS] Zero gradients found in source files.');
}

// 4. Font loading check
const layoutPath = path.join(rootDir, 'src', 'app', 'layout.tsx');
const layoutContent = fs.readFileSync(layoutPath, 'utf8');

const fontFraunces = /Fraunces/.test(layoutContent) && /--font-fraunces/.test(layoutContent);
const fontDmSans = /DM_Sans/.test(layoutContent) && /--font-dm-sans/.test(layoutContent);
const fontCaveat = /Caveat/.test(layoutContent) && /--font-caveat/.test(layoutContent);

if (fontFraunces && fontDmSans && fontCaveat) {
  console.log('[PASS] Font loading (Fraunces, DM Sans, Caveat) correctly configured in layout.tsx.');
} else {
  console.error('[FAIL] Font loading missing required font variables in layout.tsx');
}

// Check Caveat scoping
const fontCaveatScopedInCss = /.font-handwriting\s*\{\s*font-family:\s*var\(--font-caveat\)/.test(globalsCss);
if (fontCaveatScopedInCss) {
  console.log('[PASS] Caveat font scoped to .font-handwriting in globals.css.');
} else {
  console.error('[FAIL] Caveat font not properly scoped in globals.css');
}

// 5. Data schemas & TODO comments check
const dataFiles = ['projects.ts', 'experience.ts', 'personal.ts'];
let schemaErrors = 0;

dataFiles.forEach(file => {
  const filePath = path.join(rootDir, 'src', 'data', file);
  if (!fs.existsSync(filePath)) {
    console.error(`[FAIL] Data file missing: ${filePath}`);
    schemaErrors++;
    return;
  }
  const content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes('export interface')) {
    console.error(`[FAIL] Typed interface export missing in ${file}`);
    schemaErrors++;
  }
  if (!content.includes('// TODO: Ansul')) {
    console.error(`[FAIL] '// TODO: Ansul' comment missing in ${file}`);
    schemaErrors++;
  }
});

if (schemaErrors === 0) {
  console.log('[PASS] All data schemas (projects.ts, experience.ts, personal.ts) export typed interfaces and include // TODO: Ansul comments.');
}

console.log('\n=== VERIFICATION FINISHED ===');
