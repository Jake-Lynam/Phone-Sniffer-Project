import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Tells Vite this is a React project so it can understand JSX.
  plugins: [react()],

  // Settings for the development server started by `npm run dev` (port 5173).
  server: {
    // During development the website runs on Vite (5173) and the API runs on
    // Express (3000). Any request starting with /api is passed on to Express,
    // which talks to the PostgreSQL database and sends the reply back.
    // This is only used in development: with `npm start`, Express serves the
    // built website and the API from one server, so no proxy is needed.
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
