import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const srcDir = path.join(rootDir, "src");

const EXCLUDED_DIRS = new Set([path.join(srcDir, "design-system")]);
const ALLOWED_WEIGHTS = new Set(["bold", "fill"]);

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(fullPath)) continue;
      walk(fullPath, files);
    } else if (entry.isFile() && /\.(ts|tsx|js|jsx|mjs)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

const files = walk(srcDir);
const violations = [];

for (const filePath of files) {
  const rel = path.relative(rootDir, filePath);
  const content = fs.readFileSync(filePath, "utf8");

  if (/\blucide-react\b/.test(content)) {
    violations.push(`${rel}: contains disallowed lucide-react reference`);
  }

  const importRegex =
    /import\s*\{([^}]+)\}\s*from\s*["'](@phosphor-icons\/react(?:\/dist\/ssr|\/ssr)?)["']/g;
  let importMatch;
  const localIcons = [];
  let isSsrImport = false;

  while ((importMatch = importRegex.exec(content)) !== null) {
    const specifiers = importMatch[1]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const source = importMatch[2];
    if (source.includes("ssr")) {
      isSsrImport = true;
    }

    for (const spec of specifiers) {
      if (spec.startsWith("type ")) continue;
      if (spec === "IconContext") continue;
      const parts = spec.split(/\s+as\s+/);
      const localName = (parts[1] ?? parts[0]).trim();
      localIcons.push(localName);
    }
  }

  for (const iconName of localIcons) {
    const tagRegex = new RegExp(`<${iconName}\\b([^>]*)/?>`, "g");
    let tagMatch;
    while ((tagMatch = tagRegex.exec(content)) !== null) {
      const attrs = tagMatch[1];
      const line = content.slice(0, tagMatch.index).split(/\r?\n/).length;
      const weightStringMatch = attrs.match(/\bweight\s*=\s*(?:"([^"]+)"|\{\s*"([^"]+)"\s*\}|\{\s*'([^']+)'\s*\})/);
      const hasAnyWeightAttr = /\bweight\s*=/.test(attrs);

      if (weightStringMatch) {
        const weight =
          weightStringMatch[1] ?? weightStringMatch[2] ?? weightStringMatch[3];
        if (!ALLOWED_WEIGHTS.has(weight)) {
          violations.push(
            `${rel}:${line} <${iconName}> uses disallowed weight="${weight}" (allowed: bold, fill)`
          );
        }
      } else if (hasAnyWeightAttr) {
        // Dynamic weight expression (e.g. weight={item.weight})
        if (!content.includes("IconInventoryItem") && !content.includes("IconAllowedWeight")) {
          violations.push(
            `${rel}:${line} <${iconName}> uses dynamic weight without IconAllowedWeight typing`
          );
        }
      } else if (isSsrImport) {
        violations.push(
          `${rel}:${line} <${iconName}> imported from SSR path must pass weight="bold" or weight="fill" explicitly`
        );
      }
    }
  }
}

for (const configFile of ["package.json", "components.json"]) {
  const full = path.join(rootDir, configFile);
  if (fs.existsSync(full)) {
    const txt = fs.readFileSync(full, "utf8");
    if (/\blucide-react\b/.test(txt)) {
      violations.push(`${configFile}: still references lucide-react`);
    }
  }
}

if (violations.length > 0) {
  console.error(
    "check:icons failed:\n" + violations.map((v) => `  - ${v}`).join("\n")
  );
  process.exit(1);
}

console.log(
  `check:icons passed (${files.length} files scanned, bold/fill weights enforced, 0 lucide-react references).`
);
