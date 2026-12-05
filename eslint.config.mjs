import {
  defaultConfig,
  designPlugin,
  designRules,
} from "@caido/eslint-config";

/** @type {import('eslint').Linter.Config } */
export default [
  ...defaultConfig(),
  {
    files: ["packages/frontend/src/**/*.{ts,vue}"],
    plugins: { design: designPlugin },
    rules: designRules,
  },
  {
    files: ["packages/frontend/src/**/*.{spec,test}.ts"],
    rules: {
      "design/no-stock-color": "off",
      "design/no-raw-color": "off",
    },
  },
];
