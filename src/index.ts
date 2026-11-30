process.loadEnvFile();
import { createServer } from "node:http";
import { Server } from "socket.io";
import { createApp } from "./app.ts";
import { env } from "./lib/env.ts";
import { initializeSocket } from "./socket/index.ts";

const app = createApp();

const httpServer = createServer(app);

const io = new Server(httpServer);

initializeSocket(io);

httpServer.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
