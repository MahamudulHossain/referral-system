import {
    checkEligibility,
    ReferralCheckRequest,
    StatusEvent,
} from "./eligibility-stub";

export async function runEligibilityCheck(
    request: ReferralCheckRequest,
    onStatusEvent?: (event: StatusEvent) => void
) {
    return checkEligibility(request, onStatusEvent);
}