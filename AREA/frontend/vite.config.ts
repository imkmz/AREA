// frontend/vite.config.ts
import legacy from "@vitejs/plugin-legacy";
import react from "@vitejs/plugin-react";
// import mkcert from "vite-plugin-mkcert"; // ❌ COMMENTEZ CETTE LIGNE
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.VITE_API_URL || "http://localhost:8080";

  return {
    plugins: [
      react(), 
      legacy(), 
      // mkcert() // ❌ COMMENTEZ CETTE LIGNE pour désactiver HTTPS
    ],
    server: {
      host: true,
      port: 5173,
      // ❌ Pas de configuration HTTPS ici
      proxy: {
        "/api": {
          target: target,
          changeOrigin: true,
          secure: false,
        },
        "/health": {
          target: target,
          changeOrigin: true,
          secure: false,
        },
        "/about.json": {
          target: target,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: "./src/setupTests.ts",
    },
  };
});
