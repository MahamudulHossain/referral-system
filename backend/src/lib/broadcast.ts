import axios from "axios";

export async function notifyReferralUpdated(
    referralId: string
) {
    try {
        await axios.post(
            `http://localhost:3000/internal/referrals/${referralId}/broadcast`
        );
    } catch (error) {
        console.error(
            "Failed to notify API server",
            error
        );
    }
}