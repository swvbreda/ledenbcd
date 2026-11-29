import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    dedupe: ["react", "react-dom"],
  },
  test: {
    environment: "jsdom",
    include: [
      "src/lib/memberShopSummary.test.ts",
      "src/lib/memberOwnership.test.ts",
      "src/hooks/useMemberShopNetwork.test.ts",
      "src/components/**/__tests__/member-shops.render.tsx",
      "src/components/**/__tests__/multiple-member-shops-page.render.tsx",
    ],
  },
});
