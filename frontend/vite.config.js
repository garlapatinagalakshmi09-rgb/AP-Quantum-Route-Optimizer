import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const repositoryName = process.env.GITHUB_REPOSITORY?.split("/")[1];
  const base = env.VITE_BASE_PATH ||
    (process.env.GITHUB_ACTIONS && repositoryName
      ? `/${repositoryName}/`
      : "/");

  return {
    base,
    plugins: [react()],
    server: {
      host: "0.0.0.0",
      port: 5173,
      proxy: {
        "/api": {
          target: env.VITE_BACKEND_URL || "http://127.0.0.1:5000",
          changeOrigin: true
        }
      }
    }
  };
});
