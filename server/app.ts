// server/app.ts
// Express app for TSSMS. On Vercel it runs as the api/index.ts function;
// locally, `npm run dev` also serves the web app through Vite.

import "dotenv/config";
import express from "express";
import path from "path";

import { apiAccess } from "./access.js";
import authRoutes from "./routes/auth.js";
import peopleRoutes from "./routes/people.js";
import academicsRoutes from "./routes/academics.js";
import servicesRoutes from "./routes/services.js";
import adminRoutes from "./routes/admin.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Every /api request passes the access checks before reaching a route
app.use("/api", apiAccess);
app.use(authRoutes);
app.use(peopleRoutes);
app.use(academicsRoutes);
app.use(servicesRoutes);
app.use(adminRoutes);

// Setup Vite Dev Server / Static Assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

 app.listen(PORT, "0.0.0.0", () => {
   console.log(`Server running on http://localhost:${PORT}`);
 });
}

if (process.env.NODE_ENV !== "production") {
  startServer();
}

export default app;
