import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite-plus";

// Keycloak serves the theme straight from `archscape/`, so `vp build` compiles the
// Tailwind entry into the exact file the templates load:
//   archscape/common/resources/css/tailwind.css -> archscape/common/resources/css/styles.css
const CSS_DIR = "archscape/common/resources/css";

export default defineConfig({
  plugins: [tailwindcss()],
  // For the account console's unit tests (account-ui has its own build config).
  resolve: { alias: { "@": `${import.meta.dirname}/account-ui/src` } },

  build: {
    outDir: CSS_DIR,
    // Only overwrite styles.css; never wipe the theme folder.
    emptyOutDir: false,
    copyPublicDir: false,
    cssMinify: true,
    rolldownOptions: {
      input: { styles: `${CSS_DIR}/tailwind.css` },
      output: {
        assetFileNames: "[name][extname]",
      },
      // Only used by `vp build --watch` (npm run dev): don't rebuild because we wrote styles.css.
      // (Setting `build.watch` here instead would turn watch mode on for every `vp build`.)
      watch: { exclude: [`${CSS_DIR}/styles.css`, "target/**", "node_modules/**"] },
    },
  },

  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.js", "account-ui/src/**/*.test.{ts,tsx}"],
    restoreMocks: true,
  },

  fmt: {
    ignorePatterns: [
      "target/**",
      "archscape/account/resources/assets/**",
      "archscape/account/resources/.vite/**",
      "archscape/common/resources/css/styles.css",
      "archscape/**/messages/**",
    ],
  },

  lint: {
    ignorePatterns: [
      "target/**",
      "archscape/account/resources/assets/**",
      "archscape/account/resources/.vite/**",
    ],
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
});
