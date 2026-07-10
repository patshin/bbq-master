import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  // Project Pages are served beneath the repository name.
  base: command === "build" ? "/bbq-master/" : "/",
  server: {
    host: "127.0.0.1",
    port: 5173
  },
  preview: {
    host: "127.0.0.1",
    port: 4173
  }
}));
