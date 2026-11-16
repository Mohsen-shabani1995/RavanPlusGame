import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { watch: { ignored: ["**/.qa-browser-*/**", "**/qa/**", "**/reports/**"] } },
  build: {
    target: "es2022",
    sourcemap: true
  }
});
