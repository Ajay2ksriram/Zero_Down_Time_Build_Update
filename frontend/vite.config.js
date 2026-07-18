import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// Hashed asset filenames are Vite's default in production builds,
// which is what enables the "keep old builds on S3" zero-downtime strategy.
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
  },
});
