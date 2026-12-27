import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      "out/**",
      "node_modules/**",
      "tests/.data/**",
      "next-env.d.ts",
    ],
  },
  {
    files: ["src/app/global-not-found.tsx"],
    rules: {
      // This file is the document shell for an unknown URL. A plain anchor loads the home page in full.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
];

export default eslintConfig;
