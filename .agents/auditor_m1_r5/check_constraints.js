const fs = require('fs');
const path = require('path');

function getFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === '.git' || file === '.agents') continue;
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      getFiles(filePath, fileList);
    } else {
      fileList.push(filePath);
    }
  }
  return fileList;
}

const allFiles = getFiles('C:\\Users\\Joe Mama\\Documents\\GitHub\\website');
const srcFiles = allFiles.filter(f => f.includes('\\src\\') || f.includes('/src/'));
console.log('Total non-node_modules/non-agents files checked:', allFiles.length);
console.log('Total src files checked:', srcFiles.length);

// 1. TypeScript any check
console.log('\n=== CHECK 1: TypeScript any type check ===');
const tsFiles = allFiles.filter(f => f.endsWith('.ts') || f.endsWith('.tsx'));
let anyHits = [];
for (const f of tsFiles) {
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    if (/:\s*any\b|:\s*any\[\]|<any>|\bas\s+any\b/.test(line)) {
      anyHits.push({ file: f, line: idx + 1, content: line.trim() });
    }
  });
}
if (anyHits.length === 0) {
  console.log('PASS: Zero "any" types found in TypeScript files.');
} else {
  console.log('FAIL: Found ' + anyHits.length + ' "any" type occurrences:');
  anyHits.forEach(h => console.log('  ' + h.file + ':' + h.line + ': ' + h.content));
}

// 2. Em dash check
console.log('\n=== CHECK 2: Em dash check ===');
let emDashHits = [];
const emDashRegex = /\u2014|—|&mdash;/;
for (const f of allFiles) {
  if (f.endsWith('.pdf') || f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.ico')) continue;
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    if (emDashRegex.test(line)) {
      emDashHits.push({ file: f, line: idx + 1, content: line.trim() });
    }
  });
}
if (emDashHits.length === 0) {
  console.log('PASS: Zero em dashes found across project files.');
} else {
  console.log('FAIL: Found ' + emDashHits.length + ' em dash occurrences:');
  emDashHits.forEach(h => console.log('  ' + h.file + ':' + h.line + ': ' + h.content));
}

// 3. Banned words check in src
console.log('\n=== CHECK 3: Banned words check in src/ ===');
const bannedWords = ['delve', 'seamless', 'leverage', 'passionate', 'unlock', 'elevate', 'journey', 'fast-paced'];
let bannedHitsSrc = [];
for (const f of srcFiles) {
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    for (const word of bannedWords) {
      const regex = new RegExp('\\b' + word + '\\b', 'i');
      if (regex.test(line)) {
        bannedHitsSrc.push({ word, file: f, line: idx + 1, content: line.trim() });
      }
    }
  });
}
if (bannedHitsSrc.length === 0) {
  console.log('PASS: Zero banned words found in src/.');
} else {
  console.log('FAIL: Found ' + bannedHitsSrc.length + ' banned word occurrences in src/:');
  bannedHitsSrc.forEach(h => console.log('  [' + h.word + '] ' + h.file + ':' + h.line + ': ' + h.content));
}
