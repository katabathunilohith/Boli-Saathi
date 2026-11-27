import { serve } from "../server/main.mjs";

await serve({ ...process.env, HOST: process.env.HOST || "127.0.0.1" });
