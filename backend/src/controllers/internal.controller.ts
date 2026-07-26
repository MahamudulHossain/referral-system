import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { broadcastReferral } from "../lib/socket";

export async function broadcastReferralUpdate(
    req: Request,
    res: Response
) {
    const { referralId } = req.params;

    if (typeof referralId !== "string") {
        return res.status(400).json({
            message: "Invalid referral id",
        });
    }

    const referral = await prisma.referral.findUnique({
        where: {
            id: referralId,
        },
    });

    if (!referral) {
        return res.sendStatus(404);
    }

    broadcastReferral(referral);

    return res.sendStatus(204);
}