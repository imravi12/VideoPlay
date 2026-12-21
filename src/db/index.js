import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    throw new Error("MONGODB_URI is missing from environment variables");
  }

  const databaseURI = `${mongoURI.replace(/\/+$/, "")}/${DB_NAME}`;

  const connectionInstance = await mongoose.connect(databaseURI, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(
    `MongoDB Connected! DB Host: ${connectionInstance.connection.host}`
  );

  return connectionInstance;
};

export default connectDB;