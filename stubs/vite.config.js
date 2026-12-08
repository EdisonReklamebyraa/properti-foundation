import { defineConfig } from "vite";
import laravel, { refreshPaths } from "laravel-vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    // Resolve the foundation's imports (swiper, three, ...) through
    // vendor/properti/foundation rather than its real path, so they're found
    // in this site's node_modules even when the package is symlinked in from
    // a local checkout for development.
    preserveSymlinks: true,
    alias: {
      // The foundation package's front-end sources (installed by Composer).
      "@foundation": fileURLToPath(new URL("./vendor/properti/foundation/resources", import.meta.url)),
    },
  },
  plugins: [
    laravel({
      input: ["resources/css/site.css", "resources/js/site.js", "resources/js/fslightbox.js", "resources/js/cp.js"],
      refresh: [...refreshPaths, "vendor/properti/foundation/resources/views/**"],
    }),
    tailwindcss(),
  ],
});
