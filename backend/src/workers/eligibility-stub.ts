/**
 * eligibility-stub.ts — Simulated external eligibility service.
 *
 * DO NOT MODIFY THIS FILE. Import it and treat it as a third-party API.
 *
 * Contract notes (read carefully — these mirror real-world provider behaviour):
 *  - Each check takes roughly 3–6 seconds.
 *  - The provider BILLS PER CALL. Every check that completes on the provider's
 *    side is appended to `eligibility-billing.log`, even if YOUR side saw a
 *    timeout. Assume every completed check costs money.
 *  - Calls can fail transiently (503) or time out. A timeout on your side does
 *    NOT mean the check failed on theirs.
 *  - If you pass an `onStatusEvent` callback you will receive interim status
 *    events. Events may occasionally arrive LATE or DUPLICATED — after the
 *    promise has already resolved. Your state handling must tolerate this.
 */

import { appendFileSync } from "fs";

export interface ReferralCheckRequest {
    patientRef: string;
    serviceType: string;
}

export interface EligibilityResult {
    /** Stable per patientRef+serviceType — identical on provider-side retries. */
    checkId: string;
    eligible: boolean;
}

export type StatusEvent = {
    patientRef: string;
    status: "processing" | "completed";
    emittedAt: string;
};

export class EligibilityTimeoutError extends Error {
    constructor(patientRef: string) {
        super(`Eligibility check timed out for ${patientRef}`);
        this.name = "EligibilityTimeoutError";
    }
}

export class ServiceUnavailableError extends Error {
    constructor() {
        super("Eligibility service temporarily unavailable (503)");
        this.name = "ServiceUnavailableError";
    }
}

const LEDGER = "eligibility-billing.log";
const attempts = new Map<string, number>();
// keep track of which checks we've already billed
// const billed = new Set<string>();

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function hash(s: string): number {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h);
}

function bill(req: ReferralCheckRequest, checkId: string, eligible: boolean) {
    // if (billed.has(checkId)) return; // already charged for this check
    // billed.add(checkId);
    appendFileSync(
        LEDGER,
        `${new Date().toISOString()} CHARGED patientRef=${req.patientRef} checkId=${checkId} eligible=${eligible}\n`
    );
}

/**
 * Perform an eligibility check. See contract notes at top of file.
 */
export async function checkEligibility(
    req: ReferralCheckRequest,
    onStatusEvent?: (e: StatusEvent) => void
): Promise<EligibilityResult> {
    const attempt = (attempts.get(req.patientRef) ?? 0) + 1;
    attempts.set(req.patientRef, attempt);

    const checkId = `chk_${hash(req.patientRef + req.serviceType).toString(36)}`;
    const eligible = hash(req.patientRef) % 4 !== 0;

    onStatusEvent?.({
        patientRef: req.patientRef,
        status: "processing",
        emittedAt: new Date().toISOString(),
    });

    // Transient unavailability: refs ending in -F fail the first 2 attempts.
    if (req.patientRef.endsWith("-F") && attempt <= 2) {
        await sleep(1000);
        throw new ServiceUnavailableError();
    }

    // ~10% random transient failure for all other refs.
    if (!req.patientRef.endsWith("-T") && Math.random() < 0.1) {
        await sleep(1000);
        throw new ServiceUnavailableError();
    }

    await sleep(3000 + Math.random() * 3000);

    // Refs ending in -T: the check SUCCEEDS (and is billed) on the provider
    // side, but the first attempt times out on YOUR side.
    if (req.patientRef.endsWith("-T") && attempt === 1) {
        bill(req, checkId, eligible);
        throw new EligibilityTimeoutError(req.patientRef);
    }

    bill(req, checkId, eligible);

    const result: EligibilityResult = { checkId, eligible };

    onStatusEvent?.({
        patientRef: req.patientRef,
        status: "completed",
        emittedAt: new Date().toISOString(),
    });

    // Refs ending in -D: a stale, duplicated "processing" event arrives ~2s
    // AFTER the result has been delivered.
    if (req.patientRef.endsWith("-D") && onStatusEvent) {
        const staleEmittedAt = new Date(Date.now() - 8000).toISOString();
        setTimeout(() => {
            onStatusEvent({
                patientRef: req.patientRef,
                status: "processing",
                emittedAt: staleEmittedAt,
            });
        }, 2000);
    }

    return result;
}
