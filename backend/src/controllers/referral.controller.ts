import { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { referralService } from "../services/referral.service";
import { sendSuccess } from "../utils/response";
import { broadcastReferral } from "../lib/socket";

interface ReferralParams {
    id: string;
}

export const createReferral = asyncHandler(
    async (req: Request, res: Response) => {
        const referral = await referralService.createReferral(req.body);

        broadcastReferral(referral);
        return sendSuccess(res, {
            statusCode: 201,
            message: "Referral created successfully.",
            data: referral,
        });
    }
);

export const getReferralById = asyncHandler(async (req: Request<ReferralParams>, res: Response) => {
    const referral = await referralService.getReferralById(req.params.id);
    return sendSuccess(res, { data: referral });
});

export const getReferrals = asyncHandler(async (req, res) => {
    const referrals = await referralService.getReferrals();
    return sendSuccess(res, { data: referrals });
});