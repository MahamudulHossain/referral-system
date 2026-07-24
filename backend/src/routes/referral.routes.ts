import { Router } from "express";
import { createReferral } from "../controllers/referral.controller";
import { validate } from "../middleware/validate";
import { createReferralSchema } from "../validators/referral.validator";

const router = Router();

router.post(
    "/",
    validate(createReferralSchema),
    createReferral
);

export default router;