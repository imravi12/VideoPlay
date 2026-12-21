import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

import mongoose from "mongoose";
import connectDB from "./db/index.js";
import { app } from "./app.js";

const PORT = Number(process.env.PORT) || 8000;

const requiredEnvVariables = [
  "MONGODB_URI",
  "ACCESS_TOKEN_SECRET",
  "REFRESH_TOKEN_SECRET",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "CORS_ORIGIN",
];

const validateEnvironment = () => {
  const missingVariables = requiredEnvVariables.filter(
    (key) => !process.env[key]
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing environment variables: ${missingVariables.join(", ")}`
    );
  }

  if (!Number.isInteger(PORT) || PORT <= 0 || PORT > 65535) {
    throw new Error("Invalid PORT configuration");
  }
};

let server;
let isShuttingDown = false;

const shutdown = async (reason, exitCode = 0) => {
  if (isShuttingDown) return;

  isShuttingDown = true;
  console.log(`\n${reason}. Shutting down VideoPlay server...`);

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    await mongoose.disconnect();
    console.log("MongoDB disconnected successfully.");
  } catch (error) {
    console.error("Shutdown error:", error);
    exitCode = 1;
  }

  process.exitCode = exitCode;
};

const startServer = async () => {
  try {
    validateEnvironment();

    await connectDB();

    server = app.listen(PORT, () => {
      console.log(`VideoPlay server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    });

    server.on("error", (error) => {
      console.error("HTTP server error:", error);
      void shutdown("HTTP server error", 1);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
};

process.on("SIGINT", () => {
  void shutdown("SIGINT received");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM received");
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Promise Rejection:", error);
  void shutdown("Unhandled rejection", 1);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  void shutdown("Uncaught exception", 1);
});

startServer();