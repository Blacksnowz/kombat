import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = 3000;

  // In-memory room storage
  const rooms: Record<string, { host: string; mode: string; players: string[]; status: string }> = {};

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    // Send initial room list
    socket.emit("room-list", Object.entries(rooms).map(([code, data]) => ({ code, ...data })));

    socket.on("create-room", ({ code, host, mode, status = 'setup' }) => {
      rooms[code] = { host, mode, players: [host], status };
      socket.join(code);
      console.log(`Room created: ${code} by ${host} (status: ${status})`);
      io.emit("room-list", Object.entries(rooms).map(([code, data]) => ({ code, ...data })));
    });

    socket.on("room-ready", ({ code }) => {
      if (rooms[code]) {
        rooms[code].status = 'waiting';
        console.log(`Room ${code} is now waiting for players`);
        io.emit("room-list", Object.entries(rooms).map(([code, data]) => ({ code, ...data })));
      }
    });

    socket.on("join-room", ({ code, player }) => {
      if (rooms[code]) {
        if (rooms[code].players.length >= 2) {
          socket.emit("error", "Room is full");
          return;
        }
        if (rooms[code].players.includes(player)) {
          socket.emit("error", "Username already in room");
          return;
        }
        rooms[code].players.push(player);
        rooms[code].status = 'playing';
        socket.join(code);
        console.log(`Player ${player} joined room ${code}`);
        io.to(code).emit("player-joined", { player, players: rooms[code].players });
        io.emit("room-list", Object.entries(rooms).map(([code, data]) => ({ code, ...data })));
      } else {
        socket.emit("error", "Room not found");
      }
    });

    socket.on("leave-room", ({ code, player }) => {
      if (rooms[code]) {
        rooms[code].players = rooms[code].players.filter((p) => p !== player);
        socket.leave(code);
        if (rooms[code].players.length === 0) {
          delete rooms[code];
        } else {
          io.to(code).emit("player-joined", { player, players: rooms[code].players });
        }
        io.emit("room-list", Object.entries(rooms).map(([code, data]) => ({ code, ...data })));
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      
      // Find rooms this user was in and remove them
      Object.keys(rooms).forEach(code => {
        // This is a bit simplified as we don't store socketId in room players
        // In a real app, we'd have a mapping of socketId to username
      });
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
