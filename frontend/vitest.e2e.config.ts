import { defineConfig } from "vitest/config"
import { loadEnv } from "vite"

export default defineConfig(({ mode }) => ({
  test: {
    include: ["e2e/comments.crud.e2e.ts"],
    environment: "node",
    env: loadEnv(mode, process.cwd(), "E2E_"),
    testTimeout: 30_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
}))