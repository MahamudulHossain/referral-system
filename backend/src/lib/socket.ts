import { Server } from "socket.io";
import { Referral } from "@prisma/client";

let io: Server;

export function setSocket(server: Server) {
    io = server;
}

export function broadcastReferral(referral: Referral) {
    console.log(
        "Broadcasting",
        referral.id,
        referral.status
    );

    io.emit("referral:updated", referral);
}