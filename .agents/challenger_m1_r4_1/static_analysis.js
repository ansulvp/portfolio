const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '../..');

function getFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === '.git' || file === '.agents') continue;
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      getFiles(filePath, fileList);
    } else {
      fileList.push(filePath);
    }
  }
  return fileList;
}

const allFiles = getFiles(projectRoot);

const results = {
  emDashes: [],
  bannedWords: [],
  anyTypes: [],
  gradients: [],
  todoAnsul: [],
  interfaceExports: [],
  dependencies: []
};

// 1. Check Em Dashes
for (const filePath of allFiles) {
  const ext = path.extname(filePath);
  if (['.ts', '.tsx', '.css', '.md', '.json', '.mjs', '.js'].includes(ext)) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      if (line.includes('—') || line.includes('\u2014') || line.includes('&mdash;')) {
        results.emDashes.push({
          file: path.relative(projectRoot, filePath),
          line: idx + 1,
          content: line.trim()
        });
      }
    });
  }
}

// 2. Check Banned Words
const bannedPatterns = [
  /\bdelve\b/i,
  /\bseamless(?:ly)?\b/i,
  /\bleverage\b/i,
  /\bpassionate\b/i,
  /\bfast-paced\b/i,
  /\bunlock\b/i,
  /\belevate\b/i,
  /\bjourney\b/i
];

for (const filePath of allFiles) {
  const ext = path.extname(filePath);
  if (['.ts', '.tsx', '.md', '.json', '.html'].includes(ext)) {
    // Skip static_analysis.js or DISPATCH.md / BRIEFING.md if checking project copy
    const relPath = path.relative(projectRoot, filePath);
    if (relPath.includes('node_modules') || relPath.includes('package-lock.json')) continue;
    
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      for (const pattern of bannedPatterns) {
        if (pattern.test(line)) {
          results.bannedWords.push({
            file: relPath,
            line: idx + 1,
            matchedPattern: pattern.toString(),
            content: line.trim()
          });
        }
      }
    });
  }
}

// 3. Check Explicit `any` Types
const tsFiles = allFiles.filter(f => f.endsWith('.ts') || f.endsWith('.tsx'));
const anyRegex = /(:\s*any\b|as\s+any\b|<\s*any\s*>|any\s*\[\]|any\s*,|any\s*>)/;

for (const filePath of tsFiles) {
  const relPath = path.relative(projectRoot, filePath);
  // Skip next-env.d.ts or tests if appropriate, but prompt says "zero any types in entire codebase"
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    // Exclude comments that explain "zero any" if any
    const cleanLine = line.replace(/\/\/.*$/, '').replace(/\/\*[\s\S]*?\*\//, '');
    if (anyRegex.test(cleanLine)) {
      results.anyTypes.push({
        file: relPath,
        line: idx + 1,
        content: line.trim()
      });
    }
  });
}

// 4. Check Forbidden Gradients
const gradientRegex = /(gradient|linear-gradient|radial-gradient|conic-gradient|from-|via-|to-)/i;

for (const filePath of allFiles) {
  const ext = path.extname(filePath);
  if (['.ts', '.tsx', '.css'].includes(ext)) {
    const relPath = path.relative(projectRoot, filePath);
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      // Ignore text comments or variable names like 'gradient' if not CSS gradient rule
      if (gradientRegex.test(line)) {
        // filter false positives like "gradient" in a variable name unless it's a CSS gradient function/class
        if (line.includes('linear-gradient') || line.includes('radial-gradient') || line.includes('conic-gradient') || line.includes('bg-gradient') || line.includes('from-') || line.includes('to-') || line.includes('via-')) {
          results.gradients.push({
            file: relPath,
            line: idx + 1,
            content: line.trim()
          });
        }
      }
    });
  }
}

// 5. Check `// TODO: Ansul` in src/data files
const dataFiles = ['src/data/projects.ts', 'src/data/experience.ts', 'src/data/personal.ts'];
for (const relPath of dataFiles) {
  const fullPath = path.join(projectRoot, relPath);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const hasTodo = content.includes('// TODO: Ansul');
    results.todoAnsul.push({
      file: relPath,
      hasTodo
    });
  } else {
    results.todoAnsul.push({
      file: relPath,
      exists: false
    });
  }
}

// 6. Check Interface Exports in src/data files
for (const relPath of dataFiles) {
  const fullPath = path.join(projectRoot, relPath);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const hasInterface = /export\s+interface\s+/i.test(content) || /export\s+type\s+/i.test(content);
    results.interfaceExports.push({
      file: relPath,
      hasInterface
    });
  }
}

// 7. Check Dependencies in package.json
const pkgPath = path.join(projectRoot, 'package.json');
if (fs.existsSync(pkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const deps = Object.keys(pkg.dependencies || {});
  const devDeps = Object.keys(pkg.devDependencies || {});
  results.dependencies = {
    dependencies: deps,
    devDependencies: devDeps
  };
}

console.log(JSON.stringify(results, null, 2));
