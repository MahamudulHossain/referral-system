import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler";
import referralRoutes from "./routes/referral.routes";
import { createServer } from "http";
import { Server } from "socket.io";
import { setSocket } from "./lib/socket";
import internalRoutes from "./routes/internal.routes";

const app = express();
const httpServer = createServer(app);


const io = new Server(httpServer, {
    cors: {
        origin: "http://localhost:5173",
    },
});

setSocket(io);

io.on("connection", (socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on("disconnect", () => {
        console.log(`Client disconnected: ${socket.id}`);
    });
});

// Middlewares
app.use(cors());
app.use(express.json());

app.use("/internal", internalRoutes);

app.use("/api/referrals", referralRoutes);

app.use(errorHandler);

export { app, httpServer };