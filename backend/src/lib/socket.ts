import { Server } from "socket.io";
import { Referral } from "@prisma/client";

let io: Server | null = null;

export function setSocket(server: Server) {
    io = server;
}

export function broadcastReferral(referral: Referral) {
    io?.emit("referral:updated", referral);
}