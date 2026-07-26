import { Router } from "express";
import { broadcastReferralUpdate } from "../controllers/internal.controller";

const router = Router();

router.post(
    "/referrals/:referralId/broadcast",
    broadcastReferralUpdate
);

export default router;