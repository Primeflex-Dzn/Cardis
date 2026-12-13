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

const ALLOWED_SONNER_IMPORTER = path.join(srcDir, "components", "ui", "toast.tsx");
const SONNER_IMPORT_REGEX =
  /(?:from\s+["']sonner["']|\bimport\s+["']sonner["']|\bimport\s*\(\s*["']sonner["']\s*\)|\brequire\s*\(\s*["']sonner["']\s*\))/;

function walkAllSrc(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkAllSrc(fullPath, files);
    } else if (entry.isFile() && /\.(ts|tsx|js|jsx|mjs)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

const files = walk(srcDir);
const allSrcFiles = walkAllSrc(srcDir);
const violations = [];
const sonnerViolations = [];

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

for (const filePath of allSrcFiles) {
  if (filePath === ALLOWED_SONNER_IMPORTER) continue;
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (SONNER_IMPORT_REGEX.test(line)) {
      sonnerViolations.push({
        file: path.relative(rootDir, filePath),
        line: idx + 1,
      });
    }
  });
}

if (violations.length > 0 || sonnerViolations.length > 0) {
  if (violations.length > 0) {
    console.error(
      "check:ui-hardcoded failed — found raw hex colors in app UI files:\n" +
        violations.map((v) => `  - ${v.file}:${v.line} (${v.hex})`).join("\n")
    );
  }
  if (sonnerViolations.length > 0) {
    console.error(
      "check:ui-hardcoded failed — direct \"sonner\" imports must go through src/components/ui/toast.tsx:\n" +
        sonnerViolations.map((v) => `  - ${v.file}:${v.line}`).join("\n")
    );
  }
  process.exit(1);
}

console.log(
  `check:ui-hardcoded passed (${files.length} UI files scanned for raw hex colors; ${allSrcFiles.length} src files checked for wrapper-only sonner imports).`
);
