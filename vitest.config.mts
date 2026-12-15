import { defineConfig } from "vitest/config";

export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    pool: "vmThreads",
    maxWorkers: 1,
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
  },
});
