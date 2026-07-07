import { readFileSync, writeFileSync } from 'fs';

const content = readFileSync('public/data/news.json', 'utf8');

// Replace Chinese curly quotes with 「」 before any other processing
const LQ = String.fromCharCode(0x201C);
const RQ = String.fromCharCode(0x201D);
const LS = String.fromCharCode(0x2018);
const RS = String.fromCharCode(0x2019);
const noCurlies = content
  .replaceAll(LQ, '\u300c')
  .replaceAll(RQ, '\u300d')
  .replaceAll(LS, '\u2018')
  .replaceAll(RS, '\u2019');

// Process char-by-char: escape inner " within JSON strings
let result = [];
let inString = false;
let i = 0;
while (i < noCurlies.length) {
  const c = noCurlies[i];
  if (!inString) {
    if (c === '"') inString = true;
    result.push(c);
  } else {
    if (c === '\\') {
      // Backslash escape: keep both chars
      result.push(c);
      i++;
      if (i < noCurlies.length) result.push(noCurlies[i]);
    } else if (c === '"') {
      // End of string OR unescaped inner quote?
      // Look ahead past spaces
      let j = i + 1;
      while (j < noCurlies.length && noCurlies[j] === ' ') j++;
      const next = j < noCurlies.length ? noCurlies[j] : '';
      // Valid JSON string terminators
      if (next === ',' || next === '}' || next === ']' || next === ':') {
        // End of string value
        inString = false;
        result.push(c);
      } else {
        // Inner quote — escape it
        result.push('\\"');
      }
    } else {
      result.push(c);
    }
  }
  i++;
}

const fixedStr = result.join('');

let pub;
try {
  pub = JSON.parse(fixedStr);
} catch (e) {
  console.error('Parse failed:', e.message);
  const pos = parseInt(e.message.match(/position (\d+)/)?.[1] || '0');
  console.error('Context:', JSON.stringify(fixedStr.slice(Math.max(0, pos - 80), pos + 80)));
  process.exit(1);
}
pub.forEach(a => { if (!a.content) a.content = ''; });
writeFileSync('public/data/news.json', JSON.stringify(pub, null, 2));
console.log('Done, articles:', pub.length);
