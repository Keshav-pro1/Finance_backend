import mongoose from "mongoose";
import { seedAdminUser } from "../utils/seeder";

export const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    
    if (!uri) {
      throw new Error("MONGO_URI is not defined in environment variables");
    }

    await mongoose.connect(uri);
    console.log(`Connected to MongoDB at ${mongoose.connection.host}`);

    // Seed initial admin user
    await seedAdminUser();
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
};
