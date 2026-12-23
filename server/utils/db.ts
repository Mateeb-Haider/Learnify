import mongoose from "mongoose";
require("dotenv").config();

// DB_URI, or MONGODB_URI as set by the Vercel Marketplace MongoDB Atlas integration.
const dbUrl: string = process.env.DB_URI || process.env.MONGODB_URI || "";
const serverless = Boolean(process.env.VERCEL);

// One shared connection per process. On Vercel a warm function reuses it
// across requests instead of reconnecting every time.
let connecting: Promise<typeof mongoose> | null = null;

const connectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) return;
  if (!connecting) {
    connecting = mongoose.connect(dbUrl, { serverSelectionTimeoutMS: 8000 });
  }
  try {
    const conn = await connecting;
    console.log(`Database is connected with ${conn.connection.host}`);
  } catch (error: any) {
    connecting = null;
    console.log(error.message);
    // A long-running server keeps retrying; a serverless request reports the failure.
    if (serverless) throw error;
    setTimeout(connectDB, 5000);
  }
};

export default connectDB;
