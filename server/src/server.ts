import http from "http";
import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";
import { initSocket } from "./socket";

async function start() {
  await connectDB();

  const server = http.createServer(app);
  const io = initSocket(server);
  app.set("io", io); 

  server.listen(env.PORT, () => {
    console.log(`🚀 Server http://localhost:${env.PORT} par chal raha hai`);
  });
}

start();