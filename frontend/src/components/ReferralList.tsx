import type { Referral } from "../types/referral";
import ReferralCard from "./ReferralCard";

interface Props {
    referrals: Referral[];
}

export default function ReferralList({ referrals }: Props) {
    if (referrals.length === 0) {
        return (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                No referrals found.
            </div>
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {referrals.map((referral) => (
                <ReferralCard
                    key={referral.id}
                    referral={referral}
                />
            ))}
        </div>
    );
}