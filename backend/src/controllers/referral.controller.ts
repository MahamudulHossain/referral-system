import { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { referralService } from "../services/referral.service";
import { sendSuccess } from "../utils/response";

export const createReferral = asyncHandler(
    async (req: Request, res: Response) => {
        const referral = await referralService.createReferral(req.body);

        return sendSuccess(res, {
            statusCode: 201,
            message: "Referral created successfully.",
            data: referral,
        });
    }
);