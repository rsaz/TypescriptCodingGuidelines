// Reference ESLint flat config for the TypeScript Coding Guidelines (Appendix B).
// Requires: eslint, typescript-eslint, and the TypeScript 6.0 API (see TOOL-5).
import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // FLOW-1, FLOW-2, FLOW-3, FN-2
      eqeqeq: ["error", "always"],
      "max-depth": ["warn", 3],
      "max-params": ["warn", 3],
      "no-nested-ternary": "error",
      "no-var": "error",
      "prefer-const": "error",

      // NAME-1, NAME-2
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: "default", format: ["camelCase"], leadingUnderscore: "allowSingleOrDouble" },
        { selector: "variable", modifiers: ["const", "global"], format: ["camelCase", "UPPER_CASE", "PascalCase"] },
        { selector: "typeLike", format: ["PascalCase"] },
        { selector: "interface", format: ["PascalCase"], custom: { regex: "^I[A-Z]", match: false } },
        { selector: "variable", types: ["boolean"], format: ["PascalCase"], prefix: ["is", "has", "can", "should", "did", "will"] },
        { selector: "objectLiteralProperty", format: null },
        { selector: "import", format: null },
      ],

      // ASSERT-2, ASSERT-3, MOD-3, FLOW-5, MODEL-3, FN-1
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "as", objectLiteralTypeAssertions: "never" }],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/strict-boolean-expressions": ["error", { allowNullableObject: true, allowNullableBoolean: true }],
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      // MODEL-1: `type` for data, `interface` for extended contracts. Not expressible as one setting.
      "@typescript-eslint/consistent-type-definitions": "off",
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/explicit-module-boundary-types": "error",
    },
  },
  {
    files: ["**/*.js", "**/*.mjs"],
    extends: [tseslint.configs.disableTypeChecked],
  },
);
