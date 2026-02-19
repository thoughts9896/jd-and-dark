import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // bind 0.0.0.0
    port: 5174,
    strictPort: true,
    hmr: {
      clientPort: 443, // required behind Cloudflare
    },
  },
  build: {
    // Raise the warning threshold — chunked vendors are expected to be larger
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          // Router
          "vendor-router": ["react-router-dom"],
          // Animation libraries — largest deps, split so app code stays small
          "vendor-motion": ["framer-motion"],
          // Smooth scroll
          "vendor-lenis": ["lenis"],
          // Icon library
          "vendor-lucide": ["lucide-react"],
        },
      },
    },
  },
});
