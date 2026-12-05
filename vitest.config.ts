import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/lib/**/*.ts", "src/server/shares.ts", "src/server/rate-limit.ts", "src/server/llm/**/*.ts"],
      exclude: ["src/server/db.ts", "src/server/env.ts", "**/*.d.ts"],
      thresholds: { lines: 90, functions: 90, statements: 90, branches: 75 },
    },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, ".") },
  },
});
