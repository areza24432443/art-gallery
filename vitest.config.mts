
import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(
        new URL("./src", import.meta.url)
      ),
    },
  },

  test: {
    environment: "node",

    include: ["tests/**/*.test.ts"],

  coverage: {
  provider: "v8",

  include: [
    "src/validations/product.schema.ts",
    "src/reducers/cart.reducer.ts",
    "src/lib/api-response.ts",
    "src/validations/api-response.guard.ts",
    "src/services/product.service.ts",
    "src/app/api/products/route.ts",
    "src/app/api/products/*/route.ts",
  ],

  reporter: ["text", "html"],
},
  },
});
