import { Router } from "express";
import { createReferral } from "../controllers/referral.controller";
import { validate } from "../middleware/validate";
import { createReferralSchema } from "../validators/referral.validator";
import { getReferrals } from "../controllers/referral.controller";
import { getReferralById } from "../controllers/referral.controller";

const router = Router();

router.post(
    "/",
    validate(createReferralSchema),
    createReferral
);
router.get("/", getReferrals);
router.get("/:id", getReferralById);

export default router;