// @purpose ESLint flat config for all TypeScript (activated by change scaffold-monorepo). Rule IDs in comments map to 01-design/80-standards.
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import security from "eslint-plugin-security";
import noSecrets from "eslint-plugin-no-secrets";

export default tseslint.config(
  { ignores: ["**/*.d.mts", "**/dist/**", "**/node_modules/**", ".claude/**", ".agents/**", ".codex/**", ".antigravity/**", ".rulesync/**",
    "openspec/**", "10-other/**", "01-design/**/prototypes/**", "06-testing/40-fixtures/**", "**/*.{js,mjs,cjs}"] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  security.configs.recommended,
  {
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    plugins: { "no-secrets": noSecrets },
    rules: {
      // CC-02 size and complexity
      "max-lines": ["error", { max: 300, skipBlankLines: true, skipComments: true }],
      "max-lines-per-function": ["error", { max: 40, skipBlankLines: true, skipComments: true }],
      "max-params": ["error", 4],
      "max-depth": ["error", 3],
      complexity: ["error", 10],
      // CC-05, CC-07, CC-08, CC-09, CC-11
      "no-else-return": "error",
      "no-param-reassign": ["error", { props: true, ignorePropertyModificationsFor: ["ctx"] }], // Canvas 2D: ctx được thiết kế để gán thuộc tính
      "no-empty": ["error", { allowEmptyCatch: false }],
      "no-warning-comments": ["error", { terms: ["todo", "fixme", "xxx"], location: "start" }],
      "no-console": "error",
      // TS-02, TS-05, TS-06
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/no-floating-promises": "error",
      // SEC-10 secrets in source, SEC-24 code injection
      "no-secrets/no-secrets": ["error", { tolerance: 4.2 }],
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-restricted-syntax": ["error",
        { selector: "AssignmentExpression[left.property.name='innerHTML']", message: "SEC-24: no innerHTML; use ui/rich-text/render" },
        { selector: "MemberExpression[object.name='localStorage'][property.name='setItem']", message: "SEC-12: never store credentials in localStorage" },
        { selector: "BinaryExpression[operator='%'][left.callee.property.name='random']", message: "ALG-02: use boundedInt, not % n" }],
    },
  },
  { // ALG-01..04 + domain purity: no Math.random / Date.now in shared domain
    files: ["05-source/shared/domain/**/*.ts"],
    rules: { "no-restricted-properties": ["error",
      { object: "Math", property: "random", message: "ALG-03: inject Rng" },
      { object: "Date", property: "now", message: "CC-04: inject Clock" }] },
  },
  { // SQL-09: db.ts calls functions with bind parameters only — no template literals
    files: ["05-source/backend/server/src/modules/**/db.ts", "05-source/backend/server/src/core/db/**/*.ts"],
    rules: { "no-restricted-syntax": ["error", { selector: "TemplateLiteral", message: "SQL-09: no string-built SQL" }] },
  },
  { // TS-02: the ONE branded-id constructor file per package may cast (`s as StudentId`)
    files: ["05-source/shared/schemas/src/ids.ts"], // exact file only; add others one by one, never a glob
    rules: { "@typescript-eslint/consistent-type-assertions": "off" },
  },
  { // CC-06 magic numbers in logic layers
    files: ["05-source/shared/domain/**/*.ts", "05-source/backend/server/src/**/*.ts"],
    rules: { "no-magic-numbers": ["error", { ignore: [0, 1, -1], ignoreArrayIndexes: true, enforceConst: true }] },
  },
  { // Tests and repo tooling read files by computed path inside the repo; not user input.
    files: ["06-testing/**/*.ts", "05-source/**/test/**/*.ts", "vitest.config.ts", "05-source/**/vite.config.ts"],
    rules: { "security/detect-non-literal-fs-filename": "off", "security/detect-object-injection": "off", "no-magic-numbers": "off", "max-lines-per-function": "off" }, // synthetic data only; describe blocks group scenarios
  },
);
