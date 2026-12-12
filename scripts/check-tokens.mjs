import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const tokensPath = path.join(rootDir, "src/design-system/tokens.ts");
const globalsPath = path.join(rootDir, "src/app/globals.css");

const tokensSrc = fs.readFileSync(tokensPath, "utf8");
const globalsSrc = fs.readFileSync(globalsPath, "utf8");

function normalizeCssValue(v) {
  return v.trim().replace(/\s+/g, " ").toLowerCase();
}

// Parse { cssVar: "--foo", value: "bar" } entries from tokens.ts
const tokenEntries = [];
const entryRegex =
  /cssVar:\s*"(--[^"]+)"\s*,\s*value:\s*(?:"([^"]+)"|\n\s*"([^"]+)")/g;
let match;
while ((match = entryRegex.exec(tokensSrc)) !== null) {
  const cssVar = match[1];
  const value = match[2] ?? match[3];
  tokenEntries.push({ cssVar, value });
}

if (tokenEntries.length === 0) {
  console.error("check:tokens: No cssVar entries found in src/design-system/tokens.ts");
  process.exit(1);
}

// Parse --var: value; declarations from globals.css
const cssVars = new Map();
const cssDeclRegex = /^\s*(--[a-z0-9-]+)\s*:\s*([^;]+);/gm;
while ((match = cssDeclRegex.exec(globalsSrc)) !== null) {
  const [, name, rawVal] = match;
  if (!cssVars.has(name)) {
    cssVars.set(name, rawVal.trim());
  }
}

const errors = [];
for (const { cssVar, value } of tokenEntries) {
  if (!cssVars.has(cssVar)) {
    errors.push(`Missing ${cssVar} in src/app/globals.css (expected "${value}")`);
    continue;
  }
  const actual = cssVars.get(cssVar);
  if (normalizeCssValue(actual) !== normalizeCssValue(value)) {
    errors.push(
      `Mismatch for ${cssVar}: tokens.ts has "${value}", globals.css has "${actual}"`
    );
  }
}

if (errors.length > 0) {
  console.error("check:tokens failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}

console.log(`check:tokens passed (${tokenEntries.length} tokens match globals.css).`);
