import { readFileSync, writeFileSync } from 'fs';

const src = readFileSync('src/composables/useNews.js', 'utf8');

// Find EMBEDDED_ARTICLES = [...]
const marker = 'const EMBEDDED_ARTICLES = ';
const start = src.indexOf(marker) + marker.length;
let depth = 0, i = start - 1;
while (i < src.length) {
  if (src[i] === '[') depth++;
  else if (src[i] === ']') { depth--; if (depth === 0) break; }
  i++;
}
const jsArr = src.slice(start, i + 1);

// Convert JS array literal to JSON
// Replace JS template literal `${...}` -> remove (we don't use them)
// Replace JS single quotes in strings -> escape properly
// Our articles use single-quoted strings, no embedded quotes in values (except in HTML content)
let jsonArr = jsArr;

// Remove trailing comma before ] or ; and clean up
jsonArr = jsonArr
  .replace(/'/g, '"')           // single quotes -> double quotes
  .replace(/,\s*\]/g, ']')      // trailing comma before ]
  .replace(/;\s*$/, '')         // trailing semicolon
  .replace(/null/g, 'null')    // keep null as-is
  .replace(/true/g, 'true')    // keep true
  .replace(/false/g, 'false'); // keep false

// Fix double quotes inside string values - those came from HTML content that had unescaped quotes
// We need to escape internal double quotes within string values
// Strategy: process the string character by character
function escapeJSString(str) {
  // str is the raw article object string with double-quoted keys and values
  // We need to find string values and escape their internal double quotes
  // This is complex - let's use a different approach
  // Replace all " that are inside string values
  // Use a simple heuristic: if we see "...", that's either end of string or unescaped internal quote
  let result = '';
  let inString = false;
  let stringChar = '';
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (!inString) {
      if (c === '"') { inString = true; stringChar = '"'; result += c; }
      else if (c === "'") { inString = true; stringChar = "'"; result += c; }
      else result += c;
    } else {
      if (c === '\\') { result += c + (str[i+1] || ''); i++; }
      else if (c === stringChar) { inString = false; result += c; }
      else if (c === '"' && stringChar === '"') {
        // Unescaped double quote inside double-quoted string - escape it
        result += '\\"';
      }
      else result += c;
    }
  }
  return result;
}

let fixed = '';
let inStr = false;
let strChar = '';
let i2 = 0;
while (i2 < jsonArr.length) {
  const c = jsonArr[i2];
  if (!inStr) {
    if (c === '"') { inStr = true; strChar = '"'; fixed += c; }
    else fixed += c;
  } else {
    if (c === '\\') { fixed += c + (jsonArr[i2+1] || ''); i2++; }
    else if (c === strChar) { inStr = false; fixed += c; }
    else if (c === '"' && strChar === '"') { fixed += '\\"'; }
    else fixed += c;
  }
  i2++;
}

writeFileSync('public/data/news.json', fixed);
console.log('Written length:', fixed.length);
console.log('First 200:', fixed.slice(0, 200));
