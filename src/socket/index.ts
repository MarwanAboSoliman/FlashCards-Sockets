import type { Server } from "socket.io";
import type {
  ServerToClientEvents,
  ClientToServerEvents,
} from "../shared/types.ts";
import jwt from "jsonwebtoken";
import { env } from "../lib/env.ts";
type SocketData = {
  userId: number;
};

type FlashcardsServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  {},
  SocketData
>;

let io: FlashcardsServer;

export const initializeSocket = (socketServer: FlashcardsServer) => {
  io = socketServer;

  // Authenticate socket using JWT cookie
  io.use((socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie;

      const tokenCookie = cookieHeader
        ?.split(";")
        .find((cookie) => cookie.trim().startsWith("flashcards_token="));

      const token = tokenCookie?.trim().slice("flashcards_token=".length);

      if (!token) {
        return next(new Error("Unauthorized"));
      }

      const decoded = jwt.verify(token, env.JWT_SECRET);

      if (typeof decoded === "string" || typeof decoded.userId !== "number") {
        return next(new Error("Unauthorized"));
      }

      socket.data.userId = decoded.userId;

      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
    console.log(`Socket number: ${io.sockets.sockets.size}`);

    // Put all sockets of the same user in one room
    socket.join(`user:${socket.data.userId}`);

    emitPresence();

    socket.on("study:finish", (payload) => {
      console.log("Study finished event received:", payload);

      if (
        !payload ||
        typeof payload.accuracy !== "number" ||
        !Number.isFinite(payload.accuracy) ||
        payload.accuracy < 0 ||
        payload.accuracy > 100 ||
        typeof payload.collectionTitle !== "string" ||
        !payload.collectionTitle.trim()
      ) {
        return;
      }

      const { accuracy, collectionTitle } = payload;

      socket.broadcast.emit("study:activity", {
        text: `Someone finished studying ${collectionTitle} with ${accuracy}% accuracy.`,
      });
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
      emitPresence();
    });
  });
};

const emitPresence = () => {
  const onlineUsers = new Set<number>();

  for (const connectedSocket of io.sockets.sockets.values()) {
    const userId = connectedSocket.data.userId;

    if (typeof userId === "number") {
      onlineUsers.add(userId);
    }
  }

  io.emit("study:presence", {
    count: onlineUsers.size,
  });
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO is not initialized");
  }

  return io;
};
