import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";

async function start() {
  await connectDB();
  app.listen(env.PORT, () => {
    console.log(`🚀 Server http://localhost:${env.PORT} par chal raha hai`);
  });
}

start();