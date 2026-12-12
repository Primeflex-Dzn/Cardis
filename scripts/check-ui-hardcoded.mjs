import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const srcDir = path.join(rootDir, "src");

const EXCLUDED_DIRS = new Set([
  path.join(srcDir, "design-system"),
  path.join(srcDir, "templates"),
  path.join(srcDir, "components", "card"),
]);

const EXCLUDED_FILES = new Set([path.join(srcDir, "app", "globals.css")]);

const HEX_COLOR_REGEX = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(fullPath)) continue;
      walk(fullPath, files);
    } else if (
      entry.isFile() &&
      /\.(ts|tsx|js|jsx|css|mjs)$/.test(entry.name) &&
      !EXCLUDED_FILES.has(fullPath)
    ) {
      files.push(fullPath);
    }
  }
  return files;
}

const files = walk(srcDir);
const violations = [];

for (const filePath of files) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    const matches = line.match(HEX_COLOR_REGEX);
    if (matches) {
      for (const hex of matches) {
        violations.push({
          file: path.relative(rootDir, filePath),
          line: idx + 1,
          hex,
        });
      }
    }
  });
}

if (violations.length > 0) {
  console.error(
    "check:ui-hardcoded failed — found raw hex colors in app UI files:\n" +
      violations.map((v) => `  - ${v.file}:${v.line} (${v.hex})`).join("\n")
  );
  process.exit(1);
}

console.log(`check:ui-hardcoded passed (${files.length} UI files scanned, 0 raw hex colors).`);
