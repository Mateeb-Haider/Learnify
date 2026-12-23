// Vercel entry point: every request is routed here (see vercel.json) and handled
// by the same Express app that `server.ts` runs locally. Socket.IO and the
// node-cron job need a long-running server, so they only run with `npm run dev/start`.
import type { IncomingMessage, ServerResponse } from "http";
import { v2 as cloudinary } from "cloudinary";
import { app } from "../app";
import connectDB from "../utils/db";

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_SECRET_KEY,
});

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    await connectDB();
  } catch (error: any) {
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ success: false, message: "Database unavailable" }));
    return;
  }
  return (app as any)(req, res);
}
