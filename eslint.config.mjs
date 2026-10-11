import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // O'zbekcha matnda ' (o', g', ko'p) juda ko'p uchraydi va JSX'da
      // xavfsiz — faqat haqiqatan chalkashlik keltiradigan > va } taqiqlanadi.
      "react/no-unescaped-entities": ["error", { forbid: [">", "}"] }],
      // GraphQL javoblari hali to'liq tiplanmagan — vaqtincha ogohlantirish.
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
