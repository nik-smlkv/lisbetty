import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Match the GitHub project URL locally; Actions supplies the configured Pages path.
  base: process.env.PAGES_BASE === undefined ? "/lisbetty/" : process.env.PAGES_BASE || "/",
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    // Workspace edits may not emit native filesystem events in the desktop sandbox.
    watch: { usePolling: true, interval: 500 },
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [react()],
});
