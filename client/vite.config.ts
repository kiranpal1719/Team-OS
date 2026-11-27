import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
    },
    // /api ki requests backend (5000) par bhej do: dev me CORS/cookie ki dikkat nahi aati
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
