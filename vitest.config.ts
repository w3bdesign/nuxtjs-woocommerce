import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Unit tests for pure logic (price parsing, product filters). They run in Node
 * without booting Nuxt, so files under test use explicit imports.
 * End-to-end tests live in tests/*.spec.ts and run with Playwright instead.
 */
export default defineConfig({
  resolve: {
    alias: { "~": fileURLToPath(new URL("./app", import.meta.url)) },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
});
