const fs = require('fs');
const path = require('path');

function getAllFiles(dirPath, arrayOfFiles) {
  const files = fs.readdirSync(dirPath);
  arrayOfFiles = arrayOfFiles || [];

  files.forEach(function(file) {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}

const srcFiles = getAllFiles('./src');
console.log('Total src files scanned:', srcFiles.length);

const bannedWords = ['delve', 'seamless', 'leverage', 'passionate', 'fast-paced', 'unlock', 'elevate', 'journey'];
let srcBannedWordsFound = [];

srcFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  bannedWords.forEach(word => {
    const regex = new RegExp('\\b' + word + '\\b', 'i');
    if (regex.test(content)) {
      srcBannedWordsFound.push({ file, word });
    }
  });
});

console.log('Banned words in src/:', srcBannedWordsFound);
