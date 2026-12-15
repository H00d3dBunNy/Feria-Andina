import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globalSetup: ["./tests/globalSetup.ts"],
    env: { JWT_SECRET: "secreto-solo-para-tests" },
    fileParallelism: false,
    coverage: { provider: "v8", include: ["src/**/*.ts"], exclude: ["src/servidor.ts", "src/db/reiniciar.ts"] },
  },
});
