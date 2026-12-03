import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["lib/**/*.ts", "app/api/**/*.ts"],
      exclude: ["lib/types.ts", "lib/use-career-state.ts"],
    },
  },
  resolve: {
    alias: {
      "@": import.meta.dirname,
    },
  },
});
