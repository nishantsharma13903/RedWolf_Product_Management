import app from "./app.js";
import { env } from "./config/env.js";
import {
  connectDatabase,
  closeDatabase
} from "./config/database.js";

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();

    const server = app.listen(env.PORT, () => {
      console.log(`Server running on http://localhost:${env.PORT}`);
    });

    server.on("close", async () => {
      await closeDatabase();
    });

    process.on("SIGINT", async () => {
      console.log("SIGINT received. Closing server...");
      server.close();
    });
    process.on("SIGTERM", async () => {
      console.log("SIGTERM received. Closing server...");
      server.close();
    });

  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

void startServer();