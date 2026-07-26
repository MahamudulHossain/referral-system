import { useEffect } from "react";
import { io } from "socket.io-client";
import type { Referral } from "../types/referral";

const socket = io("http://localhost:3000", {
    transports: ["websocket"],
});

// socket.on("connect", () => {
//     console.log("✅ Connected:", socket.id);
// });

// socket.on("disconnect", () => {
//     console.log("❌ Disconnected");
// });

export function useSocket(
    onReferralUpdated: (referral: Referral) => void
) {
    useEffect(() => {
        const handler = (referral: Referral) => {
            // console.log(
            //     "Received:",
            //     referral.id,
            //     referral.status
            // );
            onReferralUpdated(referral);
        };

        socket.on("referral:updated", handler);

        return () => {
            socket.off("referral:updated", handler);
        };
    }, [onReferralUpdated]);
}