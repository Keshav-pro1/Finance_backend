import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { seedAdminUser } from "../utils/seeder";

let mongoServer: MongoMemoryServer;

export const connectDB = async () => {
  try {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();

    await mongoose.connect(uri);
    console.log(`Connected to in-memory MongoDB at ${uri}`);

    // Seed initial admin user
    await seedAdminUser();
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
};
