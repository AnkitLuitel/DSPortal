if (typeof globalThis.structuredClone !== "function") {
  const { deserialize, serialize } = require("v8");

  globalThis.structuredClone = (value) => deserialize(serialize(value));
}

const babelParser = require("@babel/eslint-parser");
const globals = require("globals");
const importPlugin = require("eslint-plugin-import");
const js = require("@eslint/js");
const reactPlugin = require("eslint-plugin-react");

module.exports = [
  {
    ignores: ["build/**", "node_modules/**"],
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "off",
    },
  },
  js.configs.recommended,
  {
    files: ["src/**/*.{js,jsx}", "webpack.config*.js"],
    languageOptions: {
      ecmaVersion: 2019,
      sourceType: "module",
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          presets: [
            ["@babel/preset-react", { runtime: "automatic" }],
            "@babel/preset-env",
          ],
        },
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest,
      },
    },
    plugins: {
      import: importPlugin,
      react: reactPlugin,
    },
    rules: {
      ...reactPlugin.configs.recommended.rules,
      ...importPlugin.configs.errors.rules,
      ...importPlugin.configs.warnings.rules,

      "import/no-named-as-default": "off",
      "import/no-named-as-default-member": "off",
      "import/no-unresolved": "off",

      "no-console": "off",
      "no-debugger": "off",
      "no-unsafe-optional-chaining": "off",
      "no-unused-vars": "warn",

      "react/prop-types": "warn",
      "react/react-in-jsx-scope": "off",
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },
];