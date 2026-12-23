
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig([
  ...tseslint.configs.recommended,

  // Generated Prisma code and compiled output are not application source.
  globalIgnores([
    "dist/**",
    "coverage/**",
    "src/database/generated/**",
    "tsconfig.tsbuildinfo",
  ]),
]);
